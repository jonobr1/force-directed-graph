// src/webgpu.mjs
import {
  FloatType,
  Mesh,
  NearestFilter,
  RendererUtils,
  RenderTarget,
  TSL as TSL3,
  Vector2,
  Vector3,
  Vector4
} from "three/webgpu";

// src/math.js
function clamp(x, min, max) {
  return Math.min(Math.max(x, min), max);
}

// src/webgpu/simulation.js
import { NodeMaterial, QuadMesh, TSL } from "three/webgpu";
var { Fn, If, Loop, int, ivec2, mix, screenCoordinate, textureLoad, vec3, vec4 } = TSL;
function pass(fragmentNode) {
  const material2 = new NodeMaterial();
  material2.depthTest = material2.depthWrite = material2.fog = false;
  material2.fragmentNode = fragmentNode;
  return new QuadMesh(material2);
}
function simulation({ positions, velocities, u, size }, textures) {
  const pixel = ivec2(screenCoordinate);
  const position = textureLoad(positions, pixel);
  const velocity = textureLoad(velocities, pixel).xyz;
  const step = velocity.mul(u.timeStep).mul(position.w.oneMinus());
  const nextPosition = pass(vec4(position.xyz.add(step), position.w));
  const nextVelocity = pass(Fn(() => {
    const coords = (i) => ivec2(i.mod(int(size)), i.div(int(size)));
    const index = (xy) => xy.y.mul(int(size)).add(xy.x);
    const projected = (xy) => textureLoad(positions, xy).xyz.add(textureLoad(velocities, xy).xyz);
    const dimensions = vec3(1, 1, u.is2D.oneMinus());
    const id = index(pixel);
    const bound = (fraction) => int(fraction.mul(u.uNodeAmount).ceil().clamp(0, u.uNodeAmount));
    const start = bound(u.uBeginning);
    const end = bound(u.uEnding);
    const active = (i) => i.greaterThanEqual(start).and(i.lessThan(end));
    const force = vec3(0).toVar();
    If(active(id), () => {
      const origin = position.xyz.add(velocity).toVar();
      const range = textureLoad(textures.linkRanges, pixel);
      Loop(int(range.y), ({ i }) => {
        const edge = textureLoad(textures.links, coords(int(range.x).add(i)));
        const source = ivec2(edge.xy.mul(size));
        const target2 = ivec2(edge.zw.mul(size));
        const other = index(source).equal(id).select(target2, source);
        If(index(other).notEqual(id).and(active(index(other))), () => {
          const delta = projected(other).sub(origin).mul(dimensions);
          const distance = delta.length().max(1e-6);
          const spring = distance.sub(u.springLength).div(distance).mul(u.stiffness).mul(0.5);
          force.addAssign(delta.mul(spring));
        });
      });
      Loop({ start, end, type: "int" }, ({ i }) => {
        If(i.notEqual(id), () => {
          const delta = projected(coords(i)).sub(origin).mul(dimensions);
          force.addAssign(delta.mul(u.repulsion.div(delta.dot(delta).max(1e-12))));
        });
      });
      const target = textureLoad(textures.targetPositions, pixel);
      const anchor = mix(vec3(0), target.xyz, u.pinStrength.mul(target.w));
      force.addAssign(anchor.sub(position.xyz).mul(u.gravity).mul(0.1));
    });
    const result = velocity.add(force.mul(u.timeStep)).mul(u.damping).mul(u.alpha);
    return vec4(result.clamp(u.maxSpeed.negate(), u.maxSpeed).mul(dimensions), 0);
  })());
  return { positions: nextPosition, velocities: nextVelocity };
}

// src/webgpu/materials.js
import {
  DoubleSide,
  Float32BufferAttribute,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  NodeMaterial as NodeMaterial2,
  TSL as TSL2
} from "three/webgpu";
var {
  Fn: Fn2,
  If: If2,
  attribute,
  cameraProjectionMatrix,
  ivec2: ivec22,
  mix: mix2,
  modelViewMatrix,
  positionGeometry,
  screenDPR,
  smoothstep,
  viewportCoordinate,
  viewportSize,
  texture,
  textureLoad: textureLoad2,
  uniform,
  uv,
  varying,
  vec2,
  vec3: vec32,
  vec4: vec42
} = TSL2;
function material(vertexNode, fragmentNode) {
  const result = new NodeMaterial2();
  result.transparent = true;
  result.vertexNode = vertexNode;
  result.fragmentNode = fragmentNode;
  return result;
}
function center({ positions, size, u }, source) {
  const p = textureLoad2(positions, ivec22(source.xy.mul(size)));
  const view = modelViewMatrix.mul(vec42(p.xy, p.z.mul(u.is2D.oneMinus()), 1));
  const id = source.z.sub(1);
  const visible = id.greaterThanEqual(u.uBeginning.mul(u.uNodeAmount)).and(id.lessThan(u.uEnding.mul(u.uNodeAmount)));
  return { position: p.xyz, view, clip: cameraProjectionMatrix.mul(view), visible };
}
function scale(u, distance) {
  return mix2(1, u.frustumSize.div(distance.max(1e-3)), u.sizeAttenuation);
}
function diameter(u, view, size = attribute("pointSize", "float")) {
  return u.nodeRadius.mul(u.nodeScale).mul(size).mul(scale(u, view.z.negate()));
}
function circleCoverage(r) {
  return smoothstep(r.fwidth().oneMinus(), 1, r).oneMinus();
}
function logDepth(viewZ) {
  return Fn2(({ camera }) => {
    const convert = camera.isPerspectiveCamera ? TSL2.viewZToLogarithmicDepth : TSL2.viewZToOrthographicDepth;
    return convert(viewZ, TSL2.cameraNear, TSL2.cameraFar);
  })();
}
function atlasUV(atlas, key, local) {
  const dims = atlas.dimensions;
  const cell = vec2(key.mod(dims), key.div(dims).floor());
  const coord = local.mul(vec2(0.5, -0.5)).add(0.5);
  return cell.add(coord).div(dims);
}
function billboard(clip, pixels, visible) {
  const offset = pixels.mul(2).div(viewportSize).mul(clip.w);
  return visible.select(vec42(clip.xy.add(offset), clip.zw), vec42(0, 0, 2, 1));
}
function tint(color, inherit, base = attribute("color", "vec3")) {
  return color.mul(mix2(vec32(1), base, inherit));
}
function pointGeometry(parsed) {
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute([
    -1,
    -1,
    0,
    1,
    -1,
    0,
    -1,
    1,
    0,
    1,
    1,
    0
  ], 3));
  geometry.setIndex([0, 1, 2, 2, 1, 3]);
  geometry.instanceCount = parsed.attributes.position.count;
  for (const [key, value] of Object.entries(parsed.attributes)) {
    geometry.setAttribute(
      key === "position" ? "source" : key,
      new InstancedBufferAttribute(value.array, value.itemSize)
    );
  }
  return geometry;
}
function pointMaterial(graph, atlas) {
  const { u } = graph;
  const source = attribute("source", "vec3");
  const { position, clip, view, visible } = center(graph, source);
  const corner = positionGeometry.xy;
  const r = varying(corner).length();
  if (!atlas) {
    const pixel = clip.xy.mul(graph.hitSize).sub(graph.hitOffset.mul(clip.w));
    const offset = corner.mul(diameter(u, view)).mul(clip.w);
    const vertex2 = visible.select(vec42(pixel.add(offset), clip.zw), vec42(0, 0, 2, 1));
    const hit = material(vertex2, Fn2(() => {
      r.greaterThan(1).discard();
      return varying(vec42(position, source.z));
    })());
    if (graph.renderer.logarithmicDepthBuffer) hit.depthNode = logDepth(varying(view.z));
    hit.transparent = hit.fog = false;
    return hit;
  }
  const vertex = billboard(clip, corner.mul(diameter(u, view)).mul(0.5), visible);
  const result = material(vertex, Fn2(() => {
    let alpha = circleCoverage(r);
    let color = tint(u.pointColor, u.pointsInheritColor);
    if (atlas.map.length) {
      const key = attribute("imageKey", "float");
      const image = texture(atlas, atlasUV(atlas, key.round(), varying(corner)));
      const useImage = key.greaterThanEqual(0);
      color = color.mul(useImage.select(image.rgb, vec32(1)));
      alpha = useImage.select(image.a, alpha);
    }
    alpha = alpha.mul(u.opacity);
    alpha.lessThanEqual(0).discard();
    return vec42(color, alpha);
  })());
  if (graph.renderer.logarithmicDepthBuffer) result.depthNode = logDepth(varying(view.z));
  result.uniforms = { textureAtlas: { value: atlas } };
  return result;
}
function endpointCoverage(atlas, delta, radius, key) {
  return Fn2(() => {
    const local = delta.div(radius.max(1e-4));
    const inside = radius.greaterThan(0).and(local.x.abs().max(local.y.abs()).lessThanEqual(1));
    const alpha = circleCoverage(local.length()).toVar();
    if (atlas.map.length) {
      If2(inside.and(key.greaterThanEqual(0)), () => {
        const step = radius.mul(atlas.dimensions * 2).reciprocal();
        const image = texture(atlas, atlasUV(atlas, key.round(), local)).grad(vec2(step, 0), vec2(0, step.negate()));
        alpha.assign(image.a);
      });
    }
    return inside.select(alpha, 0);
  })();
}
function linkMaterial(graph, points) {
  const { u } = graph;
  const a = center(graph, attribute("source", "vec3"));
  const b = center(graph, attribute("linkTarget", "vec3"));
  const toScreen = (clip2) => clip2.xy.div(clip2.w).mul(0.5).add(0.5).mul(viewportSize);
  const start = toScreen(a.clip);
  const end = toScreen(b.clip);
  const delta = end.sub(start);
  const length = delta.length();
  const dir = length.greaterThan(0).select(delta.div(length), vec2(1, 0));
  const normal = vec2(dir.y.negate(), dir.x);
  const distance = a.view.z.add(b.view.z).mul(-0.5);
  const radius = u.linewidth.mul(screenDPR).mul(scale(u, distance)).mul(0.5).max(0.5);
  const corner = positionGeometry.xy;
  const edgeT = corner.x.mul(0.5).add(0.5);
  const clip = mix2(a.clip, b.clip, edgeT);
  const offset = dir.mul(corner.x).add(normal.mul(corner.y)).mul(radius.add(1));
  const vertex = billboard(clip, offset, a.visible.and(b.visible));
  const atlas = points.material.uniforms.textureAtlas.value;
  const endpoints = attribute("endpoints", "vec4");
  const enabled = uniform(1).onObjectUpdate(({ camera }) => Number(points.visible && points.material.visible && points.layers.test(camera.layers)));
  const { reversedDepthBuffer: reverse, logarithmicDepthBuffer: logarithmic } = graph.renderer;
  const depth = (zw) => {
    const ndc = zw.x.div(zw.y);
    return graph.renderer.backend.isWebGLBackend && !reverse ? ndc.mul(0.5).add(0.5) : ndc;
  };
  const centers = varying(vec42(start, end));
  const segment = varying(vec42(dir, length, radius));
  const local = vec2(viewportCoordinate.x, viewportSize.y.sub(viewportCoordinate.y));
  const p = local.sub(centers.xy);
  function endpoint(node, delta2, size, key) {
    const z = depth(node.clip.zw);
    const visible = z.greaterThanEqual(0).and(z.lessThanEqual(1)).and(node.clip.w.greaterThan(0));
    const r = diameter(u, node.view, size).mul(0.5).mul(enabled);
    const style = varying(vec32(visible.select(r, 0), key, logarithmic ? node.view.z : z));
    const coverage = endpointCoverage(atlas, delta2, style.x, style.y);
    const pointDepth = logarithmic ? logDepth(style.z) : style.z;
    const behind = pointDepth.add(reverse ? -12e-8 : 12e-8).clamp();
    return { alpha: coverage.mul(u.opacity), depth: behind };
  }
  const source = endpoint(a, p, endpoints.x, endpoints.z);
  const target = endpoint(b, local.sub(centers.zw), endpoints.y, endpoints.w);
  const result = material(vertex, Fn2(() => {
    source.alpha.max(target.alpha).greaterThanEqual(1).discard();
    const along = p.dot(segment.xy);
    const across = p.dot(vec2(segment.y.negate(), segment.x)).abs();
    const len = segment.z;
    const width = segment.w;
    const outside = along.sub(len.mul(0.5)).abs().sub(len.mul(0.5));
    const round = vec2(outside.max(0), across).length().sub(width);
    const extra = u.linecap.greaterThan(1.5).select(width, 0);
    const box = vec2(outside.sub(extra), across.sub(width));
    const rect = box.max(0).length().add(box.x.max(box.y).min(0));
    const d = u.linecap.lessThan(0.5).or(len.equal(0)).select(round, rect);
    const alpha = smoothstep(0, 1, d).oneMinus().mul(u.opacity);
    alpha.lessThanEqual(0).discard();
    const t = along.div(len.max(1e-6)).clamp();
    const gradient = mix2(attribute("sourceColor", "vec3"), attribute("targetColor", "vec3"), t);
    return vec42(tint(u.linkColor, u.linksInheritColor, gradient), alpha);
  })());
  let linkDepth = graph.renderer.backend.isWebGLBackend ? TSL2.expression("gl_FragCoord.z", "float") : depth(varying(clip.zw));
  if (logarithmic) linkDepth = logDepth(varying(mix2(a.view.z, b.view.z, edgeT)));
  for (const node of [source, target]) {
    const behind = reverse ? linkDepth.min(node.depth) : linkDepth.max(node.depth);
    linkDepth = node.alpha.greaterThan(0).select(behind, linkDepth);
  }
  result.depthNode = linkDepth;
  result.side = DoubleSide;
  result.forceSinglePass = true;
  return result;
}
function labelMaterial(graph, { texture: atlas, entries }) {
  const { u } = graph;
  const { clip, view, visible } = center(graph, attribute("source", "vec3"));
  const count = uniform(entries.length);
  const quota = u.obscurity.oneMinus().mul(count).add(0.5).floor();
  const fogLimit = uniform(0).onObjectUpdate(({ scene, material: material2, camera }) => {
    const fog = scene.fog;
    if (!material2.fog || scene.fogNode || !fog) return camera.far;
    if (fog.isFog) return (fog.near + fog.far) * 0.5;
    if (fog.isFogExp2 && fog.density) return Math.sqrt(Math.LN2) / Math.abs(fog.density);
    return camera.far;
  });
  const depth = view.z.negate();
  const show = visible.and(attribute("selectionRank", "float").lessThan(quota)).and(depth.greaterThan(u.labelNear)).and(depth.lessThanEqual(fogLimit));
  const height = diameter(u, view).mul(u.labelFontSize).mul(0.1);
  const corner = positionGeometry.xy.mul(0.5);
  const offset = vec2(
    corner.x.add(u.labelAlignment.mul(0.5)).mul(attribute("aspectRatio", "float")),
    corner.y.add(u.labelBaseline)
  ).add(u.labelOffset).mul(height);
  const region = attribute("labelUV", "vec4");
  const image = texture(atlas, varying(region.xy.add(uv().mul(region.zw))));
  const result = material(billboard(clip, offset, show), Fn2(() => {
    const alpha = image.a.mul(u.opacity);
    alpha.lessThanEqual(0).discard();
    return vec42(tint(u.labelColor, u.labelsInheritColor).mul(image.rgb), alpha);
  })());
  result.depthTest = result.depthWrite = false;
  result.uniforms = { ...graph.uniforms, textureAtlas: image, uLabelCount: count };
  return result;
}

// src/webgpu.mjs
var { ivec2: ivec23, screenCoordinate: screenCoordinate2, texture: texture2, textureLoad: textureLoad3, uniform: uniform2 } = TSL3;
function frame(size) {
  const target = () => new RenderTarget(size, size, {
    type: FloatType,
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    depthBuffer: false,
    generateMipmaps: false
  });
  return { positions: target(), velocities: target() };
}
function mesh(geometry, material2) {
  const result = new Mesh(geometry, material2);
  result.frustumCulled = false;
  return result;
}
var WebGPUGraph = class {
  constructor(renderer, textures, uniforms) {
    this.renderer = renderer;
    this.textures = textures;
    this.uniforms = uniforms;
    this.size = uniforms.size.value;
    this.current = frame(this.size);
    this.next = frame(this.size);
    this.positions = texture2(this.current.positions.texture);
    this.velocities = texture2(this.current.velocities.texture);
    this.hitTarget = new RenderTarget(1, 1, { type: FloatType });
    this.hitViewport = new Vector4();
    this.hitSize = uniform2(new Vector2());
    this.hitOffset = uniform2(new Vector2());
    this.hitMaterial = null;
    this.state = {};
    this.u = {};
    for (const [key, source] of Object.entries(uniforms)) {
      const read = typeof source.value === "boolean" ? () => Number(source.value) : () => source.value;
      this.u[key] = uniform2(read()).onObjectUpdate(read);
    }
  }
  init() {
    this.passes = simulation(this, this.textures);
    this.hitMaterial = pointMaterial(this);
    const input = textureLoad3(this.textures.positions, ivec23(screenCoordinate2));
    const copy = pass(input);
    try {
      this.withRenderer(() => {
        for (const name of ["positions", "velocities"]) {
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
      for (const name of ["positions", "velocities"]) {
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
    geometry.setAttribute("linkTarget", geometry.getAttribute("target"));
    geometry.deleteAttribute("target");
    return mesh(geometry, linkMaterial(this, points));
  }
  createLabelMaterial(result) {
    return labelMaterial(this, result);
  }
  readPixel(target, x, y) {
    if (this.renderer.backend.isWebGLBackend) y = target.height - 1 - y;
    return this.renderer.readRenderTargetPixelsAsync(target, x, y, 1, 1);
  }
  async readPosition(index) {
    const result = await this.readPixel(
      this.current.positions,
      index % this.size,
      Math.floor(index / this.size)
    );
    return new Vector3().fromArray(result);
  }
  async pick(pointer, camera, points) {
    const { renderer, hitTarget, hitMaterial } = this;
    const buffer = renderer.getDrawingBufferSize(this.hitSize.value);
    const viewport = renderer.getViewport(this.hitViewport).multiplyScalar(renderer.getPixelRatio()).floor();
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
    for (const name of ["positions", "velocities"]) {
      this.current[name].dispose();
      this.next[name].dispose();
      const quad = this.passes?.[name];
      quad?.material.dispose();
      quad?.dispose?.();
    }
    this.hitTarget.dispose();
    this.hitMaterial?.dispose();
  }
};
export {
  WebGPUGraph
};
