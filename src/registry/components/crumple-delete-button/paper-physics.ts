/**
 * High-Detail 32-Facet (25-Vertex) Multi-Stage Origami Paper Crumple Mesh
 * + Vertical Lid-Backboard Bounce & Coupled Spring-Mass Rigid-Body Physics
 */

export interface CrumpleVertex {
  x: number;
  y: number;
  z: number;
  u: number;
  v: number;
}

export interface TexturedFacet {
  i0: number;
  i1: number;
  i2: number;
  shade: number;
  /** Ambient occlusion depth in [0..1] for realistic dark fold valleys */
  ao: number;
  creaseAlpha: number;
}

export interface TexturedCrumpleMesh {
  vertices: CrumpleVertex[];
  facets: TexturedFacet[];
  perimeterIndices: number[];
}

interface GridSeed {
  u: number;
  v: number;
  /** Target crumpled angle (radians) */
  ang: number;
  /** Target crumpled radius multiplier */
  rad: number;
  /** Target 3D ridge/valley Z in [-1..1] */
  z: number;
  /** Fold onset [0..0.32] so corners fold inward before inner creases collapse */
  onset: number;
  /** Deterministic lateral fold skew for realistic irregular hand-squeeze */
  skewA: number;
  skewMag: number;
}

// 5x5 grid = 25 vertices -> 32 crisp alternating-diagonal origami triangles!
// Deterministic pseudo-random helper so mesh is 100% pure & jitter-free
function hash2(ix: number, iy: number, salt: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7 + salt * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

const GRID_N = 5; // 5x5 vertices -> 4x4 cells -> 32 triangles
const GRID_SEEDS: GridSeed[] = [];

for (let iy = 0; iy < GRID_N; iy++) {
  for (let ix = 0; ix < GRID_N; ix++) {
    const u = ix / (GRID_N - 1);
    const v = iy / (GRID_N - 1);
    const dx = u - 0.5;
    const dy = v - 0.5;
    const dist = Math.hypot(dx, dy) / 0.7071; // 0 at center, 1 at corners
    const baseAng = Math.atan2(dy, dx);

    const h1 = hash2(ix, iy, 1);
    const h2 = hash2(ix, iy, 2);
    const h3 = hash2(ix, iy, 3);

    const isOuter = ix === 0 || iy === 0 || ix === GRID_N - 1 || iy === GRID_N - 1;
    const angJitter = (h1 - 0.5) * (isOuter ? 0.34 : 0.65);
    // Outer vertices form an organic irregular crumpled silhouette; inner vertices tuck into ridges
    const rad = isOuter
      ? 0.76 + h2 * 0.28
      : dist * (0.42 + h2 * 0.38);
    // Alternating ridge peaks & deep valleys for true origami paper crinkle lighting
    const zSign = (ix + iy) % 2 === 0 ? 1 : -1;
    const z = zSign * (0.45 + h3 * 0.55);
    // Corners start curling at p=0.0, edges at ~0.08, interior buckles at 0.18..0.30
    const onset = Math.max(0, (1 - dist) * 0.28 + h1 * 0.06);

    GRID_SEEDS.push({
      u,
      v,
      ang: baseAng + angJitter,
      rad,
      z,
      onset,
      skewA: baseAng + (h3 - 0.5) * 2.4,
      skewMag: (isOuter ? 6.5 : 4.2) * (0.6 + h2 * 0.7),
    });
  }
}

// Alternating diagonal triangulation across the 4x4 cells (32 triangles — looks like real paper creases!)
const GRID_TRIS: [number, number, number][] = [];
for (let iy = 0; iy < GRID_N - 1; iy++) {
  for (let ix = 0; ix < GRID_N - 1; ix++) {
    const tl = iy * GRID_N + ix;
    const tr = tl + 1;
    const bl = (iy + 1) * GRID_N + ix;
    const br = bl + 1;
    if ((ix + iy) % 2 === 0) {
      GRID_TRIS.push([tl, tr, br], [tl, br, bl]);
    } else {
      GRID_TRIS.push([tl, tr, bl], [tr, br, bl]);
    }
  }
}

// Clockwise outer perimeter vertex indices for smooth silhouette shadow
const PERIMETER_INDICES = [
  0, 1, 2, 3, 4, 9, 14, 19, 24, 23, 22, 21, 20, 15, 10, 5,
];

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/**
 * Multi-stage physical paper crumple deformation:
 * - Stage A (0..0.35): Outer corners curl & pinch inward with diagonal crease strain
 * - Stage B (0.35..0.75): Interior origami ridges buckle deeply with micro-fold snaps
 * - Stage C (0.75..1.0): Tight hand-squeezed irregular paper sphere with directional 3D facets
 */
export function computeTexturedCrumpleMesh(
  p: number,
  cardSize = 132,
  ballRadius = 16.5,
  tensionWobble = 0
): TexturedCrumpleMesh {
  const clamped = Math.max(0, Math.min(1, p));
  const globalCrease = smoothstep(0.04, 0.92, clamped);

  // Subtle multi-step fold compression pulse (simulates real hand-squeeze lock-ins)
  const squeezePulse =
    Math.sin(clamped * Math.PI * 5) * 0.014 * Math.sin(clamped * Math.PI);

  const vertices: CrumpleVertex[] = GRID_SEEDS.map((s, idx) => {
    const localRaw = smoothstep(s.onset, Math.min(1, s.onset + 0.72), clamped);
    // Non-linear physical fold curve: accelerates slightly as paper structural stiffness breaks!
    const foldT = Math.min(
      1,
      Math.max(0, localRaw * localRaw * (2.6 - 1.6 * localRaw) + squeezePulse)
    );

    const flatX = (s.u - 0.5) * cardSize;
    const flatY = (s.v - 0.5) * cardSize;

    const ang = s.ang + tensionWobble * 0.04 * (idx % 2 === 0 ? 1 : -1);
    const ballX = Math.cos(ang) * ballRadius * s.rad;
    const ballY = Math.sin(ang) * ballRadius * s.rad;

    // Asymmetric mid-fold paper buckle (gives genuine crumpled crease movement!)
    const midBell = Math.sin(foldT * Math.PI);
    const buckleX = Math.cos(s.skewA) * midBell * s.skewMag;
    const buckleY = Math.sin(s.skewA) * midBell * s.skewMag;

    const x = flatX + (ballX - flatX) * foldT + buckleX;
    const y = flatY + (ballY - flatY) * foldT + buckleY;
    const z = s.z * smoothstep(0.08, 0.9, foldT);

    return { x, y, z, u: s.u, v: s.v };
  });

  // Top-left soft studio keylight
  const lx = -0.46;
  const ly = -0.7;
  const lz = 0.54;

  const facets: TexturedFacet[] = GRID_TRIS.map(([i0, i1, i2]) => {
    const v0 = vertices[i0];
    const v1 = vertices[i1];
    const v2 = vertices[i2];

    const ux = v1.x - v0.x;
    const uy = v1.y - v0.y;
    const uz = (v1.z - v0.z) * 22;
    const vx = v2.x - v0.x;
    const vy = v2.y - v0.y;
    const vz = (v2.z - v0.z) * 22;

    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz = Math.abs(nz) / len;

    const dot = nx * lx + ny * ly + nz * lz;
    const shade = Math.max(-1, Math.min(1, (dot - 0.34) * 2.05)) * globalCrease;

    // Valley ambient occlusion: facets with lower average Z sit deeper in fold pockets
    const avgZ = (v0.z + v1.z + v2.z) / 3;
    const ao = Math.max(0, -avgZ) * 0.35 * globalCrease;

    return {
      i0,
      i1,
      i2,
      shade,
      ao,
      creaseAlpha: globalCrease,
    };
  });

  return { vertices, facets, perimeterIndices: PERIMETER_INDICES };
}

/**
 * Renders the 32-facet affine-UV textured crumpled photo onto a HiDPI canvas
 * with seamless rounded-to-creased transition, paper fiber highlights, and valley AO.
 */
export function renderTexturedCrumpleCanvas(
  ctx: CanvasRenderingContext2D,
  mesh: TexturedCrumpleMesh,
  img: HTMLImageElement | null,
  canvasSize: number,
  dpr: number,
  isDark: boolean,
  p: number
): void {
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, canvasSize, canvasSize);

  const cx = canvasSize * 0.5;
  const cy = canvasSize * 0.5;
  ctx.translate(cx, cy);

  const creaseT = smoothstep(0.05, 0.9, p);

  // Smooth rounded-corner clip at low p so handoff from borderless rounded photo is 100% seamless
  const cornerR = Math.max(0, 14 * (1 - p * 4.5));
  if (cornerR > 0.5) {
    const half = 66;
    ctx.beginPath();
    ctx.roundRect(-half, -half, half * 2, half * 2, cornerR);
    ctx.clip();
  }

  // Soft natural elevation shadow (never dark or muddy!)
  ctx.shadowColor = isDark ? "rgba(0,0,0,0.34)" : "rgba(20,20,28,0.1)";
  ctx.shadowBlur = 7 + creaseT * 7;
  ctx.shadowOffsetY = 3 + creaseT * 2;

  ctx.beginPath();
  mesh.perimeterIndices.forEach((idx, k) => {
    const v = mesh.vertices[idx];
    if (k === 0) ctx.moveTo(v.x, v.y);
    else ctx.lineTo(v.x, v.y);
  });
  ctx.closePath();
  ctx.fillStyle = isDark ? "#23232c" : "#f5f5f8";
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  const imgW = img?.naturalWidth || 256;
  const imgH = img?.naturalHeight || 256;
  const srcMin = Math.min(imgW, imgH);
  const srcX = (imgW - srcMin) * 0.5;
  const srcY = (imgH - srcMin) * 0.5;

  for (const facet of mesh.facets) {
    const v0 = mesh.vertices[facet.i0];
    const v1 = mesh.vertices[facet.i1];
    const v2 = mesh.vertices[facet.i2];

    // 0.6px outward seam seal eliminates sub-pixel gaps
    const mx = (v0.x + v1.x + v2.x) / 3;
    const my = (v0.y + v1.y + v2.y) / 3;
    const exp = (vx: number, vy: number): [number, number] => {
      const dx = vx - mx;
      const dy = vy - my;
      const l = Math.hypot(dx, dy) || 1;
      return [vx + (dx / l) * 0.6, vy + (dy / l) * 0.6];
    };
    const [e0x, e0y] = exp(v0.x, v0.y);
    const [e1x, e1y] = exp(v1.x, v1.y);
    const [e2x, e2y] = exp(v2.x, v2.y);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(e0x, e0y);
    ctx.lineTo(e1x, e1y);
    ctx.lineTo(e2x, e2y);
    ctx.closePath();
    ctx.clip();

    if (img && img.complete && img.naturalWidth > 0) {
      const u0 = srcX + v0.u * srcMin;
      const w0 = srcY + v0.v * srcMin;
      const u1 = srcX + v1.u * srcMin;
      const w1 = srcY + v1.v * srcMin;
      const u2 = srcX + v2.u * srcMin;
      const w2 = srcY + v2.v * srcMin;

      const denom = u0 * (w1 - w2) + u1 * (w2 - w0) + u2 * (w0 - w1);
      if (Math.abs(denom) > 0.0001) {
        const a = (v0.x * (w1 - w2) + v1.x * (w2 - w0) + v2.x * (w0 - w1)) / denom;
        const b = (v0.y * (w1 - w2) + v1.y * (w2 - w0) + v2.y * (w0 - w1)) / denom;
        const c = (v0.x * (u2 - u1) + v1.x * (u0 - u2) + v2.x * (u1 - u0)) / denom;
        const d = (v0.y * (u2 - u1) + v1.y * (u0 - u2) + v2.y * (u1 - u0)) / denom;
        const e =
          (v0.x * (u1 * w2 - u2 * w1) +
            v1.x * (u2 * w0 - u0 * w2) +
            v2.x * (u0 * w1 - u1 * w0)) /
          denom;
        const f =
          (v0.y * (u1 * w2 - u2 * w1) +
            v1.y * (u2 * w0 - u0 * w2) +
            v2.y * (u0 * w1 - u1 * w0)) /
          denom;

        ctx.transform(a, b, c, d, e, f);
        ctx.drawImage(img, 0, 0);
        ctx.setTransform(dpr, 0, 0, dpr, cx * dpr, cy * dpr);
      }
    } else {
      ctx.fillStyle = isDark ? "#2a2a36" : "#ececf0";
      ctx.fillRect(-canvasSize * 0.5, -canvasSize * 0.5, canvasSize, canvasSize);
    }

    if (facet.creaseAlpha > 0.04) {
      // Subtle matte cotton photo-paper backing blend as creases tighten
      const paperMix = facet.creaseAlpha * 0.22;
      ctx.fillStyle = isDark
        ? `rgba(42, 44, 54, ${paperMix.toFixed(3)})`
        : `rgba(248, 248, 251, ${paperMix.toFixed(3)})`;
      ctx.fill();

      // Directional studio highlight / fold shadow
      if (facet.shade > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${(facet.shade * 0.46).toFixed(3)})`;
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(16, 18, 26, ${(Math.abs(facet.shade) * 0.4 + facet.ao).toFixed(3)})`;
        ctx.fill();
      }

      // Crisp specular crease ridge catchlight
      ctx.strokeStyle = isDark
        ? `rgba(255, 255, 255, ${(facet.creaseAlpha * 0.1).toFixed(3)})`
        : `rgba(255, 255, 255, ${(facet.creaseAlpha * 0.38).toFixed(3)})`;
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }

    ctx.restore();
  }

  ctx.restore();
}

export interface DropFlightState {
  phase: "pop" | "bounce" | "drop" | "settled";
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  omega: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  insideBin: boolean;
  lidAngle: number;
  lidVel: number;
  lidClosing: boolean;
  lidClosed: boolean;
  binTilt: number;
  binTiltVel: number;
  binSquash: number;
  binSquashVel: number;
  elapsed: number;
}

export interface DropFlightEvents {
  onRimHit?: () => void;
  onLidShut?: () => void;
  onComplete?: () => void;
}

export function createDropFlightState(
  startY: number,
  binMouthY: number
): DropFlightState {
  void binMouthY;
  return {
    phase: "pop",
    x: 0,
    y: startY,
    // Calibrated rightward drift so the ball's outer edge strikes the open lid inner face cleanly!
    vx: 27,
    // Crisp upward pop gives the lid full time to open to -96° before impact
    vy: -250,
    angle: 0,
    omega: 480,
    scaleX: 1,
    scaleY: 1,
    opacity: 1,
    insideBin: false,
    lidAngle: -14,
    lidVel: -760,
    lidClosing: false,
    lidClosed: false,
    binTilt: 0,
    binTiltVel: 0,
    binSquash: 1,
    binSquashVel: 0,
    elapsed: 0,
  };
}

export function stepDropFlightPhysics(
  s: DropFlightState,
  dtRaw: number,
  binMouthY: number,
  events: DropFlightEvents
): void {
  const dt = Math.min(0.028, Math.max(0.001, dtRaw));
  const gravity = 1420;
  const ballR = 15.5;
  s.elapsed += dt;

  // Exact live stage coordinates of the rotating dustbin lid segment!
  // Dustbin SVG (86x84) hinge is at (64.2, 22); mouth is at sy=24 -> hinge is +21.2 right, -2 above mouth
  const hingeX = 21.2;
  const hingeY = binMouthY - 2;
  const lidLen = 43.5;
  const thetaRad = (-s.lidAngle * Math.PI) / 180; // clockwise open rotation
  // Direction from hinge to lid tip: (-1, 0) rotated clockwise by thetaRad
  const dirX = -Math.cos(thetaRad);
  const dirY = -Math.sin(thetaRad);
  const tipX = hingeX + dirX * lidLen;
  const tipY = hingeY + dirY * lidLen;

  if (s.phase === "pop") {
    s.vy += gravity * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.angle += s.omega * dt;

    const speed = Math.hypot(s.vx, s.vy);
    const stretch = Math.min(0.12, speed * 0.00018);
    s.scaleX = 1 - stretch * 0.4;
    s.scaleY = 1 + stretch;

    // Exact circle-vs-line-segment collision against the live open lid inner face!
    if (s.vy > 0 && s.lidAngle < -55) {
      const segDx = tipX - hingeX;
      const segDy = tipY - hingeY;
      const segLenSq = segDx * segDx + segDy * segDy || 1;
      const proj = Math.max(
        0.15,
        Math.min(0.95, ((s.x - hingeX) * segDx + (s.y - hingeY) * segDy) / segLenSq)
      );
      const closestX = hingeX + segDx * proj;
      const closestY = hingeY + segDy * proj;
      const dx = s.x - closestX;
      const dy = s.y - closestY;
      const dist = Math.hypot(dx, dy);

      if (dist <= ballR + 1.5) {
        // Push cleanly outside lid surface (zero clipping!)
        const nx = dist > 0.001 ? dx / dist : -1;
        const ny = dist > 0.001 ? dy / dist : -0.2;
        s.x = closestX + nx * (ballR + 1.5);
        s.y = closestY + ny * (ballR + 1.5);

        s.phase = "bounce";
        s.elapsed = 0;
        // Accurate normal-deflected rebound inward & slightly up into the bin mouth!
        s.vx = -54;
        s.vy = -148;
        s.omega = -380;
        s.scaleX = 0.82;
        s.scaleY = 1.2;

        // Physically coupled recoil: lid kicks back + dustbin rocks & squashes
        s.lidVel -= 520;
        s.binTiltVel += 112;
        s.binSquashVel -= 0.98;
        events.onRimHit?.();
      }
    }

    // Safety catch if ball somehow clears past lid into mouth directly
    if (s.phase === "pop" && s.vy > 0 && s.y >= binMouthY) {
      s.phase = "drop";
      s.insideBin = true;
      s.elapsed = 0;
    }
  } else if (s.phase === "bounce") {
    s.vy += gravity * 0.94 * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.angle += s.omega * dt;
    s.scaleX += (1 - s.scaleX) * Math.min(1, dt * 14);
    s.scaleY += (1 - s.scaleY) * Math.min(1, dt * 14);
    s.x += (0 - s.x) * Math.min(1, dt * 7);

    if (s.vy > 0 && s.y >= binMouthY - 1) {
      s.phase = "drop";
      s.insideBin = true;
      s.elapsed = 0;
    }
  } else if (s.phase === "drop") {
    s.vy += gravity * 0.92 * dt;
    s.x += (0 - s.x) * Math.min(1, dt * 12);
    s.y += s.vy * dt;
    s.angle += s.omega * 0.4 * dt;

    if (s.y >= binMouthY + 34) {
      s.y = binMouthY + 34;
      s.vy = 0;
      s.vx = 0;
      s.opacity = 0;
      s.phase = "settled";
      s.elapsed = 0;
      s.lidClosing = true;
      s.binSquashVel -= 0.85;
    }
  }

  // Wide-open -96° lid backboard -> gravity slam-close with damped double bounce
  if (!s.lidClosing) {
    const openTarget = -96;
    const kLid = 230;
    const cLid = 16;
    const acc = (openTarget - s.lidAngle) * kLid - s.lidVel * cLid;
    s.lidVel += acc * dt;
    s.lidAngle += s.lidVel * dt;
  } else if (!s.lidClosed) {
    const closeGravity = 2280;
    s.lidVel += closeGravity * dt;
    s.lidAngle += s.lidVel * dt;

    if (s.lidAngle >= 0) {
      s.lidAngle = 0;
      if (Math.abs(s.lidVel) > 110) {
        if (s.lidVel > 240) {
          s.binSquashVel -= 1.25;
          s.binTiltVel -= 28;
          events.onLidShut?.();
        }
        s.lidVel = -s.lidVel * 0.32;
      } else {
        s.lidVel = 0;
        s.lidClosed = true;
        s.elapsed = 0;
      }
    }
  } else if (s.phase === "settled" && s.elapsed > 0.32) {
    events.onComplete?.();
  }

  const kTilt = 265;
  const cTilt = 16.5;
  s.binTiltVel += (-s.binTilt * kTilt - s.binTiltVel * cTilt) * dt;
  s.binTilt += s.binTiltVel * dt;

  const kSquash = 320;
  const cSquash = 18;
  s.binSquashVel += ((1 - s.binSquash) * kSquash - s.binSquashVel * cSquash) * dt;
  s.binSquash += s.binSquashVel * dt;
}
