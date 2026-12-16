// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Group, PerspectiveCamera, RenderTarget, Vector2, WebGPURenderer } from 'three/webgpu';
import { ForceDirectedGraph } from './index.js';

const data = () => ({
  nodes: [{ id: 'a', x: 1, y: 2 }, { id: 'b', x: 3, y: 4 }],
  links: [{ source: 'a', target: 'b' }],
});

let renderer;
let graph;

beforeEach(() => {
  // Exercise real Three materials and renderer state without a browser device.
  renderer = new WebGPURenderer({ forceWebGL: true });
  renderer.init = vi.fn().mockResolvedValue(renderer);
  renderer.render = vi.fn();
  renderer.clear = vi.fn();
  renderer.backend.setScissorTest = vi.fn();
  renderer.readRenderTargetPixelsAsync = vi.fn();
  renderer.dispose = vi.fn();
  renderer.setSize(320, 240);
  graph = new ForceDirectedGraph(renderer);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    measureText: () => ({ width: 100 }), fillText: vi.fn(),
  });
  vi.spyOn(graph.userData.workerManager, 'init').mockResolvedValue(false);
});

afterEach(() => {
  graph.dispose();
  vi.restoreAllMocks();
});

describe('WebGPURenderer', () => {
  it('uses node materials even on the WebGL fallback and swaps both textures', async () => {
    const target = new RenderTarget(4, 4);
    renderer.setRenderTarget(target);
    renderer.autoClear = false;
    renderer.setClearColor(0x123456, 0.4);
    await graph.set(data());
    expect(renderer.init).toHaveBeenCalledOnce();
    expect(graph.ready).toBe(true);
    expect(graph.nodeCount).toBe(2);
    expect(graph.edgeCount).toBe(2);
    expect(graph.points.material.isNodeMaterial).toBe(true);
    expect(graph.links.material.isNodeMaterial).toBe(true);
    expect(graph.points.geometry.instanceCount).toBe(2);
    expect(graph.links.geometry.instanceCount).toBe(1);
    const p = graph.getTexture('positions');
    const v = graph.getTexture('velocities');
    graph.decay = 0.5;
    expect(graph.update(250)).toBe(graph);
    expect(graph.alpha).toBe(0.5);
    expect(graph.time).toBe(0.25);
    expect(graph.getTexture('positions')).not.toBe(p);
    expect(graph.getTexture('velocities')).not.toBe(v);
    graph.update(500);
    expect(graph.getTexture('positions')).toBe(p);
    expect(graph.getTexture('velocities')).toBe(v);
    expect(renderer.getRenderTarget()).toBe(target);
    expect(renderer.autoClear).toBe(false);
    expect(renderer.getClearAlpha()).toBe(0.4);
    graph.setPointColorById('b', 'red');
    await graph.updateLinksColors();
    expect([...graph.links.geometry.attributes.targetColor.array]).toEqual([1, 0, 0]);
    target.dispose();
  });

  it('reads the right row and picks the position and node in a single read', async () => {
    await graph.set(data());
    const read = renderer.readRenderTargetPixelsAsync;
    read.mockResolvedValueOnce(new Float32Array([3, 4, 5, 1]));
    expect((await graph.getPositionFromIndexAsync(1)).toArray()).toEqual([3, 4, 5]);
    expect(read).toHaveBeenCalledWith(expect.anything(), 1, 1, 1, 1);
    expect(await graph.getPositionFromIndexAsync(-1)).toBeUndefined();
    expect(() => graph.getPositionFromIndex(0)).toThrow('getPositionFromIndexAsync');
    expect(() => graph.intersect()).toThrow('intersectAsync');
    const material = graph.points.material;
    const camera = new PerspectiveCamera();
    const pointer = new Vector2(0.25, 0.75);
    read.mockResolvedValueOnce(new Float32Array([-4, 1, 2, 2]));
    const hit = await graph.intersectAsync(pointer, camera);
    expect(hit.point.toArray()).toEqual([-4, 1, 2]);
    expect(hit.data.id).toBe('b');
    expect(read).toHaveBeenCalledTimes(2);
    expect(graph.points.material).toBe(material);
    read.mockResolvedValueOnce(new Float32Array(4));
    expect(await graph.intersectAsync(pointer, camera)).toBeNull();
    renderer.render.mockImplementationOnce(() => { throw new Error('render failed'); });
    await expect(graph.intersectAsync(pointer, camera)).rejects.toThrow('render failed');
    expect(graph.points.material).toBe(material);
    expect(renderer.getRenderTarget()).toBeNull();
  });

  it('skips hidden nodes, graphs and wrapping Fiber groups before rendering', async () => {
    const group = new Group();
    group.add(graph);
    await graph.set(data());
    renderer.render.mockClear();
    for (const object of [group, graph, graph.points]) {
      object.visible = false;
      expect(await graph.intersectAsync(new Vector2(), new PerspectiveCamera())).toBeNull();
      object.visible = true;
    }
    expect(renderer.render).not.toHaveBeenCalled();
    expect(renderer.readRenderTargetPixelsAsync).not.toHaveBeenCalled();
  });

  it('clears the hit target and uses physical viewport pixels without changing host state', async () => {
    await graph.set(data());
    renderer.autoClearColor = renderer.autoClearDepth = false;
    renderer.setPixelRatio(2);
    renderer.setViewport(20, 30, 160, 120);
    const { webgpu } = graph.userData;
    renderer.clear.mockImplementation(() => {
      expect(renderer.getRenderTarget()).toBe(webgpu.hitTarget);
      expect(renderer.getClearAlpha()).toBe(0);
    });
    renderer.readRenderTargetPixelsAsync.mockResolvedValue(new Float32Array(4));
    await graph.intersectAsync(new Vector2(0.25, 0.5), new PerspectiveCamera());
    expect(renderer.clear).toHaveBeenCalledWith(true, true, false);
    expect(webgpu.hitSize.value.toArray()).toEqual([320, 240]);
    expect(webgpu.hitOffset.value.toArray()).toEqual([-80, -120]);
    expect(renderer.autoClear).toBe(true);
    expect(renderer.autoClearColor).toBe(false);
    expect(renderer.autoClearDepth).toBe(false);
    expect(renderer.getRenderTarget()).toBeNull();
  });

  it('reuses an initialized host renderer across loads', async () => {
    vi.spyOn(renderer, 'hasInitialized').mockReturnValue(true);
    await graph.set(data());
    await graph.set(data());
    expect(renderer.init).not.toHaveBeenCalled();
  });

  it('skips renderer startup if disposed while loading the lazy module', async () => {
    vi.doMock('./webgpu.mjs', async (original) => {
      graph.dispose();
      return original();
    });
    try {
      await graph.set(data());
      expect(graph.ready).toBe(false);
      expect(renderer.init).not.toHaveBeenCalled();
    } finally {
      vi.doUnmock('./webgpu.mjs');
    }
  });

  it('disposes replaced resources, discards stale reads and leaves the renderer alive', async () => {
    await graph.set(data());
    const resources = [
      graph.points.geometry, graph.points.material, graph.links.material,
      graph.points.material.uniforms.textureAtlas.value, graph.userData.webgpu.hitTarget,
      graph.userData.webgpu.current.positions, graph.userData.webgpu.next.velocities,
      graph.userData.webgpu.passes.positions.material,
    ].map((resource) => vi.spyOn(resource, 'dispose'));
    renderer.readRenderTargetPixelsAsync.mockResolvedValue(new Float32Array([1, 2, 3, 1]));
    const stale = graph.intersectAsync(new Vector2(), new PerspectiveCamera());
    await graph.set({ nodes: [], links: [] });
    expect(await stale).toBeNull();
    graph.dispose();
    for (const spy of resources) expect(spy).toHaveBeenCalledOnce();
    expect(renderer.dispose).not.toHaveBeenCalled();
  });

  it('refreshes label textures and keeps live settings when labels change', async () => {
    const next = data();
    await graph.set(next);
    expect(graph.labels).toBeNull();
    next.nodes[0].label = 'Alpha';
    const labels = await graph.refreshLabels();
    expect(labels.material.isNodeMaterial).toBe(true);
    const uniforms = labels.material.uniforms;
    const disposed = vi.spyOn(uniforms.textureAtlas.value, 'dispose');
    labels.alignment = 'left';
    labels.offset = { x: 1, y: -1 };
    next.nodes[1].label = 'Beta';
    await graph.refreshLabels();
    expect(disposed).toHaveBeenCalledOnce();
    expect(uniforms.uLabelCount.value).toBe(2);
    expect(graph.labels.alignment).toBe('left');
    expect(graph.labels.offset.toArray()).toEqual([1, -1]);
    next.nodes.forEach((node) => { delete node.label; });
    await graph.refreshLabels();
    expect(graph.labels).toBeNull();
  });

  it('does not recreate resources when disposed during renderer startup', async () => {
    let finish;
    renderer.init.mockReturnValueOnce(new Promise((resolve) => { finish = resolve; }));
    const ready = vi.fn();
    const loading = graph.set(data(), ready);
    await vi.waitFor(() => expect(renderer.init).toHaveBeenCalledOnce());
    graph.dispose();
    finish();
    await loading;
    expect(ready).not.toHaveBeenCalled();
    expect(graph.children).toHaveLength(0);
    expect(renderer.render).not.toHaveBeenCalled();
  });

  it('propagates initialization failures and can retry with new data', async () => {
    const error = new Error('device unavailable');
    renderer.init.mockRejectedValueOnce(error);
    await expect(graph.set(data())).rejects.toBe(error);
    expect(graph.ready).toBe(false);
    await graph.set(data());
    expect(graph.ready).toBe(true);
  });
});
