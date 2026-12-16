"use client";

/**
 * Real-time WebGL GLSL Fragment Shader for Kinetic Hold-to-Delete.
 * Renders a living, turbulent 3-octave fBM thermal ionization wavefront sweeping across
 * the button surface with a razor-sharp incandescent leading edge, subtle micro-grain,
 * and an expanding shockwave ring upon 100% completion.
 * Includes a crisp 2D canvas fallback if WebGL is unavailable.
 */

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;
varying vec2 v_uv;

uniform float u_time;
uniform float u_progress;
uniform float u_shock;
uniform vec2 u_res;
uniform vec3 u_color;
uniform float u_dark;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.52;
  for (int i = 0; i < 3; i++) {
    v += amp * noise(p);
    p = p * 2.04 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = vec2(uv.x * aspect, uv.y);

  // Turbulent organic displacement along the moving progress frontier
  float n1 = fbm(p * vec2(2.6, 5.2) + vec2(-u_time * 1.45, u_time * 0.45));
  float n2 = fbm(p * vec2(5.5, 9.0) + vec2(-u_time * 2.4, -u_time * 0.8));
  float turbulence = (n1 - 0.5) * 0.11 + (n2 - 0.5) * 0.045;

  float env = smoothstep(0.0, 0.12, u_progress) * (1.0 - smoothstep(0.92, 1.0, u_progress) * 0.55);
  float front = u_progress * 1.08 - 0.04 + turbulence * env;

  float dist = uv.x - front;

  float fillMask = 1.0 - smoothstep(-0.022, 0.018, dist);
  float edgeCore = exp(-abs(dist) * 46.0) * smoothstep(0.005, 0.06, u_progress);
  float edgeGlow = exp(-abs(dist) * 14.0) * smoothstep(0.01, 0.08, u_progress);

  float vein = smoothstep(0.42, 0.78, n1 * 0.65 + n2 * 0.35);
  float grain = (hash(uv * u_res + fract(u_time * 17.0)) - 0.5) * 0.045;

  vec3 deepTint = u_color * mix(0.72, 0.86, u_dark);
  vec3 brightTint = mix(u_color, vec3(1.0, 0.56, 0.36), 0.38);
  vec3 hotCore = vec3(1.0, 0.94, 0.88);

  vec3 col = mix(deepTint, brightTint, vein * 0.55 + u_progress * 0.25);
  col += brightTint * edgeGlow * 0.55;
  col = mix(col, hotCore, clamp(edgeCore * (0.65 + u_progress * 0.35), 0.0, 0.92));

  if (u_shock > 0.001) {
    float r = length((uv - vec2(0.5)) * vec2(aspect, 1.0));
    float ringPos = (1.0 - u_shock) * aspect * 0.72;
    float ring = exp(-abs(r - ringPos) * 18.0) * u_shock;
    col = mix(col, hotCore, clamp(ring * 0.9, 0.0, 1.0));
  }

  float baseAlpha = fillMask * (mix(0.88, 0.94, u_dark) + vein * 0.06);
  float edgeAlpha = edgeGlow * 0.42 + edgeCore * 0.85;
  float shockAlpha = u_shock * 0.55;
  float alpha = clamp(max(baseAlpha, edgeAlpha) + shockAlpha, 0.0, 1.0);
  alpha *= smoothstep(0.002, 0.02, u_progress + u_shock);

  gl_FragColor = vec4(clamp(col + grain, 0.0, 1.0), alpha);
}
`;

export interface VaporShaderHandle {
  render: (progress: number, shock: number, isDark: boolean) => void;
  resize: (width: number, height: number) => void;
  destroy: () => void;
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 6) {
    const n = parseInt(clean, 16);
    if (!Number.isNaN(n)) {
      return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
    }
  }
  return [0.88, 0.22, 0.26];
}

export function createVaporShader(
  canvas: HTMLCanvasElement,
  hexColor = "#e11d48"
): VaporShaderHandle {
  const gl =
    canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: true }) ||
    canvas.getContext("experimental-webgl");

  const startTime = performance.now();
  const rgb = hexToRgbNorm(hexColor);

  if (!gl) {
    const ctx = canvas.getContext("2d");
    return {
      resize(w, h) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.round(w * dpr));
        canvas.height = Math.max(1, Math.round(h * dpr));
      },
      render(progress, shock) {
        if (!ctx) return;
        const { width, height } = canvas;
        ctx.clearRect(0, 0, width, height);
        if (progress <= 0.002 && shock <= 0.002) return;

        const t = (performance.now() - startTime) * 0.004;
        const frontX = width * progress;
        const grad = ctx.createLinearGradient(0, 0, Math.max(frontX, 1), 0);
        grad.addColorStop(0, "rgba(225, 29, 72, 0.86)");
        grad.addColorStop(0.84, "rgba(244, 63, 94, 0.92)");
        grad.addColorStop(1, "rgba(255, 235, 224, 0.98)");

        ctx.beginPath();
        ctx.moveTo(0, 0);
        const steps = 14;
        for (let i = 0; i <= steps; i++) {
          const y = (i / steps) * height;
          const wave = Math.sin(i * 0.9 + t * 2.2) * 5 * Math.sin(progress * Math.PI);
          ctx.lineTo(Math.max(0, frontX + wave), y);
        }
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      },
      destroy() {},
    };
  }

  const webgl = gl as WebGLRenderingContext;

  const compile = (type: number, src: string) => {
    const sh = webgl.createShader(type);
    if (!sh) return null;
    webgl.shaderSource(sh, src);
    webgl.compileShader(sh);
    if (!webgl.getShaderParameter(sh, webgl.COMPILE_STATUS)) {
      webgl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(webgl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(webgl.FRAGMENT_SHADER, FRAG_SRC);
  const prog = webgl.createProgram();
  if (!vs || !fs || !prog) {
    return { resize() {}, render() {}, destroy() {} };
  }

  webgl.attachShader(prog, vs);
  webgl.attachShader(prog, fs);
  webgl.linkProgram(prog);
  webgl.useProgram(prog);

  const buf = webgl.createBuffer();
  webgl.bindBuffer(webgl.ARRAY_BUFFER, buf);
  webgl.bufferData(
    webgl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    webgl.STATIC_DRAW
  );

  const posLoc = webgl.getAttribLocation(prog, "a_pos");
  webgl.enableVertexAttribArray(posLoc);
  webgl.vertexAttribPointer(posLoc, 2, webgl.FLOAT, false, 0, 0);

  const uTime = webgl.getUniformLocation(prog, "u_time");
  const uProg = webgl.getUniformLocation(prog, "u_progress");
  const uShock = webgl.getUniformLocation(prog, "u_shock");
  const uRes = webgl.getUniformLocation(prog, "u_res");
  const uColor = webgl.getUniformLocation(prog, "u_color");
  const uDark = webgl.getUniformLocation(prog, "u_dark");

  webgl.enable(webgl.BLEND);
  webgl.blendFunc(webgl.SRC_ALPHA, webgl.ONE_MINUS_SRC_ALPHA);

  return {
    resize(w, h) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      webgl.viewport(0, 0, canvas.width, canvas.height);
    },
    render(progress, shock, isDark) {
      webgl.clearColor(0, 0, 0, 0);
      webgl.clear(webgl.COLOR_BUFFER_BIT);
      if (progress <= 0.001 && shock <= 0.001) return;

      webgl.useProgram(prog);
      webgl.uniform1f(uTime, (performance.now() - startTime) * 0.001);
      webgl.uniform1f(uProg, Math.max(0, Math.min(1, progress)));
      webgl.uniform1f(uShock, Math.max(0, Math.min(1, shock)));
      webgl.uniform2f(uRes, canvas.width, canvas.height);
      webgl.uniform3f(uColor, rgb[0], rgb[1], rgb[2]);
      webgl.uniform1f(uDark, isDark ? 1.0 : 0.0);
      webgl.drawArrays(webgl.TRIANGLES, 0, 6);
    },
    destroy() {
      webgl.deleteBuffer(buf);
      webgl.deleteProgram(prog);
      webgl.deleteShader(vs);
      webgl.deleteShader(fs);
    },
  };
}
