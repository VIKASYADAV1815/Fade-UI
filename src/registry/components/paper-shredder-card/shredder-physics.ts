/**
 * Smooth Elastic Cantilever Multi-Strip Paper Shredder Physics + Mid-Air Fade Vapor Shards
 * Guaranteed monotonic downward paper ribbons (ZERO self-folding/kinking artifacts!),
 * real roller-transit delay, smooth outward curl fan, interactive cursor sway, and crisp slicing.
 */

export interface PaperStrip {
  index: number;
  srcX: number;
  srcW: number;
  chuteX: number;
  /** Top Y relative to bottom discharge lip (0 while attached to blades, falls after detach) */
  topY: number;
  /** Emerged length below bottom chute [0..docH] */
  emergedLen: number;
  detached: boolean;
  vy: number;
  /** Elastic lateral bend state (driven by natural roller curl + interactive cursor breeze) */
  bend: number;
  bendVel: number;
  /** Resting gentle outward flare target from steel blades */
  naturalFlare: number;
  /** Organic gentle wave phase & amplitude */
  phase: number;
  freq: number;
  waveAmp: number;
  /** Bottom-up Fade vapor erosion fraction [0..1] */
  eroded: number;
}

export interface ShredVaporShard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  alpha: number;
  life: number;
  maxLife: number;
  r: number;
  g: number;
  b: number;
  isTri: boolean;
}

export interface ShredderWorld {
  phase: "feeding" | "falling" | "done";
  /** Pixels of document fed into top slot [0..docH + TRANSIT_PX] */
  feedPx: number;
  docW: number;
  docH: number;
  strips: PaperStrip[];
  shards: ShredVaporShard[];
  elapsed: number;
  lastGrainStep: number;
}

export const STRIP_COUNT = 12;
/** Physical blade chamber transit delay so top text disappears cleanly BEFORE emerging below! */
const TRANSIT_PX = 28;

export function buildPrintedDocumentBitmap(
  docW: number,
  docH: number,
  dpr: number,
  isDark: boolean,
  docTitle: string,
  docRef: string,
  docAmount: string
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.round(docW * dpr);
  c.height = Math.round(docH * dpr);
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Warm archival cotton paper surface (light) / matte slate vellum (dark)
  ctx.beginPath();
  ctx.roundRect(0.5, 0.5, docW - 1, docH - 1, [10, 10, 2, 2]);
  ctx.fillStyle = isDark ? "#23232b" : "#fcfbf8";
  ctx.fill();
  if (!isDark) {
    ctx.strokeStyle = "rgba(24, 22, 18, 0.085)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Reference line
  ctx.fillStyle = isDark ? "#71717a" : "#9c988f";
  ctx.font = "500 8.5px Inter, -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(docRef.toUpperCase(), 16, 22);

  // Subtle Archive stamp
  ctx.beginPath();
  ctx.roundRect(docW - 76, 12, 60, 15, 3);
  ctx.strokeStyle = isDark ? "rgba(244,63,94,0.45)" : "rgba(225,29,72,0.35)";
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.fillStyle = isDark ? "rgba(251,113,133,0.85)" : "rgba(190,18,60,0.78)";
  ctx.font = "600 7.5px Inter, -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("ARCHIVE COPY", docW - 71, 22);

  // Main Title
  ctx.fillStyle = isDark ? "#f4f4f5" : "#181715";
  ctx.font = "600 13px Inter, -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(docTitle, 16, 42);

  // Divider
  ctx.strokeStyle = isDark ? "rgba(255,255,255,0.07)" : "rgba(24,22,18,0.08)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(16, 51);
  ctx.lineTo(docW - 16, 51);
  ctx.stroke();

  // Printed rows
  const rows = [
    { left: "Studio Retainer · Q4", right: docAmount },
    { left: "Settled · Dec 19, 2026", right: "Paid" },
  ];
  let ry = 67;
  for (const r of rows) {
    ctx.font = "400 10px Inter, -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillStyle = isDark ? "#a1a1aa" : "#6c6860";
    ctx.fillText(r.left, 16, ry);
    ctx.font = "500 10px Inter, -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillStyle = isDark ? "#e4e4e7" : "#24221e";
    const rw = ctx.measureText(r.right).width;
    ctx.fillText(r.right, docW - 16 - rw, ry);
    ry += 16;
  }

  // Printed hairline bars
  ctx.fillStyle = isDark ? "rgba(255,255,255,0.08)" : "rgba(24,22,18,0.08)";
  ctx.beginPath();
  ctx.roundRect(16, 98, 86, 3.5, 2);
  ctx.roundRect(16, 106, 62, 3.5, 2);
  ctx.fill();

  // Handwritten vector signature flourish
  ctx.strokeStyle = isDark ? "rgba(228,228,231,0.55)" : "rgba(24,24,32,0.52)";
  ctx.lineWidth = 1.25;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(docW - 72, 109);
  ctx.bezierCurveTo(docW - 64, 96, docW - 58, 114, docW - 49, 103);
  ctx.bezierCurveTo(docW - 44, 97, docW - 38, 110, docW - 22, 104);
  ctx.stroke();

  return c;
}

export function createShredderWorld(
  docW: number,
  docH: number,
  originX: number
): ShredderWorld {
  const stripW = docW / STRIP_COUNT;
  const strips: PaperStrip[] = [];

  for (let i = 0; i < STRIP_COUNT; i++) {
    const norm = i / (STRIP_COUNT - 1) - 0.5; // -0.5 .. +0.5
    const chuteX = originX + i * stripW + stripW * 0.5;
    const alt = i % 2 === 0 ? -1 : 1;

    strips.push({
      index: i,
      srcX: i * stripW,
      srcW: stripW,
      chuteX,
      topY: 0,
      emergedLen: 0,
      detached: false,
      vy: 0,
      bend: 0,
      bendVel: 0,
      // Subtle, graceful outward fan-out (outer strips flare softly, never chaotic!)
      naturalFlare: norm * 16 + alt * 2.4,
      phase: i * 0.72,
      freq: 2.6 + (i % 4) * 0.35,
      waveAmp: 2.2 + Math.abs(norm) * 3.4,
      eroded: 0,
    });
  }

  return {
    phase: "feeding",
    feedPx: 0,
    docW,
    docH,
    strips,
    shards: [],
    elapsed: 0,
    lastGrainStep: -1,
  };
}

/** Evaluates smooth monotonic strip centerline X at normalized progress u ∈ [0..1] */
function evalStripX(
  s: PaperStrip,
  u: number,
  elapsed: number,
  lenRatio: number
): number {
  const quad = u * u;
  const flare = (s.naturalFlare + s.bend) * quad * lenRatio;
  const wave =
    Math.sin(elapsed * s.freq + s.phase - u * 2.2) *
    s.waveAmp *
    u *
    lenRatio;
  return s.chuteX + flare + wave;
}

export function stepShredderWorld(
  world: ShredderWorld,
  dtRaw: number,
  isDark: boolean,
  pointer: { x: number; y: number; active: boolean },
  onSliceGrain?: (progress: number) => void
): void {
  const dt = Math.min(0.025, Math.max(0.004, dtRaw));
  world.elapsed += dt;

  const totalFeed = world.docH + TRANSIT_PX;

  // 1. Motorized Roller Feed with Real Chamber Transit Delay (~1.42s)
  if (world.phase === "feeding") {
    const speed = totalFeed / 1.42;
    const cadence = 1 + Math.sin(world.elapsed * 30) * 0.035;
    world.feedPx = Math.min(totalFeed, world.feedPx + speed * cadence * dt);

    const prog = Math.min(1, world.feedPx / world.docH);
    const stepIdx = Math.floor(prog * 9);
    if (stepIdx > world.lastGrainStep && prog < 0.98) {
      world.lastGrainStep = stepIdx;
      onSliceGrain?.(prog);
    }

    const emerged = Math.max(0, Math.min(world.docH, world.feedPx - TRANSIT_PX));
    for (const s of world.strips) {
      s.topY = 0;
      s.emergedLen = emerged;
    }

    if (world.feedPx >= totalFeed) {
      world.phase = "falling";
      for (const s of world.strips) {
        s.detached = true;
        s.vy = 52 + (s.index % 3) * 16;
      }
    }
  }

  // 2. Step Elastic Bend Springs, Cursor Wind, Gravity Fall & Fade Vapor Erosion
  let anyVisible = false;

  for (const s of world.strips) {
    const lenRatio = Math.min(1.25, s.emergedLen / world.docH);

    // Interactive cursor breeze impulse on hanging/falling strips
    if (pointer.active && s.emergedLen > 12 && s.eroded < 0.9) {
      const midY = s.topY + s.emergedLen * (1 - s.eroded) * 0.55;
      const midX = evalStripX(s, 0.55, world.elapsed, lenRatio);
      const dx = midX - pointer.x;
      const dy = midY - pointer.y;
      const d = Math.hypot(dx, dy);
      if (d < 46 && d > 0.1) {
        const push = (1 - d / 46) * (dx >= 0 ? 1 : -1) * 420;
        s.bendVel += push * dt;
      }
    }

    // Damped harmonic spring keeps bend silky & natural
    const kBend = 34;
    const cBend = 6.2;
    s.bendVel += (-s.bend * kBend - s.bendVel * cBend) * dt;
    s.bend = Math.max(-28, Math.min(28, s.bend + s.bendVel * dt));

    if (s.detached) {
      // Gentle papery terminal velocity fall (air drag!)
      s.vy = Math.min(185, s.vy + 210 * dt);
      s.topY += s.vy * dt;

      if (s.eroded < 1) {
        const prevE = s.eroded;
        const rate = 0.72 + (s.index % 3) * 0.12;
        s.eroded = Math.min(1, s.eroded + rate * dt);

        // Emit crisp HiDPI Fade vapor micro-shards from the dissolving bottom edge
        const emitN = Math.floor((s.eroded - prevE) * 15);
        const visLen = s.emergedLen * (1 - s.eroded);
        const tipY = s.topY + visLen;
        const tipX = evalStripX(s, 1 - s.eroded, world.elapsed, lenRatio);

        for (let k = 0; k < emitN; k++) {
          const isInk = Math.random() > 0.78;
          const r = isDark ? (isInk ? 210 : 44) : isInk ? 52 : 244;
          const g = isDark ? (isInk ? 210 : 44) : isInk ? 50 : 242;
          const b = isDark ? (isInk ? 222 : 54) : isInk ? 46 : 236;

          world.shards.push({
            x: tipX + (Math.random() - 0.5) * s.srcW * 0.85,
            y: tipY + (Math.random() - 0.5) * 4,
            vx: s.naturalFlare * 0.45 + (Math.random() - 0.5) * 22,
            vy: -14 - Math.random() * 28,
            size: 1.1 + Math.random() * 1.7,
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 4,
            alpha: 0.72 + Math.random() * 0.2,
            life: 0,
            maxLife: 0.42 + Math.random() * 0.42,
            r,
            g,
            b,
            isTri: Math.random() > 0.45,
          });
        }
      }
    }

    if (s.eroded < 0.99) anyVisible = true;
  }

  // 3. Step Mid-Air Fade Vapor Micro-Shards
  for (let i = world.shards.length - 1; i >= 0; i--) {
    const p = world.shards[i];
    p.life += dt;
    if (p.life >= p.maxLife) {
      world.shards.splice(i, 1);
      continue;
    }
    const t = p.life / p.maxLife;
    p.vx += Math.sin(world.elapsed * 3.6 + p.angle) * 10 * dt;
    p.vy -= 12 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.angle += p.spin * dt;
    p.alpha = (1 - t) * (1 - t) * 0.78;
  }

  if (world.phase === "falling" && !anyVisible && world.shards.length === 0) {
    world.phase = "done";
  }
}

/**
 * Renders 12 razor-clean, monotonically curving paper strips carrying actual sliced
 * document pixels (ZERO folding/kinking triangles!) + soft ambient shadows + Fade vapor shards.
 */
export function renderShredderWorld(
  ctx: CanvasRenderingContext2D,
  world: ShredderWorld,
  docBitmap: HTMLCanvasElement | null,
  canvasW: number,
  canvasH: number,
  dpr: number,
  isDark: boolean
): void {
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, canvasW, canvasH);

  ctx.beginPath();
  ctx.rect(0, 0, canvasW, canvasH);
  ctx.clip();

  const SUBS = 14; // Smooth 14-step curve per strip

  for (const s of world.strips) {
    const visLen = s.emergedLen * (1 - s.eroded);
    if (visLen <= 1.5) continue;

    const lenRatio = Math.min(1.25, s.emergedLen / world.docH);
    const drawW = Math.max(2, s.srcW - 1.75); // Crisp 1.75px steel blade kerf gap
    const halfW = drawW * 0.5;
    const baseSrcY = world.docH - s.emergedLen;

    // Sample smooth monotonic ribbon centerline
    const pts: { x: number; y: number }[] = [];
    for (let k = 0; k <= SUBS; k++) {
      const f = k / SUBS;
      const y = s.topY + f * visLen;
      const u = f * (1 - s.eroded);
      const x = evalStripX(s, u, world.elapsed, lenRatio);
      pts.push({ x, y });
    }

    // 1. Whisper-soft cast shadow behind strip
    ctx.save();
    ctx.beginPath();
    for (let k = 0; k <= SUBS; k++) {
      const lx = pts[k].x - halfW + 1.5;
      const ly = pts[k].y + 2.5;
      if (k === 0) ctx.moveTo(lx, ly);
      else ctx.lineTo(lx, ly);
    }
    for (let k = SUBS; k >= 0; k--) {
      ctx.lineTo(pts[k].x + halfW + 1.5, pts[k].y + 2.5);
    }
    ctx.closePath();
    ctx.fillStyle = isDark ? "rgba(0,0,0,0.2)" : "rgba(24,22,18,0.045)";
    ctx.fill();
    ctx.restore();

    // 2. Smooth Continuous Textured Ribbon Slices (zero seams, zero kinks!)
    for (let k = 0; k < SUBS; k++) {
      const p0 = pts[k];
      const p1 = pts[k + 1];
      const segH = Math.max(0.6, p1.y - p0.y);
      const dx = p1.x - p0.x;
      const skew = dx / segH;

      const tipFade =
        s.eroded > 0.02 && k >= SUBS - 3
          ? Math.max(0.12, 1 - ((k - (SUBS - 4)) / 4) * s.eroded)
          : 1;

      ctx.save();
      ctx.globalAlpha = tipFade;

      ctx.beginPath();
      ctx.moveTo(p0.x - halfW, p0.y);
      ctx.lineTo(p0.x + halfW, p0.y);
      ctx.lineTo(p1.x + halfW, p1.y + 0.55);
      ctx.lineTo(p1.x - halfW, p1.y + 0.55);
      ctx.closePath();
      ctx.clip();

      if (docBitmap) {
        const sy = Math.max(0, baseSrcY + (k / SUBS) * visLen);
        const sh = Math.max(0.8, visLen / SUBS);
        // Clean shear matrix maps horizontal rows smoothly along strip curve
        ctx.transform(1, 0, skew, 1, p0.x - halfW - skew * p0.y, 0);
        ctx.drawImage(
          docBitmap,
          s.srcX * dpr,
          sy * dpr,
          s.srcW * dpr,
          sh * dpr,
          0,
          p0.y,
          drawW,
          segH + 0.6
        );
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      } else {
        ctx.fillStyle = isDark ? "#23232b" : "#fcfbf8";
        ctx.fill();
      }

      // Soft top discharge-chute shadow + subtle directional bend sheen
      const chuteShadow = p0.y < 14 ? (1 - p0.y / 14) * 0.16 : 0;
      const bendShade = Math.max(-0.1, Math.min(0.1, skew * 0.18));
      if (chuteShadow > 0.01) {
        ctx.fillStyle = `rgba(0,0,0,${chuteShadow.toFixed(3)})`;
        ctx.fill();
      } else if (bendShade > 0.015) {
        ctx.fillStyle = `rgba(255,255,255,${bendShade.toFixed(3)})`;
        ctx.fill();
      } else if (bendShade < -0.015) {
        ctx.fillStyle = `rgba(20,18,16,${Math.abs(bendShade).toFixed(3)})`;
        ctx.fill();
      }

      ctx.restore();
    }

    // 3. Crisp Paper Cut-Edge Hairline Outline (fades smoothly at bottom tip!)
    ctx.save();
    const edgeGrad = ctx.createLinearGradient(0, s.topY, 0, s.topY + visLen);
    const strokeRgb = isDark ? "255,255,255" : "24,22,18";
    const baseA = isDark ? 0.06 : 0.08;
    edgeGrad.addColorStop(0, `rgba(${strokeRgb},${baseA})`);
    edgeGrad.addColorStop(0.68, `rgba(${strokeRgb},${baseA})`);
    edgeGrad.addColorStop(1, `rgba(${strokeRgb},0)`);
    ctx.beginPath();
    for (let k = 0; k <= SUBS; k++) {
      if (k === 0) ctx.moveTo(pts[k].x - halfW, pts[k].y);
      else ctx.lineTo(pts[k].x - halfW, pts[k].y);
    }
    for (let k = SUBS; k >= 0; k--) {
      ctx.lineTo(pts[k].x + halfW, pts[k].y);
    }
    ctx.strokeStyle = edgeGrad;
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();
  }

  // 4. Mid-Air Dissolving Fade Vapor Micro-Shards
  for (const p of world.shards) {
    if (p.alpha <= 0.01) continue;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${p.alpha.toFixed(3)})`;
    if (p.isTri) {
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.lineTo(p.size * 0.8, p.size * 0.7);
      ctx.lineTo(-p.size * 0.7, p.size * 0.5);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(-p.size * 0.45, -p.size * 0.45, p.size * 0.9, p.size * 0.9);
    }
    ctx.restore();
  }

  ctx.restore();
}
