import {
  FloatType, Mesh, NearestFilter, RendererUtils, RenderTarget,
  TSL, Vector2, Vector3, Vector4,
} from 'three/webgpu';
import { clamp } from './math.js';
import { pass, simulation } from './webgpu/simulation.js';
import { labelMaterial, linkMaterial, pointGeometry, pointMaterial } from './webgpu/materials.js';

const { ivec2, screenCoordinate, texture, textureLoad, uniform } = TSL;

function frame(size) {
  const target = () => new RenderTarget(size, size, {
    type: FloatType, minFilter: NearestFilter, magFilter: NearestFilter,
    depthBuffer: false, generateMipmaps: false,
  });
  return { positions: target(), velocities: target() };
}

function mesh(geometry, material) {
  const result = new Mesh(geometry, material);
  result.frustumCulled = false;
  return result;
}

export class WebGPUGraph {
  constructor(renderer, textures, uniforms) {
    this.renderer = renderer;
    this.textures = textures;
    this.uniforms = uniforms;
    this.size = uniforms.size.value;
    this.current = frame(this.size);
    this.next = frame(this.size);
    this.positions = texture(this.current.positions.texture);
    this.velocities = texture(this.current.velocities.texture);
    this.hitTarget = new RenderTarget(1, 1, { type: FloatType });
    this.hitViewport = new Vector4();
    this.hitSize = uniform(new Vector2());
    this.hitOffset = uniform(new Vector2());
    this.hitMaterial = null;
    this.state = {};
    this.u = {};
    for (const [key, source] of Object.entries(uniforms)) {
      // Read the public uniforms at draw time, even when simulation is paused.
      const read = typeof source.value === 'boolean'
        ? () => Number(source.value) : () => source.value;
      this.u[key] = uniform(read()).onObjectUpdate(read);
    }
  }

  init() {
    this.passes = simulation(this, this.textures);
    this.hitMaterial = pointMaterial(this);
    const input = textureLoad(this.textures.positions, ivec2(screenCoordinate));
    const copy = pass(input);
    try {
      this.withRenderer(() => {
        for (const name of ['positions', 'velocities']) {
          input.value = this.textures[name];
          this.renderer.setRenderTarget(this.current[name]);
          copy.render(this.renderer);
        }
      });
    } finally {
      copy.material.dispose();
      copy.dispose?.();
    }
  }

  withRenderer(draw) {
    const renderer = this.renderer;
    RendererUtils.resetRendererState(renderer, this.state);
    try {
      draw();
    } finally {
      RendererUtils.restoreRendererState(renderer, this.state);
    }
  }

  compute() {
    this.withRenderer(() => {
      for (const name of ['positions', 'velocities']) {
        this.renderer.setRenderTarget(this.next[name]);
        this.passes[name].render(this.renderer);
      }
    });
    [this.current, this.next] = [this.next, this.current];
    this.positions.value = this.current.positions.texture;
    this.velocities.value = this.current.velocities.texture;
  }

  createPoints({ geometry, atlas }) {
    return mesh(pointGeometry(geometry), pointMaterial(this, atlas));
  }

  createLinks(geometry, points) {
    // 'target' is a reserved identifier in WGSL.
    geometry.setAttribute('linkTarget', geometry.getAttribute('target'));
    geometry.deleteAttribute('target');
    return mesh(geometry, linkMaterial(this, points));
  }

  createLabelMaterial(result) {
    return labelMaterial(this, result);
  }

  readPixel(target, x, y) {
    // TSL uses top-left texel coordinates on both backends. Readback on
    // Three's WebGL fallback still uses the native bottom-left origin.
    if (this.renderer.backend.isWebGLBackend) y = target.height - 1 - y;
    return this.renderer.readRenderTargetPixelsAsync(target, x, y, 1, 1);
  }

  async readPosition(index) {
    const result = await this.readPixel(
      this.current.positions, index % this.size, Math.floor(index / this.size),
    );
    return new Vector3().fromArray(result);
  }

  async pick(pointer, camera, points) {
    const { renderer, hitTarget, hitMaterial } = this;
    // Pointers are canvas-relative. Convert to physical viewport pixels so
    // the 1x1 pass uses the same projection and radius as the visible quads.
    const buffer = renderer.getDrawingBufferSize(this.hitSize.value);
    const viewport = renderer.getViewport(this.hitViewport)
      .multiplyScalar(renderer.getPixelRatio()).floor();
    const { width, height } = viewport;
    const x = clamp(pointer.x, 0, 1) * buffer.x - viewport.x;
    const y = clamp(pointer.y, 0, 1) * buffer.y - viewport.y;
    if (!width || !height || x < 0 || x > width || y < 0 || y > height) return null;
    this.hitSize.value.set(width, height);
    this.hitOffset.value.set(2 * x - width, height - 2 * y);
    this.withRenderer(() => {
      renderer.setRenderTarget(hitTarget);
      renderer.setClearColor(0, 0);
      renderer.autoClear = false;
      renderer.clear(true, true, false);
      const previous = points.material;
      points.updateWorldMatrix(true, false);
      points.material = hitMaterial;
      try {
        renderer.render(points, camera);
      } finally {
        points.material = previous;
      }
    });
    const pixel = await this.readPixel(hitTarget, 0, 0);
    const index = Math.round(pixel[3]) - 1;
    return index < 0 ? null : { index, point: new Vector3().fromArray(pixel) };
  }

  dispose() {
    for (const name of ['positions', 'velocities']) {
      this.current[name].dispose();
      this.next[name].dispose();
      const quad = this.passes?.[name];
      quad?.material.dispose();
      quad?.dispose?.();
    }
    this.hitTarget.dispose();
    this.hitMaterial?.dispose();
  }
}
