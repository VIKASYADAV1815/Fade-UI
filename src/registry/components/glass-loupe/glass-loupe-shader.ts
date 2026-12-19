/**
 * WebGL 1.0 Snell's Law Refractive Crystal Glass Loupe Shader
 * Renders a crisp high-resolution product image with an interactive floating
 * spherical optical lens: true barrel magnification, curved-bevel chromatic RGB
 * dispersion, dynamic Fresnel meniscus rim sheen, specular dome highlight, and
 * soft floating lens shadow.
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

uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uImgScale;
uniform vec2 uImgOffset;
uniform vec2 uLensPos;      // pixel space [0..uRes]
uniform vec2 uLensVel;      // pixel velocity for subtle tilt specular
uniform float uLensRadius;  // px
uniform float uLensActive;  // [0..1] smooth spring presence
uniform float uZoom;        // magnification factor (e.g. 1.85 -> 2.65 on hold)
uniform float uCornerRadius;

varying vec2 vUv;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec2 coverUv(vec2 uv) {
  return clamp(uv * uImgScale + uImgOffset, vec2(0.001), vec2(0.999));
}

void main() {
  vec2 px = vUv * uRes;

  // Rounded outer photograph mask
  float frameDist = sdRoundBox(px - uRes * 0.5, uRes * 0.5 - vec2(0.5), uCornerRadius);
  float frameAlpha = 1.0 - smoothstep(-0.75, 0.75, frameDist);
  if (frameAlpha < 0.004) discard;

  vec3 baseCol = texture2D(uTex, coverUv(vUv)).rgb;

  if (uLensActive <= 0.004) {
    gl_FragColor = vec4(baseCol * frameAlpha, frameAlpha);
    return;
  }

  float rLive = max(1.0, uLensRadius * (0.62 + 0.38 * uLensActive));
  vec2 dVec = px - uLensPos;
  float dist = length(dVec);
  float rNorm = dist / rLive;

  // Soft natural drop shadow just beneath the floating glass lens
  vec2 shVec = (px - (uLensPos + vec2(0.0, 8.0 * uLensActive))) / (rLive * 1.12);
  float shDist = length(shVec);
  float shadow = (1.0 - smoothstep(0.68, 1.18, shDist)) * 0.22 * uLensActive;
  vec3 col = baseCol * (1.0 - shadow);

  // Smooth antialiased lens disc mask
  float lensMask = 1.0 - smoothstep(rLive - 1.0, rLive + 0.85, dist);
  if (lensMask > 0.002) {
    float rn = min(0.999, rNorm);
    vec2 dir = dist > 0.001 ? dVec / dist : vec2(0.0);

    // True spherical plano-convex optical lens curvature (Snell's Law refraction)
    float domeZ = sqrt(max(0.0, 1.0 - rn * rn));
    float bezelCurve = pow(rn, 3.4);

    // Center magnification + strong optical bending along the thick crystal rim
    float mag = mix(1.0, uZoom, uLensActive);
    float radialFactor = (1.0 / mag) * (1.0 - 0.26 * bezelCurve);
    vec2 refractedPx = uLensPos + dVec * radialFactor;

    // Chromatic RGB dispersion strongest right along the curved crystal bevel!
    float dispStrength = (2.2 + 2.8 * (uZoom - 1.5)) * pow(rn, 2.8) * uLensActive;
    vec2 uvR = coverUv((refractedPx + dir * dispStrength * 0.85) / uRes);
    vec2 uvG = coverUv(refractedPx / uRes);
    vec2 uvB = coverUv((refractedPx - dir * dispStrength * 1.15) / uRes);

    vec3 lensCol = vec3(
      texture2D(uTex, uvR).r,
      texture2D(uTex, uvG).g,
      texture2D(uTex, uvB).b
    );

    // Subtle micro-contrast & crystal clarity boost inside the glass loupe
    lensCol = mix(lensCol, lensCol * 1.045 + vec3(0.008), 0.65 * uLensActive);

    // Physical curved crystal Fresnel rim & velocity-tilted top specular dome highlight
    float fresnel = pow(1.0 - domeZ, 2.4);
    vec2 specCenter = vec2(-0.34, -0.38) + clamp(uLensVel * 0.014, vec2(-0.14), vec2(0.14));
    float topSpec = exp(-dot(dVec / rLive - specCenter, dVec / rLive - specCenter) * 8.5) * 0.24;

    // Crisp bottom meniscus rim sheen + delicate top highlight arc
    float rimRing = smoothstep(0.86, 0.985, rn) * (1.0 - smoothstep(0.985, 1.01, rn));
    float bottomArc = clamp((dVec.y / rLive + 0.15) * 1.1, 0.0, 1.0);
    float topArc = clamp((-dVec.y / rLive - 0.15) * 1.2, 0.0, 1.0);

    vec3 glassShine =
      vec3(0.97, 0.99, 1.0) * (topSpec + rimRing * (0.42 * bottomArc + 0.32 * topArc) + fresnel * 0.14);

    // Subtle dark optical edge refraction hairline for authentic machined crystal thickness
    float edgeLip = smoothstep(0.94, 0.995, rn) * 0.14;
    lensCol = clamp(lensCol * (1.0 - edgeLip) + glassShine, 0.0, 1.0);

    col = mix(col, lensCol, lensMask * uLensActive);
  }

  gl_FragColor = vec4(col * frameAlpha, frameAlpha);
}
`;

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

export class GlassLoupeRenderer {
  private gl: WebGLRenderingContext;
  private prog: WebGLProgram;
  private buf: WebGLBuffer;
  private tex: WebGLTexture;
  private posLoc: number;

  private uTex: WebGLUniformLocation | null;
  private uRes: WebGLUniformLocation | null;
  private uImgScale: WebGLUniformLocation | null;
  private uImgOffset: WebGLUniformLocation | null;
  private uLensPos: WebGLUniformLocation | null;
  private uLensVel: WebGLUniformLocation | null;
  private uLensRadius: WebGLUniformLocation | null;
  private uLensActive: WebGLUniformLocation | null;
  private uZoom: WebGLUniformLocation | null;
  private uCornerRadius: WebGLUniformLocation | null;

  private imgW = 1;
  private imgH = 1;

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

    this.tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    this.posLoc = gl.getAttribLocation(prog, "aPos");
    this.uTex = gl.getUniformLocation(prog, "uTex");
    this.uRes = gl.getUniformLocation(prog, "uRes");
    this.uImgScale = gl.getUniformLocation(prog, "uImgScale");
    this.uImgOffset = gl.getUniformLocation(prog, "uImgOffset");
    this.uLensPos = gl.getUniformLocation(prog, "uLensPos");
    this.uLensVel = gl.getUniformLocation(prog, "uLensVel");
    this.uLensRadius = gl.getUniformLocation(prog, "uLensRadius");
    this.uLensActive = gl.getUniformLocation(prog, "uLensActive");
    this.uZoom = gl.getUniformLocation(prog, "uZoom");
    this.uCornerRadius = gl.getUniformLocation(prog, "uCornerRadius");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  static create(canvas: HTMLCanvasElement): GlassLoupeRenderer | null {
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

    return new GlassLoupeRenderer(gl, prog);
  }

  uploadImage(img: HTMLImageElement): void {
    const gl = this.gl;
    this.imgW = img.naturalWidth || img.width || 1;
    this.imgH = img.naturalHeight || img.height || 1;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  }

  render(opts: {
    width: number;
    height: number;
    dpr: number;
    lensX: number;
    lensY: number;
    velX: number;
    velY: number;
    lensRadius: number;
    lensActive: number;
    zoom: number;
    cornerRadius: number;
  }): void {
    const gl = this.gl;
    const pxW = Math.round(opts.width * opts.dpr);
    const pxH = Math.round(opts.height * opts.dpr);
    if (gl.canvas.width !== pxW || gl.canvas.height !== pxH) {
      gl.canvas.width = pxW;
      gl.canvas.height = pxH;
    }

    // Object-cover aspect-fill mapping
    const viewAspect = opts.width / Math.max(1, opts.height);
    const imgAspect = this.imgW / Math.max(1, this.imgH);
    let sx = 1;
    let sy = 1;
    if (imgAspect > viewAspect) {
      sx = viewAspect / imgAspect;
    } else {
      sy = imgAspect / viewAspect;
    }
    const ox = (1 - sx) * 0.5;
    const oy = (1 - sy) * 0.5;

    gl.viewport(0, 0, pxW, pxH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(this.prog);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.uniform1i(this.uTex, 0);

    gl.uniform2f(this.uRes, opts.width, opts.height);
    gl.uniform2f(this.uImgScale, sx, sy);
    gl.uniform2f(this.uImgOffset, ox, oy);
    gl.uniform2f(this.uLensPos, opts.lensX, opts.lensY);
    gl.uniform2f(this.uLensVel, opts.velX, opts.velY);
    gl.uniform1f(this.uLensRadius, opts.lensRadius);
    gl.uniform1f(this.uLensActive, opts.lensActive);
    gl.uniform1f(this.uZoom, opts.zoom);
    gl.uniform1f(this.uCornerRadius, opts.cornerRadius);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.enableVertexAttribArray(this.posLoc);
    gl.vertexAttribPointer(this.posLoc, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disableVertexAttribArray(this.posLoc);
  }

  dispose(): void {
    const gl = this.gl;
    gl.deleteBuffer(this.buf);
    gl.deleteTexture(this.tex);
    gl.deleteProgram(this.prog);
  }
}
