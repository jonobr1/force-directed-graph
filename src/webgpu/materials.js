import {
  DoubleSide, Float32BufferAttribute, InstancedBufferAttribute,
  InstancedBufferGeometry, NodeMaterial, TSL,
} from 'three/webgpu';

const {
  Fn, If, attribute, cameraProjectionMatrix, ivec2, mix, modelViewMatrix,
  positionGeometry, screenDPR, smoothstep, viewportCoordinate, viewportSize,
  texture, textureLoad, uniform, uv, varying, vec2, vec3, vec4,
} = TSL;

function material(vertexNode, fragmentNode) {
  const result = new NodeMaterial();
  result.transparent = true;
  result.vertexNode = vertexNode;
  result.fragmentNode = fragmentNode;
  return result;
}

function center({ positions, size, u }, source) {
  const p = textureLoad(positions, ivec2(source.xy.mul(size)));
  const view = modelViewMatrix.mul(vec4(p.xy, p.z.mul(u.is2D.oneMinus()), 1));
  const id = source.z.sub(1);
  const visible = id.greaterThanEqual(u.uBeginning.mul(u.uNodeAmount))
    .and(id.lessThan(u.uEnding.mul(u.uNodeAmount)));
  return { position: p.xyz, view, clip: cameraProjectionMatrix.mul(view), visible };
}

function scale(u, distance) {
  return mix(1, u.frustumSize.div(distance.max(0.001)), u.sizeAttenuation);
}

function diameter(u, view, size = attribute('pointSize', 'float')) {
  return u.nodeRadius.mul(u.nodeScale).mul(size)
    .mul(scale(u, view.z.negate()));
}

function circleCoverage(r) {
  return smoothstep(r.fwidth().oneMinus(), 1, r).oneMinus();
}

// Custom vertex nodes displace the original geometry. Use the displaced
// view-space Z for both passes when Three uses a logarithmic depth buffer.
function logDepth(viewZ) {
  return Fn(({ camera }) => {
    const convert = camera.isPerspectiveCamera
      ? TSL.viewZToLogarithmicDepth : TSL.viewZToOrthographicDepth;
    return convert(viewZ, TSL.cameraNear, TSL.cameraFar);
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
  return visible.select(vec4(clip.xy.add(offset), clip.zw), vec4(0, 0, 2, 1));
}

function tint(color, inherit, base = attribute('color', 'vec3')) {
  return color.mul(mix(vec3(1), base, inherit));
}

// WebGPU point primitives are one pixel wide. Use one instanced quad per
// node and keep the original per-node color attribute available for edits.
export function pointGeometry(parsed) {
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute([
    -1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0,
  ], 3));
  geometry.setIndex([0, 1, 2, 2, 1, 3]);
  geometry.instanceCount = parsed.attributes.position.count;
  for (const [key, value] of Object.entries(parsed.attributes)) {
    geometry.setAttribute(key === 'position' ? 'source' : key,
      new InstancedBufferAttribute(value.array, value.itemSize));
  }
  return geometry;
}

export function pointMaterial(graph, atlas) {
  const { u } = graph;
  const source = attribute('source', 'vec3');
  const { position, clip, view, visible } = center(graph, source);
  const corner = positionGeometry.xy;
  const r = varying(corner).length();

  if (!atlas) {
    // Zoom the requested pixel to fill a 1x1 float target. Return the local
    // position and one-based id together so both describe the picked frame.
    const pixel = clip.xy.mul(graph.hitSize).sub(graph.hitOffset.mul(clip.w));
    const offset = corner.mul(diameter(u, view)).mul(clip.w);
    const vertex = visible.select(vec4(pixel.add(offset), clip.zw), vec4(0, 0, 2, 1));
    const hit = material(vertex, Fn(() => {
      r.greaterThan(1).discard();
      return varying(vec4(position, source.z));
    })());
    if (graph.renderer.logarithmicDepthBuffer) hit.depthNode = logDepth(varying(view.z));
    hit.transparent = hit.fog = false;
    return hit;
  }

  const vertex = billboard(clip, corner.mul(diameter(u, view)).mul(0.5), visible);
  const result = material(vertex, Fn(() => {
    let alpha = circleCoverage(r);
    let color = tint(u.pointColor, u.pointsInheritColor);
    if (atlas.map.length) {
      const key = attribute('imageKey', 'float');
      const image = texture(atlas, atlasUV(atlas, key.round(), varying(corner)));
      const useImage = key.greaterThanEqual(0);
      color = color.mul(useImage.select(image.rgb, vec3(1)));
      alpha = useImage.select(image.a, alpha);
    }
    alpha = alpha.mul(u.opacity);
    alpha.lessThanEqual(0).discard();
    return vec4(color, alpha);
  })());
  if (graph.renderer.logarithmicDepthBuffer) result.depthNode = logDepth(varying(view.z));
  result.uniforms = { textureAtlas: { value: atlas } };
  return result;
}

function endpointCoverage(atlas, delta, radius, key) {
  return Fn(() => {
    const local = delta.div(radius.max(0.0001));
    const inside = radius.greaterThan(0).and(local.x.abs().max(local.y.abs()).lessThanEqual(1));
    const alpha = circleCoverage(local.length()).toVar();
    if (atlas.map.length) {
      // Explicit gradients allow sampling only inside an image, at the
      // same mip level as the sprite even on a narrow or diagonal link.
      If(inside.and(key.greaterThanEqual(0)), () => {
        const step = radius.mul(atlas.dimensions * 2).reciprocal();
        const image = texture(atlas, atlasUV(atlas, key.round(), local))
          .grad(vec2(step, 0), vec2(0, step.negate()));
        alpha.assign(image.a);
      });
    }
    return inside.select(alpha, 0);
  })();
}

export function linkMaterial(graph, points) {
  const { u } = graph;
  const a = center(graph, attribute('source', 'vec3'));
  const b = center(graph, attribute('linkTarget', 'vec3'));
  const toScreen = (clip) => clip.xy.div(clip.w).mul(0.5).add(0.5).mul(viewportSize);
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
  const clip = mix(a.clip, b.clip, edgeT);
  const offset = dir.mul(corner.x).add(normal.mul(corner.y)).mul(radius.add(1));
  const vertex = billboard(clip, offset, a.visible.and(b.visible));

  const atlas = points.material.uniforms.textureAtlas.value;
  const endpoints = attribute('endpoints', 'vec4');
  const enabled = uniform(1).onObjectUpdate(({ camera }) =>
    Number(points.visible && points.material.visible && points.layers.test(camera.layers)));
  const { reversedDepthBuffer: reverse, logarithmicDepthBuffer: logarithmic } = graph.renderer;
  const depth = (zw) => {
    const ndc = zw.x.div(zw.y);
    return graph.renderer.backend.isWebGLBackend && !reverse ? ndc.mul(0.5).add(0.5) : ndc;
  };
  // Pack interpolants so images, fog and logarithmic depth fit within
  // WebGPU's inter-stage variable limit even on the WebGL 2 fallback.
  const centers = varying(vec4(start, end));
  const segment = varying(vec4(dir, length, radius));
  const local = vec2(viewportCoordinate.x, viewportSize.y.sub(viewportCoordinate.y));
  const p = local.sub(centers.xy);
  function endpoint(node, delta, size, key) {
    const z = depth(node.clip.zw);
    const visible = z.greaterThanEqual(0).and(z.lessThanEqual(1)).and(node.clip.w.greaterThan(0));
    const r = diameter(u, node.view, size).mul(0.5).mul(enabled);
    const style = varying(vec3(visible.select(r, 0), key, logarithmic ? node.view.z : z));
    const coverage = endpointCoverage(atlas, delta, style.x, style.y);
    // Keep about two 24-bit depth steps of rounding tolerance local to the
    // attached link. Never move the point relative to unrelated geometry.
    const pointDepth = logarithmic ? logDepth(style.z) : style.z;
    const behind = pointDepth.add(reverse ? -1.2e-7 : 1.2e-7).clamp();
    return { alpha: coverage.mul(u.opacity), depth: behind };
  }
  const source = endpoint(a, p, endpoints.x, endpoints.z);
  const target = endpoint(b, local.sub(centers.zw), endpoints.y, endpoints.w);

  const result = material(vertex, Fn(() => {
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
    const gradient = mix(attribute('sourceColor', 'vec3'), attribute('targetColor', 'vec3'), t);
    return vec4(tint(u.linkColor, u.linksInheritColor, gradient), alpha);
  })());
  // Keep partially covered pixels behind their own points. The point pass
  // blends them once. Uncovered pixels retain the interpolated link depth.
  // On the GL fallback, reconstructing the [0,1] depth from interpolated
  // clip coordinates can move a coplanar link in front by one depth unit.
  let linkDepth = graph.renderer.backend.isWebGLBackend
    ? TSL.expression('gl_FragCoord.z', 'float') : depth(varying(clip.zw));
  if (logarithmic) linkDepth = logDepth(varying(mix(a.view.z, b.view.z, edgeT)));
  for (const node of [source, target]) {
    const behind = reverse ? linkDepth.min(node.depth) : linkDepth.max(node.depth);
    linkDepth = node.alpha.greaterThan(0).select(behind, linkDepth);
  }
  result.depthNode = linkDepth;
  result.side = DoubleSide;
  result.forceSinglePass = true;
  return result;
}

export function labelMaterial(graph, { texture: atlas, entries }) {
  const { u } = graph;
  const { clip, view, visible } = center(graph, attribute('source', 'vec3'));
  const count = uniform(entries.length);
  const quota = u.obscurity.oneMinus().mul(count).add(0.5).floor();
  // The GLSL label shader discards fragments above 50% fog. A billboard
  // has constant view depth, so reject it once in the vertex shader.
  const fogLimit = uniform(0).onObjectUpdate(({ scene, material, camera }) => {
    const fog = scene.fog;
    if (!material.fog || scene.fogNode || !fog) return camera.far;
    if (fog.isFog) return (fog.near + fog.far) * 0.5;
    if (fog.isFogExp2 && fog.density) return Math.sqrt(Math.LN2) / Math.abs(fog.density);
    return camera.far;
  });
  const depth = view.z.negate();
  const show = visible.and(attribute('selectionRank', 'float').lessThan(quota))
    .and(depth.greaterThan(u.labelNear)).and(depth.lessThanEqual(fogLimit));
  const height = diameter(u, view).mul(u.labelFontSize).mul(0.1);
  const corner = positionGeometry.xy.mul(0.5);
  const offset = vec2(
    corner.x.add(u.labelAlignment.mul(0.5)).mul(attribute('aspectRatio', 'float')),
    corner.y.add(u.labelBaseline),
  ).add(u.labelOffset).mul(height);
  const region = attribute('labelUV', 'vec4');
  const image = texture(atlas, varying(region.xy.add(uv().mul(region.zw))));
  const result = material(billboard(clip, offset, show), Fn(() => {
    const alpha = image.a.mul(u.opacity);
    alpha.lessThanEqual(0).discard();
    return vec4(tint(u.labelColor, u.labelsInheritColor).mul(image.rgb), alpha);
  })());
  result.depthTest = result.depthWrite = false;
  // Labels.replaceData and the public label setters update these bindings.
  result.uniforms = { ...graph.uniforms, textureAtlas: image, uLabelCount: count };
  return result;
}
