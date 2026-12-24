// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { PerspectiveCamera } from 'three';
import { ForceDirectedGraph } from './index.js';
import { Links } from './links.js';
import { Points } from './points.js';

describe('link endpoints', () => {
  it('packs sizes and atlas keys by resolved node index, including repeated images', async () => {
    const points = await Points.parse(4, { nodes: [
      { size: 0.5, image: 'first.png' },
      {},
      { size: 3, image: 'second.png' },
      { size: 2, image: 'first.png' },
    ] });
    const geometry = await Links.parse(points, { links: [
      { sourceIndex: 2, targetIndex: 0 },
      { sourceIndex: 1, targetIndex: 3 },
      { sourceIndex: 3, targetIndex: 3 },
    ] });
    const endpoints = geometry.getAttribute('endpoints');
    expect(endpoints.isInstancedBufferAttribute).toBe(true);
    expect(endpoints.itemSize).toBe(4);
    expect([...endpoints.array]).toEqual([3, 0.5, 1, 0, 1, 2, -1, 0, 2, 2, 0, 0]);
    geometry.dispose();
    points.geometry.dispose();
    points.atlas.dispose();
  });

  it('uses live point visibility, viewport and scale without owning a second atlas', async () => {
    const graph = new ForceDirectedGraph({});
    const parsed = await Points.parse(2, { nodes: [{ image: 'a.png' }, {}] });
    const points = new Points(parsed, graph.uniforms);
    const geometry = await Links.parse(parsed, { links: [{ sourceIndex: 0, targetIndex: 1 }] });
    const links = new Links(geometry, graph.uniforms, points);
    graph.add(points, links);
    const camera = new PerspectiveCamera();
    const gl = { ALIASED_POINT_SIZE_RANGE: 1, getParameter: vi.fn(() => [1, 511]) };
    const renderer = {
      getContext: () => gl,
      getCurrentViewport: v => v.set(10, 20, 320, 240),
      getPixelRatio: () => 2,
    };
    const u = links.material.uniforms;
    const draw = () => links.onBeforeRender(renderer, null, camera);
    const dispose = vi.spyOn(parsed.atlas, 'dispose');
    draw();
    expect(u.pointAtlas.value).toBe(parsed.atlas);
    expect(u.clipEndpoints.value).toBe(true);
    expect(u.viewport.value.toArray()).toEqual([10, 20, 320, 240]);
    expect(u.pointSizeRange.value.toArray()).toEqual([1, 511]);
    graph.nodeScale = 10;
    graph.nodeRadius = 3;
    expect(u.nodeScale.value).toBe(10);
    expect(u.nodeRadius.value).toBe(3);
    points.visible = false;
    draw();
    expect(u.clipEndpoints.value).toBe(false);
    points.visible = true;
    camera.layers.set(1);
    draw();
    expect(u.clipEndpoints.value).toBe(false);
    expect(gl.getParameter).toHaveBeenCalledOnce();
    graph.dispose();
    expect(dispose).toHaveBeenCalledOnce();
  });
});
