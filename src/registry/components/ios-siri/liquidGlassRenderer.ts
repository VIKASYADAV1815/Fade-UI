/**
 * LiquidGlassRenderer – WebGL Physical Optics & Snell's Law Refraction Pipeline
 * 
 * Implements genuine Liquid Glass optics:
 *   - Continuous-curvature squircle SDF with biconvex pill-bevel height field
 *   - Snell's Law refraction: the underlying UI/map curves, warps, and magnifies behind the glass
 *   - Chromatic aberration / dispersion (RGB spectral split at curved glass boundaries)
 *   - Selective blur distribution:
 *       • Top section: Deep obsidian blackout (#000000) for seamless Dynamic Island embedding
 *       • Middle section: 20-25% gentle frosted blur
 *       • Bottom 10-15%: Transparent & crisp (zero blur, pure Snell refraction & corner curving)
 *   - Multi-light Blinn-Phong specular highlights & perimeter meniscus reflection
 */

export const VS_QUAD = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

export const FS_BLIT = `
precision mediump float;
uniform sampler2D u_tex;
varying vec2 v_uv;
void main() {
  gl_FragColor = texture2D(u_tex, v_uv);
}
`;

export const FS_BLUR = `
precision mediump float;
uniform sampler2D u_tex;
uniform vec2 u_dir;
varying vec2 v_uv;
void main() {
  vec4 s  = texture2D(u_tex, v_uv) * 0.227027;
  s += texture2D(u_tex, v_uv + u_dir * 1.0) * 0.194594;
  s += texture2D(u_tex, v_uv - u_dir * 1.0) * 0.194594;
  s += texture2D(u_tex, v_uv + u_dir * 2.0) * 0.121622;
  s += texture2D(u_tex, v_uv - u_dir * 2.0) * 0.121622;
  s += texture2D(u_tex, v_uv + u_dir * 3.0) * 0.054054;
  s += texture2D(u_tex, v_uv - u_dir * 3.0) * 0.054054;
  s += texture2D(u_tex, v_uv + u_dir * 4.0) * 0.016216;
  s += texture2D(u_tex, v_uv - u_dir * 4.0) * 0.016216;
  gl_FragColor = s;
}
`;

export const VS_LIQUID_GLASS = `
attribute vec2 a_pos;
varying vec2 v_localPx;
varying vec2 v_screenUV;
uniform vec2 u_size;

void main() {
  v_localPx = a_pos * u_size * 0.5;
  v_screenUV = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

export const FS_LIQUID_GLASS = `
precision highp float;

uniform sampler2D u_bgTex;
uniform sampler2D u_blurTex;
uniform vec2 u_size;
uniform float u_radius;
uniform float u_zRadius;
uniform float u_refract;
uniform float u_chroma;
uniform float u_edgeHL;
uniform float u_spec;
uniform float u_fresnel;
uniform float u_alpha;
uniform float u_blackoutEnd;
uniform float u_blurRatio;

varying vec2 v_localPx;
varying vec2 v_screenUV;

float rrSDF(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return min(max(q.x, q.y), 0.0) + length(max(q, vec2(0.0))) - r;
}

float bevelHeight(float d, float zR) {
  if (d <= 0.0) return 0.0;
  if (d >= zR) return zR;
  return sqrt(d * (2.0 * zR - d));
}

void main() {
  vec2 half_ = u_size * 0.5;
  float r = min(u_radius, min(half_.x, half_.y));
  float sdf = rrSDF(v_localPx, half_, r);

  if (sdf > 0.5) {
    discard;
    return;
  }
  float mask = 1.0 - smoothstep(-1.5, 0.5, sdf);

  float inside = -sdf;
  float maxD = min(half_.x, half_.y);
  float edge = smoothstep(maxD * 0.35, 0.0, inside);

  // Bevel normal via height gradient
  float zR = u_zRadius;
  float e = 2.0;
  float dC = inside;
  float dR = -rrSDF(v_localPx + vec2(e, 0.0), half_, r);
  float dL = -rrSDF(v_localPx - vec2(e, 0.0), half_, r);
  float dU = -rrSDF(v_localPx + vec2(0.0, e), half_, r);
  float dD = -rrSDF(v_localPx - vec2(0.0, e), half_, r);

  float hC = bevelHeight(dC, zR);
  float hR = bevelHeight(dR, zR);
  float hL = bevelHeight(dL, zR);
  float hU = bevelHeight(dU, zR);
  float hD = bevelHeight(dD, zR);

  vec2 hGrad = vec2(hR - hL, hU - hD) / (2.0 * e);
  vec3 N = normalize(vec3(-hGrad, 1.0));

  float depth = smoothstep(0.0, zR, inside);

  // Physical Snell Refraction
  float ior = 1.50;
  float refrPow = 1.0 - 1.0 / ior;
  float thickness = hC * 2.0;
  float thickNorm = thickness / max(zR * 2.0, 1.0);

  vec2 exitRefr = hGrad * refrPow;
  vec2 entryRefr = hGrad * refrPow;
  vec2 throughRefr = entryRefr * thickNorm * 0.5;
  vec2 refrPx = (exitRefr + entryRefr + throughRefr) * u_refract * 34.0;
  vec2 centerDir = -v_localPx / max(half_, vec2(1.0));
  refrPx += centerDir * u_refract * 4.5 * depth;

  vec2 pxToUV = vec2(1.0 / u_size.x, -1.0 / u_size.y);
  vec2 refr = refrPx * pxToUV;

  // Chromatic dispersion
  float caS = u_chroma * 20.0 * (edge * 0.7 + 0.3);
  vec2 caD = N.xy * caS * pxToUV;

  vec2 baseUV = v_screenUV + refr;

  vec3 sharp = vec3(
    texture2D(u_bgTex, baseUV + caD).r,
    texture2D(u_bgTex, baseUV).g,
    texture2D(u_bgTex, baseUV - caD).b
  );

  vec3 blur = vec3(
    texture2D(u_blurTex, baseUV + caD).r,
    texture2D(u_blurTex, baseUV).g,
    texture2D(u_blurTex, baseUV - caD).b
  );

  // Vertical distribution:
  // 0.0 = TOP of card (blackout), 1.0 = BOTTOM of card (transparent refraction)
  float yNorm = clamp(0.5 - v_localPx.y / u_size.y, 0.0, 1.0);

  // Auto-adapting blackout: 100% SOLID BLACK with mathematically seamless quintic smootherstep into glass
  float bEnd = clamp(u_blackoutEnd, 0.50, 0.98);
  // Gentle lead-in zone starting smoothly just before bEnd with zero 1st & 2nd derivatives:
  float startY = clamp(bEnd - 0.08, 0.30, 0.94);
  float t = clamp((yNorm - startY) / max(0.01, 1.0 - startY), 0.0, 1.0);
  // Quintic smootherstep (6t^5 - 15t^4 + 10t^3) guarantees NO sharp crease, boundary, or visual divide:
  float glassGate = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);

  // Authentic Apple crystal liquid glass:
  // Truly transparent refraction revealing the natural wallpaper/widget colors (e.g. white Calendar widgets)
  float blurWeight = glassGate * clamp(u_blurRatio, 0.0, 1.0);
  vec3 glassBody = mix(sharp, blur, blurWeight);
  // Crisp clear liquid glass with minimal neutral body (92% pure transparent refraction)
  vec3 clearGlass = mix(glassBody, vec3(0.06, 0.07, 0.09), 0.08);

  // Specular Blinn-Phong highlights
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 L1 = normalize(vec3(0.35, 0.70, 1.0));
  vec3 H1 = normalize(L1 + V);
  float sp1 = pow(max(dot(N, H1), 0.0), 75.0) * 0.65;

  vec3 L2 = normalize(vec3(-0.35, -0.55, 1.0));
  vec3 H2 = normalize(L2 + V);
  float sp2 = pow(max(dot(N, H2), 0.0), 40.0) * 0.25;

  float totalSpec = (sp1 + sp2) * u_spec;

  // Fresnel reflection
  float fres = pow(1.0 - abs(N.z), 3.2) * u_fresnel;

  // Perimeter Snell glass rim:
  // Strictly gated to transparent bottom glass area so TOP HAS ZERO WHITE LINE!
  float borderWidth = 1.4;
  float innerStroke = smoothstep(-borderWidth - 1.0, -borderWidth, sdf) * (1.0 - smoothstep(-1.0, 0.0, sdf));
  float rim = innerStroke * glassGate * u_edgeHL;

  vec3 finalColor = clearGlass;
  finalColor += vec3(totalSpec * glassGate * 0.85);
  finalColor += vec3(rim);
  finalColor = mix(finalColor, vec3(1.0), fres * glassGate * 0.14);

  // Seamless, silky blend between 100% pitch black and crystal liquid glass:
  finalColor = mix(vec3(0.0), finalColor, glassGate);

  gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0), mask * u_alpha);
}
`;

export class LiquidGlassRenderer {
  readonly canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext;
  private blitP: WebGLProgram;
  private blurP: WebGLProgram;
  private glassP: WebGLProgram;

  private quadBuf: WebGLBuffer;

  private bgTex: WebGLTexture | null = null;
  private fboA: WebGLFramebuffer | null = null;
  private texA: WebGLTexture | null = null;
  private fboB: WebGLFramebuffer | null = null;
  private texB: WebGLTexture | null = null;

  private curW = 0;
  private curH = 0;
  private cropCanvas: HTMLCanvasElement;
  private cropCtx: CanvasRenderingContext2D | null;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 460;
    this.canvas.height = 540;

    this.cropCanvas = document.createElement('canvas');
    this.cropCtx = this.cropCanvas.getContext('2d');

    const gl = this.canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) {
      throw new Error('LiquidGlassRenderer: WebGL not available');
    }
    this.gl = gl;

    this.blitP = this.createProgram(VS_QUAD, FS_BLIT);
    this.blurP = this.createProgram(VS_QUAD, FS_BLUR);
    this.glassP = this.createProgram(VS_LIQUID_GLASS, FS_LIQUID_GLASS);

    this.quadBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
  }

  private createShader(type: number, src: string): WebGLShader {
    const gl = this.gl;
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const err = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`Shader compile error: ${err}`);
    }
    return shader;
  }

  private createProgram(vsSrc: string, fsSrc: string): WebGLProgram {
    const gl = this.gl;
    const prog = gl.createProgram()!;
    const vs = this.createShader(gl.VERTEX_SHADER, vsSrc);
    const fs = this.createShader(gl.FRAGMENT_SHADER, fsSrc);
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const err = gl.getProgramInfoLog(prog);
      throw new Error(`Program link error: ${err}`);
    }
    return prog;
  }

  private setupFBOs(w: number, h: number) {
    if (this.curW === w && this.curH === h && this.fboA) return;
    const gl = this.gl;
    this.curW = w;
    this.curH = h;
    this.canvas.width = w;
    this.canvas.height = h;

    const createFBO = () => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { fbo, tex };
    };

    if (this.fboA) gl.deleteFramebuffer(this.fboA);
    if (this.texA) gl.deleteTexture(this.texA);
    if (this.fboB) gl.deleteFramebuffer(this.fboB);
    if (this.texB) gl.deleteTexture(this.texB);

    const a = createFBO();
    this.fboA = a.fbo;
    this.texA = a.tex;

    const b = createFBO();
    this.fboB = b.fbo;
    this.texB = b.tex;
  }

  private drawQuad(prog: WebGLProgram) {
    const gl = this.gl;
    const aPos = gl.getAttribLocation(prog, 'a_pos');
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  render(
    cropSource: CanvasImageSource,
    cropX: number,
    cropY: number,
    width: number,
    height: number,
    cornerRadius: number,
    opacity = 1.0,
    screenW?: number,
    screenH?: number,
    blackoutEnd = 0.86,
    blurRatio = 0.35
  ): HTMLCanvasElement {
    const gl = this.gl;
    const W = Math.round(width);
    const H = Math.round(height);
    if (W <= 2 || H <= 2) return this.canvas;

    this.setupFBOs(W, H);

    // 1. Upload background crop into bgTex
    if (!this.bgTex) {
      this.bgTex = gl.createTexture();
    }
    gl.bindTexture(gl.TEXTURE_2D, this.bgTex);

    // Reuse cached cropCanvas matching screen cover-fit
    if (this.cropCanvas.width !== W || this.cropCanvas.height !== H) {
      this.cropCanvas.width = W;
      this.cropCanvas.height = H;
    }
    const cropCtx = this.cropCtx || this.cropCanvas.getContext('2d')!;
    cropCtx.clearRect(0, 0, W, H);

    const sW = screenW || W;
    const sH = screenH || H;
    const img = cropSource as HTMLImageElement;
    const iw = img.naturalWidth || (cropSource as any).width || sW;
    const ih = img.naturalHeight || (cropSource as any).height || sH;
    const sw = sW / iw;
    const sh = sH / ih;
    const sc = Math.max(sw, sh);
    const dw = iw * sc;
    const dh = ih * sc;
    const dx = (sW - dw) / 2 - cropX;
    const dy = (sH - dh) / 2 - cropY;

    cropCtx.drawImage(cropSource, dx, dy, dw, dh);

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.cropCanvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);

    // 2. Multi-pass Gaussian blur into FBO A/B
    const spread = 1.3;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboA);
    gl.viewport(0, 0, W, H);
    gl.useProgram(this.blitP);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.bgTex);
    gl.uniform1i(gl.getUniformLocation(this.blitP, 'u_tex'), 0);
    this.drawQuad(this.blitP);

    gl.useProgram(this.blurP);
    const uBlurTex = gl.getUniformLocation(this.blurP, 'u_tex');
    const uBlurDir = gl.getUniformLocation(this.blurP, 'u_dir');
    gl.uniform1i(uBlurTex, 0);

    for (let i = 0; i < 2; i++) {
      // Horizontal blur
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboB);
      gl.bindTexture(gl.TEXTURE_2D, this.texA);
      gl.uniform2f(uBlurDir, spread / W, 0.0);
      this.drawQuad(this.blurP);

      // Vertical blur
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboA);
      gl.bindTexture(gl.TEXTURE_2D, this.texB);
      gl.uniform2f(uBlurDir, 0.0, spread / H);
      this.drawQuad(this.blurP);
    }

    // 3. Render Final Snell Liquid Glass Panel
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(this.glassP);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.bgTex);
    gl.uniform1i(gl.getUniformLocation(this.glassP, 'u_bgTex'), 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.texA);
    gl.uniform1i(gl.getUniformLocation(this.glassP, 'u_blurTex'), 1);

    gl.uniform2f(gl.getUniformLocation(this.glassP, 'u_size'), W, H);
    gl.uniform1f(gl.getUniformLocation(this.glassP, 'u_radius'), cornerRadius);
    gl.uniform1f(gl.getUniformLocation(this.glassP, 'u_zRadius'), 35.0);
    gl.uniform1f(gl.getUniformLocation(this.glassP, 'u_refract'), 1.08); // Refined Snell refraction
    gl.uniform1f(gl.getUniformLocation(this.glassP, 'u_chroma'), 0.06);  // Subtle chromatic dispersion
    gl.uniform1f(gl.getUniformLocation(this.glassP, 'u_edgeHL'), 0.95);  // Specular rim
    gl.uniform1f(gl.getUniformLocation(this.glassP, 'u_spec'), 0.50);    // Specular Blinn-Phong
    gl.uniform1f(gl.getUniformLocation(this.glassP, 'u_fresnel'), 0.90); // Fresnel
    gl.uniform1f(gl.getUniformLocation(this.glassP, 'u_alpha'), opacity);
    gl.uniform1f(gl.getUniformLocation(this.glassP, 'u_blackoutEnd'), blackoutEnd);
    gl.uniform1f(gl.getUniformLocation(this.glassP, 'u_blurRatio'), blurRatio);

    this.drawQuad(this.glassP);

    return this.canvas;
  }
}

let _sharedGlassRenderer: LiquidGlassRenderer | null = null;
export function getLiquidGlassRenderer(): LiquidGlassRenderer {
  if (!_sharedGlassRenderer) {
    _sharedGlassRenderer = new LiquidGlassRenderer();
  }
  return _sharedGlassRenderer;
}
