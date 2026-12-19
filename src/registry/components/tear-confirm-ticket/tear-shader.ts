export interface TearShaderState {
  tear: number; // 0..1 progressive unzip along perforation seam
  pullX: number; // live cursor X offset in card-width units
  pullY: number; // live cursor Y offset in card-height units (positive = downward)
  detach: number; // 0..1 fly-away after full tear
  detachVelX: number; // cursor release X direction
  detachVelY: number; // cursor release Y direction
  torn: boolean;
  isDark: boolean;
  accentHex: string;
}

export interface TearShaderHandle {
  resize: (width: number, height: number) => void;
  updateTexture: (opts: {
    isDark: boolean;
    torn: boolean;
    title: string;
    subtitle: string;
    passId: string;
    accentHex: string;
  }) => void;
  render: (state: TearShaderState) => void;
  destroy: () => void;
}

const SEAM_U = 0.725;
const CARD_ASPECT = 408 / 182;

function hexToRgb01(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return [0.145, 0.388, 0.922];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const VERT_SRC = `
  precision highp float;

  attribute vec2 aUv;
  attribute float aSide; // 0.0 = left main pass, 1.0 = right tear stub

  uniform vec2 uScale;
  uniform vec2 uCenter;
  uniform float uTear;
  uniform vec2 uPull;      // direct 1:1 cursor displacement (x = right, y = down)
  uniform float uDetach;
  uniform vec2 uDetachVel;
  uniform float uShadowPass;

  varying vec2 vUv;
  varying float vSide;
  varying vec3 vNormal;
  varying float vLift;
  varying float vCrease;

  // 1:1 cursor-driven inextensible cylindrical cardstock peel & tear kinematics
  vec3 evalPos(vec2 uv, float side) {
    float x = (uv.x - 0.5) * 2.0;
    float y = (uv.y - 0.5) * 2.0;
    float z = 0.0;

    float seamX = (${SEAM_U.toFixed(3)} - 0.5) * 2.0;
    float tearFront = 1.0 - uTear;

    if (side < 0.5) {
      // LEFT MAIN PASS: rock-solid anchored with whisper-subtle flex right at active rip point
      float nearSeam = smoothstep(0.56, ${SEAM_U.toFixed(3)}, uv.x);
      float atRip = exp(-pow((uv.y - tearFront) * 5.2, 2.0));
      float tension = uTear * (1.0 - uDetach) * nearSeam * atRip;
      z += tension * 0.02;
      x += tension * (0.005 + clamp(uPull.x, -0.1, 0.8) * 0.009);
    } else {
      // RIGHT TEAR STUB: directly tracks cursor (uPull.x, uPull.y) with real cylindrical paper bend
      float dxNorm = clamp((uv.x - ${SEAM_U.toFixed(3)}) / (1.0 - ${SEAM_U.toFixed(3)}), 0.0, 1.0);
      float s = max(0.0, uv.y - tearFront); // 0 at tear point -> uTear at top edge

      // Peel mask ramps smoothly above active tear frontier; below stays pinned to seam
      float peelMask = smoothstep(0.0, 0.13, s);

      // Cursor-driven pull magnitude controls real bend curvature & flap lift
      float pullRight = clamp(uPull.x, -0.18, 1.35);
      float pullDown = clamp(uPull.y, -0.12, 1.45);
      float pullMag = length(vec2(max(0.0, pullRight), max(0.0, pullDown)));

      // Inextensible cylindrical curl strictly coupled to live cursor pull
      float k = 0.85 + pullMag * 1.15;
      float sEff = s * (1.04 - dxNorm * 0.12);
      float theta = min(sEff * k * 1.38, 1.32);

      float invK = 1.0 / max(0.001, k * 1.38);
      float arcDrop = (sEff - sin(theta) * invK) * 1.25;
      float arcLift = (1.0 - cos(theta)) * invK * 0.82;

      // Live rotation angle tracks user's horizontal + downward cursor vector directly!
      float openAngle = clamp(pullRight * 0.34 + pullDown * 0.18, -0.06, 0.56);
      float relX = x - seamX;
      float relY = max(0.0, (uv.y - tearFront) * 2.0);
      float rotX = relX * cos(-openAngle) - relY * sin(-openAngle);
      float rotY = relX * sin(-openAngle) + relY * cos(-openAngle);

      // 1:1 cursor tracking + organic silk/paper edge wave flutter on the peeled flap!
      float followX = pullRight * 0.60 * s;
      float followY = -pullDown * 0.50 * s;
      float paperFlutter = sin(s * 5.8 + dxNorm * 2.4) * peelMask * (0.014 + pullMag * 0.016);

      float targetX = seamX + rotX + followX;
      float targetY = (tearFront - 0.5) * 2.0 + rotY - arcDrop + followY;

      x = mix(x, targetX, peelMask);
      y = mix(y, targetY, peelMask);
      // Subtle inviting micro-curl at the top-right paper edge even before tearing
      float restCornerLift = smoothstep(0.65, 1.0, uv.y) * dxNorm * dxNorm * 0.012 * (1.0 - uTear);
      z += arcLift + paperFlutter + restCornerLift + peelMask * min(0.16, pullMag * 0.09);

      // Post-tear momentum carry along cursor release vector
      if (uDetach > 0.001) {
        float d2 = uDetach * uDetach;
        float driftAngle = -uDetach * (0.18 + clamp(uDetachVel.x, 0.0, 1.0) * 0.18);
        float cx = x - seamX;
        float cy = y;
        x = seamX + cx * cos(driftAngle) - cy * sin(driftAngle) + uDetach * (0.18 + clamp(uDetachVel.x, -0.1, 1.0) * 0.32);
        y = cx * sin(driftAngle) + cy * cos(driftAngle) - d2 * 0.52 - uDetach * (0.08 + clamp(uDetachVel.y, 0.0, 1.0) * 0.25);
        z += uDetach * 0.22;
      }
    }

    return vec3(x, y, z);
  }

  void main() {
    vUv = aUv;
    vSide = aSide;

    vec3 p = evalPos(aUv, aSide);

    // Boundary-safe finite-difference tangents (ZERO degenerate normals on any edge!)
    float uMax = aSide < 0.5 ? ${SEAM_U.toFixed(3)} : 1.0;
    float eps = 0.005;

    vec3 tangU = (aUv.x + eps <= uMax)
      ? (evalPos(vec2(aUv.x + eps, aUv.y), aSide) - p)
      : (p - evalPos(vec2(aUv.x - eps, aUv.y), aSide));

    vec3 tangV = (aUv.y + eps <= 1.0)
      ? (evalPos(vec2(aUv.x, aUv.y + eps), aSide) - p)
      : (p - evalPos(vec2(aUv.x, aUv.y - eps), aSide));

    vec3 n = cross(tangU, tangV);
    float nLen = length(n);
    n = nLen > 0.00001 ? (n / nLen) : vec3(0.0, 0.0, 1.0);
    if (n.z < 0.0) n = -n;
    vNormal = n;

    vLift = max(0.0, p.z);
    vCrease = clamp(length(n.xy) * 1.35, 0.0, 1.0);

    float persp = 1.0 / (1.0 - p.z * 0.26);

    if (uShadowPass > 0.5) {
      vec2 shadowShift = vec2(0.008 + vLift * 0.10, -0.018 - vLift * 0.16);
      vec2 ndc = (p.xy * uScale * (1.0 + vLift * 0.025)) + uCenter + shadowShift;
      gl_Position = vec4(ndc, 0.5, 1.0);
    } else {
      vec2 ndc = (p.xy * persp * uScale) + uCenter;
      gl_Position = vec4(ndc, -p.z * 0.25, 1.0);
    }
  }
`;

const FRAG_SRC = `
  precision highp float;

  uniform sampler2D uTex;
  uniform float uTear;
  uniform float uDetach;
  uniform float uIsDark;
  uniform vec3 uAccent;
  uniform float uShadowPass;

  varying vec2 vUv;
  varying float vSide;
  varying vec3 vNormal;
  varying float vLift;
  varying float vCrease;

  float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
  }

  float noise1(float x) {
    float i = floor(x);
    float f = fract(x);
    float u = f * f * (3.0 - 2.0 * f);
    return mix(hash11(i), hash11(i + 1.0), u);
  }

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float sdRoundedRect(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    float aspect = ${CARD_ASPECT.toFixed(4)};
    vec2 p = vec2((vUv.x - 0.5) * aspect, vUv.y - 0.5);

    float dCard = sdRoundedRect(p, vec2(aspect * 0.5, 0.5), 0.072);

    float seamX = (${SEAM_U.toFixed(3)} - 0.5) * aspect;
    float dTopNotch = length(p - vec2(seamX, 0.5)) - 0.044;
    float dBotNotch = length(p - vec2(seamX, -0.5)) - 0.044;
    float dNotches = min(dTopNotch, dBotNotch);

    float pinholeDist = 1.0;
    if (abs(p.x - seamX) < 0.028 && abs(p.y) < 0.43) {
      float pitch = 0.046;
      float localY = mod(p.y + 0.43, pitch) - pitch * 0.5;
      pinholeDist = length(vec2(p.x - seamX, localY)) - 0.0075;
    }

    float tearFront = 1.0 - uTear;
    float isUnzipped = step(tearFront, vUv.y);
    // Richer organic cotton-rag fibrous torn deckle edge
    float fiberJagged = (noise1(vUv.y * 88.0) * 0.55 + noise1(vUv.y * 210.0) * 0.30 + noise1(vUv.y * 420.0) * 0.15 - 0.5) * 0.014 * isUnzipped;

    float alpha = 1.0 - smoothstep(-0.004, 0.005, dCard);
    alpha *= smoothstep(-0.004, 0.005, dNotches);
    alpha *= smoothstep(-0.002, 0.003, pinholeDist);

    float distFromSeam = abs(vUv.x - ${SEAM_U.toFixed(3)});
    if (isUnzipped > 0.5 && distFromSeam < 0.014) {
      float deckleEdge = (vSide < 0.5)
        ? (${SEAM_U.toFixed(3)} + fiberJagged - vUv.x)
        : (vUv.x - (${SEAM_U.toFixed(3)} + fiberJagged));
      alpha *= smoothstep(-0.001, 0.0035, deckleEdge);
    }

    if (alpha < 0.01) discard;

    if (uShadowPass > 0.5) {
      float fadeDetach = 1.0 - smoothstep(0.25, 0.95, uDetach) * vSide;
      float softShadow = (uIsDark > 0.5 ? 0.38 : 0.10) * (1.0 - min(0.55, vLift * 1.1));
      float edgeFeather = 1.0 - smoothstep(-0.05, 0.01, dCard);
      gl_FragColor = vec4(0.0, 0.0, 0.0, alpha * softShadow * (0.55 + 0.45 * edgeFeather) * fadeDetach);
      return;
    }

    float stubOpacity = vSide > 0.5 ? (1.0 - smoothstep(0.45, 0.98, uDetach)) : 1.0;
    if (stubOpacity < 0.01) discard;

    vec4 tex = texture2D(uTex, vec2(vUv.x, 1.0 - vUv.y));
    vec3 col = tex.rgb;

    // Tactile 320gsm cotton paper micro-grain + subtle horizontal paper-mill felt weave
    float fineGrain = (hash21(floor(vUv * vec2(680.0, 320.0))) - 0.5) * (uIsDark > 0.5 ? 0.016 : 0.022);
    float feltWeave = (noise1(vUv.y * 190.0 + vUv.x * 12.0) - 0.5) * (uIsDark > 0.5 ? 0.008 : 0.014);
    col += fineGrain + feltWeave;

    // Smooth wrap-diffuse paper lighting (creamy silk/paper curve shading — zero harsh gray bands!)
    vec3 N = normalize(vNormal);
    vec3 L1 = normalize(vec3(-0.26, 0.44, 0.86));
    vec3 L2 = normalize(vec3(0.58, -0.20, 0.72));
    vec3 V = vec3(0.0, 0.0, 1.0);

    float wrap1 = clamp((dot(N, L1) + 0.58) / 1.58, 0.0, 1.0);
    float wrap2 = clamp((dot(N, L2) + 0.50) / 1.50, 0.0, 1.0);

    float shade = uIsDark > 0.5
      ? (0.74 + wrap1 * 0.28 + wrap2 * 0.10)
      : (0.82 + wrap1 * 0.19 + wrap2 * 0.05);
    shade -= vCrease * (uIsDark > 0.5 ? 0.11 : 0.095) * vSide;
    col *= shade;

    // Soft cotton fiber grazing sheen along curved paper bend
    float grazing = pow(clamp(1.0 - abs(N.z), 0.0, 1.0), 1.8);
    col += vec3(1.0, 0.99, 0.97) * grazing * (uIsDark > 0.5 ? 0.09 : 0.13) * vSide;

    // Exposed bright raw cotton paper pulp along the freshly torn jagged deckle seam!
    if (isUnzipped > 0.5 && distFromSeam < 0.018) {
      float rim = smoothstep(0.018, 0.002, distFromSeam);
      vec3 pulp = uIsDark > 0.5 ? vec3(0.34, 0.35, 0.41) : vec3(1.0, 0.995, 0.975);
      col = mix(col, pulp, rim * 0.72);
    }

    float inFoilX = smoothstep(0.025, 0.029, vUv.x) * (1.0 - smoothstep(0.043, 0.047, vUv.x));
    float inFoilY = smoothstep(0.09, 0.12, vUv.y) * (1.0 - smoothstep(0.88, 0.91, vUv.y));
    float foilMask = inFoilX * inFoilY * (1.0 - vSide);
    if (foilMask > 0.01) {
      float phase = vUv.y * 1.65 + uTear * 0.8 + dot(N.xy, vec2(1.2, -0.8));
      vec3 irid = 0.62 + 0.32 * cos(6.28318 * (phase + vec3(0.0, 0.33, 0.67)));
      vec3 foilCol = mix(irid, uIsDark > 0.5 ? vec3(0.75) : vec3(0.88), 0.38);
      col = mix(col, foilCol, foilMask * (uIsDark > 0.5 ? 0.48 : 0.38));
    }

    float ripPointDist = length(vec2((vUv.x - ${SEAM_U.toFixed(3)}) * aspect, vUv.y - tearFront));
    if (uTear > 0.02 && uTear < 0.98 && uDetach < 0.1) {
      float ripGlow = exp(-ripPointDist * 38.0) * 0.28;
      col += uAccent * ripGlow;
    }

    gl_FragColor = vec4(col, alpha * stubOpacity);
  }
`;

function buildSubdividedPlane(
  uStart: number,
  uEnd: number,
  cols: number,
  rows: number,
  side: number
): { vertices: Float32Array; indices: Uint16Array } {
  const verts: number[] = [];
  const inds: number[] = [];

  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    for (let c = 0; c <= cols; c++) {
      const u = uStart + (uEnd - uStart) * (c / cols);
      verts.push(u, v, side);
    }
  }

  const stride = cols + 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i0 = r * stride + c;
      const i1 = i0 + 1;
      const i2 = i0 + stride;
      const i3 = i2 + 1;
      inds.push(i0, i1, i2, i1, i3, i2);
    }
  }

  return {
    vertices: new Float32Array(verts),
    indices: new Uint16Array(inds),
  };
}

/**
 * Renders the pass at exact Power-Of-Two 2048x1024 resolution so WebGL generates
 * full trilinear mipmaps + anisotropic filtering (razor-sharp Retina typography!).
 */
function drawPassCanvas(opts: {
  isDark: boolean;
  torn: boolean;
  title: string;
  subtitle: string;
  passId: string;
  accentHex: string;
}): HTMLCanvasElement {
  const TEX_W = 2048;
  const TEX_H = 1024;
  const W = 1224;
  const H = 546;

  const c = document.createElement("canvas");
  c.width = TEX_W;
  c.height = TEX_H;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  // Map logical 1224x546 layout directly onto POT 2048x1024 UV space
  ctx.scale(TEX_W / W, TEX_H / H);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const seamX = Math.round(W * SEAM_U);

  const bgMain = opts.isDark ? "#14151b" : "#f9f7f2";
  const bgStub = opts.isDark ? "#191a22" : "#f1eee6";
  const inkPrimary = opts.isDark ? "#f2f4f8" : "#161514";
  const inkMuted = opts.isDark ? "rgba(216,222,235,0.54)" : "rgba(28,25,22,0.52)";
  const ruleColor = opts.isDark ? "rgba(255,255,255,0.1)" : "rgba(28,25,22,0.11)";

  if (opts.isDark) {
    // Brushed Dark Titanium / Anodized Obsidian metallic gradient for main pass
    const mainMetal = ctx.createLinearGradient(0, 0, seamX, H);
    mainMetal.addColorStop(0, "#191b23");
    mainMetal.addColorStop(0.32, "#111217");
    mainMetal.addColorStop(0.64, "#1e202a");
    mainMetal.addColorStop(1, "#0f1015");
    ctx.fillStyle = mainMetal;
    ctx.fillRect(0, 0, seamX, H);

    // Subtle distinct anodized stub alloy
    const stubMetal = ctx.createLinearGradient(seamX, 0, W, H);
    stubMetal.addColorStop(0, "#1d1f28");
    stubMetal.addColorStop(0.5, "#15171e");
    stubMetal.addColorStop(1, "#1e212b");
    ctx.fillStyle = stubMetal;
    ctx.fillRect(seamX, 0, W - seamX, H);

    // Fine brushed-titanium horizontal hairline sheen
    ctx.fillStyle = "rgba(255,255,255,0.018)";
    for (let y = 0; y < H; y += 3) {
      if (y % 6 === 0) ctx.fillRect(0, y, W, 1);
    }
  } else {
    ctx.fillStyle = bgMain;
    ctx.fillRect(0, 0, seamX, H);

    ctx.fillStyle = bgStub;
    ctx.fillRect(seamX, 0, W - seamX, H);

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "rgba(255,255,255,0.45)");
    grad.addColorStop(1, "rgba(20,20,24,0.025)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.strokeStyle = opts.isDark ? "rgba(0,0,0,0.4)" : "rgba(20,20,22,0.1)";
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 9]);
  ctx.beginPath();
  ctx.moveTo(seamX, 34);
  ctx.lineTo(seamX, H - 34);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = opts.isDark ? "rgba(255,255,255,0.06)" : "rgba(20,20,22,0.05)";
  ctx.fillRect(32, 52, 22, H - 104);

  const leftPad = 88;
  const rightMainEdge = seamX - 44;

  // === TOP HEADER ROW ===
  ctx.save();
  ctx.translate(leftPad, 54);
  ctx.fillStyle = opts.isDark ? "rgba(255,255,255,0.28)" : "rgba(20,20,22,0.22)";
  ctx.beginPath();
  ctx.roundRect(12, 0, 22, 22, 6);
  ctx.fill();
  ctx.fillStyle = inkPrimary;
  ctx.beginPath();
  ctx.roundRect(0, 10, 22, 22, 6);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = inkPrimary;
  ctx.font = '500 25px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText("FADE AIRLINES", leftPad + 48, 79);

  ctx.fillStyle = inkMuted;
  ctx.font = '500 21px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = "right";
  ctx.fillText(opts.torn ? `VERIFIED · ${opts.passId}` : `PRIORITY · ${opts.passId}`, rightMainEdge, 78);
  ctx.textAlign = "left";

  ctx.fillStyle = ruleColor;
  ctx.fillRect(leftPad, 112, rightMainEdge - leftPad, 2);

  // === HERO ROUTE SECTION (SFO -> NRT) ===
  ctx.fillStyle = inkPrimary;
  ctx.font = '500 84px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText("SFO", leftPad, 214);

  ctx.textAlign = "right";
  ctx.fillText("NRT", rightMainEdge, 214);
  ctx.textAlign = "left";

  ctx.fillStyle = inkMuted;
  ctx.font = '400 23px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText("San Francisco, US", leftPad, 248);
  ctx.textAlign = "right";
  ctx.fillText("Tokyo Narita, JP", rightMainEdge, 248);
  ctx.textAlign = "left";

  const midX = (leftPad + rightMainEdge) / 2;
  ctx.strokeStyle = opts.isDark ? "rgba(255,255,255,0.22)" : "rgba(20,20,22,0.2)";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 7]);
  ctx.beginPath();
  ctx.moveTo(midX - 110, 186);
  ctx.quadraticCurveTo(midX, 148, midX + 110, 186);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = opts.accentHex === "#141416" ? inkPrimary : opts.accentHex;
  ctx.beginPath();
  ctx.moveTo(midX + 16, 167);
  ctx.lineTo(midX - 10, 157);
  ctx.lineTo(midX - 4, 167);
  ctx.lineTo(midX - 10, 177);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = inkMuted;
  ctx.font = '500 19px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("11h 15m · NONSTOP", midX, 208);
  ctx.textAlign = "left";

  // === MIDDLE TELEMETRY GRID ===
  ctx.fillStyle = ruleColor;
  ctx.fillRect(leftPad, 282, rightMainEdge - leftPad, 2);

  const cols = [
    { label: "PASSENGER", val: "V. YADAV", x: leftPad },
    { label: "FLIGHT", val: "FD 408", x: leftPad + 245 },
    { label: "GATE", val: "B14", x: leftPad + 425 },
    { label: "SEAT", val: "02A", x: leftPad + 565 },
  ];

  cols.forEach((col) => {
    ctx.fillStyle = inkMuted;
    ctx.font = '500 18px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(col.label, col.x, 322);

    ctx.fillStyle = inkPrimary;
    ctx.font = '500 29px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(col.val, col.x, 360);
  });

  // === BOTTOM ROW: BOARDING + RAZOR-SHARP CODE-128 BARCODE ===
  ctx.fillStyle = ruleColor;
  ctx.fillRect(leftPad, 392, rightMainEdge - leftPad, 2);

  ctx.fillStyle = inkMuted;
  ctx.font = '500 18px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText("BOARDING", leftPad, 434);
  ctx.fillText("CLASS", leftPad + 185, 434);

  ctx.fillStyle = inkPrimary;
  ctx.font = '500 28px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText("14:30 PST", leftPad, 472);
  ctx.fillText(opts.title.length > 14 ? "STUDIO" : opts.title.toUpperCase(), leftPad + 185, 472);

  const barPattern = [
    3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 1, 3,
    1, 1, 2, 2, 1, 3, 1, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 1,
  ];
  const barUnit = 2.4;
  const barGap = 1.6;
  const totalBarW = barPattern.reduce((acc, w) => acc + w * barUnit + barGap, 0);
  let bx = rightMainEdge - totalBarW;

  ctx.fillStyle = opts.isDark ? "rgba(244,244,246,0.82)" : "rgba(20,20,22,0.86)";
  barPattern.forEach((w, i) => {
    const pxW = w * barUnit;
    if (i % 2 === 0) {
      ctx.fillRect(bx, 418, pxW, 54);
    }
    bx += pxW + barGap;
  });

  ctx.fillStyle = inkMuted;
  ctx.font = '500 17px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = "right";
  ctx.fillText(`FD408 · SFO-NRT · ${opts.passId}`, rightMainEdge, 498);
  ctx.textAlign = "left";

  if (opts.torn) {
    ctx.save();
    ctx.translate(rightMainEdge - 140, 212);
    ctx.rotate(-0.14);
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-108, -32, 216, 64, 12);
    ctx.stroke();
    ctx.fillStyle = "rgba(16, 185, 129, 0.1)";
    ctx.fill();
    ctx.fillStyle = "#10b981";
    ctx.font = '600 26px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("BOARDED ✓", 0, 10);
    ctx.restore();
    ctx.textAlign = "left";
  }

  // === RIGHT TEAR-OFF ARCHIVAL COTTON STUB ===
  const stubCenter = seamX + (W - seamX) / 2;
  const stubLeft = seamX + 32;
  const stubRight = W - 36;
  const stubInnerW = stubRight - stubLeft;

  // Subtle recessed perforation shadow right next to the seam on the stub side
  const seamShade = ctx.createLinearGradient(seamX, 0, seamX + 26, 0);
  seamShade.addColorStop(
    0,
    opts.isDark ? "rgba(0,0,0,0.28)" : "rgba(62,54,44,0.08)"
  );
  seamShade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = seamShade;
  ctx.fillRect(seamX, 0, 26, H);

  // Top Header: GATE STUB + Sequence No.
  ctx.fillStyle = inkMuted;
  ctx.font = '500 17px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = "left";
  ctx.fillText("GATE STUB", stubLeft, 78);
  ctx.textAlign = "right";
  ctx.fillText(opts.passId, stubRight, 78);

  ctx.fillStyle = ruleColor;
  ctx.fillRect(stubLeft, 108, stubInnerW, 2);

  // Clean Vertical Route Stack
  ctx.textAlign = "left";
  ctx.fillStyle = inkPrimary;
  ctx.font = '600 40px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText("SFO", stubLeft, 166);
  ctx.textAlign = "right";
  ctx.fillText("NRT", stubRight, 166);

  // Crisp route arrow & duration line between SFO and NRT
  ctx.fillStyle = opts.accentHex === "#141416" ? inkMuted : opts.accentHex;
  ctx.textAlign = "center";
  ctx.font = '500 22px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText("→", stubCenter, 161);

  ctx.fillStyle = inkMuted;
  ctx.textAlign = "left";
  ctx.font = '400 17px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText("FLIGHT FD 408 · 14:30", stubLeft, 202);

  ctx.fillStyle = ruleColor;
  ctx.fillRect(stubLeft, 232, stubInnerW, 2);

  // 2-Column Seat / Gate Telemetry
  ctx.fillStyle = inkMuted;
  ctx.font = '500 16px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = "left";
  ctx.fillText("SEAT", stubLeft, 270);
  ctx.textAlign = "right";
  ctx.fillText("GATE", stubRight, 270);

  ctx.fillStyle = inkPrimary;
  ctx.font = '600 32px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = "left";
  ctx.fillText("02A", stubLeft, 310);
  ctx.textAlign = "right";
  ctx.fillText("B14", stubRight, 310);

  // Authentic Mini Boarding Stub Barcode (replaces plain grey lines!)
  const stubBarPattern = [
    2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1,
    1, 2, 1, 2,
  ];
  let sbx = stubLeft;
  ctx.fillStyle = opts.isDark ? "rgba(242,244,248,0.72)" : "rgba(22,21,20,0.78)";
  for (let i = 0; i < stubBarPattern.length; i++) {
    const bw = stubBarPattern[i] * 3.4;
    if (sbx + bw > stubRight) break;
    if (i % 2 === 0) {
      ctx.fillRect(sbx, 352, bw, 66);
    }
    sbx += bw + 2.4;
  }

  // Quiet bottom peel cue with delicate downward chevron
  ctx.fillStyle = inkMuted;
  ctx.textAlign = "center";
  ctx.font = '500 16px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText("PEEL DOWN TO TEAR ↓", stubCenter, 482);
  ctx.textAlign = "left";

  return c;
}

export function createTearShader(canvas: HTMLCanvasElement): TearShaderHandle | null {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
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

  const leftMesh = buildSubdividedPlane(0, SEAM_U, 28, 20, 0.0);
  const rightMesh = buildSubdividedPlane(SEAM_U, 1, 28, 28, 1.0);

  const combinedVerts = new Float32Array(
    leftMesh.vertices.length + rightMesh.vertices.length
  );
  combinedVerts.set(leftMesh.vertices, 0);
  combinedVerts.set(rightMesh.vertices, leftMesh.vertices.length);

  const leftVertCount = leftMesh.vertices.length / 3;
  const combinedInds = new Uint16Array(
    leftMesh.indices.length + rightMesh.indices.length
  );
  combinedInds.set(leftMesh.indices, 0);
  for (let i = 0; i < rightMesh.indices.length; i++) {
    combinedInds[leftMesh.indices.length + i] = rightMesh.indices[i] + leftVertCount;
  }

  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, combinedVerts, gl.STATIC_DRAW);

  const ibo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, combinedInds, gl.STATIC_DRAW);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  // Enable max anisotropic filtering for razor-sharp text even on steeply curved 3D stub!
  const anisoExt =
    gl.getExtension("EXT_texture_filter_anisotropic") ||
    gl.getExtension("MOZ_EXT_texture_filter_anisotropic") ||
    gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
  if (anisoExt) {
    const maxAniso = gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number;
    gl.texParameterf(
      gl.TEXTURE_2D,
      anisoExt.TEXTURE_MAX_ANISOTROPY_EXT,
      Math.min(16, maxAniso || 4)
    );
  }

  const aUvLoc = gl.getAttribLocation(prog, "aUv");
  const aSideLoc = gl.getAttribLocation(prog, "aSide");

  const uScaleLoc = gl.getUniformLocation(prog, "uScale");
  const uCenterLoc = gl.getUniformLocation(prog, "uCenter");
  const uTearLoc = gl.getUniformLocation(prog, "uTear");
  const uPullLoc = gl.getUniformLocation(prog, "uPull");
  const uDetachLoc = gl.getUniformLocation(prog, "uDetach");
  const uDetachVelLoc = gl.getUniformLocation(prog, "uDetachVel");
  const uIsDarkLoc = gl.getUniformLocation(prog, "uIsDark");
  const uAccentLoc = gl.getUniformLocation(prog, "uAccent");
  const uShadowPassLoc = gl.getUniformLocation(prog, "uShadowPass");
  const uTexLoc = gl.getUniformLocation(prog, "uTex");

  let viewW = 1;
  let viewH = 1;

  const resize = (width: number, height: number) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    viewW = Math.max(1, width);
    viewH = Math.max(1, height);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const updateTexture: TearShaderHandle["updateTexture"] = (opts) => {
    const offscreen = drawPassCanvas(opts);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, offscreen);
    gl.generateMipmap(gl.TEXTURE_2D);
  };

  const render = (s: TearShaderState) => {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.useProgram(prog);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.enableVertexAttribArray(aUvLoc);
    gl.vertexAttribPointer(aUvLoc, 2, gl.FLOAT, false, 12, 0);
    gl.enableVertexAttribArray(aSideLoc);
    gl.vertexAttribPointer(aSideLoc, 1, gl.FLOAT, false, 12, 8);

    const targetCardH = Math.min(viewH * 0.66, (viewW * 0.72) / CARD_ASPECT);
    const targetCardW = targetCardH * CARD_ASPECT;
    const scaleX = targetCardW / viewW;
    const scaleY = targetCardH / viewH;

    const centerShiftX = -0.04 + s.detach * ((1.0 - SEAM_U) * scaleX * 0.72 + 0.04);
    const centerShiftY = 0.1;

    gl.uniform2f(uScaleLoc, scaleX, scaleY);
    gl.uniform2f(uCenterLoc, centerShiftX, centerShiftY);
    gl.uniform1f(uTearLoc, s.tear);
    gl.uniform2f(uPullLoc, s.pullX, s.pullY);
    gl.uniform1f(uDetachLoc, s.detach);
    gl.uniform2f(uDetachVelLoc, s.detachVelX, s.detachVelY);
    gl.uniform1f(uIsDarkLoc, s.isDark ? 1.0 : 0.0);
    const [r, g, b] = hexToRgb01(s.accentHex);
    gl.uniform3f(uAccentLoc, r, g, b);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(uTexLoc, 0);

    gl.disable(gl.DEPTH_TEST);
    gl.uniform1f(uShadowPassLoc, 1.0);
    gl.drawElements(gl.TRIANGLES, combinedInds.length, gl.UNSIGNED_SHORT, 0);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.uniform1f(uShadowPassLoc, 0.0);
    gl.drawElements(gl.TRIANGLES, leftMesh.indices.length, gl.UNSIGNED_SHORT, 0);
    gl.drawElements(
      gl.TRIANGLES,
      rightMesh.indices.length,
      gl.UNSIGNED_SHORT,
      leftMesh.indices.length * 2
    );
  };

  const destroy = () => {
    gl.deleteBuffer(vbo);
    gl.deleteBuffer(ibo);
    gl.deleteTexture(tex);
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
  };

  return { resize, updateTexture, render, destroy };
}
