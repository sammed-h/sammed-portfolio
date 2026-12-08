export const particleVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSizeScale;
  uniform float uOpacity;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uInteractionRadius;

  attribute float aSize;
  attribute float aAlpha;
  attribute float aShade;
  attribute float aSeed;
  attribute float aEnergy;

  varying float vAlpha;
  varying float vShade;

  void main() {
    vec3 pos = position;

    // Subtle organic breathing motion on GPU
    float breath = sin(uTime * 1.2 + aSeed * 6.2831853) * 0.005;
    float sway = cos(uTime * 0.85 + aSeed * 12.56637) * 0.004;
    pos.x += sway;
    pos.y += breath;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float distToPointer = length(pos.xy - uPointer);
    float proximity = (1.0 - smoothstep(0.0, max(uInteractionRadius, 0.001), distToPointer)) * uPointerActive;

    // Fine overlapping micro-particles at rest for continuous portrait clarity; scale on hover
    float sizeBoost = 1.0 + proximity * 1.4 + aEnergy * 0.9;
    float perspectiveScale = 6.2 / max(-mvPosition.z, 0.5);

    gl_PointSize = clamp(aSize * uSizeScale * uPixelRatio * sizeBoost * perspectiveScale * 1.12, 1.15, 18.0);

    vAlpha = aAlpha * uOpacity;
    vShade = clamp(aShade * 1.14 + proximity * 0.2 + aEnergy * 0.18, 0.0, 1.0);
  }
`;

export const particleFragmentShader = /* glsl */ `
  varying float vAlpha;
  varying float vShade;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered);

    if (dist > 0.5) discard;

    // Brighter crisp dot core for clear facial visibility even at low screen brightness
    float core = smoothstep(0.5, 0.24, dist);
    float alpha = clamp(core * vAlpha, 0.0, 1.0);
    if (alpha < 0.015) discard;

    gl_FragColor = vec4(vec3(vShade), alpha);
  }
`;
