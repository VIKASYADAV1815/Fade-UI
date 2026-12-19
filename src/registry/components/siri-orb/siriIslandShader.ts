/**
 * Siri Dynamic Island – Snell's Law Liquid Glass + Volumetric Spindle Wave Shader
 * Directly ported from public/ios-siri-animation-main (Three.js + custom GLSL).
 * Evaluates continuous-curvature squircle SDF, Snell's law refraction, chromatic dispersion,
 * 4-layer volumetric harmonic waves with hot-core ignition, and bottom meniscus rim sheen.
 */

import * as THREE from 'three';

// ─── Color Palettes ─────────────────────────────────────────────────────────
export const SIRI_WAVE_THEMES = {
  intelligence: ['#0044ff', '#00e5ff', '#ff1075', '#ff7700', '#9d00ff', '#00ff88'],
  aurora: ['#00ff88', '#00e5ff', '#7000ff', '#ff007b', '#00ffcc', '#aa00ff'],
  solarFlare: ['#ff0055', '#ff5100', '#ffaa00', '#ff00aa', '#ff6600', '#ffcc00'],
} as const;

export type SiriWaveTheme = keyof typeof SIRI_WAVE_THEMES;

export function hexToRgb01(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const bigint = parseInt(clean, 16);
  return {
    r: ((bigint >> 16) & 255) / 255.0,
    g: ((bigint >> 8) & 255) / 255.0,
    b: (bigint & 255) / 255.0,
  };
}

export function smoothEase(t: number): number {
  const c = Math.max(0.0, Math.min(1.0, t));
  return c * c * (3.0 - 2.0 * c);
}

export function interpolateColorHex(hexA: string, hexB: string, t: number): string {
  const a = hexToRgb01(hexA);
  const b = hexToRgb01(hexB);
  const f = Math.max(0, Math.min(1, t));
  const r = Math.round((a.r + (b.r - a.r) * f) * 255);
  const g = Math.round((a.g + (b.g - a.g) * f) * 255);
  const bl = Math.round((a.b + (b.b - a.b) * f) * 255);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

export function interpolateThemes(
  themeA: readonly string[],
  themeB: readonly string[],
  t: number
): [string, string, string, string, string, string] {
  const res = themeA.slice(0, 6).map((c, i) => interpolateColorHex(c, themeB[i] || c, t));
  while (res.length < 6) res.push('#000000');
  return res as [string, string, string, string, string, string];
}

/**
 * Synthesizes a vibrant 6-stop harmonic Apple fluid palette from a single base color.
 */
export function generateHarmonicSiriPalette(
  baseHex: string,
  accentHex?: string
): [string, string, string, string, string, string] {
  try {
    const col = new THREE.Color(baseHex || '#0044ff');
    const hsl = { h: 0, s: 0, l: 0 };
    col.getHSL(hsl);

    const shift = (dh: number, ds = 0, dl = 0) => {
      const h = (hsl.h + dh + 1.0) % 1.0;
      const s = Math.max(0.5, Math.min(1.0, hsl.s + ds));
      const l = Math.max(0.35, Math.min(0.70, hsl.l + dl));
      return `#${new THREE.Color().setHSL(h, s, l).getHexString()}`;
    };

    const stop0 = `#${col.getHexString()}`;
    const stop1 = shift(0.09, 0.1, 0.05); // slight brightened offset
    const stop2 = accentHex ? `#${new THREE.Color(accentHex).getHexString()}` : shift(-0.14, 0.05, 0.02);
    const stop3 = shift(0.18, 0.12, 0.08);
    const stop4 = shift(-0.08, 0.05, -0.05);
    const stop5 = shift(0.28, 0.15, 0.10);

    return [stop0, stop1, stop2, stop3, stop4, stop5];
  } catch {
    return SIRI_WAVE_THEMES.intelligence as unknown as [string, string, string, string, string, string];
  }
}

// ─── Second-Order Harmonic Spring Physics ───────────────────────────────────
export class SpringPhysics {
  value = 0.0;
  target = 0.0;
  velocity = 0.0;
  k: number;
  c: number;
  m: number;

  constructor(k = 450.0, c = 28.0, m = 1.0) {
    this.k = k;
    this.c = c;
    this.m = m;
  }

  setTarget(target: number, impulse = 0.0) {
    this.target = target;
    if (impulse !== 0.0) {
      this.velocity += impulse;
    }
  }

  update(delta: number): number {
    const dt = Math.min(delta, 0.033);
    const substeps = 4;
    const subDt = dt / substeps;

    for (let i = 0; i < substeps; i++) {
      const displacement = this.value - this.target;
      const springForce = -this.k * displacement;
      const dampingForce = -this.c * this.velocity;
      const acceleration = (springForce + dampingForce) / Math.max(this.m, 0.01);

      this.velocity += acceleration * subDt;
      this.value += this.velocity * subDt;
    }

    if (Math.abs(this.velocity) < 0.0001 && Math.abs(this.value - this.target) < 0.0001) {
      this.value = this.target;
      this.velocity = 0.0;
    }

    return this.value;
  }
}

// ─── Default Parameters from ios-siri-animation-main ────────────────────────
export const SIRI_PARAMS = {
  // Spring Physics (Island Shape Morph)
  stiffness: 450.0,
  damping: 28.0,
  mass: 1.0,
  initialVelocity: 0.0,

  // Timing
  waveFadeDuration: 0.50,
  waveIntroDuration: 0.65,
  introStartAmp: 0.20,

  // Convex Squircle Geometry
  expandedWidth: 53.0,
  expandedHeight: 41.0,
  topCrownArch: 0.01,
  bottomBowlArch: 0.00,
  topMorphUp: 3.5,

  // Snell's Law Liquid Glass Physical Optics
  scaleRatio: 3.80,
  bezelWidth: 58.0,
  glassThickness: 31.0,
  ior: 3.05,
  dispersionScale: 2.00,
  surfaceCurvature: 8.0,
  glassTint: { r: 0.94, g: 0.96, b: 1.00 },
  absorption: 0.00,
  showBackground: true,

  // Soft Light Drop Shadow
  shadowSoftness: 14.5,
  shadowOpacity: 0.50,
  shadowOffsetY: 3.0,
  shadowSpread: 0.0,
  shadowColor: '#262626',

  // Bottom Glass White Rim
  bottomRimIntensity: 0.97,
  bottomRimWidth: 1.4,

  // Wave Edge Refraction & Optics
  waveRefract: 6.30,
  waveDispersion: 15.00,
  waveEdgeBand: 4.5,
  wavePower: 1.55,

  // Volumetric Spindle Wave Dimensions
  lineThickness: 0.056,
  spindleWidth: 2.30,
  pinTaper: 2.8,
  activeWaves: 4,
  yScale: 0.110,
  xScale: 1.6,
  fillOpacity: 1.0,

  // Glow & Core Intensity
  glowFalloff: 1.45,
  glowIntensity: 1.25,
  edgeFade: 0.42,
  hotCoreThreshold: 8.50,
  hotCoreIntensity: 1.15,

  // Motion & Wave Speeds
  phaseDistance: -4.1,
  speed: -2.7,
};

// ─── Dynamic Soft Light Shadow Path Renderer ────────────────────────────────
export function drawSvgShadow(
  ctx: CanvasRenderingContext2D,
  prog: number,
  targetX: number,
  targetY: number,
  targetW: number,
  targetH: number
) {
  if (prog <= 0.002) return;

  const scaleX = targetW / 275.0;
  const scaleY = targetH / 567.0;

  const cx = 137.5;
  const cy = 19.5;
  const yShiftDown = ((SIRI_PARAMS.expandedHeight - 11.5) - SIRI_PARAMS.topMorphUp) * prog;
  const shadowCenterY = cy + yShiftDown + SIRI_PARAMS.shadowOffsetY * prog;
  const spread = SIRI_PARAMS.shadowSpread * prog;

  const w = Math.max(1.0, 40.0 * (1.0 - prog) + SIRI_PARAMS.expandedWidth * prog + spread);
  const h = Math.max(1.0, 11.5 * (1.0 - prog) + SIRI_PARAMS.expandedHeight * prog + spread);

  const N = 48;
  const path = new Path2D();

  for (let i = 0; i <= N; i++) {
    const theta = (i / N) * Math.PI * 2.0;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    const exp = 2.4;
    const signX = cosT >= 0 ? 1 : -1;
    const signY = sinT >= 0 ? 1 : -1;
    let px = signX * Math.pow(Math.abs(cosT), 2.0 / exp) * w;
    let py = signY * Math.pow(Math.abs(sinT), 2.0 / exp) * h;

    const npX = px / w;
    const archTop = 1.0 - npX * npX * 0.45 * SIRI_PARAMS.topCrownArch;
    const archBot = 1.0 - npX * npX * 0.70 * SIRI_PARAMS.bottomBowlArch;
    const yWeight = Math.min(Math.max(0.5 + (py / h) * 0.5, 0.0), 1.0);
    const arch = archTop * (1.0 - yWeight) + archBot * yWeight;
    py *= Math.max(arch, 0.15);

    const posX = targetX + (cx + px) * scaleX;
    const posY = targetY + (shadowCenterY + py) * scaleY;

    if (i === 0) path.moveTo(posX, posY);
    else path.lineTo(posX, posY);
  }
  path.closePath();

  ctx.save();
  const blurPx = Math.max(1, SIRI_PARAMS.shadowSoftness * prog * 0.45 * scaleX);
  ctx.globalAlpha = Math.min(0.75, SIRI_PARAMS.shadowOpacity * prog * 1.2);
  try {
    if (typeof (ctx as any).filter !== 'undefined') {
      (ctx as any).filter = `blur(${blurPx.toFixed(1)}px)`;
    }
  } catch {}
  ctx.fillStyle = SIRI_PARAMS.shadowColor;
  ctx.fill(path);
  ctx.restore();
}

// ─── Complete Liquid Glass GLSL Shaders from ios-siri-animation-main ────────
const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;

  uniform float u_time;
  uniform float u_progress; 
  uniform float u_waveFade;
  uniform float u_waveIntro;
  uniform float u_introStartAmp;
  uniform vec2 u_resolution;
  uniform float u_pixelRatio;

  // Background Texture Uniforms
  uniform sampler2D u_bgTexture;
  uniform sampler2D u_bgTextureNext;
  uniform vec2 u_bgScale;
  uniform vec2 u_bgOffset;
  uniform vec2 u_bgNextScale;
  uniform vec2 u_bgNextOffset;
  uniform float u_bgCrossFade;

  // Snell's Law Liquid Glass Physical Optics Uniforms
  uniform float u_scaleRatio;
  uniform float u_bezelWidth;
  uniform float u_glassThickness;
  uniform float u_ior;
  uniform float u_dispersionScale;
  uniform float u_surfaceCurvature;
  uniform vec3 u_glassTint;
  uniform float u_absorption;
  uniform float u_showBackground;
  uniform vec4 u_shapeParams;
  uniform float u_topMorphUp;

  // Wave Edge Refraction Uniforms
  uniform float u_waveRefract;
  uniform float u_waveDispersion;
  uniform float u_waveEdgeBand;
  uniform float u_wavePower;

  // Physical Bottom Edge Rim Highlight
  uniform float u_bottomRimIntensity;
  uniform float u_bottomRimWidth;

  // Volumetric Spindle Wave Uniforms
  uniform float xScale;
  uniform float yScale;
  uniform float phaseDistance;
  uniform float lineThickness;
  uniform float pinTaper;
  uniform float spindleWidth;
  uniform float glowFalloff;
  uniform float glowIntensity;
  uniform float edgeFade;
  uniform float hotCoreThreshold;
  uniform float hotCoreIntensity;
  uniform float fillOpacity;
  uniform int activeWaves;
  uniform vec3 uColors[6];

  varying vec2 vUv;

  #define PI 3.14159265359

  float sdPill(vec2 p, vec2 b, float r) {
    vec2 d = abs(p) - b + vec2(r);
    return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - r;
  }

  float sdBulbousSquircle(vec2 p, vec2 dim, float topArch, float botArch) {
    vec2 np = p / dim;

    float yWeight = smoothstep(-dim.y * 0.35, dim.y * 0.35, p.y);
    float archTop = 1.0 - (np.x * np.x) * 0.45 * topArch;
    float archBot = 1.0 - (np.x * np.x) * 0.70 * botArch;
    float arch = mix(archTop, archBot, yWeight);

    vec2 scaledP = p;
    scaledP.y /= max(arch, 0.15);

    float px = abs(scaledP.x) / max(dim.x, 0.1);
    float py = abs(scaledP.y) / max(dim.y, 0.1);
    float exponent = 2.4; 

    float dist = pow(pow(px, exponent) + pow(py, exponent), 1.0 / exponent) - 1.0;
    return dist * min(dim.x, dim.y);
  }

  float getIslandSDF(vec2 p, float prog) {
    vec2 pillDim = vec2(40.0, 11.5);
    float pillRad = 11.5;
    float d1 = sdPill(p, pillDim, pillRad);

    vec2 expDim = u_shapeParams.xy;
    float topArch = u_shapeParams.z;
    float botArch = u_shapeParams.w;
    float d2 = sdBulbousSquircle(p, expDim, topArch, botArch);

    return mix(d1, d2, prog);
  }

  vec2 calcNormal2D(vec2 p, float prog) {
    float h = 0.50;
    vec2 k = vec2(1.0, -1.0);
    return normalize(
      k.xy * getIslandSDF(p + k.xy * h, prog) +
      k.yy * getIslandSDF(p + k.yy * h, prog) +
      k.yx * getIslandSDF(p + k.yx * h, prog) +
      k.xx * getIslandSDF(p + k.xx * h, prog)
    );
  }

  float computeSnellDisplacement(float d, float bWidth, float thickness, float nMedium, float curveExp, out float outH) {
    if (d >= bWidth || d <= 0.0) {
      outH = (d <= 0.0) ? 0.0 : thickness;
      return 0.0; 
    }

    float u = clamp(d / max(bWidth, 1.0), 0.0, 1.0);
    float innerArc = clamp(1.0 - pow(1.0 - u, curveExp), 0.0, 1.0);
    outH = thickness * sqrt(innerArc);

    float denom = max(sqrt(innerArc), 0.05);
    float dh_dd = (thickness / max(bWidth, 1.0)) * (pow(1.0 - u, max(curveExp - 1.0, 0.0)) / denom);

    float theta1 = atan(dh_dd);
    float sinTheta2 = sin(theta1) / max(nMedium, 1.001);
    sinTheta2 = clamp(sinTheta2, -0.999, 0.999);
    float theta2 = asin(sinTheta2);

    float thetaDev = theta1 - theta2;
    return outH * tan(thetaDev);
  }

  vec3 sampleRefractedBackground(sampler2D tex, vec2 scale, vec2 offset, vec2 uvR, vec2 uvG, vec2 uvB) {
    vec2 fUvR = uvR * scale + offset;
    vec2 fUvG = uvG * scale + offset;
    vec2 fUvB = uvB * scale + offset;
    return vec3(texture2D(tex, fUvR).r, texture2D(tex, fUvG).g, texture2D(tex, fUvB).b);
  }

  void main() {
    // Map to canonical reference space (275 x 567)
    vec2 uv = vec2(vUv.x, 1.0 - vUv.y) * u_resolution;
    float cx = 137.5; 
    float cy = 19.5;  
    vec2 p = uv - vec2(cx, cy);

    float yShiftDown = mix(0.0, (u_shapeParams.y - 11.5) - u_topMorphUp, u_progress);
    p.y -= yShiftDown;

    float dIsland = getIslandSDF(p, u_progress);

    float afwidth = length(vec2(dFdx(dIsland), dFdy(dIsland))) * 0.7071;
    float edgeIsland = smoothstep(afwidth, -afwidth, dIsland);

    if (edgeIsland < 0.001) {
      discard;
      return;
    }

    vec2 norm2D = calcNormal2D(p, u_progress);
    float distFromBorder = max(0.0, -dIsland);

    float glassH = 0.0;
    float nBase = u_ior;
    float dispFactor = u_dispersionScale * 0.15;
    float nR = nBase - dispFactor * 0.04;
    float nG = nBase;
    float nB = nBase + dispFactor * 0.07;

    float dispMagR = computeSnellDisplacement(distFromBorder, u_bezelWidth, u_glassThickness, nR, u_surfaceCurvature, glassH);
    float dispMagG = computeSnellDisplacement(distFromBorder, u_bezelWidth, u_glassThickness, nG, u_surfaceCurvature, glassH);
    float dispMagB = computeSnellDisplacement(distFromBorder, u_bezelWidth, u_glassThickness, nB, u_surfaceCurvature, glassH);

    float scaleMul = u_scaleRatio * u_progress;
    vec2 uvR = vUv + vec2(-norm2D.x * dispMagR * scaleMul / u_resolution.x, norm2D.y * dispMagR * scaleMul / u_resolution.y);
    vec2 uvG = vUv + vec2(-norm2D.x * dispMagG * scaleMul / u_resolution.x, norm2D.y * dispMagG * scaleMul / u_resolution.y);
    vec2 uvB = vUv + vec2(-norm2D.x * dispMagB * scaleMul / u_resolution.x, norm2D.y * dispMagB * scaleMul / u_resolution.y);

    vec3 bgCurrent = sampleRefractedBackground(u_bgTexture, u_bgScale, u_bgOffset, uvR, uvG, uvB);
    vec3 bgNext = sampleRefractedBackground(u_bgTextureNext, u_bgNextScale, u_bgNextOffset, uvR, uvG, uvB);
    vec3 refractedBg = mix(bgCurrent, bgNext, u_bgCrossFade);

    float opticalDepth = (glassH / max(u_glassThickness, 1.0)) * u_absorption;
    vec3 transmission = exp(-opticalDepth * (vec3(1.0) - u_glassTint));
    refractedBg *= transmission;

    float currentH = mix(11.5, u_shapeParams.y, u_progress);
    float yRatio = clamp((p.y + currentH * 0.15) / (currentH * 1.15), 0.0, 1.0);
    float glassTranslucency = smoothstep(0.18, 0.92, yRatio) * u_progress;

    // Inside the island: black pill when u_progress = 0, refracted liquid glass when u_progress > 0
    vec3 glassBody = mix(vec3(0.0), refractedBg * u_showBackground, glassTranslucency);

    // Volumetric Spindle Wave
    vec3 accumulatedWave = vec3(0.0);

    if (u_waveFade > 0.001) {
      float currentW = mix(40.0, u_shapeParams.x, u_progress);

      float ampWeights[6];
      ampWeights[0] = 1.30; ampWeights[1] = 0.70; ampWeights[2] = 1.22;
      ampWeights[3] = 0.72; ampWeights[4] = 0.60; ampWeights[5] = 0.60;

      float thickWeights[6];
      thickWeights[0] = 1.35; thickWeights[1] = 0.72; thickWeights[2] = 1.30;
      thickWeights[3] = 0.75; thickWeights[4] = 0.60; thickWeights[5] = 0.60;

      float phWeights[6];
      phWeights[0] = 0.00; phWeights[1] = 0.38; phWeights[2] = 0.75;
      phWeights[3] = 1.15; phWeights[4] = 1.50; phWeights[5] = 1.85;

      vec3 waveAccum = vec3(0.0);
      float totalDensity = 0.0;
      float waveIntersectCount = 0.0;

      float edgeZone = clamp(1.0 - (distFromBorder / max(u_waveEdgeBand, 1.0)), 0.0, 1.0);
      float edgeMask = pow(edgeZone, u_wavePower);

      for (int i = 0; i < 6; i++) {
        if (i >= activeWaves) break;

        float numW = max(float(activeWaves - 1), 1.0);
        float staggerStart = (float(i) / numW) * 0.42; 
        float staggerDuration = 0.58;
        float rawWaveProg = clamp((u_waveIntro - staggerStart) / staggerDuration, 0.0, 1.0);
        float waveProgress = rawWaveProg * rawWaveProg * (3.0 - 2.0 * rawWaveProg);

        float dispersionOffset = (float(i) - 1.5) * (u_waveDispersion * 0.25);
        float waveDispMag = (edgeZone * u_waveRefract * 4.0) + (dispersionOffset * edgeMask);

        vec2 waveOffset = norm2D * (waveDispMag * edgeMask * u_progress);
        vec2 pWave = p - waveOffset;

        vec2 wp = vec2(pWave.x, pWave.y + 0.5 * u_progress) / currentW;
        float nx = (wp.x / spindleWidth) + 0.5;

        if (nx > 0.0 && nx < 1.0) {
          float envelope = pow(sin(nx * PI), pinTaper);
          float eFade = max(edgeFade, 0.001);
          float fadeMask = smoothstep(0.0, eFade, nx) * smoothstep(1.0, 1.0 - eFade, nx);

          float baseAngle = wp.x * xScale;
          float dynamicHarmonic = 1.0 + 0.12 * sin(u_time * 1.5 + float(i) * 1.3);
          float targetAmp = ampWeights[i] * dynamicHarmonic;

          float currentYScale = yScale * envelope;
          float amp = mix(u_introStartAmp, targetAmp, waveProgress) * currentYScale;
          float ph = phaseDistance * phWeights[i] * waveProgress;

          float waveY = sin(baseAngle + u_time + ph) * amp;
          float dist = abs(wp.y + waveY);

          float targetThickMult = thickWeights[i];
          float thickMult = mix(1.0, targetThickMult, waveProgress);
          float currentThickness = lineThickness * envelope * thickMult;

          float w = pow(clamp(currentThickness / (dist + currentThickness * 0.32), 0.0, 1.0), glowFalloff);
          w *= fillOpacity;

          waveAccum += w * uColors[i] * fadeMask;
          totalDensity += w * fadeMask;
          
          waveIntersectCount += smoothstep(currentThickness * 2.2, 0.0, dist);
        }
      }

      // Enhance chromatic vibrance and saturation of the waves
      float waveLum = dot(waveAccum, vec3(0.2126, 0.7152, 0.0722));
      waveAccum = mix(vec3(waveLum), waveAccum, 1.45);

      if (totalDensity > hotCoreThreshold && waveIntersectCount >= 2.6) {
        float whiteFactor = smoothstep(hotCoreThreshold, hotCoreThreshold + 4.5, totalDensity);
        // Soft brightened core: retains vibrant chromatic hues with delicate luminous lift
        vec3 brightCore = mix(waveAccum * 1.25, vec3(1.0) * hotCoreIntensity, 0.20);
        waveAccum = mix(waveAccum, brightCore, whiteFactor * 0.40);
      }

      accumulatedWave = waveAccum * glowIntensity * u_waveFade;
    }

    // Apple Physical Glass Bottom Edge White Meniscus Sheen
    float bottomFactor = clamp((p.y + currentH * 0.25) / (currentH * 1.25), 0.0, 1.0);
    float rimGlow = smoothstep(max(u_bottomRimWidth, 0.1), 0.0, distFromBorder) * bottomFactor * u_progress;
    vec3 bottomRimHighlight = vec3(0.96, 0.98, 1.0) * (rimGlow * u_bottomRimIntensity);

    vec3 finalRGB = glassBody + accumulatedWave + bottomRimHighlight;
    gl_FragColor = vec4(clamp(finalRGB, 0.0, 1.0), edgeIsland);
  }
`;

// ─── Reusable WebGL Three.js Siri Island Engine ─────────────────────────────
export interface SiriEngineRenderParams {
  progress: number;
  waveActive: boolean;
  waveIntro: number;
  time: number;
  waveAmp?: number;
  waveTheme?: SiriWaveTheme;
  customColors?: [string, string, string, string, string, string] | readonly string[] | string[];
  bgImage?: HTMLImageElement | HTMLCanvasElement | null;
}

export class SiriIslandEngine {
  readonly canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private material: THREE.ShaderMaterial;
  private uniforms: Record<string, THREE.IUniform>;
  private bgTexture: THREE.CanvasTexture | THREE.Texture | null = null;
  private lastBgImage: HTMLImageElement | HTMLCanvasElement | null = null;
  readonly width = 275;
  readonly height = 567;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.width * 2;
    this.canvas.height = this.height * 2;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(this.width * 2, this.height * 2, false);
    this.renderer.setPixelRatio(1.0);

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const initialColors = SIRI_WAVE_THEMES.intelligence.map((hex) => {
      const c = hexToRgb01(hex);
      return new THREE.Vector3(c.r, c.g, c.b);
    });

    // Default 1x1 fallback texture
    const dummyCanvas = document.createElement('canvas');
    dummyCanvas.width = 1;
    dummyCanvas.height = 1;
    const dummyCtx = dummyCanvas.getContext('2d')!;
    dummyCtx.fillStyle = '#0c0c14';
    dummyCtx.fillRect(0, 0, 1, 1);
    this.bgTexture = new THREE.CanvasTexture(dummyCanvas);

    this.uniforms = {
      u_time: { value: 0.0 },
      u_progress: { value: 0.0 },
      u_waveFade: { value: 0.0 },
      u_waveIntro: { value: 0.0 },
      u_introStartAmp: { value: SIRI_PARAMS.introStartAmp },
      u_resolution: { value: new THREE.Vector2(this.width, this.height) },
      u_pixelRatio: { value: 2.0 },

      u_bgTexture: { value: this.bgTexture },
      u_bgTextureNext: { value: this.bgTexture },
      u_bgScale: { value: new THREE.Vector2(1.0, 1.0) },
      u_bgOffset: { value: new THREE.Vector2(0.0, 0.0) },
      u_bgNextScale: { value: new THREE.Vector2(1.0, 1.0) },
      u_bgNextOffset: { value: new THREE.Vector2(0.0, 0.0) },
      u_bgCrossFade: { value: 0.0 },

      u_scaleRatio: { value: SIRI_PARAMS.scaleRatio },
      u_bezelWidth: { value: SIRI_PARAMS.bezelWidth },
      u_glassThickness: { value: SIRI_PARAMS.glassThickness },
      u_ior: { value: SIRI_PARAMS.ior },
      u_dispersionScale: { value: SIRI_PARAMS.dispersionScale },
      u_surfaceCurvature: { value: SIRI_PARAMS.surfaceCurvature },
      u_glassTint: { value: new THREE.Vector3(SIRI_PARAMS.glassTint.r, SIRI_PARAMS.glassTint.g, SIRI_PARAMS.glassTint.b) },
      u_absorption: { value: SIRI_PARAMS.absorption },
      u_showBackground: { value: 1.0 },
      u_topMorphUp: { value: SIRI_PARAMS.topMorphUp },
      u_shapeParams: {
        value: new THREE.Vector4(
          SIRI_PARAMS.expandedWidth,
          SIRI_PARAMS.expandedHeight,
          SIRI_PARAMS.topCrownArch,
          SIRI_PARAMS.bottomBowlArch
        ),
      },

      u_waveRefract: { value: SIRI_PARAMS.waveRefract },
      u_waveDispersion: { value: SIRI_PARAMS.waveDispersion },
      u_waveEdgeBand: { value: SIRI_PARAMS.waveEdgeBand },
      u_wavePower: { value: SIRI_PARAMS.wavePower },

      u_bottomRimIntensity: { value: SIRI_PARAMS.bottomRimIntensity },
      u_bottomRimWidth: { value: SIRI_PARAMS.bottomRimWidth },

      xScale: { value: SIRI_PARAMS.xScale },
      yScale: { value: SIRI_PARAMS.yScale },
      phaseDistance: { value: SIRI_PARAMS.phaseDistance },
      lineThickness: { value: SIRI_PARAMS.lineThickness },
      pinTaper: { value: SIRI_PARAMS.pinTaper },
      spindleWidth: { value: SIRI_PARAMS.spindleWidth },
      glowFalloff: { value: SIRI_PARAMS.glowFalloff },
      glowIntensity: { value: SIRI_PARAMS.glowIntensity },
      edgeFade: { value: SIRI_PARAMS.edgeFade },
      hotCoreThreshold: { value: SIRI_PARAMS.hotCoreThreshold },
      hotCoreIntensity: { value: SIRI_PARAMS.hotCoreIntensity },
      fillOpacity: { value: SIRI_PARAMS.fillOpacity },
      activeWaves: { value: SIRI_PARAMS.activeWaves },
      uColors: { value: initialColors },
    };

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: this.uniforms,
      transparent: true,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, this.material);
    this.scene.add(mesh);
  }

  updateWallpaper(image: HTMLImageElement | HTMLCanvasElement) {
    if (this.lastBgImage === image) return;
    this.lastBgImage = image;

    if (this.bgTexture) {
      this.bgTexture.dispose();
    }
    const tex = new THREE.CanvasTexture(image as HTMLCanvasElement);
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    this.bgTexture = tex;

    // Calculate exact cover fit
    const imgW = (image as HTMLImageElement).naturalWidth || image.width || this.width;
    const imgH = (image as HTMLImageElement).naturalHeight || image.height || this.height;
    const displayAspect = this.width / this.height;
    const imgAspect = imgW / imgH;

    let scaleX = 1.0;
    let scaleY = 1.0;
    if (imgAspect > displayAspect) {
      scaleX = displayAspect / imgAspect;
    } else {
      scaleY = imgAspect / displayAspect;
    }

    const offsetX = (1.0 - scaleX) * 0.5;
    const offsetY = imgAspect <= displayAspect ? 1.0 - scaleY : 0.0;

    this.uniforms.u_bgScale.value.set(scaleX, scaleY);
    this.uniforms.u_bgOffset.value.set(offsetX, offsetY);
    this.uniforms.u_bgTexture.value = tex;
    this.uniforms.u_bgTextureNext.value = tex;
  }

  setWaveColors(colors: [string, string, string, string, string, string] | readonly string[] | string[]) {
    const arr = this.uniforms.uColors.value as THREE.Vector3[];
    for (let i = 0; i < 6; i++) {
      if (colors[i] && arr[i]) {
        const c = hexToRgb01(colors[i]);
        arr[i].set(c.r, c.g, c.b);
      }
    }
  }

  render(p: SiriEngineRenderParams): HTMLCanvasElement {
    if (p.bgImage) {
      this.updateWallpaper(p.bgImage);
    }

    const themeKey = p.waveTheme || 'intelligence';
    const activeColors = p.customColors || (SIRI_WAVE_THEMES[themeKey] as any);
    if (activeColors) {
      this.setWaveColors(activeColors);
    }

    this.uniforms.u_progress.value = p.progress;
    this.uniforms.u_time.value = p.time;
    this.uniforms.u_waveFade.value = smoothEase(p.waveActive ? 1.0 : 0.0);
    this.uniforms.u_waveIntro.value = p.waveIntro;
    this.uniforms.glowIntensity.value = SIRI_PARAMS.glowIntensity * (p.waveAmp ?? 1.0);

    this.renderer.render(this.scene, this.camera);
    return this.canvas;
  }

  dispose() {
    this.material.dispose();
    if (this.bgTexture) this.bgTexture.dispose();
    this.renderer.dispose();
  }
}

let _sharedEngine: SiriIslandEngine | null = null;
export function getSiriIslandEngine(): SiriIslandEngine {
  if (!_sharedEngine) {
    _sharedEngine = new SiriIslandEngine();
  }
  return _sharedEngine;
}
