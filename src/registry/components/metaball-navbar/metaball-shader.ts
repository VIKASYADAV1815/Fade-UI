/**
 * Self-contained WebGL 1.0 Flat-Bar Jelly Metaball Shader
 * - Uses per-side corner radii (rLeft, rRight) so fused pills form a 100% razor-straight
 *   rectangular capsule with ZERO seam bumps or dips at rest.
 * - Uses per-boundary dynamic smooth-minimum k(gap) so a lush concave jelly bridge
 *   forms ONLY while pills are stretching apart or fusing back together, with smooth
 *   color bleeding through the jelly neck and crisp 4K SDF antialiasing.
 */

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  vUv.y = 1.0 - vUv.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

#define MAX_PILLS 6

uniform vec2 uResolution;
uniform int uCount;
uniform vec4 uBoxes[MAX_PILLS];     // xy = center px, zw = halfSize px
uniform vec2 uRadii[MAX_PILLS];     // x = left corner radius px, y = right corner radius px
uniform vec3 uColors[MAX_PILLS];    // rgb 0..1
uniform float uBridgeK[MAX_PILLS];  // smoothK between pill (i-1) and pill i
uniform float uCenterY;             // horizontal bar center Y px
uniform float uHalfH;               // exact half-height of bar px

varying vec2 vUv;

// Rounded box SDF with independent left & right corner radii
float sdRoundBoxLR(vec2 p, vec2 b, float rL, float rR) {
  float r = (p.x > 0.0) ? rR : rL;
  vec2 q = abs(p) - b + vec2(r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 px = vUv * uResolution;

  float d = 1e5;
  vec3 col = vec3(0.0);

  for (int i = 0; i < MAX_PILLS; i++) {
    if (i >= uCount) break;
    vec4 box = uBoxes[i];
    vec2 rad = uRadii[i];
    float di = sdRoundBoxLR(px - box.xy, box.zw, rad.x, rad.y);

    if (i == 0) {
      d = di;
      col = uColors[0];
    } else {
      float k = uBridgeK[i];
      if (k > 0.5) {
        // Polynomial smooth minimum creates an organic concave jelly neck bridge
        float h = max(k - abs(d - di), 0.0) / k;
        float dMerged = min(d, di) - h * h * k * 0.25;

        // Silky color bleed flowing right across the jelly bridge
        float m = clamp(0.5 + 0.5 * (d - di) / max(1.0, k * 0.95), 0.0, 1.0);
        m = m * m * (3.0 - 2.0 * m);

        d = dMerged;
        col = mix(col, uColors[i], m);
      } else {
        // Pure crisp union when completely fused (rInner = 0) or fully detached
        if (di < d) {
          d = di;
          col = uColors[i];
        }
      }
    }
  }

  // Strictly flat top & bottom rails so the jelly bridge ALWAYS pinches inward cleanly
  float dRail = abs(px.y - uCenterY) - uHalfH;
  d = max(d, dRail);

  // Razor-sharp 4K SDF antialiasing
  float alpha = 1.0 - smoothstep(-0.75, 0.75, d);
  if (alpha < 0.004) discard;

  // Subtle top-lip specular polish
  float ny = clamp((px.y - (uCenterY - uHalfH)) / max(1.0, uHalfH * 2.0), 0.0, 1.0);
  float topSheen = pow(1.0 - ny, 3.4) * 0.075;
  col += vec3(1.0) * topSheen;

  gl_FragColor = vec4(col * alpha, alpha);
}
`;

export interface MetaballPillUniform {
  cx: number;
  cy: number;
  hw: number;
  hh: number;
  rLeft: number;
  rRight: number;
  color: [number, number, number];
  /** Dynamic jelly bridge radius between previous pill and this pill */
  bridgeK: number;
}

export interface MetaballRenderer {
  resize: (width: number, height: number, dpr: number) => void;
  render: (params: {
    pills: MetaballPillUniform[];
    centerY: number;
    halfH: number;
  }) => void;
  destroy: () => void;
}

export function createMetaballRenderer(
  canvas: HTMLCanvasElement
): MetaballRenderer | null {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );

  const aPos = gl.getAttribLocation(prog, "aPos");
  const uResolution = gl.getUniformLocation(prog, "uResolution");
  const uCount = gl.getUniformLocation(prog, "uCount");
  const uBoxes = gl.getUniformLocation(prog, "uBoxes");
  const uRadii = gl.getUniformLocation(prog, "uRadii");
  const uColors = gl.getUniformLocation(prog, "uColors");
  const uBridgeK = gl.getUniformLocation(prog, "uBridgeK");
  const uCenterY = gl.getUniformLocation(prog, "uCenterY");
  const uHalfH = gl.getUniformLocation(prog, "uHalfH");

  const boxArr = new Float32Array(6 * 4);
  const radArr = new Float32Array(6 * 2);
  const colArr = new Float32Array(6 * 3);
  const bridgeArr = new Float32Array(6);

  let curDpr = 1;
  let w = 1;
  let h = 1;

  return {
    resize(width, height, dpr) {
      curDpr = dpr;
      w = Math.max(1, Math.round(width * dpr));
      h = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    },
    render({ pills, centerY, halfH }) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      const count = Math.min(6, pills.length);
      for (let i = 0; i < count; i++) {
        const p = pills[i];
        boxArr[i * 4 + 0] = p.cx * curDpr;
        boxArr[i * 4 + 1] = p.cy * curDpr;
        boxArr[i * 4 + 2] = p.hw * curDpr;
        boxArr[i * 4 + 3] = p.hh * curDpr;

        radArr[i * 2 + 0] = p.rLeft * curDpr;
        radArr[i * 2 + 1] = p.rRight * curDpr;

        colArr[i * 3 + 0] = p.color[0];
        colArr[i * 3 + 1] = p.color[1];
        colArr[i * 3 + 2] = p.color[2];

        bridgeArr[i] = p.bridgeK * curDpr;
      }

      gl.uniform2f(uResolution, w, h);
      gl.uniform1i(uCount, count);
      gl.uniform4fv(uBoxes, boxArr);
      gl.uniform2fv(uRadii, radArr);
      gl.uniform3fv(uColors, colArr);
      gl.uniform1fv(uBridgeK, bridgeArr);
      gl.uniform1f(uCenterY, centerY * curDpr);
      gl.uniform1f(uHalfH, halfH * curDpr);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    destroy() {
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
