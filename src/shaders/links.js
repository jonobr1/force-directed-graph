import { pointCoverage, atlasUV } from './point-coverage.js';

const links = {
  vertexShader: `
    #include <fog_pars_vertex>

    uniform float frustumSize;
    uniform float is2D;
    uniform float linewidth;
    uniform float pixelRatio;
    uniform float sizeAttenuation;
    uniform float uBeginning;
    uniform float uEnding;
    uniform float uNodeAmount;
    uniform vec4 viewport;
    uniform vec2 pointSizeRange;
    uniform float nodeScale;
    uniform float nodeRadius;
    uniform bool clipEndpoints;
    uniform sampler2D texturePositions;

    attribute vec3 source;
    attribute vec3 target;
    attribute vec3 sourceColor;
    attribute vec3 targetColor;
    attribute vec4 endpoints;

    varying vec2 vSource;
    varying vec2 vTarget;
    varying vec3 vSourceColor;
    varying vec3 vTargetColor;
    varying float vHalfWidth;
    varying float inRange;
    varying vec2 vRadii;
    varying vec2 vDepths;
    varying vec2 vImageKeys;

    float pointRadius( vec4 clip, float viewZ, float size ) {
      // WebGL clips a point primitive by its center, then clamps its diameter.
      if ( !clipEndpoints || any( greaterThan( abs( clip.xyz ), vec3( clip.w ) ) ) ) return 0.0;
      float diameter = nodeRadius * size * nodeScale * mix( 1.0, frustumSize / -viewZ, sizeAttenuation );
      return 0.5 * clamp( diameter, pointSizeRange.x, pointSizeRange.y );
    }

    void main() {

      float sourceIndex    = source.z - 1.0;
      float targetIndex    = target.z - 1.0;
      float rangeStart     = uBeginning * uNodeAmount;
      float rangeEnd       = uEnding * uNodeAmount;
      float sourceInRange  = step( rangeStart, sourceIndex ) * ( 1.0 - step( rangeEnd, sourceIndex ) );
      float targetInRange  = step( rangeStart, targetIndex ) * ( 1.0 - step( rangeEnd, targetIndex ) );

      vec3 sourcePosition = texture2D( texturePositions, source.xy ).xyz;
      vec3 targetPosition = texture2D( texturePositions, target.xy ).xyz;
      sourcePosition.z *= 1.0 - is2D;
      targetPosition.z *= 1.0 - is2D;

      vec4 sourceModelView = modelViewMatrix * vec4( sourcePosition, 1.0 );
      vec4 targetModelView = modelViewMatrix * vec4( targetPosition, 1.0 );
      vec4 sourceClip = projectionMatrix * sourceModelView;
      vec4 targetClip = projectionMatrix * targetModelView;

      vec2 safeResolution = max( viewport.zw, vec2( 1.0 ) );
      vec2 sourceNdc = sourceClip.xy / sourceClip.w;
      vec2 targetNdc = targetClip.xy / targetClip.w;
      vec2 sourceScreen = ( sourceNdc * 0.5 + 0.5 ) * safeResolution;
      vec2 targetScreen = ( targetNdc * 0.5 + 0.5 ) * safeResolution;
      vec2 delta = targetScreen - sourceScreen;

      float segmentLength = length( delta );
      vec2 tangent = segmentLength > 0.0 ? delta / segmentLength : vec2( 1.0, 0.0 );
      vec2 normal = vec2( - tangent.y, tangent.x );

      float centerViewZ = 0.5 * ( sourceModelView.z + targetModelView.z );
      float widthScale = mix(
        1.0,
        frustumSize / max( -centerViewZ, 0.0001 ),
        sizeAttenuation
      );
      float halfWidth = max( 0.5 * linewidth * pixelRatio * widthScale, 0.5 );
      float expansion = halfWidth + 1.0;
      float edgeT = position.x * 0.5 + 0.5;

      vec2 base = mix( sourceScreen, targetScreen, edgeT );
      vec2 screen = base + tangent * position.x * expansion + normal * position.y * expansion;
      vec2 ndc = ( screen / safeResolution ) * 2.0 - 1.0;

      float clipW = mix( sourceClip.w, targetClip.w, edgeT );
      float clipZ = mix( sourceClip.z, targetClip.z, edgeT );
      gl_Position = vec4( ndc * clipW, clipZ, clipW );

      vec4 mvPosition = mix( sourceModelView, targetModelView, edgeT );
      vSource = sourceScreen + viewport.xy;
      vTarget = targetScreen + viewport.xy;
      vRadii = vec2( pointRadius( sourceClip, sourceModelView.z, endpoints.x ),
                     pointRadius( targetClip, targetModelView.z, endpoints.y ) );
      vImageKeys = endpoints.zw;
      vDepths = vec2( sourceClip.z / sourceClip.w, targetClip.z / targetClip.w );
      #ifndef USE_REVERSED_DEPTH_BUFFER
        vDepths = vDepths * 0.5 + 0.5;
      #endif
      vSourceColor = sourceColor;
      vTargetColor = targetColor;
      vHalfWidth = halfWidth;
      inRange = sourceInRange * targetInRange;

      #include <fog_vertex>

    }
  `,
  fragmentShader: `
    #include <fog_pars_fragment>

    uniform float inheritColors;
    uniform float linecap;
    uniform vec3 uColor;
    uniform float opacity;

    varying vec2 vSource;
    varying vec2 vTarget;
    varying vec3 vSourceColor;
    varying vec3 vTargetColor;
    varying float vHalfWidth;
    varying float inRange;
    varying vec2 vRadii;
    varying vec2 vDepths;
    varying vec2 vImageKeys;

    ${pointCoverage}
    #ifdef HAS_POINT_IMAGES
      uniform sampler2D pointAtlas;
      uniform float imageDimensions;
      ${atlasUV}
    #endif

    float coverage( vec2 delta, float radius, float key ) {
      vec2 local = delta / max( radius, 0.0001 );
      float alpha = circleCoverage( local );
      if ( radius <= 0.0 || any( greaterThan( abs( local ), vec2( 1.0 ) ) ) ) return 0.0;
      #ifdef HAS_POINT_IMAGES
        if ( key >= 0.0 ) {
          vec2 coord = local * vec2( 0.5, -0.5 ) + 0.5;
          float stepUV = 0.5 / ( radius * imageDimensions );
          alpha = textureGrad( pointAtlas, atlasUV( round( key ), coord ),
                               vec2( stepUV, 0.0 ), vec2( 0.0, -stepUV ) ).a;
        }
      #endif
      return alpha * opacity;
    }

    float getSegmentT( vec2 point, vec2 start, vec2 end ) {

      vec2 segment = end - start;
      float lengthSquared = dot( segment, segment );

      if ( lengthSquared <= 0.0 ) {
        return 0.0;
      }

      return clamp( dot( point - start, segment ) / lengthSquared, 0.0, 1.0 );

    }

    float getCapsuleDistance( vec2 point, vec2 start, vec2 end, float radius ) {

      float t = getSegmentT( point, start, end );
      vec2 closest = mix( start, end, t );

      return length( point - closest ) - radius;

    }

    float getRectDistance( vec2 point, vec2 start, vec2 end, vec2 extent ) {

      vec2 segment = end - start;
      float segmentLength = length( segment );

      if ( segmentLength <= 0.0 ) {
        return length( point - start ) - extent.y;
      }

      vec2 tangent = segment / segmentLength;
      vec2 normal = vec2( - tangent.y, tangent.x );
      vec2 local = vec2(
        dot( point - start, tangent ) - 0.5 * segmentLength,
        dot( point - start, normal )
      );
      vec2 delta = abs( local ) - extent;

      return length( max( delta, 0.0 ) ) + min( max( delta.x, delta.y ), 0.0 );

    }

    float getLinkDistance( vec2 point, vec2 start, vec2 end, float radius ) {

      vec2 segment = end - start;
      float segmentLength = length( segment );

      if ( segmentLength <= 0.0 ) {
        return length( point - start ) - radius;
      }

      if ( linecap < 0.5 ) {
        return getCapsuleDistance( point, start, end, radius );
      }

      if ( linecap < 1.5 ) {
        return getRectDistance(
          point,
          start,
          end,
          vec2( 0.5 * segmentLength, radius )
        );
      }

      return getRectDistance(
        point,
        start,
        end,
        vec2( 0.5 * segmentLength + radius, radius )
      );

    }

    void main() {

      float sourceAlpha = coverage( gl_FragCoord.xy - vSource, vRadii.x, vImageKeys.x );
      float targetAlpha = coverage( gl_FragCoord.xy - vTarget, vRadii.y, vImageKeys.y );
      if ( inRange < 0.5 || opacity <= 0.0 || max( sourceAlpha, targetAlpha ) >= 1.0 ) {
        discard;
      }

      float segmentT = getSegmentT( gl_FragCoord.xy, vSource, vTarget );
      float distanceToCapsule = getLinkDistance(
        gl_FragCoord.xy,
        vSource,
        vTarget,
        vHalfWidth
      );
      float alpha = 1.0 - smoothstep( 0.0, 1.0, distanceToCapsule );

      if ( alpha <= 0.0 ) {
        discard;
      }

      // Points draw next. Keep a translucent endpoint in front of its own
      // link so normal blending applies coverage once, including at soft edges.
      // Allow for roundoff between interpolated endpoint depth and the
      // rasterizer's point depth (about two 24-bit depth steps).
      const float epsilon = 1.2e-7;
      float depth = gl_FragCoord.z;
      #ifdef USE_REVERSED_DEPTH_BUFFER
        if ( sourceAlpha > 0.0 ) depth = min( depth, vDepths.x - epsilon );
        if ( targetAlpha > 0.0 ) depth = min( depth, vDepths.y - epsilon );
      #else
        if ( sourceAlpha > 0.0 ) depth = max( depth, vDepths.x + epsilon );
        if ( targetAlpha > 0.0 ) depth = max( depth, vDepths.y + epsilon );
      #endif
      gl_FragDepth = clamp( depth, 0.0, 1.0 );
      vec3 gradient = mix( vSourceColor, vTargetColor, segmentT );
      gl_FragColor = vec4(
        mix( vec3( 1.0 ), gradient, inheritColors ) * uColor,
        opacity * alpha
      );

      #include <fog_fragment>

    }
  `,
};

export default links;
