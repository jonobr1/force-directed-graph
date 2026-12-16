import { NodeMaterial, QuadMesh, TSL } from 'three/webgpu';

const { Fn, If, Loop, int, ivec2, mix, screenCoordinate, textureLoad, vec3, vec4 } = TSL;

export function pass(fragmentNode) {
  const material = new NodeMaterial();
  material.depthTest = material.depthWrite = material.fog = false;
  material.fragmentNode = fragmentNode;
  return new QuadMesh(material);
}

// Both passes read the previous frame, matching GPUComputationRenderer's
// integration order. Integer texel loads work without float filtering support.
export function simulation({ positions, velocities, u, size }, textures) {
  const pixel = ivec2(screenCoordinate);
  const position = textureLoad(positions, pixel);
  const velocity = textureLoad(velocities, pixel).xyz;
  const step = velocity.mul(u.timeStep).mul(position.w.oneMinus());
  const nextPosition = pass(vec4(position.xyz.add(step), position.w));

  const nextVelocity = pass(Fn(() => {
    const coords = (i) => ivec2(i.mod(int(size)), i.div(int(size)));
    const index = (xy) => xy.y.mul(int(size)).add(xy.x);
    const projected = (xy) => textureLoad(positions, xy).xyz
      .add(textureLoad(velocities, xy).xyz);
    const dimensions = vec3(1, 1, u.is2D.oneMinus());
    const id = index(pixel);
    // Earlier TSL releases emit mixed int/float overloads for integer min/max.
    const bound = (fraction) => int(fraction.mul(u.uNodeAmount).ceil().clamp(0, u.uNodeAmount));
    const start = bound(u.uBeginning);
    const end = bound(u.uEnding);
    const active = (i) => i.greaterThanEqual(start).and(i.lessThan(end));
    const force = vec3(0).toVar();

    If(active(id), () => {
      const origin = position.xyz.add(velocity).toVar();
      const range = textureLoad(textures.linkRanges, pixel);
      // Each range contains exactly the incident edges for this node.
      Loop(int(range.y), ({ i }) => {
        const edge = textureLoad(textures.links, coords(int(range.x).add(i)));
        const source = ivec2(edge.xy.mul(size));
        const target = ivec2(edge.zw.mul(size));
        const other = index(source).equal(id).select(target, source);
        If(index(other).notEqual(id).and(active(index(other))), () => {
          const delta = projected(other).sub(origin).mul(dimensions);
          const distance = delta.length().max(1e-6);
          const spring = distance.sub(u.springLength).div(distance).mul(u.stiffness).mul(0.5);
          force.addAssign(delta.mul(spring));
        });
      });

      Loop({ start, end, type: 'int' }, ({ i }) => {
        // Exclude self explicitly. Reassociation of the two predicted
        // positions can turn roundoff into a large repulsive force.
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
