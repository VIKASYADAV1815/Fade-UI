/**
 * Fade UI — Sculptural Obsidian-Prism Film-Grain WebGL Voice Orb
 *
 * 100% smooth analytic optical curves (ZERO jagged fractal noise, ZERO
 * lightning veins, ZERO center seam, ZERO canvas-edge box clipping).
 * - Deep velvety pitch-black obsidian core with bold white-hot / magenta /
 *   cyan / crimson refracted crescents and fine photographic film grain.
 * - Idle: slow hypnotic orbital sweep & gentle breathing.
 * - Active: faster, brighter, more vibrant internal gradient motion while
 *   keeping a razor-crisp circular silhouette.
 */

export interface OrbUniforms {
  flow: number; // phase-integrated smooth internal wave drift
  swirl: number; // phase-integrated slow->fast orbital sweep
  colorShift: number; // subtle spectral tint shift
  amp: number; // 0..1 smoothed acoustic energy
  active: number; // 0..1 smooth active brightness & vibrancy
  pulse: number; // 0..1 transient toggle bloom
  think: number; // 0..1 warm-amber spectral accent while thinking
  isDark: number; // 0 or 1
  accentRgb: [number, number, number];
}

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

varying vec2 v_uv;

uniform float u_flow;
uniform float u_swirl;
uniform float u_colorShift;
uniform float u_amp;
uniform float u_active;
uniform float u_pulse;
uniform float u_think;
uniform float u_dark;
uniform vec3  u_accent;
uniform vec2  u_res;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

void main() {
  vec2 p = (v_uv - 0.5) * 2.0;
  float dist = length(p);

  // Strict circular silhouette with generous margin for soft feathered gradient edge
  float radius = 0.72 + 0.010 * u_active + 0.008 * u_pulse;

  // Soft feathered gradient perimeter (no harsh sticker cutout, strictly edge0 < edge1)
  float mask = 1.0 - smoothstep(radius - 0.052, radius + 0.032, dist);

  // Normalized sphere coordinates (100% C-infinity smooth at center, ZERO atan seam!)
  vec2 sp = p / max(radius, 0.001);
  float r = length(sp);

  // Smooth orbital rotation + ultra-soft low-frequency liquid sway (NO jagged noise!)
  vec2 rp = rot2(u_swirl) * sp;
  vec2 sway = vec2(
    sin(rp.y * 1.9 + u_flow) * 0.11 + cos(rp.x * 1.4 - u_flow * 0.7) * 0.05,
    cos(rp.x * 1.9 - u_flow * 0.85) * 0.11 + sin(rp.y * 1.5 + u_flow * 0.6) * 0.05
  ) * (0.78 + 0.42 * u_active + 0.25 * u_amp);

  vec2 wp = rp + sway;

  // 1. Deep velvety pure-obsidian glass core (negative space is key!)
  vec3 col = vec3(0.014, 0.014, 0.022);

  // Active energy multiplier (calm luminous at idle -> vivid brighter when active)
  float energy = 0.90 + 0.34 * u_active + 0.20 * u_amp + 0.26 * u_pulse;

  // 2. Hero Sweeping Lower-Left Crescent & Luminous Plume (White -> Gold -> Magenta -> Cyan)
  vec2 dirHero = normalize(vec2(-0.74, -0.50));
  float sideHero = smoothstep(-0.28, 0.92, dot(wp, dirHero));

  // Curved thick inner rim arc
  float rimHero = smoothstep(0.42, 0.96, r) * pow(sideHero, 1.35);

  // Soft sculptural luminous belly sweeping inward from bottom-left
  vec2 bellyPos = wp - vec2(-0.32, -0.46);
  float belly = exp(-dot(bellyPos, bellyPos) * 3.1) * (0.85 + 0.25 * u_active);

  // Smooth magenta S-fold curving upward-left along the belly edge
  vec2 foldPos = rot2(0.42) * (wp - vec2(-0.46, -0.10));
  float magentaFold = exp(-(foldPos.y * foldPos.y * 11.0 + foldPos.x * foldPos.x * 2.6)) * (1.0 - smoothstep(0.40, 0.98, r));

  // Electric cyan/blue glow flanking top-left and lower-right shoulder of the white plume
  vec2 cyanTopPos = wp - vec2(-0.62, 0.30);
  float cyanTop = exp(-dot(cyanTopPos, cyanTopPos) * 5.2) * smoothstep(0.32, 0.94, r);
  vec2 cyanLowPos = wp - vec2(0.10, -0.56);
  float cyanLow = exp(-dot(cyanLowPos, cyanLowPos) * 5.8) * smoothstep(0.20, 0.90, r);

  // Warm peach / coral transition zone right beside the white-hot core
  vec2 warmPos = wp - vec2(-0.34, -0.32);
  float warmZone = exp(-dot(warmPos, warmPos) * 5.4);

  // Build Hero Crescent colors (clean layered optical light)
  vec3 cCyan    = vec3(0.06, 0.68, 1.00);
  vec3 cCobalt  = vec3(0.14, 0.30, 0.96);
  vec3 cMagenta = vec3(0.92, 0.16, 0.56);
  vec3 cViolet  = vec3(0.56, 0.14, 0.94);
  vec3 cWarm    = vec3(1.00, 0.58, 0.28);
  vec3 cCrimson = vec3(0.98, 0.14, 0.22);
  vec3 cMintLip = vec3(0.35, 0.96, 0.62);

  // Subtle thinking warmth shift
  cCyan = mix(cCyan, vec3(0.35, 0.82, 1.0), u_active * 0.35);
  cMagenta = mix(cMagenta, vec3(1.0, 0.48, 0.24), u_think * 0.42);

  col += cCobalt * (rimHero * 0.48 + cyanLow * 0.45) * energy;
  col += cCyan * (cyanTop * 0.95 + cyanLow * 0.85) * energy;
  col += mix(cViolet, cMagenta, 0.68) * (magentaFold * 0.92 + rimHero * 0.28) * energy;
  col += cWarm * warmZone * 0.68 * energy;

  // White-hot luminous crescent core on bottom-left
  float heroHot = smoothstep(0.46, 1.05, rimHero * 0.92 + belly * 0.95);
  col += vec3(1.00, 0.98, 0.96) * heroHot * (1.02 + 0.28 * u_active + 0.24 * u_pulse);

  // Subtle emerald/cyan optical dispersion on the outermost left lip
  float leftLip = exp(-pow((r - 0.95) * 16.0, 2.0)) * smoothstep(0.10, 0.88, dot(rp, normalize(vec2(-0.96, -0.18))));
  col += cMintLip * leftLip * 0.55 * energy;

  // 3. Soft Diagonal Interior Reflection Sheen (Upper-Left to Center — pure Gaussian smoothness)
  vec2 sheenP = rot2(-0.52) * (wp - vec2(-0.14, 0.26));
  float sheen = exp(-(sheenP.y * sheenP.y * 20.0 + sheenP.x * sheenP.x * 2.5)) * (1.0 - smoothstep(0.68, 0.96, r));
  vec3 sheenCol = mix(cMagenta * 0.85, cCyan * 0.72, smoothstep(-0.35, 0.35, sheenP.x));
  col += sheenCol * sheen * (0.48 + 0.26 * u_active);

  // 4. Secondary Sleek Right-Side Crescent Rim (Crimson -> White-Hot -> Cyan-Aqua)
  vec2 dirRight = normalize(vec2(0.86, -0.22));
  float sideRight = smoothstep(0.02, 0.95, dot(rp - sway * 0.35, dirRight));
  float rightArc = exp(-pow((r - 0.89) * 9.5, 2.0)) * pow(sideRight, 1.45);

  // Crimson-red flare at upper-right (1:30) and lower-right (5:00) shoulders
  float crimsonUpper = exp(-pow((r - 0.88) * 9.0, 2.0)) * pow(smoothstep(0.32, 0.94, dot(rp, normalize(vec2(0.62, 0.76)))), 1.5);
  float crimsonLower = exp(-pow((r - 0.90) * 8.5, 2.0)) * pow(smoothstep(0.28, 0.94, dot(rp, normalize(vec2(0.56, -0.82)))), 1.5);
  float rightAqua = exp(-pow((r - 0.91) * 10.5, 2.0)) * pow(smoothstep(0.45, 0.95, dot(rp, normalize(vec2(0.92, 0.34)))), 1.6);

  col += cCrimson * (crimsonUpper * 0.88 + crimsonLower * 0.96) * energy;
  col += cCyan * rightAqua * 0.78 * energy;
  col += mix(cMagenta, cWarm, 0.45) * rightArc * 0.55 * energy;

  // White-hot crescent core along the right rim belly
  float rightHot = exp(-pow((r - 0.90) * 12.0, 2.0)) * pow(smoothstep(0.52, 0.97, dot(rp, normalize(vec2(0.92, -0.26)))), 1.6);
  col += vec3(1.00, 0.97, 0.94) * rightHot * (1.05 + 0.28 * u_active + 0.22 * u_pulse);

  // 5. Delicate Deep-Cobalt Rim Whisper across the Top (11:00 -> 1:00)
  float topArc = exp(-pow((r - 0.93) * 11.0, 2.0)) * smoothstep(0.22, 0.94, dot(rp, normalize(vec2(-0.08, 0.99))));
  col += cCobalt * topArc * (0.58 + 0.25 * u_active);

  // 6. Tactile Analog Photographic Film Grain (SS #2's editorial riso/lens grain!)
  float grain1 = hash21(gl_FragCoord.xy + floor(u_flow * 24.0) * 0.13) - 0.5;
  float grain2 = hash21(gl_FragCoord.xy * 0.5 + vec2(17.3, 41.9)) - 0.5;
  float filmGrain = grain1 * 0.65 + grain2 * 0.35;
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  // Concentrated in the luminous gradient transitions, clean inside pure black core
  float grainMask = smoothstep(0.025, 0.38, luma) * (1.0 - 0.50 * smoothstep(0.78, 1.15, luma));
  col += filmGrain * (0.145 * grainMask);

  // Smooth filmic roll-off (preserves vivid saturation + bright white-hot highlights)
  col = col / (1.0 + col * 0.22);
  col = clamp(col, 0.0, 1.0);

  // Soft feathered chromatic gradient falloff at the outer lip (strictly 0.0 before r = 0.96 -> ZERO box!)
  float outerDist = max(0.0, dist - (radius - 0.02));
  float edgeGuard = 1.0 - smoothstep(radius + 0.01, 0.96, dist);
  vec3 outerTint = mix(cCobalt, cCrimson, smoothstep(-0.3, 0.7, dot(rp, normalize(vec2(0.7, -0.5)))));
  outerTint = mix(outerTint, cCyan, smoothstep(0.2, 0.9, dot(rp, normalize(vec2(-0.8, 0.2)))));
  outerTint = mix(outerTint, cMagenta, smoothstep(0.1, 0.85, dot(rp, normalize(vec2(-0.5, -0.7)))) * 0.45);
  float auraBase = mix(0.26, 0.22, u_dark);
  float aura = exp(-pow(outerDist * 11.5, 2.0)) * (auraBase + 0.16 * u_active + 0.12 * u_pulse) * edgeGuard;

  vec3 finalRgb = mix(outerTint, col, smoothstep(0.0, 0.75, mask));
  float finalAlpha = clamp(max(mask, aura), 0.0, 1.0);

  gl_FragColor = vec4(finalRgb, finalAlpha);
}
`;

export class VoiceOrbGL {
  private gl: WebGLRenderingContext;
  private program: WebGLProgram;
  private locs: Record<string, WebGLUniformLocation | null>;
  private buffer: WebGLBuffer | null;

  constructor(canvas: HTMLCanvasElement) {
    const gl =
      canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        premultipliedAlpha: false,
      }) ||
      (canvas.getContext("experimental-webgl", {
        alpha: true,
        antialias: true,
        premultipliedAlpha: false,
      }) as WebGLRenderingContext | null);

    if (!gl) {
      throw new Error("WebGL unavailable");
    }
    this.gl = gl;

    const vs = this.compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = this.compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    const prog = gl.createProgram();
    if (!prog) throw new Error("Program init failed");
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || "Shader link failed");
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    this.program = prog;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    this.buffer = buf;

    const posLoc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    this.locs = {
      u_flow: gl.getUniformLocation(prog, "u_flow"),
      u_swirl: gl.getUniformLocation(prog, "u_swirl"),
      u_colorShift: gl.getUniformLocation(prog, "u_colorShift"),
      u_amp: gl.getUniformLocation(prog, "u_amp"),
      u_active: gl.getUniformLocation(prog, "u_active"),
      u_pulse: gl.getUniformLocation(prog, "u_pulse"),
      u_think: gl.getUniformLocation(prog, "u_think"),
      u_dark: gl.getUniformLocation(prog, "u_dark"),
      u_accent: gl.getUniformLocation(prog, "u_accent"),
      u_res: gl.getUniformLocation(prog, "u_res"),
    };
  }

  private compile(type: number, src: string): WebGLShader {
    const sh = this.gl.createShader(type);
    if (!sh) throw new Error("Shader alloc failed");
    this.gl.shaderSource(sh, src);
    this.gl.compileShader(sh);
    if (!this.gl.getShaderParameter(sh, this.gl.COMPILE_STATUS)) {
      const log = this.gl.getShaderInfoLog(sh) || "Shader compile error";
      this.gl.deleteShader(sh);
      throw new Error(log);
    }
    return sh;
  }

  render(w: number, h: number, u: OrbUniforms) {
    const gl = this.gl;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.program);

    gl.uniform1f(this.locs.u_flow, u.flow);
    gl.uniform1f(this.locs.u_swirl, u.swirl);
    gl.uniform1f(this.locs.u_colorShift, u.colorShift);
    gl.uniform1f(this.locs.u_amp, u.amp);
    gl.uniform1f(this.locs.u_active, u.active);
    gl.uniform1f(this.locs.u_pulse, u.pulse);
    gl.uniform1f(this.locs.u_think, u.think);
    gl.uniform1f(this.locs.u_dark, u.isDark);
    gl.uniform3f(
      this.locs.u_accent,
      u.accentRgb[0],
      u.accentRgb[1],
      u.accentRgb[2]
    );
    gl.uniform2f(this.locs.u_res, w, h);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  destroy() {
    if (this.buffer) this.gl.deleteBuffer(this.buffer);
    this.gl.deleteProgram(this.program);
  }
}

export function hexToNormalizedRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16) / 255,
      parseInt(clean[1] + clean[1], 16) / 255,
      parseInt(clean[2] + clean[2], 16) / 255,
    ];
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16) / 255,
      parseInt(clean.slice(2, 4), 16) / 255,
      parseInt(clean.slice(4, 6), 16) / 255,
    ];
  }
  return [0.145, 0.388, 0.922];
}
