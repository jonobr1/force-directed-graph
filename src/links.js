import {
  BufferAttribute,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  ShaderMaterial,
  UniformsLib,
  Vector2,
  Vector4,
} from 'three';
import { each } from './math.js';
import shader from './shaders/links.js';

const vertices = new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]);

const indices = [0, 1, 2, 2, 1, 3];

class Links extends Mesh {
  constructor(geometry, uniforms, points) {
    const atlas = points?.material.uniforms.textureAtlas.value;
    const material = new ShaderMaterial({
      uniforms: {
        ...UniformsLib['fog'],
        ...{
          frustumSize: uniforms.frustumSize,
          is2D: uniforms.is2D,
          inheritColors: uniforms.linksInheritColor,
          linecap: uniforms.linecap,
          linewidth: uniforms.linewidth,
          opacity: uniforms.opacity,
          pixelRatio: { value: 1 },
          viewport: { value: new Vector4() },
          pointSizeRange: { value: new Vector2() },
          nodeScale: uniforms.nodeScale,
          nodeRadius: uniforms.nodeRadius,
          clipEndpoints: { value: false },
          // The points own the atlas and dispose it with the graph.
          pointAtlas: { value: atlas },
          imageDimensions: { value: atlas?.dimensions ?? 1 },
          sizeAttenuation: uniforms.sizeAttenuation,
          texturePositions: { value: null },
          uColor: uniforms.linkColor,
          uBeginning: uniforms.uBeginning,
          uEnding: uniforms.uEnding,
          uNodeAmount: uniforms.uNodeAmount,
        },
      },
      defines: atlas?.map.length ? { HAS_POINT_IMAGES: 1 } : {},
      vertexShader: shader.vertexShader,
      fragmentShader: shader.fragmentShader,
      transparent: true,
      fog: true,
      side: DoubleSide,
    });

    super(geometry, material);
    this.frustumCulled = false;
    this.onBeforeRender = (renderer, scene, camera) => {
      const u = material.uniforms;
      renderer.getCurrentViewport(u.viewport.value);
      u.pixelRatio.value = renderer.getPixelRatio();
      u.clipEndpoints.value = !!points?.visible && points.material.visible &&
        points.layers.test(camera.layers);
      if (!u.pointSizeRange.value.y) {
        const gl = renderer.getContext();
        u.pointSizeRange.value.fromArray(gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE));
      }
    };
  }

  static parse(points, data) {
    const geometry = new InstancedBufferGeometry();
    const sources = [];
    const targets = [];
    const sourceColors = [];
    const targetColors = [];
    const endpoints = new Float32Array(data.links.length * 4);

    const v = points.geometry.attributes.position.array;
    const c = points.geometry.attributes.color.array;
    const sizes = points.geometry.attributes.pointSize.array;
    const images = points.geometry.attributes.imageKey.array;

    geometry.setAttribute('position', new BufferAttribute(vertices, 3));
    geometry.setIndex(indices);

    return each(data.links, (_, i) => {
      const link = data.links[i];

      const sourceIndex = 3 * link.sourceIndex;
      const targetIndex = 3 * link.targetIndex;
      // Keep the point shader's per-node attributes together in one instance slot.
      endpoints[4 * i] = sizes[link.sourceIndex];
      endpoints[4 * i + 1] = sizes[link.targetIndex];
      endpoints[4 * i + 2] = images[link.sourceIndex];
      endpoints[4 * i + 3] = images[link.targetIndex];

      sources.push(v[sourceIndex + 0], v[sourceIndex + 1], v[sourceIndex + 2]);
      targets.push(v[targetIndex + 0], v[targetIndex + 1], v[targetIndex + 2]);
      sourceColors.push(
        c[sourceIndex + 0],
        c[sourceIndex + 1],
        c[sourceIndex + 2],
      );
      targetColors.push(
        c[targetIndex + 0],
        c[targetIndex + 1],
        c[targetIndex + 2],
      );
    }).then(() => {
      geometry.setAttribute('endpoints', new InstancedBufferAttribute(endpoints, 4));
      geometry.setAttribute(
        'source',
        new InstancedBufferAttribute(new Float32Array(sources), 3),
      );
      geometry.setAttribute(
        'target',
        new InstancedBufferAttribute(new Float32Array(targets), 3),
      );
      geometry.setAttribute(
        'sourceColor',
        new InstancedBufferAttribute(new Float32Array(sourceColors), 3),
      );
      geometry.setAttribute(
        'targetColor',
        new InstancedBufferAttribute(new Float32Array(targetColors), 3),
      );
      geometry.instanceCount = data.links.length;

      return geometry;
    });
  }
}

export { Links };
