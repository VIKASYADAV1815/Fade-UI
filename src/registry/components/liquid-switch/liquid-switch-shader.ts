/**
 * WebGL 1.0 Smooth-Minimum (smin) 3D Liquid Metaball Toggle Shader
 * Renders a razor-sharp, subpixel-antialiased liquid droplet inside a borderless
 * frosted glass capsule with authentic surface-tension neck formation, snap-release,
 * and subtle 3D pearl dome shading — zero blurry SVG goo filter artifacts.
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

uniform vec2 uSize;        // logical track size in px (e.g. 84 x 42)
uniform float uMainX;      // primary droplet center X in px
uniform float uTrailX;     // lagging surface-tension droplet center X in px
uniform float uMainR;      // primary droplet radius in px
uniform float uTrailR;     // trailing droplet radius in px
uniform float uMergeK;     // smooth-minimum surface-tension blend radius
uniform float uProgress;   // [0 = off, 1 = on] smooth color morph
uniform float uIsDark;
uniform vec3 uAccent;

varying vec2 vUv;

float sdCapsule(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// Polynomial smooth minimum for authentic liquid surface-tension necking
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / max(k, 0.0001);
  return min(a, b) - h * h * k * 0.25;
}

float liquidField(vec2 px) {
  float cy = uSize.y * 0.5;
  float d1 = length(px - vec2(uMainX, cy)) - uMainR;
  float d2 = length(px - vec2(uTrailX, cy)) - uTrailR;
  return smin(d1, d2, uMergeK);
}

void main() {
  vec2 px = vUv * uSize;
  float trackR = uSize.y * 0.5;

  // Borderless frosted pill track silhouette
  float dTrack = sdCapsule(px - uSize * 0.5, uSize * 0.5 - vec2(0.5), trackR - 0.5);
  float trackAlpha = 1.0 - smoothstep(-0.75, 0.75, dTrack);
  if (trackAlpha < 0.004) discard;

  // Track background: minimal dock-glass off -> crisp accent on
  vec3 offBg = uIsDark > 0.5 ? vec3(0.118, 0.118, 0.145) : vec3(0.845, 0.855, 0.882);
  vec3 onBg = uAccent;
  vec3 trackCol = mix(offBg, onBg, uProgress);

  // Subtle recessed interior depth along top rim of track
  float innerShade = smoothstep(0.0, 4.5, -dTrack);
  trackCol *= mix(uIsDark > 0.5 ? 0.90 : 0.96, 1.0, innerShade);

  // Evaluate smooth-minimum liquid metaball SDF
  float dDrop = liquidField(px);
  float dropMask = 1.0 - smoothstep(-0.65, 0.65, dDrop);

  // Whisper-soft contact shadow strictly beneath the liquid droplet inside the track
  float dSh = liquidField(px - vec2(0.0, 1.6));
  float dropShadow = (1.0 - smoothstep(-1.5, 4.2, dSh)) * (uIsDark > 0.5 ? 0.34 : 0.14);
  vec3 col = trackCol * (1.0 - dropShadow);

  if (dropMask > 0.002) {
    // Compute smooth 3D droplet surface normal from SDF gradient
    float eps = 0.85;
    vec2 grad = vec2(
      liquidField(px + vec2(eps, 0.0)) - liquidField(px - vec2(eps, 0.0)),
      liquidField(px + vec2(0.0, eps)) - liquidField(px - vec2(0.0, eps))
    );
    float gLen = length(grad);
    vec2 nXY = gLen > 0.001 ? grad / gLen : vec2(0.0);

    float depthNorm = clamp(-dDrop / max(uMainR, 1.0), 0.0, 1.0);
    float edgeSlope = pow(1.0 - depthNorm, 1.45);
    vec3 N = normalize(vec3(nXY * edgeSlope * 0.85, sqrt(max(0.08, 1.0 - edgeSlope * edgeSlope * 0.72))));

    vec3 L = normalize(vec3(-0.22, -0.58, 0.78));
    vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
    float diff = clamp((dot(N, L) + 0.65) / 1.65, 0.0, 1.0);
    float spec = pow(max(dot(N, H), 0.0), 22.0);
    float fresnel = pow(1.0 - N.z, 2.2);

    // Pure sculptural white/pearl droplet material
    vec3 pearlBase = uIsDark > 0.5 ? vec3(0.94, 0.95, 0.98) : vec3(1.0, 1.0, 1.0);
    vec3 dropCol = pearlBase * (0.91 + 0.10 * diff) + vec3(1.0) * (spec * 0.24 + fresnel * 0.06);

    // Delicate bounce tint from active track color around lower rim of droplet
    dropCol = mix(dropCol, mix(pearlBase, trackCol, 0.22), fresnel * 0.45);

    col = mix(col, clamp(dropCol, 0.0, 1.0), dropMask);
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
  private uMainX: WebGLUniformLocation | null;
  private uTrailX: WebGLUniformLocation | null;
  private uMainR: WebGLUniformLocation | null;
  private uTrailR: WebGLUniformLocation | null;
  private uMergeK: WebGLUniformLocation | null;
  private uProgress: WebGLUniformLocation | null;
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
    this.uMainX = gl.getUniformLocation(prog, "uMainX");
    this.uTrailX = gl.getUniformLocation(prog, "uTrailX");
    this.uMainR = gl.getUniformLocation(prog, "uMainR");
    this.uTrailR = gl.getUniformLocation(prog, "uTrailR");
    this.uMergeK = gl.getUniformLocation(prog, "uMergeK");
    this.uProgress = gl.getUniformLocation(prog, "uProgress");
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
    mainX: number;
    trailX: number;
    mainR: number;
    trailR: number;
    mergeK: number;
    progress: number;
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
    gl.uniform1f(this.uMainX, opts.mainX);
    gl.uniform1f(this.uTrailX, opts.trailX);
    gl.uniform1f(this.uMainR, opts.mainR);
    gl.uniform1f(this.uTrailR, opts.trailR);
    gl.uniform1f(this.uMergeK, opts.mergeK);
    gl.uniform1f(this.uProgress, opts.progress);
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
