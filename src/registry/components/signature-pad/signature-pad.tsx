"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Download,
  Eraser,
  PenLine,
  Play,
  ShieldCheck,
  Undo2,
} from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

type InkPreset = "auto" | "cobalt" | "emerald";
type PadPhase = "idle" | "ready" | "sealing" | "sealed";

export interface SignaturePadProps extends React.HTMLAttributes<HTMLDivElement> {
  onSave?: (dataUrl: string) => void;
  height?: number;
  accent?: string;
  soundEnabled?: boolean;
}

interface StrokePoint {
  x: number;
  y: number;
  time: number;
  width: number;
}

interface DrawnStroke {
  color: string;
  points: StrokePoint[];
}

interface InkDustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  r: number;
  g: number;
  b: number;
  alpha: number;
  life: number;
  maxLife: number;
  delay: number;
  phase: number;
}

const SEAL_STEPS = ["Verifying ink...", "Sealing..."] as const;

export function SignaturePad({
  className,
  onSave,
  height = 186,
  accent,
  soundEnabled = true,
  ...props
}: SignaturePadProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inkCanvasRef = useRef<HTMLCanvasElement>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement>(null);

  const strokesRef = useRef<DrawnStroke[]>([]);
  const activeStrokeRef = useRef<DrawnStroke | null>(null);
  const particlesRef = useRef<InkDustParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const replayTimersRef = useRef<number[]>([]);
  const sealTimersRef = useRef<number[]>([]);

  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [isReplaying, setIsReplaying] = useState(false);
  const [isEvaporating, setIsEvaporating] = useState(false);
  const [phase, setPhase] = useState<PadPhase>("idle");
  const [sealStepIdx, setSealStepIdx] = useState(0);
  const [sealHash, setSealHash] = useState("4F9A");
  const [isDarkStage, setIsDarkStage] = useState(false);
  const [inkPreset, setInkPreset] = useState<InkPreset>("auto");

  // Exact calligraphic speed-reactive ink width range
  const minWidth = 1.2;
  const maxWidth = 3.8;

  const resolvedInkColor =
    inkPreset === "cobalt"
      ? isDarkStage
        ? "#60a5fa"
        : "#2563eb"
      : inkPreset === "emerald"
        ? isDarkStage
          ? "#34d399"
          : "#059669"
        : isDarkStage
          ? "#f4f4f6"
          : "#09090b";

  useEffect(() => {
    const syncTheme = () => {
      const insideDark = Boolean(wrapperRef.current?.closest(".dark"));
      const rootDark = document.documentElement.classList.contains("dark");
      setIsDarkStage(insideDark || rootDark);
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    if (wrapperRef.current?.parentElement) {
      observer.observe(wrapperRef.current.parentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });
    }
    return () => observer.disconnect();
  }, []);

  const clearTimers = () => {
    replayTimersRef.current.forEach((id) => window.clearTimeout(id));
    replayTimersRef.current = [];
    sealTimersRef.current.forEach((id) => window.clearTimeout(id));
    sealTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const drawSegment = (
    ctx: CanvasRenderingContext2D,
    from: StrokePoint,
    to: StrokePoint,
    color: string
  ) => {
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = to.width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.closePath();
  };

  const redrawAllStrokes = useCallback(() => {
    const canvas = inkCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);

    for (const stroke of strokesRef.current) {
      for (let i = 1; i < stroke.points.length; i++) {
        drawSegment(ctx, stroke.points[i - 1], stroke.points[i], stroke.color);
      }
    }
  }, []);

  const sizeCanvases = useCallback(() => {
    const wrapper = wrapperRef.current;
    const inkCanvas = inkCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!wrapper || !inkCanvas || !fxCanvas) return;

    const w = Math.max(220, Math.floor(wrapper.clientWidth));
    const h = height;
    const dpr = window.devicePixelRatio || 1;

    for (const c of [inkCanvas, fxCanvas]) {
      c.width = w * dpr;
      c.height = h * dpr;
      c.style.width = `${w}px`;
      c.style.height = `${h}px`;
      const ctx = c.getContext("2d");
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    redrawAllStrokes();
  }, [height, redrawAllStrokes]);

  useEffect(() => {
    sizeCanvases();
    const el = wrapperRef.current;
    if (!el) return;
    let prevW = Math.floor(el.clientWidth);
    const ro = new ResizeObserver(() => {
      const curW = Math.floor(el.clientWidth);
      if (curW > 0 && Math.abs(curW - prevW) > 6) {
        prevW = curW;
        sizeCanvases();
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [sizeCanvases]);

  const triggerInkEvaporate = (onDone?: () => void) => {
    const inkCanvas = inkCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!inkCanvas || !fxCanvas) {
      onDone?.();
      return;
    }

    const inkCtx = inkCanvas.getContext("2d", { willReadFrequently: true });
    const fxCtx = fxCanvas.getContext("2d");
    if (!inkCtx || !fxCtx) {
      onDone?.();
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    const rawW = inkCanvas.width;
    const rawH = inkCanvas.height;
    const cssW = rawW / dpr;
    const cssH = rawH / dpr;

    const imageData = inkCtx.getImageData(0, 0, rawW, rawH).data;
    const sampled: InkDustParticle[] = [];
    const stride = Math.max(2, Math.round(2.4 * dpr));
    let minX = cssW;
    let maxX = 0;

    for (let py = 0; py < rawH; py += stride) {
      for (let px = 0; px < rawW; px += stride) {
        const idx = (py * rawW + px) * 4;
        const a = imageData[idx + 3];
        if (a > 65) {
          const x = px / dpr;
          const y = py / dpr;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          sampled.push({
            x,
            y,
            vx: (Math.random() - 0.35) * 0.42,
            vy: -(0.3 + Math.random() * 0.72),
            size: 0.8 + Math.random() * 1.05,
            r: imageData[idx],
            g: imageData[idx + 1],
            b: imageData[idx + 2],
            alpha: (a / 255) * 0.9,
            life: 0,
            maxLife: 56 + Math.random() * 42,
            delay: 0,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }
    }

    const maxParticles = 950;
    const step = sampled.length > maxParticles ? sampled.length / maxParticles : 1;
    const finalParticles: InkDustParticle[] = [];
    const spanX = Math.max(1, maxX - minX);

    for (let i = 0; i < sampled.length; i += step) {
      const p = sampled[Math.floor(i)];
      const normX = (p.x - minX) / spanX;
      p.delay = Math.floor(normX * 22 + Math.random() * 9);
      p.size = 0.65 + Math.random() * 0.75;
      p.vy = -(0.22 + Math.random() * 0.56);
      p.vx = (Math.random() - 0.25) * 0.36;
      p.maxLife = 72 + Math.random() * 44;
      finalParticles.push(p);
    }

    inkCtx.clearRect(0, 0, cssW, cssH);

    if (finalParticles.length === 0) {
      onDone?.();
      return;
    }

    setIsEvaporating(true);
    particlesRef.current = finalParticles;

    const tick = () => {
      fxCtx.clearRect(0, 0, cssW, cssH);
      let alive = 0;

      for (const p of particlesRef.current) {
        if (p.delay > 0) {
          p.delay -= 1;
          fxCtx.fillStyle = `rgba(${p.r},${p.g},${p.b},${p.alpha.toFixed(3)})`;
          fxCtx.beginPath();
          fxCtx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
          fxCtx.fill();
          alive += 1;
          continue;
        }

        p.life += 1;
        if (p.life >= p.maxLife) continue;

        const progress = p.life / p.maxLife;
        const easeFade = Math.pow(1 - progress, 1.55);

        p.x += p.vx + Math.sin(p.life * 0.09 + p.phase) * 0.24;
        p.y += p.vy;
        p.vy *= 0.992;

        const curAlpha = p.alpha * easeFade;
        const curSize = p.size * (1 - progress * 0.55);

        fxCtx.fillStyle = `rgba(${p.r},${p.g},${p.b},${curAlpha.toFixed(3)})`;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, Math.max(0.35, curSize), 0, Math.PI * 2);
        fxCtx.fill();
        alive += 1;
      }

      if (alive > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fxCtx.clearRect(0, 0, cssW, cssH);
        setIsEvaporating(false);
        rafRef.current = null;
        onDone?.();
      }
    };

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase === "sealing" || isReplaying || isEvaporating) return;
    if (phase === "sealed") setPhase("ready");

    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    const firstPt: StrokePoint = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      time: Date.now(),
      width: 2.4,
    };

    const newStroke: DrawnStroke = {
      color: resolvedInkColor,
      points: [firstPt],
    };
    activeStrokeRef.current = newStroke;
    strokesRef.current.push(newStroke);
    setIsDrawing(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !activeStrokeRef.current || !inkCanvasRef.current) return;
    const ctx = inkCanvasRef.current.getContext("2d");
    if (!ctx) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const pts = activeStrokeRef.current.points;
    const prev = pts[pts.length - 1];

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const now = Date.now();
    const dist = Math.hypot(x - prev.x, y - prev.y);
    const dt = now - prev.time;
    const velocity = dt > 0 ? dist / dt : 0;
    // Exact original velocity-reactive fountain nib ink formula
    const newWidth = Math.max(
      minWidth,
      Math.min(maxWidth, maxWidth - velocity * 0.5)
    );

    const nextPt: StrokePoint = { x, y, time: now, width: newWidth };
    pts.push(nextPt);

    drawSegment(ctx, prev, nextPt, activeStrokeRef.current.color);

    if (!hasSignature) {
      setHasSignature(true);
      setPhase("ready");
    }
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
    activeStrokeRef.current = null;
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0 || isReplaying || isEvaporating) return;
    if (soundEnabled) playSound("tick");
    strokesRef.current.pop();
    redrawAllStrokes();
    if (strokesRef.current.length === 0) {
      setHasSignature(false);
      setPhase("idle");
    } else if (phase === "sealed") {
      setPhase("ready");
    }
  };

  const handleEvaporateClear = () => {
    if (!hasSignature || isEvaporating) return;
    clearTimers();
    setIsReplaying(false);
    if (soundEnabled) playSound("morph");

    strokesRef.current = [];
    setHasSignature(false);
    setPhase("idle");
    triggerInkEvaporate();
  };

  const handleReplay = () => {
    if (strokesRef.current.length === 0 || isReplaying || isEvaporating) return;
    const canvas = inkCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    clearTimers();
    if (soundEnabled) playSound("tick");
    setIsReplaying(true);

    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);

    const segments: { from: StrokePoint; to: StrokePoint; color: string }[] = [];
    for (const s of strokesRef.current) {
      for (let i = 1; i < s.points.length; i++) {
        segments.push({ from: s.points[i - 1], to: s.points[i], color: s.color });
      }
    }

    if (segments.length === 0) {
      setIsReplaying(false);
      return;
    }

    const totalMs = Math.min(1200, Math.max(460, segments.length * 7));
    const perSeg = totalMs / segments.length;

    segments.forEach((seg, idx) => {
      const id = window.setTimeout(() => {
        drawSegment(ctx, seg.from, seg.to, seg.color);
        if (idx === segments.length - 1) setIsReplaying(false);
      }, idx * perSeg);
      replayTimersRef.current.push(id);
    });
  };

  const handleConfirm = () => {
    if (!inkCanvasRef.current || !hasSignature || phase !== "ready") return;
    clearTimers();
    if (soundEnabled) playSound("tap");

    setPhase("sealing");
    setSealStepIdx(0);

    const t1 = window.setTimeout(() => {
      setSealStepIdx(1);
      if (soundEnabled) playSound("tick");
    }, 820);

    const t2 = window.setTimeout(() => {
      const dataUrl = inkCanvasRef.current?.toDataURL("image/png") ?? "";
      const hashCode = Math.abs(
        strokesRef.current.reduce(
          (acc, s) => acc * 31 + s.points.length * 17,
          2026
        )
      )
        .toString(16)
        .toUpperCase()
        .slice(0, 4)
        .padStart(4, "0");

      setSealHash(hashCode);
      setPhase("sealed");
      if (soundEnabled) playSound("copy");
      onSave?.(dataUrl);
    }, 1680);

    sealTimersRef.current.push(t1, t2);
  };

  const handleDownload = () => {
    if (!inkCanvasRef.current || !hasSignature) return;
    if (soundEnabled) playSound("copy");
    const link = document.createElement("a");
    link.download = "fade-signature.png";
    link.href = inkCanvasRef.current.toDataURL("image/png");
    link.click();
  };

  const resolvedAccent = accent && accent !== "#141416" ? accent : "#2563eb";
  const confirmButtonStyle: CSSProperties | undefined =
    accent && accent !== "#141416" && accent !== "#2563eb"
      ? {
          background: `linear-gradient(180deg, color-mix(in srgb, ${resolvedAccent} 86%, white) 0%, ${resolvedAccent} 52%, color-mix(in srgb, ${resolvedAccent} 82%, black) 100%)`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -1.5px 0 rgba(0,0,0,0.24), 0 0 0 1px color-mix(in srgb, ${resolvedAccent} 80%, black)`,
        }
      : undefined;

  return (
    <div
      className={cn("mx-auto w-full max-w-[420px] font-sans", className)}
      {...props}
    >
      {/* Tight Precision-Machined Tactile Frame (p-[3px] bezel) */}
      <div
        className={cn(
          "rounded-[14px] border bg-[#f2f2f4] p-[3px] transition-[border-color,box-shadow] duration-300 ease-out dark:border-transparent dark:bg-[#0e0e10]",
          isDrawing
            ? "border-black/[0.11] shadow-[0_10px_28px_-14px_rgba(15,23,42,0.12)] dark:shadow-none"
            : "border-black/[0.075] shadow-[0_1px_2px_rgba(15,23,42,0.03),0_8px_22px_-16px_rgba(15,23,42,0.06)] hover:border-black/[0.1] dark:shadow-none"
        )}
      >
        {/* Top Header & Action Strip */}
        <div className="flex min-h-[32px] items-center justify-between px-2.5 py-1">
          {/* Left: Ink Swatches & Status OR Sealed State */}
          <AnimatePresence mode="wait" initial={false}>
            {phase === "sealing" ? (
              <motion.div
                key="tray-sealing"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: SILK_EASE }}
                className="flex items-center gap-2"
              >
                <span className="size-3 animate-spin rounded-full border-[1.5px] border-foreground/20 border-t-foreground" />
                <div className="flex h-[18px] items-center overflow-hidden">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={sealStepIdx}
                      initial={{ y: 7, opacity: 0, filter: "blur(2px)" }}
                      animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                      exit={{ y: -7, opacity: 0, filter: "blur(2px)" }}
                      transition={{ duration: 0.32, ease: SILK_EASE }}
                      className="text-[11.5px] font-medium text-foreground/85"
                    >
                      <motion.span
                        animate={{ backgroundPosition: ["120% 0%", "-120% 0%"] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                        style={{
                          backgroundImage: isDarkStage
                            ? "linear-gradient(110deg, rgba(255,255,255,0.48) 32%, #ffffff 50%, rgba(255,255,255,0.48) 68%)"
                            : "linear-gradient(110deg, rgba(15,23,42,0.48) 32%, #09090b 50%, rgba(15,23,42,0.48) 68%)",
                          backgroundSize: "240% 100%",
                        }}
                        className="inline-block bg-clip-text py-[1px] text-transparent"
                      >
                        {SEAL_STEPS[sealStepIdx]}
                      </motion.span>
                    </motion.span>
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : phase === "sealed" ? (
              <motion.div
                key="tray-sealed"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: SILK_EASE }}
                className="flex items-center gap-1.5 text-[11.5px] font-medium text-emerald-600 dark:text-emerald-400"
              >
                <ShieldCheck className="size-3.5" strokeWidth={2} />
                <span>Sealed</span>
                <span className="text-[10.5px] text-muted-foreground tabular-nums">
                  #{sealHash}
                </span>
              </motion.div>
            ) : (
              <motion.div
                key="tray-ink"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: SILK_EASE }}
                className="flex items-center gap-2"
              >
                <span className="text-[12px] font-medium tracking-[-0.015em] text-foreground">
                  Signature
                </span>
                <span className="h-3 w-px bg-black/[0.08] dark:bg-white/[0.1]" />
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      {
                        id: "auto",
                        label: "Graphite",
                        color: isDarkStage ? "#f4f4f6" : "#111215",
                      },
                      { id: "cobalt", label: "Cobalt", color: "#2563eb" },
                      { id: "emerald", label: "Emerald", color: "#059669" },
                    ] as const
                  ).map((swatch) => {
                    const active = inkPreset === swatch.id;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        title={`${swatch.label} ink`}
                        aria-label={`${swatch.label} ink`}
                        onClick={() => {
                          setInkPreset(swatch.id);
                          if (soundEnabled) playSound("tick");
                        }}
                        style={{ backgroundColor: swatch.color }}
                        className={cn(
                          "size-2.5 cursor-pointer rounded-full transition-all duration-200",
                          active
                            ? "scale-115 ring-[1.5px] ring-foreground/25 ring-offset-2 ring-offset-[#f7f7f8] dark:ring-offset-[#111115]"
                            : "opacity-35 hover:opacity-80"
                        )}
                      />
                    );
                  })}
                </div>
                {isEvaporating && (
                  <span className="text-[11px] text-muted-foreground/75">
                    Dissolving...
                  </span>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Right: Morphing Action Controls */}
          <AnimatePresence mode="wait" initial={false}>
            {phase === "ready" && (
              <motion.div
                key="act-ready"
                initial={{ opacity: 0, x: 6, filter: "blur(2px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: 4, filter: "blur(2px)" }}
                transition={{ duration: 0.22, ease: SILK_EASE }}
                className="flex items-center gap-1"
              >
                <button
                  type="button"
                  title="Undo"
                  onClick={handleUndo}
                  className="grid size-6.5 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
                >
                  <Undo2 className="size-3.5" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  title="Replay strokes"
                  disabled={isReplaying}
                  onClick={handleReplay}
                  className="grid size-6.5 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground disabled:opacity-40 dark:hover:bg-white/[0.08]"
                >
                  <Play className="size-3 fill-current" />
                </button>
                <button
                  type="button"
                  title="Evaporate ink"
                  onClick={handleEvaporateClear}
                  className="inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
                >
                  <Eraser className="size-3" strokeWidth={1.75} />
                  <span>Clear</span>
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  style={confirmButtonStyle}
                  className={cn(
                    "ml-0.5 inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-[7px] px-2.5 text-[11px] font-medium text-white transition-[transform,filter] duration-150",
                    "bg-gradient-to-b from-[#3374f6] via-[#2563eb] to-[#1d54d8]",
                    "shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1px_0_rgba(0,0,0,0.22),0_0_0_1px_rgba(24,69,190,0.85)]",
                    "hover:brightness-[1.05] active:translate-y-[0.5px]"
                  )}
                >
                  <Check className="size-3" strokeWidth={2.3} />
                  <span>Confirm</span>
                </button>
              </motion.div>
            )}

            {phase === "sealed" && (
              <motion.div
                key="act-sealed"
                initial={{ opacity: 0, x: 6, filter: "blur(2px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: 4, filter: "blur(2px)" }}
                transition={{ duration: 0.22, ease: SILK_EASE }}
                className="flex items-center gap-1"
              >
                <button
                  type="button"
                  title="Replay"
                  disabled={isReplaying}
                  onClick={handleReplay}
                  className="grid size-6.5 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground disabled:opacity-40 dark:hover:bg-white/[0.08]"
                >
                  <Play className="size-3 fill-current" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhase("ready");
                    if (soundEnabled) playSound("tick");
                  }}
                  className="h-6.5 cursor-pointer rounded-[6px] px-2 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-[6px] border border-black/[0.08] bg-white px-2 text-[11px] font-medium text-foreground shadow-2xs transition-colors hover:bg-black/[0.02] dark:border-white/[0.1] dark:bg-[#1e1e25]"
                >
                  <Download className="size-3" />
                  <span>PNG</span>
                </button>
              </motion.div>
            )}

            {phase === "idle" && (
              <motion.span
                key="act-idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-[11px] text-muted-foreground/65"
              >
                Pressure-reactive ink
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Elevated Inner Pure-White Signing Card (concentric R=11px) */}
        <div
          ref={wrapperRef}
          className={cn(
            "relative overflow-hidden rounded-[11px] border bg-white transition-[border-color,box-shadow] duration-300 dark:border-transparent dark:bg-[#141416]",
            isDrawing
              ? "border-black/[0.11] shadow-[0_2px_4px_rgba(15,23,42,0.05),0_8px_20px_-6px_rgba(15,23,42,0.1)] dark:shadow-none"
              : "border-black/[0.07] shadow-[0_1px_2px_rgba(15,23,42,0.045),0_5px_16px_-6px_rgba(15,23,42,0.08)] dark:shadow-none"
          )}
        >
          {/* Specular Seal Sweep */}
          <AnimatePresence>
            {phase === "sealed" && (
              <motion.div
                key="seal-sweep"
                aria-hidden="true"
                initial={{ x: "-120%", opacity: 0.7 }}
                animate={{ x: "220%", opacity: 0 }}
                transition={{ duration: 0.95, ease: SILK_EASE }}
                className="pointer-events-none absolute inset-y-0 z-20 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-emerald-400/18 to-transparent"
              />
            )}
          </AnimatePresence>

          {/* Subtle Baseline Rule */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 bottom-6 flex items-end gap-2"
          >
            <span className="select-none text-[11px] leading-none text-foreground/22">
              ×
            </span>
            <div className="mb-[3px] h-px flex-1 border-b border-dashed border-black/[0.09] dark:border-white/[0.09]" />
          </div>

          <canvas
            ref={inkCanvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative z-10 block cursor-crosshair touch-none"
          />

          <canvas
            ref={fxCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 block"
          />

          {/* Calm Minimal Empty Prompt */}
          <AnimatePresence>
            {!hasSignature && !isEvaporating && (
              <motion.div
                initial={{ opacity: 0, filter: "blur(3px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 0.28, ease: SILK_EASE }}
                className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center gap-1.5 text-muted-foreground/45"
              >
                <PenLine className="size-3.5" strokeWidth={1.6} />
                <span className="text-[12px] font-medium tracking-[-0.015em]">
                  Sign on the line
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default SignaturePad;
