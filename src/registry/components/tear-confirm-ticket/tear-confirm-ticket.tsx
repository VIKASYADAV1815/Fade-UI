"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import {
  playFiberSnap,
  playFinalTear,
  playPaperRecoil,
  playPassReset,
} from "./audio";
import { createTearShader, type TearShaderHandle } from "./tear-shader";

export interface TearConfirmTicketProps {
  className?: string;
  /** Cabin / pass class label printed on pass */
  title?: string;
  /** Subtitle metadata */
  subtitle?: string;
  /** Pass serial identifier */
  passId?: string;
  /** Accent color for route delta and active rip edge */
  accent?: string;
  /** Enables Web Audio cardstock fiber rip synthesis */
  soundEnabled?: boolean;
  /** Enables HiDPI Fade pixel dispersion on stub detachment */
  fadeEnabled?: boolean;
  /** Compact mode for tight catalog tiles */
  compact?: boolean;
  /** Callback fired once the stub cleanly tears off */
  onTear?: () => void;
  /** Callback fired when a fresh pass is issued */
  onReset?: () => void;
}

const TEETH_COUNT = 20;
const TEAR_DISTANCE_PX = 148;
const DETACH_THRESHOLD = 0.88;

export default function TearConfirmTicket({
  className,
  title = "Studio",
  subtitle = "SFO → NRT · Flight FD 408",
  passId = "#0482",
  accent = "#2563eb",
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  onTear,
  onReset,
}: TearConfirmTicketProps) {
  const [torn, setTorn] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [overStub, setOverStub] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stubProxyRef = useRef<HTMLDivElement | null>(null);
  const shaderRef = useRef<TearShaderHandle | null>(null);

  const simRef = useRef({
    tear: 0,
    tearVel: 0,
    pullX: 0,
    pullY: 0,
    detach: 0,
    detachVelX: 0.35,
    detachVelY: 0.45,
    torn: false,
    dragging: false,
    guidedActive: false,
    guidedStart: 0,
    guidedFrom: 0,
    recoiling: false,
    lastTooth: 0,
  });

  const dragOriginRef = useRef<{
    x: number;
    y: number;
    lastX: number;
    lastY: number;
    lastTime: number;
  } | null>(null);

  const soundRef = useRef(soundEnabled);
  const fadeRef = useRef(fadeEnabled);
  const accentRef = useRef(accent);
  const isDarkRef = useRef(isDark);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    fadeRef.current = fadeEnabled;
  }, [fadeEnabled]);

  useEffect(() => {
    accentRef.current = accent;
  }, [accent]);

  const drawFrame = useCallback(() => {
    const s = simRef.current;
    shaderRef.current?.render({
      tear: s.tear,
      pullX: s.pullX,
      pullY: s.pullY,
      detach: s.detach,
      detachVelX: s.detachVelX,
      detachVelY: s.detachVelY,
      torn: s.torn,
      isDark: isDarkRef.current,
      accentHex: accentRef.current,
    });
  }, []);

  // Track BOTH global dark mode AND local Stage dark container (.dark ancestor) live!
  useEffect(() => {
    const syncTheme = () => {
      if (typeof document === "undefined") return;
      const el = stageRef.current;
      const dark = Boolean(
        el?.closest(".dark") ||
          document.documentElement.classList.contains("dark")
      );
      if (dark !== isDarkRef.current) {
        isDarkRef.current = dark;
        setIsDark(dark);
      }
    };
    syncTheme();

    const mo = new MutationObserver(syncTheme);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    // Also watch ancestor containers (for local preview stage Light/Dark toggle)
    let parent = stageRef.current?.parentElement ?? null;
    const observed: HTMLElement[] = [];
    let hops = 0;
    while (parent && parent !== document.documentElement && hops < 10) {
      mo.observe(parent, { attributes: true, attributeFilter: ["class"] });
      observed.push(parent);
      parent = parent.parentElement;
      hops++;
    }
    return () => {
      mo.disconnect();
      observed.length = 0;
    };
  }, []);

  useEffect(() => {
    shaderRef.current?.updateTexture({
      isDark,
      torn,
      title,
      subtitle,
      passId,
      accentHex: accent,
    });
    drawFrame();
  }, [isDark, torn, title, subtitle, passId, accent, drawFrame]);

  const completeTear = useCallback(() => {
    const s = simRef.current;
    if (s.torn) return;
    s.torn = true;
    s.dragging = false;
    s.guidedActive = false;
    s.recoiling = false;
    s.tear = 1;
    dragOriginRef.current = null;
    setDragging(false);
    setTorn(true);

    if (soundRef.current) playFinalTear();

    if (fadeRef.current && stubProxyRef.current) {
      triggerPixelDispersion({
        element: stubProxyRef.current,
        label: passId,
        direction: "right",
        intensity: "normal",
        durationScale: 0.88,
        maxParticles: 920,
      });
    }

    onTear?.();
  }, [onTear, passId]);

  const ensureLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastFrameRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      const s = simRef.current;

      if (s.guidedActive && !s.torn) {
        const elapsed = now - s.guidedStart;
        const t = Math.min(1, elapsed / 520);
        const eased = t < 0.25 ? (t / 0.25) * 0.2 : 0.2 + ((t - 0.25) / 0.75) * 0.8;
        s.tear = Math.min(1, s.guidedFrom + (1 - s.guidedFrom) * eased);
        s.pullX = 0.16 + eased * 0.44;
        s.pullY = 0.14 + eased * 0.88;

        const tooth = Math.floor(s.tear * TEETH_COUNT);
        if (tooth > s.lastTooth && tooth < TEETH_COUNT) {
          s.lastTooth = tooth;
          if (soundRef.current) playFiberSnap(s.tear, 0.95);
        }

        if (t >= 1 || s.tear >= DETACH_THRESHOLD) {
          completeTear();
        }
      }

      if (s.recoiling && !s.dragging && !s.torn) {
        const k = 125;
        const d = 16;
        const acc = -k * s.tear - d * s.tearVel;
        s.tearVel += acc * dt;
        s.tear = Math.max(0, s.tear + s.tearVel * dt);
        s.pullX *= Math.pow(0.04, dt);
        s.pullY *= Math.pow(0.04, dt);
        if (s.tear < 0.002 && Math.abs(s.tearVel) < 0.02) {
          s.tear = 0;
          s.tearVel = 0;
          s.pullX = 0;
          s.pullY = 0;
          s.lastTooth = 0;
          s.recoiling = false;
        }
      }

      if (s.torn && s.detach < 1) {
        s.detach = Math.min(1, s.detach + dt * 2.25);
      }

      drawFrame();

      const keepRunning =
        s.guidedActive || s.recoiling || (s.torn && s.detach < 1);

      if (keepRunning) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [completeTear, drawFrame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const handle = createTearShader(canvas);
    if (!handle) return;
    shaderRef.current = handle;

    const syncSize = () => {
      const rect = stage.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        handle.resize(rect.width, rect.height);
        drawFrame();
      }
    };

    handle.updateTexture({
      isDark: isDarkRef.current,
      torn: simRef.current.torn,
      title,
      subtitle,
      passId,
      accentHex: accentRef.current,
    });
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(stage);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      ro.disconnect();
      handle.destroy();
      shaderRef.current = null;
    };
  }, [drawFrame, passId, subtitle, title]);

  const isInStubHitZone = (clientX: number, clientY: number): boolean => {
    const el = stageRef.current;
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    const rx = (clientX - rect.left) / rect.width;
    const ry = (clientY - rect.top) / rect.height;
    return rx >= 0.58 && rx <= 0.9 && ry >= 0.08 && ry <= 0.88;
  };

  const triggerGuidedTear = () => {
    const s = simRef.current;
    if (s.torn) return;
    s.guidedActive = true;
    s.recoiling = false;
    s.guidedStart = performance.now();
    s.guidedFrom = s.tear;
    setDragging(true);
    ensureLoop();
  };

  const handleReset = () => {
    const s = simRef.current;
    s.torn = false;
    s.dragging = false;
    s.guidedActive = false;
    s.recoiling = false;
    s.tear = 0;
    s.tearVel = 0;
    s.pullX = 0;
    s.pullY = 0;
    s.detach = 0;
    s.lastTooth = 0;
    setDragging(false);
    setTorn(false);
    if (soundRef.current) playPassReset();
    drawFrame();
    onReset?.();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = simRef.current;
    if (!s.dragging) {
      setOverStub(!s.torn && isInStubHitZone(e.clientX, e.clientY));
      return;
    }

    const origin = dragOriginRef.current;
    if (!origin || s.torn) return;

    const dx = e.clientX - origin.x;
    const dy = e.clientY - origin.y;

    const now = performance.now();
    const dt = Math.max(8, now - origin.lastTime);
    const vx = (e.clientX - origin.lastX) / dt;
    const vy = (e.clientY - origin.lastY) / dt;
    const speed = Math.hypot(vx, vy);
    origin.lastX = e.clientX;
    origin.lastY = e.clientY;
    origin.lastTime = now;

    // Direct 1:1 cursor tracking in normalized drag units (zero lag, follows left/right/down!)
    s.pullX = Math.max(-0.18, Math.min(1.35, dx / TEAR_DISTANCE_PX));
    s.pullY = Math.max(-0.12, Math.min(1.45, dy / TEAR_DISTANCE_PX));

    // Real paper tear progression: advances as you pull down or outward, holds if you pause/wiggle!
    const pullMag = Math.max(
      Math.max(0, dy),
      Math.max(0, dx) * 0.92,
      Math.hypot(Math.max(0, dx), Math.max(0, dy)) * 0.9
    );
    const nextTear = Math.min(1, pullMag / TEAR_DISTANCE_PX);
    if (nextTear > s.tear) {
      s.tear = nextTear;
    }

    const tooth = Math.floor(s.tear * TEETH_COUNT);
    if (tooth > s.lastTooth && tooth < TEETH_COUNT) {
      s.lastTooth = tooth;
      if (soundRef.current) {
        playFiberSnap(s.tear, 0.72 + Math.min(0.6, speed * 0.45));
      }
    }

    if (s.tear >= DETACH_THRESHOLD) {
      s.detachVelX = Math.max(0.15, Math.min(1.1, s.pullX * 0.7 + vx * 0.35));
      s.detachVelY = Math.max(0.25, Math.min(1.1, s.pullY * 0.7 + vy * 0.35));
      completeTear();
      ensureLoop();
      return;
    }

    // Immediate synchronous WebGL frame right inside pointermove for 1:1 zero-latency cursor lock
    drawFrame();
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = simRef.current;
    if (s.torn) return;
    if (!isInStubHitZone(e.clientX, e.clientY)) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    s.dragging = true;
    s.guidedActive = false;
    s.recoiling = false;
    s.lastTooth = Math.floor(s.tear * TEETH_COUNT);
    dragOriginRef.current = {
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTime: performance.now(),
    };
    setDragging(true);
    drawFrame();
  };

  const onPointerUp = () => {
    const s = simRef.current;
    dragOriginRef.current = null;
    if (!s.dragging || s.torn) return;

    s.dragging = false;
    setDragging(false);

    if (s.tear >= DETACH_THRESHOLD) {
      completeTear();
      ensureLoop();
    } else {
      if (s.tear > 0.06 && soundRef.current) playPaperRecoil();
      s.recoiling = true;
      ensureLoop();
    }
  };

  const onPointerLeave = () => {
    if (!simRef.current.dragging) setOverStub(false);
  };

  return (
    <div
      className={cn(
        "relative mx-auto flex w-full max-w-[540px] flex-col items-center gap-1 font-sans select-none",
        className
      )}
    >
      {/* LIVE 2K MIPMAPPED WEBGL 3D CURVING PAPER-MESH TEAR STAGE */}
      <div
        ref={stageRef}
        role="button"
        tabIndex={0}
        aria-label="Grab and drag the right boarding pass stub downward or outward to tear along the perforation"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerLeave}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (torn) handleReset();
            else triggerGuidedTear();
          }
        }}
        className={cn(
          "relative h-[268px] w-full touch-none outline-none focus-visible:ring-2 focus-visible:ring-foreground/25",
          dragging
            ? "cursor-grabbing"
            : overStub
              ? "cursor-grab"
              : "cursor-default"
        )}
      >
        <canvas
          ref={canvasRef}
          className="pointer-events-none block size-full"
        />

        {/* Invisible geometric anchor over right stub for HiDPI Fade pixel dispersion origin */}
        <div
          ref={stubProxyRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-[18%] right-[16%] h-[56%] w-[20%] rounded-r-[12px] bg-black/[0.001]"
        />
      </div>

      {/* CLEAN FOOTER CONTROLS / HINT */}
      {!compact && (
        <div className="flex min-h-[28px] items-center justify-center">
          {torn ? (
            <motion.button
              type="button"
              onClick={handleReset}
              initial={{ opacity: 0, y: 4, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.26, ease: [0.25, 0.8, 0.25, 1] }}
              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] bg-black/[0.05] px-2.5 text-[11px] font-medium text-foreground transition-colors hover:bg-black/[0.09] dark:bg-[#23232c] dark:hover:bg-[#2c2c36]"
            >
              <RotateCcw className="size-3" strokeWidth={1.9} />
              <span>Issue new boarding pass</span>
            </motion.button>
          ) : (
            <span className="text-[10.5px] text-muted-foreground/75">
              Grab &amp; drag the right stub down or outward to tear live
            </span>
          )}
        </div>
      )}
    </div>
  );
}
