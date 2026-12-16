// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Group, PerspectiveCamera, Vector2 } from 'three';
import { ForceDirectedGraph } from './index.js';

let renderer;
let graph;
const pointer = new Vector2(0.25, 0.5);
const camera = new PerspectiveCamera();

beforeEach(async () => {
  vi.stubGlobal('Worker', undefined);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    measureText: () => ({ width: 100 }), fillText: vi.fn(),
  });
  renderer = {
    capabilities: { maxVertexTextures: 16 },
    xr: { enabled: false },
    shadowMap: { autoUpdate: false },
    getSize: (size) => size.set(320, 240),
    getRenderTarget: () => null,
    setRenderTarget: vi.fn(),
    getClearColor: (color) => color.set(0x123456),
    getClearAlpha: () => 0.5,
    setClearColor: vi.fn(),
    autoClear: false,
    clear: vi.fn(),
    render: vi.fn(),
    readRenderTargetPixels: vi.fn(),
  };
  graph = new ForceDirectedGraph(renderer);
  await graph.set({
    nodes: [{ id: 'a', x: -1, y: 2, z: 0, label: 'A' }],
    links: [],
  });
  renderer.render.mockClear();
});

afterEach(() => {
  graph.dispose();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('WebGL picking', () => {
  it('binds initial textures before the first update and draws only node IDs', async () => {
    const { hit, textures } = graph.userData;
    const positions = graph.getTexture('positions');
    for (const object of [graph.points, graph.links, graph.labels, hit]) {
      expect(object.material.uniforms.texturePositions.value).toBe(positions);
    }
    expect(graph.points.material.uniforms.textureTargetPositions.value).toBe(textures.targetPositions);
    const original = graph.points.material;
    renderer.render.mockImplementation((object) => {
      expect(object).toBe(graph.points);
      expect(object.material).toBe(hit.material);
    });
    renderer.readRenderTargetPixels.mockImplementation((target, x, y, w, h, buffer) => {
      buffer.set(target === hit.renderTarget ? [1, 0, 0, 255] : [-1, 2, 0, 0]);
    });
    const result = await graph.intersectAsync(pointer, camera);
    expect(result.data.id).toBe('a');
    expect(result.point.toArray()).toEqual([-1, 2, 0]);
    expect(graph.points.material).toBe(original);
    expect(graph.labels.visible).toBe(true);
    expect(renderer.render).toHaveBeenCalledOnce();
    expect(graph.getTexture('positions')).toBe(positions);
  });

  it('rejects invalid IDs without attempting to read an invalid position', async () => {
    renderer.readRenderTargetPixels.mockImplementation((target, x, y, w, h, buffer) => {
      buffer.set([2, 0, 0, 255]);
    });
    expect(await graph.intersectAsync(pointer, camera)).toBeNull();
    expect(renderer.readRenderTargetPixels).toHaveBeenCalledOnce();
  });

  it('respects hidden parents and restores host state even if rendering fails', () => {
    const group = new Group();
    group.add(graph);
    group.visible = false;
    expect(graph.intersect(pointer, camera)).toBeNull();
    expect(renderer.render).not.toHaveBeenCalled();
    group.visible = true;
    const original = graph.points.material;
    renderer.render.mockImplementation(() => { throw new Error('draw failed'); });
    expect(() => graph.intersect(pointer, camera)).toThrow('draw failed');
    expect(graph.points.material).toBe(original);
    expect(renderer.setRenderTarget).toHaveBeenLastCalledWith(null);
    expect(renderer.setClearColor).toHaveBeenLastCalledWith(expect.anything(), 0.5);
    expect(renderer.autoClear).toBe(false);
  });
});
