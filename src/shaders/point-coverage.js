// Point sprites and link endpoints must agree on the antialiased edge and
// the top-left origin of each image in the atlas.
export const pointCoverage = `
  float circleCoverage( vec2 local ) {
    float r = length( local );
    return 1.0 - smoothstep( 1.0 - fwidth( r ), 1.0, r );
  }
`;

export const atlasUV = `
  vec2 atlasUV( float key, vec2 coord ) {
    vec2 cell = vec2( mod( key, imageDimensions ), floor( key / imageDimensions ) );
    return ( cell + coord ) / imageDimensions;
  }
`;
