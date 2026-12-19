"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface JellyStatusOption {
  id: string;
  label: string;
  hint: string;
  dotClass: string;
}

export interface JellyDropdownProps {
  options?: JellyStatusOption[];
  defaultValue?: string;
  defaultOpen?: boolean;
  onChange?: (id: string) => void;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_OPTIONS: JellyStatusOption[] = [
  { id: "active", label: "Active", hint: "Live", dotClass: "bg-emerald-400" },
  { id: "review", label: "In Review", hint: "2 notes", dotClass: "bg-sky-400" },
  {
    id: "scheduled",
    label: "Scheduled",
    hint: "Thu 10:00",
    dotClass: "bg-amber-400",
  },
  { id: "paused", label: "Paused", hint: "On hold", dotClass: "bg-zinc-400" },
  {
    id: "archived",
    label: "Archived",
    hint: "Read-only",
    dotClass: "bg-rose-400",
  },
];

// Inlined WebGL 1.0 Single-Body Elastic Jelly Liquid Morph Shader
// Renders ONE 100% seamless obsidian liquid pill that stretches downward with a subtle
// elastic waist mid-motion and settles into ONE unified solid card (ZERO white seam, ZERO glare, ZERO gap!)
const JELLY_VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  vUv.y = 1.0 - vUv.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const JELLY_FRAG = `
precision highp float;

uniform vec2 uResolution;
uniform vec4 uBox;        // xy = center px, zw = halfSize px
uniform float uRadius;    // corner radius px
uniform float uPinch;     // elastic waist pinch strength (active only while moving!)
uniform float uPinchY;    // vertical position of elastic waist px
uniform vec3 uColor;      // uniform solid liquid ink color

varying vec2 vUv;

float sdRoundBox(vec2 p, vec2 b, float r) {
  float cr = min(r, min(b.x, b.y));
  vec2 q = abs(p) - b + vec2(cr);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - cr;
}

void main() {
  vec2 px = vUv * uResolution;
  vec2 local = px - uBox.xy;

  // Organic elastic jelly waist pinch strictly while stretching/retracting (0 at rest!)
  float dy = (px.y - uPinchY) / max(18.0, uBox.w * 0.45);
  float waist = exp(-dy * dy * 2.2) * uPinch;
  vec2 halfSize = vec2(max(8.0, uBox.z - waist), uBox.w);

  float d = sdRoundBox(local, halfSize, uRadius);

  // Pure 4K antialiased solid liquid silhouette — zero glare lines, zero seam, zero white bleed
  float alpha = 1.0 - smoothstep(-0.75, 0.75, d);
  if (alpha < 0.004) discard;

  gl_FragColor = vec4(uColor * alpha, alpha);
}
`;

// Soft liquid morph Web Audio pop
let dripAudioCtx: AudioContext | null = null;
function playJellyPop(opening: boolean) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    if (!dripAudioCtx) dripAudioCtx = new AudioCtx();
    const ctx = dripAudioCtx;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(opening ? 310 : 490, now);
    osc.frequency.exponentialRampToValueAtTime(
      opening ? 580 : 270,
      now + 0.065
    );
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  } catch {
    // Ignore audio blocks prior to user gesture
  }
}

const CLOSED_W = 224;
const CLOSED_H = 44;
const OPEN_W = 242;
const OPEN_H = 246;
const TOP_OFFSET = 14;

export function JellyDropdown({
  options = DEFAULT_OPTIONS,
  defaultValue = "active",
  defaultOpen = false,
  onChange,
  soundEnabled = true,
  compact = false,
  className,
}: JellyDropdownProps) {
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(compact ? true : defaultOpen);
  const [selectedId, setSelectedId] = useState(defaultValue);
  const [hoveredOpt, setHoveredOpt] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const openRef = useRef(open);
  openRef.current = open;

  const selectedOpt =
    options.find((o) => o.id === selectedId) ?? options[0];

  const progRef = useRef(compact || defaultOpen ? 1 : 0);
  const velRef = useRef(0);

  useEffect(() => {
    if (compact || !open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (stageRef.current && !stageRef.current.contains(e.target as Node)) {
        setOpen(false);
        if (soundEnabled) playJellyPop(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        if (soundEnabled) playJellyPop(false);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [compact, open, soundEnabled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };

    const vs = compile(gl.VERTEX_SHADER, JELLY_VERT);
    const fs = compile(gl.FRAGMENT_SHADER, JELLY_FRAG);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(prog, "aPos");
    const uResolution = gl.getUniformLocation(prog, "uResolution");
    const uBox = gl.getUniformLocation(prog, "uBox");
    const uRadius = gl.getUniformLocation(prog, "uRadius");
    const uPinch = gl.getUniformLocation(prog, "uPinch");
    const uPinchY = gl.getUniformLocation(prog, "uPinchY");
    const uColor = gl.getUniformLocation(prog, "uColor");

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let stageW = 280;
    let stageH = 276;

    const syncSize = () => {
      const r = stage.getBoundingClientRect();
      stageW = Math.max(1, Math.round(r.width));
      stageH = Math.max(1, Math.round(r.height));
      const pw = Math.round(stageW * dpr);
      const ph = Math.round(stageH * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      gl.viewport(0, 0, pw, ph);
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(stage);

    let raf = 0;
    let lastNow = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - lastNow) * 0.001));
      lastNow = now;

      const target = openRef.current ? 1 : 0;
      if (prefersReduced) {
        progRef.current = target;
        velRef.current = 0;
      } else {
        // Snappy, elastic jelly morph (~320ms, zero sluggish lag)
        const stiffness = 92;
        const damping = 14.5;
        const acc =
          (target - progRef.current) * stiffness - velRef.current * damping;
        velRef.current += acc * dt;
        progRef.current = Math.max(
          0,
          Math.min(1.04, progRef.current + velRef.current * dt)
        );
      }

      const p = progRef.current;
      const pNorm = Math.max(0, Math.min(1, p));
      const w = CLOSED_W + (OPEN_W - CLOSED_W) * pNorm;
      const h = CLOSED_H + (OPEN_H - CLOSED_H) * p;
      const cx = stageW * 0.5;
      const cy = TOP_OFFSET + h * 0.5;
      const radius = 13 + 4 * pNorm;

      // Subtle liquid elastic waist proportional to velocity (0 when completely open or closed!)
      const pinch = prefersReduced
        ? 0
        : Math.min(14, Math.abs(velRef.current) * 3.8) *
          Math.sin(Math.PI * pNorm);
      const pinchY = TOP_OFFSET + CLOSED_H + 10;

      const isDark = document.documentElement.classList.contains("dark");
      const col: [number, number, number] = isDark
        ? [0.125, 0.13, 0.168]
        : [0.065, 0.067, 0.082];

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(uResolution, stageW * dpr, stageH * dpr);
      gl.uniform4f(uBox, cx * dpr, cy * dpr, w * 0.5 * dpr, h * 0.5 * dpr);
      gl.uniform1f(uRadius, radius * dpr);
      gl.uniform1f(uPinch, pinch * dpr);
      gl.uniform1f(uPinchY, pinchY * dpr);
      gl.uniform3f(uColor, col[0], col[1], col[2]);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // Sync crisp option rows inside the single seamless obsidian liquid body
      const listEl = listRef.current;
      if (listEl) {
        const listOpacity = Math.max(0, Math.min(1, (p - 0.35) / 0.5));
        const yOff = (1 - pNorm) * -10;
        listEl.style.opacity = listOpacity.toFixed(3);
        listEl.style.transform = `translate3d(-50%, ${yOff.toFixed(2)}px, 0)`;
        listEl.style.pointerEvents =
          openRef.current && p > 0.45 ? "auto" : "none";
      }

      if (!compact) {
        raf = requestAnimationFrame(frame);
      }
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [compact, prefersReduced]);

  const toggleOpen = () => {
    if (compact) return;
    const next = !open;
    setOpen(next);
    if (soundEnabled) playJellyPop(next);
  };

  const handleSelect = (id: string) => {
    if (compact) return;
    setSelectedId(id);
    onChange?.(id);
    setOpen(false);
    if (soundEnabled) playJellyPop(false);
  };

  return (
    <div
      className={cn(
        "flex w-full items-start justify-center bg-transparent font-sans select-none",
        className
      )}
    >
      <div
        ref={stageRef}
        className={cn(
          "relative w-full max-w-[280px]",
          compact ? "h-[268px]" : "h-[276px]"
        )}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 size-full"
        />

        {/* Trigger Header Seamlessly Embedded Inside the Single Liquid Body */}
        <button
          type="button"
          aria-expanded={open}
          onClick={toggleOpen}
          style={{
            top: TOP_OFFSET,
            width: CLOSED_W,
            height: CLOSED_H,
          }}
          className="absolute left-1/2 z-10 flex -translate-x-1/2 cursor-pointer items-center justify-between px-3.5 text-white focus:outline-none"
        >
          <span className="flex items-center gap-2">
            <span
              className={cn(
                "size-2 rounded-full transition-colors duration-300",
                selectedOpt.dotClass
              )}
            />
            <span className="text-[12px] text-white/50">Status</span>
            <span className="text-[12.5px] font-medium tracking-[-0.012em] text-white">
              {selectedOpt.label}
            </span>
          </span>

          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="text-white/55"
          >
            <ChevronDown className="size-3.5" strokeWidth={2} />
          </motion.span>
        </button>

        {/* Blended Option List Inside the Same Continuous Obsidian Liquid Surface */}
        <div
          ref={listRef}
          role="listbox"
          aria-label="Project status"
          onMouseLeave={() => setHoveredOpt(null)}
          style={{
            top: TOP_OFFSET + CLOSED_H,
            width: OPEN_W - 14,
            opacity: compact || defaultOpen ? 1 : 0,
            transform: "translate3d(-50%, 0px, 0)",
          }}
          className="absolute left-1/2 z-10 pt-1 text-white"
        >
          <div className="space-y-0.5">
            {options.map((opt) => {
              const active = opt.id === selectedId;
              const isHovered = hoveredOpt === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setHoveredOpt(opt.id)}
                  onClick={() => handleSelect(opt.id)}
                  className="relative flex w-full cursor-pointer items-center justify-between rounded-[9px] px-2.5 py-2 text-left transition-colors"
                >
                  {isHovered && (
                    <motion.span
                      layoutId="jelly-dropdown-hover"
                      transition={{
                        type: "spring",
                        stiffness: 460,
                        damping: 36,
                      }}
                      className="absolute inset-0 rounded-[9px] bg-white/[0.08]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5">
                    <span className={cn("size-2 rounded-full", opt.dotClass)} />
                    <span className="text-[12.5px] font-medium text-white/95">
                      {opt.label}
                    </span>
                  </span>
                  <span className="relative z-10 flex items-center gap-2">
                    <span className="text-[10.5px] tabular-nums text-white/45">
                      {opt.hint}
                    </span>
                    <span className="grid size-4 place-items-center">
                      {active && (
                        <Check
                          className="size-3 text-white"
                          strokeWidth={2.4}
                        />
                      )}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default JellyDropdown;
