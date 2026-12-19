/**
 * WebGL 1.0 iOS-Inspired Crystal Glass Switch Shader
 * Renders a razor-sharp proper circular optical glass knob inside a borderless capsule:
 * - At rest: luminous frosted crystal-pearl circle with balanced side margin
 * - On press / glide: morphs seamlessly into a clear, refracting liquid-glass lens sphere
 *   showing Snell's Law curved refraction of the track underneath + crisp Fresnel glass rim
 *   + curved top specular arc & bottom meniscus caustic!
 */

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform vec2 uSize;
uniform float uKnobX;       // circle center X in px
uniform float uKnobR;       // crisp circular radius in px
uniform float uGlassness;   // [0 = resting frosted crystal, 1 = active clear refracting glass lens]
uniform float uProgress;    // [0 = off, 1 = on]
uniform float uVelX;        // horizontal velocity for subtle specular lag
uniform float uIsDark;
uniform vec3 uAccent;

varying vec2 vUv;

float sdCapsule(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// Evaluates the track interior color at any pixel (used both directly AND refracted through the crystal circle!)
vec3 evalTrackColor(vec2 px) {
  float trackR = uSize.y * 0.5;
  vec3 offBg = uIsDark > 0.5 ? vec3(0.125, 0.128, 0.158) : vec3(0.835, 0.845, 0.872);
  vec3 onBg = uAccent;

  // Smooth travelling color fill wave synced to knob progress
  float fillEdge = mix(trackR * 0.4, uSize.x - trackR * 0.4, uProgress);
  float fillMix = smoothstep(fillEdge + 14.0, fillEdge - 14.0, px.x) * uProgress;
  vec3 col = mix(offBg, onBg, clamp(uProgress * 0.72 + fillMix * 0.42, 0.0, 1.0));

  // Subtle vertical concave tube shading inside track
  float ny = (px.y - uSize.y * 0.5) / max(trackR, 1.0);
  col *= 1.0 - 0.055 * (1.0 - ny * ny) - 0.035 * clamp(-ny, 0.0, 1.0);

  // Subtle ON "|" and OFF "o" recessed track micro-glyphs (visible right through the clear glass lens!)
  vec2 onMark = px - vec2(uSize.y * 0.48, uSize.y * 0.5);
  float dBar = sdCapsule(onMark, vec2(0.85, 4.4), 0.85);
  float onGlyph = (1.0 - smoothstep(-0.4, 0.5, dBar)) * uProgress * 0.48;
  col = mix(col, vec3(1.0), onGlyph);

  vec2 offMark = px - vec2(uSize.x - uSize.y * 0.48, uSize.y * 0.5);
  float dRing = abs(length(offMark) - 3.6) - 0.75;
  float offGlyph = (1.0 - smoothstep(-0.4, 0.5, dRing)) * (1.0 - uProgress) * (uIsDark > 0.5 ? 0.24 : 0.28);
  col = mix(col, uIsDark > 0.5 ? vec3(0.85) : vec3(0.35), offGlyph);

  return col;
}

void main() {
  vec2 px = vUv * uSize;
  float trackR = uSize.y * 0.5;

  // Borderless frosted pill track silhouette
  float dTrack = sdCapsule(px - uSize * 0.5, uSize * 0.5 - vec2(0.5), trackR - 0.5);
  float trackAlpha = 1.0 - smoothstep(-0.7, 0.75, dTrack);
  if (trackAlpha < 0.004) discard;

  vec3 col = evalTrackColor(px);

  // Proper Circular Crystal Glass Knob
  vec2 center = vec2(uKnobX, uSize.y * 0.5);
  vec2 rel = px - center;
  float dist = length(rel);

  // Gentle circular optical expansion when glass lens activates (always a true perfect circle!)
  float liveR = uKnobR * (1.0 + uGlassness * 0.075);
  float rn = dist / max(liveR, 1.0);

  // Whisper-soft contact shadow strictly beneath the circular knob inside the track
  float shDist = length(px - (center + vec2(0.0, 1.5)));
  float sh = (1.0 - smoothstep(liveR * 0.72, liveR * 1.18, shDist)) * (uIsDark > 0.5 ? 0.34 : 0.14);
  col *= (1.0 - sh);

  float circleMask = 1.0 - smoothstep(liveR - 0.7, liveR + 0.65, dist);
  if (circleMask > 0.002) {
    float rClamped = min(0.999, rn);
    vec2 dir = dist > 0.001 ? rel / dist : vec2(0.0);
    float domeZ = sqrt(max(0.0, 1.0 - rClamped * rClamped));

    // 1. Snell's Law Optical Refraction of the Track Underneath (clear liquid-glass crystal!)
    float bezelBend = pow(rClamped, 2.8);
    vec2 sampleR = center + rel * (0.76 - 0.24 * bezelBend) + dir * (1.35 * bezelBend * uGlassness);
    vec2 sampleG = center + rel * (0.76 - 0.24 * bezelBend);
    vec2 sampleB = center + rel * (0.76 - 0.24 * bezelBend) - dir * (1.55 * bezelBend * uGlassness);

    vec3 refracted = vec3(
      evalTrackColor(sampleR).r,
      evalTrackColor(sampleG).g,
      evalTrackColor(sampleB).b
    );

    // 2. Sculpted Resting Pearl-Crystal Surface -> Smoothly Becomes Clear Optical Glass Lens!
    vec3 N = normalize(vec3(dir * rClamped * 0.88, max(0.12, domeZ)));
    vec3 L1 = normalize(vec3(-0.24 + clamp(uVelX * 0.0012, -0.18, 0.18), -0.62, 0.75));
    vec3 H1 = normalize(L1 + vec3(0.0, 0.0, 1.0));

    float diff = clamp((dot(N, L1) + 0.58) / 1.58, 0.0, 1.0);
    float spec = pow(max(dot(N, H1), 0.0), 26.0);
    float fresnel = pow(1.0 - domeZ, 2.2);

    // Resting pearl-white crystal body (clean, bright, luxury matte-glass)
    vec3 pearlCol = vec3(1.0) * (0.92 + 0.08 * diff) + vec3(1.0) * (spec * 0.28);
    // Active clear crystal glass body (refract track underneath + bright optical glass tint!)
    vec3 clearGlassCol = mix(refracted * 1.12 + vec3(0.06), vec3(0.96, 0.98, 1.0), 0.22 + fresnel * 0.45);

    vec3 knobCol = mix(pearlCol, clearGlassCol, 0.22 + uGlassness * 0.74);

    // Crisp Apple Liquid Glass Perimeter Rim & Bottom Meniscus Caustic!
    float rimRing = smoothstep(0.76, 0.96, rClamped) * (1.0 - smoothstep(0.96, 1.01, rClamped));
    float topArc = clamp((-rel.y / liveR - 0.05) * 1.25, 0.0, 1.0);
    float botArc = clamp((rel.y / liveR + 0.05) * 1.25, 0.0, 1.0);

    vec3 rimLight = vec3(0.98, 0.99, 1.0) * (
      rimRing * (0.58 * topArc + 0.68 * botArc) * (0.45 + 0.55 * uGlassness)
      + spec * (0.28 + 0.36 * uGlassness)
      + fresnel * 0.16 * uGlassness
    );

    // Subtle crisp dark edge hairline for physical crystal thickness
    float outerLip = smoothstep(0.92, 0.995, rClamped) * 0.10;
    knobCol = clamp(knobCol * (1.0 - outerLip) + rimLight, 0.0, 1.0);

    col = mix(col, knobCol, circleMask);
  }

  gl_FragColor = vec4(col * trackAlpha, trackAlpha);
}
`;

function hexToRgb01(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return [0.133, 0.773, 0.369];
  const n = parseInt(clean, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function compile(
  gl: WebGLRenderingContext,
  type: number,
  src: string
): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export class LiquidSwitchRenderer {
  private gl: WebGLRenderingContext;
  private prog: WebGLProgram;
  private buf: WebGLBuffer;
  private posLoc: number;

  private uSize: WebGLUniformLocation | null;
  private uKnobX: WebGLUniformLocation | null;
  private uKnobR: WebGLUniformLocation | null;
  private uGlassness: WebGLUniformLocation | null;
  private uProgress: WebGLUniformLocation | null;
  private uVelX: WebGLUniformLocation | null;
  private uIsDark: WebGLUniformLocation | null;
  private uAccent: WebGLUniformLocation | null;

  private constructor(gl: WebGLRenderingContext, prog: WebGLProgram) {
    this.gl = gl;
    this.prog = prog;

    this.buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    this.posLoc = gl.getAttribLocation(prog, "aPos");
    this.uSize = gl.getUniformLocation(prog, "uSize");
    this.uKnobX = gl.getUniformLocation(prog, "uKnobX");
    this.uKnobR = gl.getUniformLocation(prog, "uKnobR");
    this.uGlassness = gl.getUniformLocation(prog, "uGlassness");
    this.uProgress = gl.getUniformLocation(prog, "uProgress");
    this.uVelX = gl.getUniformLocation(prog, "uVelX");
    this.uIsDark = gl.getUniformLocation(prog, "uIsDark");
    this.uAccent = gl.getUniformLocation(prog, "uAccent");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  static create(canvas: HTMLCanvasElement): LiquidSwitchRenderer | null {
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
    });
    if (!gl) return null;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    if (!prog) return null;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return null;
    }
    return new LiquidSwitchRenderer(gl, prog);
  }

  render(opts: {
    width: number;
    height: number;
    dpr: number;
    knobX: number;
    knobR: number;
    glassness: number;
    progress: number;
    velX: number;
    isDark: boolean;
    accent: string;
  }): void {
    const gl = this.gl;
    const pxW = Math.round(opts.width * opts.dpr);
    const pxH = Math.round(opts.height * opts.dpr);
    if (gl.canvas.width !== pxW || gl.canvas.height !== pxH) {
      gl.canvas.width = pxW;
      gl.canvas.height = pxH;
    }

    const [ar, ag, ab] = hexToRgb01(opts.accent);

    gl.viewport(0, 0, pxW, pxH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(this.prog);
    gl.uniform2f(this.uSize, opts.width, opts.height);
    gl.uniform1f(this.uKnobX, opts.knobX);
    gl.uniform1f(this.uKnobR, opts.knobR);
    gl.uniform1f(this.uGlassness, opts.glassness);
    gl.uniform1f(this.uProgress, opts.progress);
    gl.uniform1f(this.uVelX, opts.velX);
    gl.uniform1f(this.uIsDark, opts.isDark ? 1.0 : 0.0);
    gl.uniform3f(this.uAccent, ar, ag, ab);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.enableVertexAttribArray(this.posLoc);
    gl.vertexAttribPointer(this.posLoc, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disableVertexAttribArray(this.posLoc);
  }

  dispose(): void {
    const gl = this.gl;
    gl.deleteBuffer(this.buf);
    gl.deleteProgram(this.prog);
  }
}
