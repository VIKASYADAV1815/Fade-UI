/**
 * High-Density 17x23 3D Verlet Soft-Silk Cloth Simulation + Minimal Glass-Silk Menu Texture
 * Tuned specifically for true woven silk (low bias shear, Gaussian multi-vertex pinch grab,
 * fluid travelling curtain unfurl, velvety damping) — zero stiff paper kinks.
 */

import { drawModelBrandIcon, type SilkModelOption } from "./models";

export interface ClothNode3D {
  x: number;
  y: number;
  z: number;
  oldX: number;
  oldY: number;
  oldZ: number;
  restX: number;
  restY: number;
  u: number;
  v: number;
  /** Projected 2D screen coordinates for pointer hit-testing & impulses */
  sx: number;
  sy: number;
  pinned: boolean;
}

export interface ClothConstraint3D {
  a: number;
  b: number;
  rest: number;
  stiffness: number;
  kind: "h" | "v" | "diag" | "bendH" | "bendV";
}

export interface SilkCloth3D {
  cols: number;
  rows: number;
  padX: number;
  padTop: number;
  sheetW: number;
  sheetH: number;
  nodes: ClothNode3D[];
  constraints: ClothConstraint3D[];
  unfold: number;
  unfoldVel: number;
  /** Soft Gaussian pinch-tug state */
  grabActive: boolean;
  grabRestX: number;
  grabRestY: number;
  grabTargetX: number;
  grabTargetY: number;
  grabTargetZ: number;
}

export const CLOTH_COLS = 17;
export const CLOTH_ROWS = 23;
export const CLOTH_FOV = 660;

export const MENU_PAD_Y = 8;
export const MENU_ROW_H = 50;

export function getMenuSheetHeight(optionCount: number): number {
  return MENU_PAD_Y * 2 + optionCount * MENU_ROW_H;
}

export function createSilkCloth3D(
  sheetW: number,
  sheetH: number,
  padX = 64,
  padTop = 18
): SilkCloth3D {
  const segW = sheetW / (CLOTH_COLS - 1);
  const segH = sheetH / (CLOTH_ROWS - 1);
  const nodes: ClothNode3D[] = [];

  for (let r = 0; r < CLOTH_ROWS; r++) {
    const v = r / (CLOTH_ROWS - 1);
    for (let c = 0; c < CLOTH_COLS; c++) {
      const u = c / (CLOTH_COLS - 1);
      const rx = padX + c * segW;
      const ry = padTop + r * segH;
      // Start at true natural proportions slightly lifted & gently curved back (zero text squashing!)
      const startY = ry - 20;
      const startZ = -18 + Math.sin(v * Math.PI) * 16;
      nodes.push({
        x: rx,
        y: startY,
        z: startZ,
        oldX: rx,
        oldY: startY,
        oldZ: startZ,
        restX: rx,
        restY: ry,
        u,
        v,
        sx: rx,
        sy: startY,
        pinned: r === 0,
      });
    }
  }

  const constraints: ClothConstraint3D[] = [];
  const idx = (r: number, c: number) => r * CLOTH_COLS + c;
  const diagLen = Math.hypot(segW, segH);

  for (let r = 0; r < CLOTH_ROWS; r++) {
    for (let c = 0; c < CLOTH_COLS; c++) {
      // Structural weave (warp & weft keep cloth from stretching like rubber)
      if (c < CLOTH_COLS - 1) {
        constraints.push({
          a: idx(r, c),
          b: idx(r, c + 1),
          rest: segW,
          stiffness: 0.88,
          kind: "h",
        });
      }
      if (r < CLOTH_ROWS - 1) {
        constraints.push({
          a: idx(r, c),
          b: idx(r + 1, c),
          rest: segH,
          stiffness: 0.9,
          kind: "v",
        });
      }
      // LOW bias shear stiffness = smooth silk drape instead of rigid paper buckling!
      if (r < CLOTH_ROWS - 1 && c < CLOTH_COLS - 1) {
        constraints.push({
          a: idx(r, c),
          b: idx(r + 1, c + 1),
          rest: diagLen,
          stiffness: 0.22,
          kind: "diag",
        });
        constraints.push({
          a: idx(r, c + 1),
          b: idx(r + 1, c),
          rest: diagLen,
          stiffness: 0.22,
          kind: "diag",
        });
      }
      // Soft 2-step bending keeps curvature fluid & velvety
      if (c < CLOTH_COLS - 2) {
        constraints.push({
          a: idx(r, c),
          b: idx(r, c + 2),
          rest: segW * 2,
          stiffness: 0.18,
          kind: "bendH",
        });
      }
      if (r < CLOTH_ROWS - 2) {
        constraints.push({
          a: idx(r, c),
          b: idx(r + 2, c),
          rest: segH * 2,
          stiffness: 0.2,
          kind: "bendV",
        });
      }
    }
  }

  return {
    cols: CLOTH_COLS,
    rows: CLOTH_ROWS,
    padX,
    padTop,
    sheetW,
    sheetH,
    nodes,
    constraints,
    unfold: 0,
    unfoldVel: 0,
    grabActive: false,
    grabRestX: 0,
    grabRestY: 0,
    grabTargetX: 0,
    grabTargetY: 0,
    grabTargetZ: 0,
  };
}

/** Silky, distortion-free veil glide reveal impulse (true 1:1 proportions, zero squashing!) */
export function triggerClothUnfurl(cloth: SilkCloth3D): void {
  for (let r = 1; r < cloth.rows; r++) {
    const f = r / (cloth.rows - 1);
    for (let c = 0; c < cloth.cols; c++) {
      const cx = c / (cloth.cols - 1) - 0.5;
      const n = cloth.nodes[r * cloth.cols + c];
      // Start slightly tucked upward with a subtle outward silk curl at the hem
      n.x = n.restX + cx * -4 * f;
      n.y = n.restY - 18 * (0.4 + 0.6 * f);
      n.z = -16 * (1 - f) + Math.sin(f * Math.PI) * 20;
      // Silky gliding downward momentum + delicate forward silk-breeze wave
      n.oldX = n.x - cx * 0.45 * f;
      n.oldY = n.y - 1.5 * f;
      n.oldZ = n.z - (2.4 * Math.sin(f * Math.PI) + 0.5 * Math.cos(cx * Math.PI));
    }
  }
  cloth.unfold = 0.08;
  cloth.unfoldVel = 3.4;
}

/** Soft Gaussian silk ripple wave (on row hover change, keyboard step, or tap) */
export function triggerClothImpulse(
  cloth: SilkCloth3D,
  canvasX: number,
  canvasY: number,
  vx: number,
  vy: number,
  vz: number,
  radius = 120
): void {
  const sigma2 = (radius * 0.48) * (radius * 0.48);
  for (let r = 1; r < cloth.rows; r++) {
    const fRow = r / (cloth.rows - 1);
    const rowEase = Math.sin(Math.min(1, fRow * 1.35) * Math.PI * 0.5);
    for (let c = 0; c < cloth.cols; c++) {
      const n = cloth.nodes[r * cloth.cols + c];
      const d2 = (n.sx - canvasX) ** 2 + (n.sy - canvasY) ** 2;
      if (d2 < radius * radius) {
        const w = Math.exp(-d2 / (2 * sigma2)) * rowEase;
        n.oldX -= vx * w;
        n.oldY -= vy * w;
        n.oldZ -= vz * w;
      }
    }
  }
}

export interface StepCloth3DOptions {
  dt: number;
  timeSec: number;
  open: boolean;
  pointerX: number;
  pointerY: number;
  pointerVx: number;
  pointerVy: number;
  pointerActive: boolean;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/**
 * Advances the 17x23 soft-silk Verlet cloth simulation and projects vertices to 2D.
 */
export function stepSilkCloth3D(
  cloth: SilkCloth3D,
  opts: StepCloth3DOptions
): {
  unfold: number;
  settledClosed: boolean;
} {
  const dt = Math.min(0.018, Math.max(0.005, opts.dt));
  const dtSq = dt * dt;

  // Critically-damped smooth silk reveal & close lerp (no bounce jank, no sudden snap!)
  const targetUnfold = opts.open ? 1 : 0;
  const kU = opts.open ? 78 : 112;
  const cU = opts.open ? 16.5 : 21.5;
  cloth.unfoldVel +=
    ((targetUnfold - cloth.unfold) * kU - cloth.unfoldVel * cU) * dt;
  cloth.unfold = Math.max(0, Math.min(1, cloth.unfold + cloth.unfoldVel * dt));

  const revealEase = smoothstep(cloth.unfold);
  const invReveal = 1 - revealEase;
  const midFlow = Math.sin(revealEase * Math.PI);

  // Silky viscous air damping
  const damping = opts.open ? 0.93 : 0.89;
  const gravity = opts.open ? 360 : -140;

  // 1. 3D Soft-Silk Verlet Integration (preserves true 1:1 proportions during reveal/close!)
  for (let r = 1; r < cloth.rows; r++) {
    const fRow = r / (cloth.rows - 1);

    for (let c = 0; c < cloth.cols; c++) {
      const idx = r * cloth.cols + c;
      const n = cloth.nodes[idx];
      const cNorm = c / (cloth.cols - 1);
      const cx = cNorm - 0.5;

      let vx = (n.x - n.oldX) * damping;
      let vy = (n.y - n.oldY) * damping;
      let vz = (n.z - n.oldZ) * damping;

      const sp = Math.hypot(vx, vy, vz);
      if (sp > 18) {
        const s = 18 / sp;
        vx *= s;
        vy *= s;
        vz *= s;
      }

      n.oldX = n.x;
      n.oldY = n.y;
      n.oldZ = n.z;

      // Gentle vertical glide + soft silk wave (NEVER squashes rows vertically!)
      const edgeTaper = cx * (-6 * invReveal + 4 * midFlow) * fRow;
      const targetX = n.restX + edgeTaper;
      const targetY = n.restY - invReveal * (14 + 10 * fRow);

      // Travelling silk breeze wave rolling smoothly from top to bottom on reveal, lifting softly on close
      const wavePhase = opts.open
        ? fRow * Math.PI * 1.35 - revealEase * 1.4
        : fRow * Math.PI * 1.2 + revealEase * 1.1;
      const transitionWaveZ =
        Math.sin(wavePhase) * midFlow * (26 - Math.abs(cx) * 8) +
        (opts.open ? -14 * invReveal * (1 - fRow) : 16 * invReveal * fRow);
      const calmDrapeZ = opts.open
        ? Math.sin(fRow * Math.PI) * 3.2 +
          Math.cos(cNorm * Math.PI * 2) * 1.2 * fRow
        : 0;
      const targetZ = transitionWaveZ + calmDrapeZ;

      const grabRelax = cloth.grabActive ? 0.28 : 1;
      const kX = (opts.open ? 30 - fRow * 16 : 64) * grabRelax;
      const kY = (opts.open ? 48 - fRow * 18 : 78) * grabRelax;
      const kZ = (opts.open ? 26 - fRow * 12 : 58) * grabRelax;

      let fx = (targetX - n.x) * kX;
      let fy = (targetY - n.y) * kY + gravity * 0.1 * fRow * revealEase;
      let fz = (targetZ - n.z) * kZ;

      // Slow, silky ambient breath along the free hanging lower corners
      if (opts.open && revealEase > 0.55) {
        const hem = fRow * fRow;
        const corner = 0.4 + Math.abs(cx) * 1.4;
        const w1 = Math.sin(opts.timeSec * 1.35 + c * 0.42 + r * 0.18);
        const w2 = Math.cos(opts.timeSec * 0.88 - c * 0.34 + r * 0.25);
        fx += w1 * 11 * hem * corner;
        fz += (w1 * 16 + w2 * 10) * hem * corner;
      }

      // Soft Gaussian 3D Cursor Silk-Dimple + Trailing Liquid Wave
      if (opts.open && opts.pointerActive && !cloth.grabActive) {
        const dx = n.sx - opts.pointerX;
        const dy = n.sy - opts.pointerY;
        const d2 = dx * dx + dy * dy;
        if (d2 < 120 * 120) {
          const g = Math.exp(-d2 / (2 * 44 * 44));
          const rowWeight = Math.sin(Math.min(1, fRow * 1.4) * Math.PI * 0.5);
          // Velvety pillow indentation under cursor + subtle raised silk ring
          const ring = Math.exp(-Math.pow(Math.sqrt(d2) - 48, 2) / (2 * 24 * 24));
          fz += (-340 * g + 95 * ring) * rowWeight;
          // Fluid lateral brush wave following pointer velocity
          fx += Math.max(-1100, Math.min(1100, opts.pointerVx * 62)) * g * rowWeight;
          fy += Math.max(-740, Math.min(740, opts.pointerVy * 38)) * g * rowWeight;
          const speed = Math.hypot(opts.pointerVx, opts.pointerVy);
          fz += Math.min(340, speed * 16) * ring * rowWeight;
        }
      }

      // Soft Gaussian Multi-Vertex Pinch-Tug (creates lush curved silk drape, ZERO paper kinks!)
      if (cloth.grabActive) {
        const dxG = n.restX - cloth.grabRestX;
        const dyG = n.restY - cloth.grabRestY;
        const d2G = dxG * dxG + dyG * dyG;
        if (d2G < 110 * 110) {
          const wG = Math.exp(-d2G / (2 * 38 * 38)) * Math.min(1, fRow * 3.5);
          const pullX = cloth.grabTargetX + dxG * 0.58;
          const pullY = cloth.grabTargetY + dyG * 0.58;
          const pullZ = cloth.grabTargetZ * wG;
          fx += (pullX - n.x) * 320 * wG;
          fy += (pullY - n.y) * 320 * wG;
          fz += (pullZ - n.z) * 240 * wG;
        }
      }

      n.x += vx + fx * dtSq;
      n.y += vy + fy * dtSq;
      n.z += vz + fz * dtSq;
    }
  }

  // 2. 8-Iteration 3D Soft-Silk Constraint Relaxation (full 1:1 rest lengths = zero distortion!)
  for (let iter = 0; iter < 8; iter++) {
    // Anchor top seam seamlessly under the glass trigger
    const topGlideY = cloth.padTop - invReveal * 10;
    for (let c = 0; c < cloth.cols; c++) {
      const top = cloth.nodes[c];
      top.x = top.restX;
      top.y = topGlideY;
      top.z = -invReveal * 10;
    }

    for (let k = 0; k < cloth.constraints.length; k++) {
      const con = cloth.constraints[k];
      const a = cloth.nodes[con.a];
      const b = cloth.nodes[con.b];

      const targetRest = con.rest;

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dz = b.z - a.z;
      const dist = Math.hypot(dx, dy, dz) || 0.0001;
      const diff = (dist - targetRest) / dist;
      const s = 0.5 * con.stiffness;
      const cx = dx * diff * s;
      const cy = dy * diff * s;
      const cz = dz * diff * s;

      if (!a.pinned && !b.pinned) {
        a.x += cx;
        a.y += cy;
        a.z += cz;
        b.x -= cx;
        b.y -= cy;
        b.z -= cz;
      } else if (a.pinned && !b.pinned) {
        b.x -= cx * 2;
        b.y -= cy * 2;
        b.z -= cz * 2;
      } else if (!a.pinned && b.pinned) {
        a.x += cx * 2;
        a.y += cy * 2;
        a.z += cz * 2;
      }
    }
  }

  // 3. Project all 391 3D vertices to 2D screen coordinates for pointer interaction
  const camX = cloth.padX + cloth.sheetW * 0.5;
  const camY = cloth.padTop + cloth.sheetH * 0.36;
  for (let i = 0; i < cloth.nodes.length; i++) {
    const n = cloth.nodes[i];
    const persp = CLOTH_FOV / Math.max(180, CLOTH_FOV - n.z);
    n.sx = camX + (n.x - camX) * persp;
    n.sy = camY + (n.y - camY) * persp;
  }

  const settledClosed = !opts.open && cloth.unfold <= 0.03;
  return { unfold: cloth.unfold, settledClosed };
}

/**
 * Paints the razor-sharp 2x HiDPI minimal frosted-silk AI Model Menu texture.
 * Borderless, ultra-clean dock-glass aesthetic — zero striped lines, zero noisy chrome.
 */
export function paintModelMenuTexture(
  texCanvas: HTMLCanvasElement,
  sheetW: number,
  sheetH: number,
  options: SilkModelOption[],
  selectedValue: string,
  hoveredIndex: number,
  isDark: boolean,
  accent: string
): void {
  const scale = 2;
  const pxW = Math.round(sheetW * scale);
  const pxH = Math.round(sheetH * scale);
  if (texCanvas.width !== pxW || texCanvas.height !== pxH) {
    texCanvas.width = pxW;
    texCanvas.height = pxH;
  }

  const ctx = texCanvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, sheetW, sheetH);

  // Clean frosted dock-silk base (matching macos-dock translucent glass palette, ZERO border!)
  const bg = ctx.createLinearGradient(0, 0, 0, sheetH);
  if (isDark) {
    bg.addColorStop(0, "rgba(26, 26, 33, 0.96)");
    bg.addColorStop(1, "rgba(20, 20, 26, 0.97)");
  } else {
    bg.addColorStop(0, "rgba(235, 237, 243, 0.92)");
    bg.addColorStop(0.5, "rgba(231, 233, 240, 0.94)");
    bg.addColorStop(1, "rgba(226, 229, 236, 0.95)");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, sheetW, sheetH);

  const fontBase =
    'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

  // Model Rows
  for (let i = 0; i < options.length; i++) {
    const opt = options[i];
    const rowTop = MENU_PAD_Y + i * MENU_ROW_H;
    const rowMidY = rowTop + MENU_ROW_H * 0.5;
    const isSelected = opt.value === selectedValue;
    const isHovered = i === hoveredIndex;

    // Quiet frosted hover/selected surface pill (no borders!)
    if (isHovered || isSelected) {
      ctx.beginPath();
      ctx.roundRect(7, rowTop + 3, sheetW - 14, MENU_ROW_H - 6, 10);
      if (isHovered) {
        ctx.fillStyle = isDark
          ? "rgba(255, 255, 255, 0.085)"
          : "rgba(255, 255, 255, 0.68)";
      } else {
        ctx.fillStyle = isDark
          ? "rgba(255, 255, 255, 0.04)"
          : "rgba(255, 255, 255, 0.36)";
      }
      ctx.fill();
    }

    // Crisp unboxed official AI brand glyph (clean minimal floating icon!)
    drawModelBrandIcon(ctx, opt.brand, 18, rowMidY - 8.5, 17, isDark);

    // Model Name
    const textX = 47;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `${isSelected ? 600 : 500} 13px ${fontBase}`;
    ctx.fillStyle = isDark
      ? isSelected
        ? "#fafafa"
        : "#e4e4e7"
      : isSelected
        ? "#09090b"
        : "#18181b";
    ctx.fillText(opt.label, textX, rowMidY - 7);

    // Subtle secondary capability line
    ctx.font = `400 11px ${fontBase}`;
    ctx.fillStyle = isDark ? "#7e7e8c" : "#6b7280";
    ctx.fillText(`${opt.provider} · ${opt.capability}`, textX, rowMidY + 8.5);

    // Right side: quiet context size + active checkmark
    const rightEdge = sheetW - 15;
    if (isSelected) {
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(rightEdge - 11, rowMidY + 0.5);
      ctx.lineTo(rightEdge - 7.5, rowMidY + 4);
      ctx.lineTo(rightEdge - 1, rowMidY - 3.5);
      ctx.stroke();
      ctx.restore();

      ctx.textAlign = "right";
      ctx.font = `500 10.5px ${fontBase}`;
      ctx.fillStyle = isDark ? "#8b8b98" : "#6b7280";
      ctx.fillText(opt.context, rightEdge - 20, rowMidY);
    } else {
      ctx.textAlign = "right";
      ctx.font = `400 10.5px ${fontBase}`;
      ctx.fillStyle = isDark ? "#666674" : "#8e94a0";
      ctx.fillText(opt.context, rightEdge, rowMidY);
    }
  }

  ctx.restore();
}
