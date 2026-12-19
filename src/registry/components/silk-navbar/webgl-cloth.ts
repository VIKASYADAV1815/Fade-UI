/**
 * WebGL 1.0 Smooth-Normal 3D Silk Cloth Renderer
 * Eliminates flat-shaded paper polygons via GPU-interpolated per-vertex 3D normals,
 * perspective-correct UV sampling, wrap-diffuse + satin Fresnel sheen lighting,
 * SDF antialiased rounded corners, and a soft depth-projected cast shadow pass.
 */

import type { SilkCloth3D } from "./cloth-sheet";

const CLOTH_VERT = `
attribute vec3 aPos;
attribute vec3 aNormal;
attribute vec2 aUv;

uniform vec2 uCanvasSize;
uniform vec2 uCamCenter;
uniform float uFov;

varying vec3 vNormal;
varying vec2 vUv;
varying float vZ;

void main() {
  float persp = uFov / max(180.0, uFov - aPos.z);
  vec2 screenPos = uCamCenter + (aPos.xy - uCamCenter) * persp;
  vec2 clip = vec2(
    (screenPos.x / uCanvasSize.x) * 2.0 - 1.0,
    1.0 - (screenPos.y / uCanvasSize.y) * 2.0
  );
  // Subtle depth value for proper back-to-front fold overlap
  float ndcZ = clamp(-aPos.z / 300.0, -0.95, 0.95);
  gl_Position = vec4(clip, ndcZ, 1.0);
  vNormal = aNormal;
  vUv = aUv;
  vZ = aPos.z;
}
`;

const CLOTH_FRAG = `
precision mediump float;

uniform sampler2D uTex;
uniform vec2 uSheetSize;
uniform float uRadius;
uniform float uAlpha;
uniform float uReveal;
uniform float uIsDark;

varying vec3 vNormal;
varying vec2 vUv;
varying float vZ;

// Smooth antialiased rounded-box SDF in sheet pixel space
float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 px = (vUv - 0.5) * uSheetSize;
  float dist = sdRoundBox(px, uSheetSize * 0.5 - vec2(1.0), uRadius);
  float cornerAlpha = 1.0 - smoothstep(-0.85, 0.85, dist);
  if (cornerAlpha < 0.004) discard;

  // Soft top-to-bottom silk veil reveal mask (100% solid at uReveal = 1.0)
  float revealEdge = uReveal * 1.24;
  float veilMask = 1.0 - smoothstep(revealEdge - 0.22, revealEdge, vUv.y);
  if (veilMask < 0.004) discard;

  vec4 tex = texture2D(uTex, vUv);

  // Smoothly interpolated per-pixel 3D normal -> zero polygon facets!
  vec3 N = normalize(vNormal);
  if (N.z < 0.0) N = -N;

  // Soft studio key + fill lights tuned for luxurious weighted silk (never harsh paper creases)
  vec3 L1 = normalize(vec3(-0.24, -0.46, 0.85));
  vec3 L2 = normalize(vec3(0.42, 0.22, 0.88));
  vec3 V  = vec3(0.0, 0.0, 1.0);
  vec3 H  = normalize(L1 + V);

  // Wrap-diffuse gives creamy, velvety fabric fold transitions
  float ndl1 = dot(N, L1);
  float wrap = clamp((ndl1 + 0.62) / 1.62, 0.0, 1.0);
  float restWrap = (0.85 + 0.62) / 1.62;
  float foldDelta = wrap - restWrap;

  // Soft fill bounce so creases stay luminous like silk instead of dark grey cardboard
  float fill = clamp((dot(N, L2) + 0.5) / 1.5, 0.0, 1.0);

  // Satin / mulberry silk grazing Fresnel sheen right along curved folds
  float grazing = pow(clamp(1.0 - abs(N.z), 0.0, 1.0), 1.65);
  float spec = pow(max(dot(N, H), 0.0), 14.0);

  vec3 col = tex.rgb;
  if (uIsDark > 0.5) {
    // Dark matte silk shading
    col *= 1.0 + foldDelta * 0.58 + (fill - 0.88) * 0.14;
    col += vec3(0.88, 0.91, 1.0) * (grazing * 0.13 + spec * 0.045);
  } else {
    // Light pearlescent silk shading (clean, airy, never muddy)
    col *= 1.0 + foldDelta * 0.22 + (fill - 0.88) * 0.05;
    col += vec3(1.0) * (grazing * 0.11 + spec * 0.06);
  }

  // Ultra-delicate top-hem ambient occlusion directly under the glass trigger
  float topAo = smoothstep(0.0, 0.065, vUv.y);
  col *= mix(uIsDark > 0.5 ? 0.84 : 0.96, 1.0, topAo);

  float finalAlpha = tex.a * cornerAlpha * veilMask * uAlpha;
  gl_FragColor = vec4(col * finalAlpha, finalAlpha);
}
`;

const SHADOW_VERT = `
attribute vec3 aPos;
attribute vec2 aUv;

uniform vec2 uCanvasSize;
uniform vec2 uCamCenter;
uniform float uFov;

varying vec2 vUv;
varying float vLift;

void main() {
  float lift = clamp(aPos.z, -16.0, 64.0);
  vec2 shifted = aPos.xy + vec2(lift * 0.08, 7.0 + max(0.0, lift) * 0.24);
  float persp = uFov / max(220.0, uFov - lift * 0.35);
  vec2 screenPos = uCamCenter + (shifted - uCamCenter) * persp;
  vec2 clip = vec2(
    (screenPos.x / uCanvasSize.x) * 2.0 - 1.0,
    1.0 - (screenPos.y / uCanvasSize.y) * 2.0
  );
  gl_Position = vec4(clip, 0.98, 1.0);
  vUv = aUv;
  vLift = lift;
}
`;

const SHADOW_FRAG = `
precision mediump float;

uniform vec2 uSheetSize;
uniform float uRadius;
uniform float uAlpha;
uniform float uReveal;
uniform float uIsDark;

varying vec2 vUv;
varying float vLift;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 px = (vUv - 0.5) * uSheetSize;
  // Strictly inset so shadow reaches 0.0 well inside the UV quad -> ZERO square outer corners!
  float dist = sdRoundBox(px, uSheetSize * 0.5 - vec2(14.0), uRadius);
  float softEdge = 1.0 - smoothstep(-8.0, 11.0, dist);
  float revealEdge = uReveal * 1.24;
  float veilMask = 1.0 - smoothstep(revealEdge - 0.22, revealEdge, vUv.y);
  float liftFade = 1.0 - clamp(max(0.0, vLift) / 140.0, 0.0, 0.35);
  float strength = (uIsDark > 0.5 ? 0.22 : 0.048) * liftFade;
  float a = softEdge * veilMask * strength * uAlpha;
  if (a < 0.002) discard;
  vec3 sc = uIsDark > 0.5 ? vec3(0.0) : vec3(0.08, 0.09, 0.14);
  gl_FragColor = vec4(sc * a, a);
}
`;

function compileShader(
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

function linkProgram(
  gl: WebGLRenderingContext,
  vertSrc: string,
  fragSrc: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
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
  return prog;
}

export class WebGLSilkRenderer {
  private gl: WebGLRenderingContext;
  private clothProg: WebGLProgram;
  private shadowProg: WebGLProgram;

  private posBuf: WebGLBuffer;
  private normBuf: WebGLBuffer;
  private uvBuf: WebGLBuffer;
  private idxBuf: WebGLBuffer;
  private texture: WebGLTexture;

  private posData: Float32Array;
  private normData: Float32Array;
  private indexCount: number;

  // Cloth program locations
  private cPosLoc: number;
  private cNormLoc: number;
  private cUvLoc: number;
  private cCanvasSize: WebGLUniformLocation | null;
  private cCamCenter: WebGLUniformLocation | null;
  private cFov: WebGLUniformLocation | null;
  private cTex: WebGLUniformLocation | null;
  private cSheetSize: WebGLUniformLocation | null;
  private cRadius: WebGLUniformLocation | null;
  private cAlpha: WebGLUniformLocation | null;
  private cReveal: WebGLUniformLocation | null;
  private cIsDark: WebGLUniformLocation | null;

  // Shadow program locations
  private sPosLoc: number;
  private sUvLoc: number;
  private sCanvasSize: WebGLUniformLocation | null;
  private sCamCenter: WebGLUniformLocation | null;
  private sFov: WebGLUniformLocation | null;
  private sSheetSize: WebGLUniformLocation | null;
  private sRadius: WebGLUniformLocation | null;
  private sAlpha: WebGLUniformLocation | null;
  private sReveal: WebGLUniformLocation | null;
  private sIsDark: WebGLUniformLocation | null;

  private constructor(
    gl: WebGLRenderingContext,
    clothProg: WebGLProgram,
    shadowProg: WebGLProgram,
    cols: number,
    rows: number
  ) {
    this.gl = gl;
    this.clothProg = clothProg;
    this.shadowProg = shadowProg;

    const vertCount = cols * rows;
    this.posData = new Float32Array(vertCount * 3);
    this.normData = new Float32Array(vertCount * 3);

    const uvData = new Float32Array(vertCount * 2);
    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1);
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const i = (r * cols + c) * 2;
        uvData[i] = u;
        uvData[i + 1] = v;
      }
    }

    const indices: number[] = [];
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const i00 = r * cols + c;
        const i10 = i00 + 1;
        const i01 = (r + 1) * cols + c;
        const i11 = i01 + 1;
        // Alternate quad diagonal split in checkerboard for isotropic silk bending!
        if ((r + c) % 2 === 0) {
          indices.push(i00, i10, i11, i00, i11, i01);
        } else {
          indices.push(i00, i10, i01, i10, i11, i01);
        }
      }
    }
    this.indexCount = indices.length;

    this.posBuf = gl.createBuffer()!;
    this.normBuf = gl.createBuffer()!;
    this.uvBuf = gl.createBuffer()!;
    this.idxBuf = gl.createBuffer()!;
    this.texture = gl.createTexture()!;

    gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, uvData, gl.STATIC_DRAW);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuf);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(indices),
      gl.STATIC_DRAW
    );

    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    this.cPosLoc = gl.getAttribLocation(clothProg, "aPos");
    this.cNormLoc = gl.getAttribLocation(clothProg, "aNormal");
    this.cUvLoc = gl.getAttribLocation(clothProg, "aUv");
    this.cCanvasSize = gl.getUniformLocation(clothProg, "uCanvasSize");
    this.cCamCenter = gl.getUniformLocation(clothProg, "uCamCenter");
    this.cFov = gl.getUniformLocation(clothProg, "uFov");
    this.cTex = gl.getUniformLocation(clothProg, "uTex");
    this.cSheetSize = gl.getUniformLocation(clothProg, "uSheetSize");
    this.cRadius = gl.getUniformLocation(clothProg, "uRadius");
    this.cAlpha = gl.getUniformLocation(clothProg, "uAlpha");
    this.cReveal = gl.getUniformLocation(clothProg, "uReveal");
    this.cIsDark = gl.getUniformLocation(clothProg, "uIsDark");

    this.sPosLoc = gl.getAttribLocation(shadowProg, "aPos");
    this.sUvLoc = gl.getAttribLocation(shadowProg, "aUv");
    this.sCanvasSize = gl.getUniformLocation(shadowProg, "uCanvasSize");
    this.sCamCenter = gl.getUniformLocation(shadowProg, "uCamCenter");
    this.sFov = gl.getUniformLocation(shadowProg, "uFov");
    this.sSheetSize = gl.getUniformLocation(shadowProg, "uSheetSize");
    this.sRadius = gl.getUniformLocation(shadowProg, "uRadius");
    this.sAlpha = gl.getUniformLocation(shadowProg, "uAlpha");
    this.sReveal = gl.getUniformLocation(shadowProg, "uReveal");
    this.sIsDark = gl.getUniformLocation(shadowProg, "uIsDark");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  static create(
    canvas: HTMLCanvasElement,
    cols: number,
    rows: number
  ): WebGLSilkRenderer | null {
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
    });
    if (!gl) return null;

    const clothProg = linkProgram(gl, CLOTH_VERT, CLOTH_FRAG);
    const shadowProg = linkProgram(gl, SHADOW_VERT, SHADOW_FRAG);
    if (!clothProg || !shadowProg) return null;

    return new WebGLSilkRenderer(gl, clothProg, shadowProg, cols, rows);
  }

  uploadTexture(texCanvas: HTMLCanvasElement): void {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      texCanvas
    );
  }

  render(
    cloth: SilkCloth3D,
    canvasW: number,
    canvasH: number,
    dpr: number,
    fov: number,
    isDark: boolean
  ): void {
    const gl = this.gl;
    const pxW = Math.round(canvasW * dpr);
    const pxH = Math.round(canvasH * dpr);
    if (gl.canvas.width !== pxW || gl.canvas.height !== pxH) {
      gl.canvas.width = pxW;
      gl.canvas.height = pxH;
    }

    gl.viewport(0, 0, pxW, pxH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const reveal = Math.max(0, Math.min(1, cloth.unfold));
    const alpha = Math.max(0, Math.min(1, Math.pow(reveal, 0.72) * 1.15));
    if (alpha <= 0.006 || reveal <= 0.008) return;

    const { cols, rows, nodes } = cloth;

    // 1. Pack live 3D vertex positions + smooth central-difference per-vertex normals!
    for (let r = 0; r < rows; r++) {
      const rPrev = r > 0 ? r - 1 : r;
      const rNext = r < rows - 1 ? r + 1 : r;
      for (let c = 0; c < cols; c++) {
        const cPrev = c > 0 ? c - 1 : c;
        const cNext = c < cols - 1 ? c + 1 : c;

        const idx = r * cols + c;
        const n = nodes[idx];
        const p3 = idx * 3;
        this.posData[p3] = n.x;
        this.posData[p3 + 1] = n.y;
        this.posData[p3 + 2] = n.z;

        const nL = nodes[r * cols + cPrev];
        const nR = nodes[r * cols + cNext];
        const nU = nodes[rPrev * cols + c];
        const nD = nodes[rNext * cols + c];

        // Tangent U (left -> right) and Tangent V (up -> down)
        const tx = nR.x - nL.x;
        const ty = nR.y - nL.y;
        const tz = nR.z - nL.z;

        const bx = nD.x - nU.x;
        const by = nD.y - nU.y;
        const bz = nD.z - nU.z;

        // Smooth surface normal = T x B (flipped to face +Z toward camera)
        let nx = ty * bz - tz * by;
        let ny = tz * bx - tx * bz;
        let nz = tx * by - ty * bx;
        if (nz < 0) {
          nx = -nx;
          ny = -ny;
          nz = -nz;
        }
        const len = Math.hypot(nx, ny, nz) || 1;
        this.normData[p3] = nx / len;
        this.normData[p3 + 1] = ny / len;
        this.normData[p3 + 2] = nz / len;
      }
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, this.posData, gl.DYNAMIC_DRAW);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, this.normData, gl.DYNAMIC_DRAW);

    const camX = cloth.padX + cloth.sheetW * 0.5;
    const camY = cloth.padTop + cloth.sheetH * 0.36;

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idxBuf);

    // 2. Pass 1: Soft depth-projected ambient shadow (no depth test)
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.shadowProg);
    gl.uniform2f(this.sCanvasSize, canvasW, canvasH);
    gl.uniform2f(this.sCamCenter, camX, camY);
    gl.uniform1f(this.sFov, fov);
    gl.uniform2f(this.sSheetSize, cloth.sheetW, cloth.sheetH);
    gl.uniform1f(this.sRadius, 14.0);
    gl.uniform1f(this.sAlpha, alpha);
    gl.uniform1f(this.sReveal, reveal);
    gl.uniform1f(this.sIsDark, isDark ? 1.0 : 0.0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf);
    gl.enableVertexAttribArray(this.sPosLoc);
    gl.vertexAttribPointer(this.sPosLoc, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuf);
    gl.enableVertexAttribArray(this.sUvLoc);
    gl.vertexAttribPointer(this.sUvLoc, 2, gl.FLOAT, false, 0, 0);

    gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);
    gl.disableVertexAttribArray(this.sPosLoc);
    gl.disableVertexAttribArray(this.sUvLoc);

    // 3. Pass 2: Smooth-normal lit silk cloth mesh
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(this.clothProg);

    gl.uniform2f(this.cCanvasSize, canvasW, canvasH);
    gl.uniform2f(this.cCamCenter, camX, camY);
    gl.uniform1f(this.cFov, fov);
    gl.uniform2f(this.cSheetSize, cloth.sheetW, cloth.sheetH);
    gl.uniform1f(this.cRadius, 14.0);
    gl.uniform1f(this.cAlpha, alpha);
    gl.uniform1f(this.cReveal, reveal);
    gl.uniform1f(this.cIsDark, isDark ? 1.0 : 0.0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.uniform1i(this.cTex, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf);
    gl.enableVertexAttribArray(this.cPosLoc);
    gl.vertexAttribPointer(this.cPosLoc, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.normBuf);
    gl.enableVertexAttribArray(this.cNormLoc);
    gl.vertexAttribPointer(this.cNormLoc, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuf);
    gl.enableVertexAttribArray(this.cUvLoc);
    gl.vertexAttribPointer(this.cUvLoc, 2, gl.FLOAT, false, 0, 0);

    gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);
    gl.disableVertexAttribArray(this.cPosLoc);
    gl.disableVertexAttribArray(this.cNormLoc);
    gl.disableVertexAttribArray(this.cUvLoc);
  }

  dispose(): void {
    const gl = this.gl;
    gl.deleteBuffer(this.posBuf);
    gl.deleteBuffer(this.normBuf);
    gl.deleteBuffer(this.uvBuf);
    gl.deleteBuffer(this.idxBuf);
    gl.deleteTexture(this.texture);
    gl.deleteProgram(this.clothProg);
    gl.deleteProgram(this.shadowProg);
  }
}
