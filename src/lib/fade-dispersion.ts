"use client";

/**
 * Fade UI — Universal HiDPI Canvas Pixel Dispersion & Crystallization Engine
 *
 * Powers Fade UI's signature physical motion across chips, cards, toasts,
 * notifications, comments, checklist rows, and workflow nodes:
 *  - Deletion / Dissolve: samples real 1:1 rendered pixels (fill, rim, ink) and
 *    sweeps an organic fractal erosion frontier top-right → bottom-left, releasing
 *    razor-sharp micro-shards & dust grains that drift slowly upward on curl-wind.
 *  - Addition / Materialize: plays wave-synchronized reverse crystallization where
 *    airy dust condenses left → right directly into the element's crisp silhouette.
 */

export interface ChipSnapshotSpec {
  /** Exact DOM element to snapshot and align against */
  element: HTMLElement;
  /** Primary visible text label rendered inside the element */
  label?: string;
  /** Optional secondary subtitle line (for cards, toasts, comments, notifications) */
  subtitle?: string;
  /** Whether a chip includes a leading `#` hash glyph */
  hasHash?: boolean;
  /** Whether a chip includes a trailing `×` close glyph */
  hasClose?: boolean;
  /** Optional custom accent tint */
  accent?: string;
  /** Drift direction bias */
  direction?: "up" | "up-right" | "right";
  /** Duration multiplier (1 = ~1.45s slow detailed evaporation) */
  durationScale?: number;
  /** Optional initial delay before erosion begins (ms) */
  staggerMs?: number;
  /** Visual intensity preset ("subtle" for dense workflows, "normal" for hero chips/cards) */
  intensity?: "subtle" | "normal";
  /** Particle budget cap (defaults automatically by element size) */
  maxParticles?: number;
}

interface ShardParticle {
  x0: number;
  y0: number;
  x: number;
  y: number;
  sx: number;
  sy: number;
  vx: number;
  vy: number;
  r: number;
  g: number;
  b: number;
  a: number;
  isInk: boolean;
  delayMs: number;
  lifeMs: number;
  /** Hold time at exact target pixel after condensing so DOM handoff is seamless */
  lockMs: number;
  size: number;
  /** 0 = sharp needle triangle, 1 = slender splinter, 2 = sub-pixel dust grain */
  kind: 0 | 1 | 2;
  skew: number;
  angle: number;
  spin: number;
  phase: number;
  freq: number;
  sway: number;
  peakScale: number;
  mode: "disperse" | "coalesce";
}

function hash2(ix: number, iy: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2D(x: number, y: number): number {
  return (
    noise2D(x, y) * 0.62 +
    noise2D(x * 2.15 + 13.7, y * 2.15 + 7.3) * 0.28 +
    noise2D(x * 4.4 + 31.1, y * 4.4 + 19.4) * 0.1
  );
}

function parseHexToRgb(hex?: string): [number, number, number] | null {
  if (!hex) return null;
  const clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  } else if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  return null;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

/**
 * Renders an exact 1:1 structural offscreen bitmap of ANY UI element (tag pill,
 * checklist row, toast card, notification, comment, or workflow bar) using its live
 * measured bounding box and typography — 100% Tailwind v4 safe (zero oklch crashes).
 */
function sampleElementPixels(spec: ChipSnapshotSpec): {
  rect: DOMRect;
  pixels: { x: number; y: number; r: number; g: number; b: number; a: number; isInk: boolean }[];
} | null {
  if (typeof window === "undefined") return null;
  const el = spec.element;
  const rect = el.getBoundingClientRect();
  const w = Math.max(1, Math.ceil(rect.width));
  const h = Math.max(1, Math.ceil(rect.height));
  if (w < 4 || h < 4) return null;

  // Sampling and animating particles is the expensive part; skip it off screen
  const stage = el.closest("[data-hero-bento-stage]")?.getBoundingClientRect();
  const top = Math.max(0, stage?.top ?? 0);
  const bottom = Math.min(window.innerHeight, stage?.bottom ?? window.innerHeight);
  if (rect.bottom <= top || rect.top >= bottom) return null;

  const isDark =
    Boolean(el.closest(".dark")) ||
    document.documentElement.classList.contains("dark");
  const cs = window.getComputedStyle(el);
  const radius = parseFloat(cs.borderRadius) || 8;
  const fontSize = parseFloat(cs.fontSize) || 12;
  const fontWeight = cs.fontWeight || "500";
  const fontFamily = cs.fontFamily || "Inter, system-ui, sans-serif";

  // Area-adaptive lightweight sampling grid (fast < 2ms sampling, zero lag on large cards!)
  const area = w * h;
  const gridStep = area > 26000 ? 4 : area > 8000 ? 3 : area > 3500 ? 2 : 1;
  const sw = Math.max(4, Math.ceil(w / gridStep));
  const sh = Math.max(4, Math.ceil(h / gridStep));

  const off = document.createElement("canvas");
  off.width = sw;
  off.height = sh;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.save();
  ctx.scale(1 / gridStep, 1 / gridStep);

  // 1. Crisp surface fill + hairline rim (strong enough on large cards so interior dust stays clearly visible)
  const isLargeBox = h > 44 || area > 6500;
  drawRoundedRectPath(ctx, 0.5, 0.5, w - 1, h - 1, radius);
  ctx.fillStyle = isDark
    ? isLargeBox
      ? "rgba(255, 255, 255, 0.22)"
      : "rgba(255, 255, 255, 0.14)"
    : isLargeBox
      ? "rgba(22, 24, 32, 0.20)"
      : "rgba(20, 20, 26, 0.13)";
  ctx.fill();
  ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.38)" : "rgba(18, 20, 28, 0.36)";
  ctx.lineWidth = Math.max(1.1, gridStep * 1.0);
  ctx.stroke();

  const surfaceData = ctx.getImageData(0, 0, sw, sh).data;

  // 2. Crisp foreground ink — on multi-line cards/boxes, walk real child elements for authentic full-box silhouette!
  const labelEl = el.querySelector("[data-tag-label]") as HTMLElement | null;
  const hashEl = el.querySelector("[data-tag-hash]") as HTMLElement | null;
  const closeEl = el.querySelector("[data-tag-close]") as HTMLElement | null;

  const inkColor = isDark ? "rgba(244, 244, 248, 0.95)" : "rgba(18, 20, 26, 0.92)";
  const mutedInk = isDark ? "rgba(220, 224, 234, 0.68)" : "rgba(38, 42, 54, 0.58)";

  if (isLargeBox && !labelEl) {
    // Capture real rendered child badges, headings, text blocks, bars & avatars inside large cards!
    const children = el.querySelectorAll("p, h3, h4, span, img, button");
    let painted = 0;
    for (let i = 0; i < children.length && painted < 34; i++) {
      const child = children[i] as HTMLElement;
      if (child.children.length > 0 && child.tagName !== "P") continue;
      const cr = child.getBoundingClientRect();
      if (cr.width < 3 || cr.height < 3) continue;
      const cx = cr.left - rect.left;
      const cy = cr.top - rect.top;
      if (cx > w || cy > h || cx + cr.width < 0 || cy + cr.height < 0) continue;

      const text = (child.textContent ?? "").trim();
      const ccs = window.getComputedStyle(child);
      const cSize = parseFloat(ccs.fontSize) || 11;
      const cWeight = ccs.fontWeight || "500";

      if (child.tagName === "IMG") {
        ctx.fillStyle = mutedInk;
        ctx.beginPath();
        ctx.arc(cx + cr.width / 2, cy + cr.height / 2, Math.min(cr.width, cr.height) / 2, 0, Math.PI * 2);
        ctx.fill();
        painted++;
      } else if (text.length > 0) {
        const isBoldish = parseInt(cWeight, 10) >= 500 || cSize >= 11;
        ctx.fillStyle = isBoldish ? inkColor : mutedInk;
        ctx.font = `${cWeight} ${Math.max(9.5, cSize)}px ${fontFamily}`;
        ctx.textBaseline = "middle";
        ctx.fillText(text.slice(0, 42), cx, cy + cr.height / 2, Math.max(12, cr.width));
        painted++;
      } else if (cr.height <= 6 && cr.width >= 16) {
        // Progress bar / divider track
        ctx.fillStyle = mutedInk;
        ctx.fillRect(cx, cy, cr.width, Math.max(2, cr.height));
        painted++;
      }
    }
  } else {
    if (spec.hasHash && hashEl) {
      const hr = hashEl.getBoundingClientRect();
      const hx = hr.left - rect.left + hr.width / 2;
      const hy = hr.top - rect.top + hr.height / 2;
      ctx.strokeStyle = mutedInk;
      ctx.lineWidth = 1.15;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(hx - 2.2, hy - 3.6);
      ctx.lineTo(hx - 3.0, hy + 3.6);
      ctx.moveTo(hx + 2.6, hy - 3.6);
      ctx.lineTo(hx + 1.8, hy + 3.6);
      ctx.moveTo(hx - 4.2, hy - 1.3);
      ctx.lineTo(hx + 4.2, hy - 1.3);
      ctx.moveTo(hx - 4.4, hy + 1.5);
      ctx.lineTo(hx + 4.0, hy + 1.5);
      ctx.stroke();
    }

    const labelText = (spec.label ?? el.textContent ?? "").trim().slice(0, 48);
    if (labelText) {
      ctx.fillStyle = inkColor;
      ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      ctx.textBaseline = "middle";
      if (labelEl) {
        const lr = labelEl.getBoundingClientRect();
        ctx.fillText(labelText, lr.left - rect.left, lr.top - rect.top + lr.height / 2 + 0.5);
      } else {
        const padLeft = Math.min(20, Math.max(10, parseFloat(cs.paddingLeft) || 12));
        const yPos = spec.subtitle ? h * 0.36 : h * 0.5 + 0.5;
        ctx.fillText(labelText, padLeft, yPos, Math.max(20, w - padLeft * 2));
      }
    }

    if (spec.subtitle) {
      ctx.fillStyle = mutedInk;
      ctx.font = `400 ${Math.max(10, fontSize - 1.5)}px ${fontFamily}`;
      ctx.textBaseline = "middle";
      const padLeft = Math.min(20, Math.max(10, parseFloat(cs.paddingLeft) || 12));
      ctx.fillText(spec.subtitle.slice(0, 64), padLeft, h * 0.66, Math.max(20, w - padLeft * 2));
    }

    if (spec.hasClose && closeEl) {
      const cr = closeEl.getBoundingClientRect();
      const cx = cr.left - rect.left + cr.width / 2;
      const cy = cr.top - rect.top + cr.height / 2;
      ctx.strokeStyle = mutedInk;
      ctx.lineWidth = 1.25;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 2.6, cy - 2.6);
      ctx.lineTo(cx + 2.6, cy + 2.6);
      ctx.moveTo(cx + 2.6, cy - 2.6);
      ctx.lineTo(cx - 2.6, cy + 2.6);
      ctx.stroke();
    }
  }

  ctx.restore();

  const fullData = ctx.getImageData(0, 0, sw, sh).data;
  const pixels: { x: number; y: number; r: number; g: number; b: number; a: number; isInk: boolean }[] = [];
  const interiorKeepChance = isLargeBox ? 0.72 : 0.46;

  for (let sy = 0; sy < sh; sy++) {
    for (let sx = 0; sx < sw; sx++) {
      const idx = (sy * sw + sx) * 4;
      const a = fullData[idx + 3];
      if (a < 10) continue;

      const surfA = surfaceData[idx + 3];
      const isInk = a - surfA > 18;
      const isPerimeter = sx <= 1 || sx >= sw - 2 || sy <= 1 || sy >= sh - 2;

      if (!isInk && !isPerimeter) {
        const keepNoise = hash2(sx * 1.7 + sy * 0.31, sy * 1.9 - sx * 0.27);
        if (keepNoise > interiorKeepChance) continue;
      }

      // Slight sub-grid jitter on coarse grids so large boxes dissolve organically without scanline banding
      const jx = gridStep > 1 ? (hash2(sx * 3.1, sy * 2.7) - 0.5) * gridStep : 0;
      const jy = gridStep > 1 ? (hash2(sx * 2.3, sy * 3.9) - 0.5) * gridStep : 0;

      pixels.push({
        x: Math.max(0, Math.min(w, sx * gridStep + jx)),
        y: Math.max(0, Math.min(h, sy * gridStep + jy)),
        r: fullData[idx],
        g: fullData[idx + 1],
        b: fullData[idx + 2],
        a: a / 255,
        isInk,
      });
    }
  }

  return { rect, pixels };
}

/* Singleton viewport overlay canvas manager — auto-creates & auto-cleans up with zero idle cost */
class DispersionStage {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private particles: { list: ShardParticle[]; startTime: number }[] = [];
  private rafId: number | null = null;
  private lastTs = 0;

  private ensureCanvas(): CanvasRenderingContext2D | null {
    if (typeof window === "undefined") return null;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // Cap DPR at 1.5x on mobile phones for locked 60fps, 2x on desktop
    const maxDpr = vw < 768 ? 1.5 : 2;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

    if (!this.canvas) {
      const c = document.createElement("canvas");
      c.setAttribute("aria-hidden", "true");
      c.style.position = "fixed";
      c.style.left = "0px";
      c.style.top = "0px";
      c.style.pointerEvents = "none";
      c.style.zIndex = "9999";
      document.body.appendChild(c);
      this.canvas = c;
      this.ctx = c.getContext("2d");
    }

    // Match exact visual viewport px (avoids mobile 100vh stretch that shifts particles downward!)
    const cssW = `${vw}px`;
    const cssH = `${vh}px`;
    if (this.canvas.style.width !== cssW) this.canvas.style.width = cssW;
    if (this.canvas.style.height !== cssH) this.canvas.style.height = cssH;

    const targetW = Math.round(vw * dpr);
    const targetH = Math.round(vh * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return this.ctx;
  }

  private cleanup() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.canvas) {
      this.canvas.remove();
      this.canvas = null;
      this.ctx = null;
    }
  }

  public addBatch(list: ShardParticle[]) {
    if (list.length === 0) return;
    if (!this.ensureCanvas()) return;
    const now = performance.now();
    this.particles.push({ list, startTime: now });
    if (this.rafId === null) {
      this.lastTs = now;
      this.rafId = window.requestAnimationFrame(this.tick);
    }
  }

  private tick = (now: number) => {
    const ctx = this.ensureCanvas();
    if (!ctx || !this.canvas) {
      this.cleanup();
      return;
    }

    const dt = Math.min(0.034, Math.max(0.004, (now - this.lastTs) / 1000));
    this.lastTs = now;

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    let anyAlive = false;

    for (let b = this.particles.length - 1; b >= 0; b--) {
      const batch = this.particles[b];
      const elapsed = now - batch.startTime;
      let batchAlive = false;

      for (let i = 0; i < batch.list.length; i++) {
        const p = batch.list[i];

        if (p.mode === "disperse") {
          const age = elapsed - p.delayMs;

          // BEFORE EROSION WAVE REACHES THIS PIXEL: draw crisp solid un-eroded pixel in place!
          if (age < 0) {
            batchAlive = true;
            anyAlive = true;
            ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${(p.a * 0.92).toFixed(3)})`;
            ctx.fillRect(p.x0, p.y0, 1.1, 1.1);
            continue;
          }

          const progress = age / p.lifeMs;
          if (progress >= 1) continue;

          batchAlive = true;
          anyAlive = true;

          // Smooth curl-wind upward thermal drift + gentle deceleration drag
          const tSec = age / 1000;
          const curlX = Math.sin(p.y * 0.048 + tSec * p.freq + p.phase) * p.sway;
          const liftBoost = 1 + Math.min(0.55, progress * 0.7);
          const drag = Math.pow(0.56, dt);

          p.vx *= drag;
          p.vy = p.vy * Math.pow(0.72, dt) - 12 * dt;
          p.x += (p.vx + curlX) * dt;
          p.y += p.vy * liftBoost * dt;
          p.angle += p.spin * dt;

          // Crisp & slightly darker right at fracture edge (0 -> 0.08), then silky exponential vapor fade!
          const fadeCurve =
            progress < 0.08
              ? 1 - progress * 0.65
              : Math.pow(Math.max(0, 1 - (progress - 0.08) / 0.92), 2.15);
          const peakAlpha = (p.isInk ? 0.66 : Math.min(0.38, p.a * 1.65)) * p.peakScale;
          const alpha = Math.max(0, Math.min(0.72, peakAlpha * fadeCurve));
          if (alpha < 0.008) continue;

          // Razor-sharp at detachment, smoothly tapering finer as it rises & evaporates
          const sizeCurve = 1 - progress * 0.56;
          const sz = Math.max(0.35, p.size * sizeCurve);

          this.drawOrganicShard(ctx, p.x, p.y, sz, p.angle, p.kind, p.skew, p.r, p.g, p.b, alpha);
        } else {
          // WAVE-SYNCHRONIZED REVERSE CRYSTALLIZATION (Adding a tag / element!)
          const age = elapsed - p.delayMs;
          if (age < 0) {
            batchAlive = true;
            anyAlive = true;
            continue;
          }

          const totalLife = p.lifeMs + p.lockMs;
          if (age >= totalLife) continue;

          batchAlive = true;
          anyAlive = true;

          if (age < p.lifeMs) {
            // Gathering flight: airy wispy mist accelerates smoothly along a curl path and sharpens into exact pixel
            const progress = age / p.lifeMs;
            const ease = 1 - Math.pow(1 - progress, 3.2);
            const swirl =
              Math.pow(1 - ease, 1.3) * Math.sin(progress * Math.PI * 1.6 + p.phase) * p.sway * 0.42;
            const cx = p.sx + (p.x0 - p.sx) * ease + swirl;
            const cy = p.sy + (p.y0 - p.sy) * ease;
            const rot = p.angle + p.spin * (1 - ease) * 0.55;

            // Starts whisper-soft out of thin air, sharpens to crisp ink/surface density right as it lands!
            const opacityRamp = Math.pow(progress, 0.72);
            const peakAlpha = (p.isInk ? 0.58 : Math.min(0.24, p.a * 1.25)) * p.peakScale;
            const alpha = Math.max(0, Math.min(0.62, peakAlpha * opacityRamp));
            if (alpha < 0.008) continue;

            // Fine dust sharpens down toward crisp 1px pixel as it arrives
            const sz = Math.max(0.45, p.size * (1.05 - ease * 0.35));
            this.drawOrganicShard(ctx, cx, cy, sz, rot, p.kind, p.skew, p.r, p.g, p.b, alpha);
          } else {
            // Brief crystallized lock-in hold at exact target pixel while DOM element fades smoothly underneath
            const lockProgress = (age - p.lifeMs) / Math.max(1, p.lockMs);
            const fadeOut = 1 - lockProgress;
            const peakAlpha = (p.isInk ? 0.52 : Math.min(0.22, p.a * 1.15)) * p.peakScale;
            const alpha = Math.max(0, peakAlpha * fadeOut);
            if (alpha < 0.008) continue;
            ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${alpha.toFixed(3)})`;
            ctx.fillRect(p.x0, p.y0, 1.05, 1.05);
          }
        }
      }

      if (!batchAlive) {
        this.particles.splice(b, 1);
      }
    }

    if (anyAlive) {
      this.rafId = window.requestAnimationFrame(this.tick);
    } else {
      this.cleanup();
    }
  };

  private drawOrganicShard(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    sz: number,
    angle: number,
    kind: 0 | 1 | 2,
    skew: number,
    r: number,
    g: number,
    b: number,
    alpha: number
  ) {
    ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(2)})`;

    if (kind === 2 || sz < 0.78) {
      const side = sz * 0.92;
      ctx.fillRect(x - side * 0.5, y - side * 0.5, side, side);
      return;
    }

    // Zero ctx.save/translate/rotate/restore overhead: direct inline rotation math (5x faster!)
    const c = Math.cos(angle);
    const s = Math.sin(angle);

    if (kind === 0) {
      const x1 = 0;
      const y1 = -sz * 0.95;
      const x2 = sz * (0.52 + skew * 0.25);
      const y2 = sz * 0.55;
      const x3 = -sz * (0.44 - skew * 0.18);
      const y3 = sz * (0.36 + skew * 0.22);

      ctx.beginPath();
      ctx.moveTo(x + x1 * c - y1 * s, y + x1 * s + y1 * c);
      ctx.lineTo(x + x2 * c - y2 * s, y + x2 * s + y2 * c);
      ctx.lineTo(x + x3 * c - y3 * s, y + x3 * s + y3 * c);
      ctx.closePath();
      ctx.fill();
    } else {
      const x1 = -sz * 0.65;
      const y1 = -sz * 0.22;
      const x2 = sz * (0.72 + skew * 0.22);
      const y2 = -sz * 0.1;
      const x3 = sz * 0.38;
      const y3 = sz * 0.32;
      const x4 = -sz * 0.42;
      const y4 = sz * 0.2;

      ctx.beginPath();
      ctx.moveTo(x + x1 * c - y1 * s, y + x1 * s + y1 * c);
      ctx.lineTo(x + x2 * c - y2 * s, y + x2 * s + y2 * c);
      ctx.lineTo(x + x3 * c - y3 * s, y + x3 * s + y3 * c);
      ctx.lineTo(x + x4 * c - y4 * s, y + x4 * s + y4 * c);
      ctx.closePath();
      ctx.fill();
    }
  }
}

const stage = new DispersionStage();

/**
 * Fires a slow, detailed, pixel-by-pixel erosion dispersion directly from any DOM element's
 * rendered pixels and live viewport coordinates.
 */
export function triggerPixelDispersion(spec: ChipSnapshotSpec): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;

  const sampled = sampleElementPixels(spec);
  if (!sampled || sampled.pixels.length === 0) return false;

  const { rect, pixels } = sampled;
  const w = Math.max(1, rect.width);
  const h = Math.max(1, rect.height);
  const scale = spec.durationScale ?? 1;
  const peakScale = spec.intensity === "subtle" ? 0.76 : 1;
  const customAccent =
    spec.accent && spec.accent !== "#2563eb" && spec.accent !== "#141416"
      ? parseHexToRgb(spec.accent)
      : null;
  const dir = spec.direction ?? "up-right";
  const seed = (performance.now() * 0.013) % 97;

  // Lightweight area-adaptive budget: fills large cards richly while staying silky 60fps zero-lag!
  const area = w * h;
  const autoCap = Math.round(Math.min(1350, Math.max(520, area / 20)));
  const cap = spec.maxParticles ? Math.min(1450, Math.max(spec.maxParticles, autoCap)) : autoCap;
  const keepRatio = pixels.length > cap ? cap / pixels.length : 1;
  const boxSizeScale = Math.min(1.65, Math.max(1, 0.84 + Math.sqrt(area) / 210));
  const shards: ShardParticle[] = [];

  for (let i = 0; i < pixels.length; i++) {
    const px = pixels[i];
    // Uniform hash selection (never row-striping!) so particles fill the entire box smoothly
    if (keepRatio < 1 && hash2(px.x * 0.93 + seed, px.y * 1.17 - seed) > keepRatio) {
      continue;
    }
    const nx = px.x / w;
    const ny = px.y / h;
    const rnd1 = hash2(px.x + seed, px.y * 1.37 + seed);
    const rnd2 = hash2(px.x * 2.13 - seed, px.y + seed * 1.9);
    const rnd3 = hash2(px.x * 0.71 + seed * 2.3, px.y * 2.41);

    // Organic jagged erosion frontier sweeping from top-right -> bottom-left
    const turb = fbm2D(px.x * 0.09 + seed, px.y * 0.09 + seed);
    const sweep = (1 - nx) * 0.56 + ny * 0.34;
    const waveNorm = Math.max(0, Math.min(1, sweep * 0.78 + turb * 0.38 + (rnd1 - 0.5) * 0.16));
    const delayMs = (spec.staggerMs ?? 0) + waveNorm * 480 * scale;

    const upwardSpeed =
      dir === "right"
        ? (8 + rnd2 * 22) * (px.isInk ? 1.05 : 0.9)
        : (24 + rnd2 * 46 + (1 - ny) * 18) * (px.isInk ? 1.06 : 0.94);
    const windBias =
      dir === "right"
        ? 26 + nx * 36 + rnd1 * 24
        : dir === "up-right"
          ? 12 + nx * 28 + (rnd1 - 0.32) * 30
          : (rnd1 - 0.5) * 26;

    let r = px.r;
    let g = px.g;
    let b = px.b;
    if (customAccent && !px.isInk && rnd3 > 0.9) {
      r = Math.round(r * 0.5 + customAccent[0] * 0.5);
      g = Math.round(g * 0.5 + customAccent[1] * 0.5);
      b = Math.round(b * 0.5 + customAccent[2] * 0.5);
    }

    const kind: 0 | 1 | 2 = rnd3 < 0.42 ? 0 : rnd3 < 0.74 ? 1 : 2;
    const size = (px.isInk ? 0.65 + rnd2 * 0.88 : 0.58 + rnd2 * 0.98) * boxSizeScale;

    shards.push({
      x0: rect.left + px.x,
      y0: rect.top + px.y,
      x: rect.left + px.x,
      y: rect.top + px.y,
      sx: rect.left + px.x,
      sy: rect.top + px.y,
      vx: windBias,
      vy: -upwardSpeed,
      r,
      g,
      b,
      a: px.a,
      isInk: px.isInk,
      delayMs,
      lifeMs: (1180 + rnd1 * 640) * scale,
      lockMs: 0,
      size,
      kind,
      skew: rnd2 - 0.5,
      angle: rnd1 * Math.PI * 2,
      spin: (rnd2 - 0.5) * 4.4,
      phase: rnd3 * Math.PI * 2,
      freq: 2.1 + rnd1 * 1.9,
      sway: 10 + rnd2 * 18,
      peakScale,
      mode: "disperse",
    });
  }

  stage.addBatch(shards);
  return true;
}

/**
 * Plays wave-synchronized reverse pixel crystallization when a new chip/element is added:
 * razor-fine dust gathers smoothly from an airy mist halo Left → Right directly into the
 * freshly assembling silhouette, locking cleanly into the real DOM element.
 */
export function triggerPixelCoalescence(spec: ChipSnapshotSpec): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;

  const sampled = sampleElementPixels(spec);
  if (!sampled || sampled.pixels.length === 0) return false;

  const { rect, pixels } = sampled;
  const w = Math.max(1, rect.width);
  const h = Math.max(1, rect.height);
  const scale = spec.durationScale ?? 1;
  const peakScale = spec.intensity === "subtle" ? 0.78 : 1;
  const seed = (performance.now() * 0.017) % 113;

  const area = w * h;
  const autoCap = Math.round(Math.min(950, Math.max(460, area / 26)));
  const cap = spec.maxParticles ? Math.min(1050, Math.max(spec.maxParticles, autoCap)) : autoCap;
  const keepRatio = pixels.length > cap ? cap / pixels.length : 1;
  const boxSizeScale = Math.min(1.5, Math.max(1, 0.82 + Math.sqrt(area) / 230));
  const shards: ShardParticle[] = [];

  for (let i = 0; i < pixels.length; i++) {
    const px = pixels[i];
    if (keepRatio < 1 && hash2(px.x * 1.07 + seed, px.y * 0.89 - seed) > keepRatio) {
      continue;
    }
    const nx = px.x / w;
    const ny = px.y / h;
    const rnd1 = hash2(px.x + seed, px.y * 1.41 + seed);
    const rnd2 = hash2(px.x * 1.83 - seed, px.y + seed);
    const rnd3 = hash2(px.x * 0.67 + seed, px.y * 2.11);

    const x0 = rect.left + px.x;
    const y0 = rect.top + px.y;

    // Spatial assembly wave sweeping smoothly Left → Right / Bottom → Top
    const turb = fbm2D(px.x * 0.1 + seed, px.y * 0.1 + seed);
    const waveNorm = Math.max(0, Math.min(1, nx * 0.56 + (1 - ny) * 0.24 + turb * 0.28));
    const delayMs = (spec.staggerMs ?? 0) + waveNorm * 260 * scale;

    // Originates in a delicate airy mist plume floating softly above & slightly right
    const sx = x0 + (rnd1 - 0.34) * 38 + nx * 14;
    const sy = y0 - (16 + rnd2 * 36 + (1 - ny) * 10);

    const kind: 0 | 1 | 2 = rnd3 < 0.42 ? 0 : rnd3 < 0.74 ? 1 : 2;
    const size = (px.isInk ? 0.62 + rnd2 * 0.8 : 0.55 + rnd2 * 0.86) * boxSizeScale;

    shards.push({
      x0,
      y0,
      x: sx,
      y: sy,
      sx,
      sy,
      vx: 0,
      vy: 0,
      r: px.r,
      g: px.g,
      b: px.b,
      a: px.a,
      isInk: px.isInk,
      delayMs,
      lifeMs: (440 + rnd2 * 190) * scale,
      lockMs: 110,
      size,
      kind,
      skew: rnd2 - 0.5,
      angle: rnd1 * Math.PI * 2,
      spin: (rnd2 - 0.5) * 4.0,
      phase: rnd3 * Math.PI * 2,
      freq: 2.1,
      sway: 12 + rnd1 * 14,
      peakScale,
      mode: "coalesce",
    });
  }

  stage.addBatch(shards);
  return true;
}
