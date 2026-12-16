"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { BrandMark } from "@/components/ui/BrandMark";
import { cn } from "@/lib/utils";
import {
  playEncoderClick,
  playMechanicalRelease,
  playMechanicalSound,
  type SwitchFeel,
  type SwitchProfile,
} from "./audio";

interface KeySpec {
  id: string;
  label: string | React.ReactNode;
  sub?: string;
  isMod?: boolean;
  span?: number;
  code?: string;
  echo?: string;
  row: number;
  col: number;
}

interface RippleWave {
  id: number;
  row: number;
  col: number;
}

type LedMode = "ripple" | "ambient" | "off";

export interface MechanicalKeyboardProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  interactive?: boolean;
}

const RAW_ROWS: Omit<KeySpec, "row" | "col">[][] = [
  [
    { id: "esc", label: "ESC", isMod: true, span: 1, code: "Escape", echo: "ESC" },
    { id: "1", label: "1", sub: "!", span: 1, code: "Digit1", echo: "1" },
    { id: "2", label: "2", sub: "@", span: 1, code: "Digit2", echo: "2" },
    { id: "3", label: "3", sub: "#", span: 1, code: "Digit3", echo: "3" },
    { id: "4", label: "4", sub: "$", span: 1, code: "Digit4", echo: "4" },
    { id: "5", label: "5", sub: "%", span: 1, code: "Digit5", echo: "5" },
    { id: "6", label: "6", sub: "^", span: 1, code: "Digit6", echo: "6" },
    { id: "7", label: "7", sub: "&", span: 1, code: "Digit7", echo: "7" },
    { id: "8", label: "8", sub: "*", span: 1, code: "Digit8", echo: "8" },
    { id: "9", label: "9", sub: "(", span: 1, code: "Digit9", echo: "9" },
    { id: "0", label: "0", sub: ")", span: 1, code: "Digit0", echo: "0" },
    { id: "-", label: "-", sub: "_", span: 1, code: "Minus", echo: "-" },
    { id: "=", label: "=", sub: "+", span: 1, code: "Equal", echo: "=" },
    { id: "bs", label: "⌫", isMod: true, span: 1.9, code: "Backspace", echo: "⌫" },
  ],
  [
    { id: "tab", label: "TAB", isMod: true, span: 1.45, code: "Tab", echo: "⇥" },
    { id: "q", label: "Q", span: 1, code: "KeyQ", echo: "Q" },
    { id: "w", label: "W", span: 1, code: "KeyW", echo: "W" },
    { id: "e", label: "E", span: 1, code: "KeyE", echo: "E" },
    { id: "r", label: "R", span: 1, code: "KeyR", echo: "R" },
    { id: "t", label: "T", span: 1, code: "KeyT", echo: "T" },
    { id: "y", label: "Y", span: 1, code: "KeyY", echo: "Y" },
    { id: "u", label: "U", span: 1, code: "KeyU", echo: "U" },
    { id: "i", label: "I", span: 1, code: "KeyI", echo: "I" },
    { id: "o", label: "O", span: 1, code: "KeyO", echo: "O" },
    { id: "p", label: "P", span: 1, code: "KeyP", echo: "P" },
    { id: "[", label: "[", span: 1, code: "BracketLeft", echo: "[" },
    { id: "]", label: "]", span: 1, code: "BracketRight", echo: "]" },
    { id: "\\", label: "\\", isMod: true, span: 1.45, code: "Backslash", echo: "\\" },
  ],
  [
    { id: "caps", label: "CAPS", isMod: true, span: 1.75, code: "CapsLock", echo: "⇪" },
    { id: "a", label: "A", span: 1, code: "KeyA", echo: "A" },
    { id: "s", label: "S", span: 1, code: "KeyS", echo: "S" },
    { id: "d", label: "D", span: 1, code: "KeyD", echo: "D" },
    { id: "f", label: "F", span: 1, code: "KeyF", echo: "F" },
    { id: "g", label: "G", span: 1, code: "KeyG", echo: "G" },
    { id: "h", label: "H", span: 1, code: "KeyH", echo: "H" },
    { id: "j", label: "J", span: 1, code: "KeyJ", echo: "J" },
    { id: "k", label: "K", span: 1, code: "KeyK", echo: "K" },
    { id: "l", label: "L", span: 1, code: "KeyL", echo: "L" },
    { id: ";", label: ";", span: 1, code: "Semicolon", echo: ";" },
    { id: "'", label: "'", span: 1, code: "Quote", echo: "'" },
    { id: "enter", label: "RETURN", isMod: true, span: 2.15, code: "Enter", echo: "↵" },
  ],
  [
    { id: "lshift", label: "SHIFT", isMod: true, span: 2.25, code: "ShiftLeft", echo: "⇧" },
    { id: "z", label: "Z", span: 1, code: "KeyZ", echo: "Z" },
    { id: "x", label: "X", span: 1, code: "KeyX", echo: "X" },
    { id: "c", label: "C", span: 1, code: "KeyC", echo: "C" },
    { id: "v", label: "V", span: 1, code: "KeyV", echo: "V" },
    { id: "b", label: "B", span: 1, code: "KeyB", echo: "B" },
    { id: "n", label: "N", span: 1, code: "KeyN", echo: "N" },
    { id: "m", label: "M", span: 1, code: "KeyM", echo: "M" },
    { id: ",", label: ",", span: 1, code: "Comma", echo: "," },
    { id: ".", label: ".", span: 1, code: "Period", echo: "." },
    { id: "/", label: "/", span: 1, code: "Slash", echo: "/" },
    { id: "rshift", label: "SHIFT", isMod: true, span: 1.65, code: "ShiftRight", echo: "⇧" },
    {
      id: "up",
      label: <ChevronUp className="size-3" strokeWidth={2.1} />,
      isMod: true,
      span: 1,
      code: "ArrowUp",
      echo: "↑",
    },
  ],
  [
    { id: "ctrl", label: "CTRL", isMod: true, span: 1.25, code: "ControlLeft", echo: "⌃" },
    { id: "opt", label: "OPT", isMod: true, span: 1.25, code: "AltLeft", echo: "⌥" },
    { id: "cmd", label: "CMD", isMod: true, span: 1.35, code: "MetaLeft", echo: "⌘" },
    { id: "space", label: "", span: 5.8, code: "Space", echo: "␣" },
    { id: "fn", label: "FN", isMod: true, span: 1.15, code: "AltRight", echo: "FN" },
    {
      id: "left",
      label: <ChevronLeft className="size-3" strokeWidth={2.1} />,
      isMod: true,
      span: 1,
      code: "ArrowLeft",
      echo: "←",
    },
    {
      id: "down",
      label: <ChevronDown className="size-3" strokeWidth={2.1} />,
      isMod: true,
      span: 1,
      code: "ArrowDown",
      echo: "↓",
    },
    {
      id: "right",
      label: <ChevronRight className="size-3" strokeWidth={2.1} />,
      isMod: true,
      span: 1,
      code: "ArrowRight",
      echo: "→",
    },
  ],
];

const ROWS: KeySpec[][] = RAW_ROWS.map((row, rIdx) => {
  let cursor = 0;
  return row.map((item) => {
    const w = item.span ?? 1;
    const spec: KeySpec = { ...item, row: rIdx, col: cursor + w / 2 };
    cursor += w;
    return spec;
  });
});

const CODE_TO_KEY = new Map<string, KeySpec>();
ROWS.forEach((row) =>
  row.forEach((k) => {
    if (k.code) CODE_TO_KEY.set(k.code, k);
  })
);

const SWITCH_MODES: {
  id: SwitchFeel;
  label: string;
  deepGlow: string;
  coreGlow: string;
  sideGlow: string;
}[] = [
  { id: "thock", label: "Thock", deepGlow: "#1d4ed8", coreGlow: "#2563eb", sideGlow: "#60a5fa" },
  { id: "tactile", label: "Tactile", deepGlow: "#c2410c", coreGlow: "#ea580c", sideGlow: "#fb923c" },
  { id: "linear", label: "Linear", deepGlow: "#047857", coreGlow: "#059669", sideGlow: "#34d399" },
];

const MAX_KNOB_STEPS = 10;

export default function MechanicalKeyboard({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  fadeEnabled = true,
  interactive = true,
}: MechanicalKeyboardProps) {
  const waveIdRef = useRef(0);
  const keyNodesRef = useRef<Map<string, HTMLElement>>(new Map());
  const knobDragRef = useRef<{ startY: number; startStep: number; moved: boolean } | null>(null);

  const [pressedIds, setPressedIds] = useState<Set<string>>(() => new Set());
  const [muted, setMuted] = useState(!soundEnabled);
  const [feel, setFeel] = useState<SwitchFeel>("thock");
  const [ledMode, setLedMode] = useState<LedMode>("ripple");
  const [knobStep, setKnobStep] = useState(8); // 0..10 (80% default)
  const [ripple, setRipple] = useState<RippleWave | null>(null);

  useEffect(() => {
    setMuted(!soundEnabled);
  }, [soundEnabled]);

  const activeSwitch =
    SWITCH_MODES.find((s) => s.id === feel) ?? SWITCH_MODES[0];
  const hasCustomAccent =
    Boolean(accent) && accent !== "#141416" && accent !== "#2563eb";
  const deepColor = hasCustomAccent ? accent : activeSwitch.deepGlow;
  const coreColor = hasCustomAccent ? accent : activeSwitch.coreGlow;
  const sideColor = hasCustomAccent ? accent : activeSwitch.sideGlow;

  const volumeRatio = knobStep / MAX_KNOB_STEPS;

  const setKnobSafely = useCallback(
    (nextStep: number) => {
      const clamped = Math.max(0, Math.min(MAX_KNOB_STEPS, nextStep));
      setKnobStep((prev) => {
        if (prev === clamped) return prev;
        if (!muted) playEncoderClick(clamped / MAX_KNOB_STEPS, Math.max(0.25, clamped / MAX_KNOB_STEPS));
        return clamped;
      });
    },
    [muted]
  );

  const triggerKeyDown = useCallback(
    (spec: KeySpec) => {
      if (!interactive) return;
      setPressedIds((prev) => {
        if (prev.has(spec.id)) return prev;
        const next = new Set(prev);
        next.add(spec.id);
        return next;
      });

      if (!muted && volumeRatio > 0) {
        const profile: SwitchProfile =
          spec.id === "space"
            ? "space"
            : spec.isMod
              ? "mod"
              : "alpha";
        const jitter = (Math.random() - 0.5) * 0.12;
        playMechanicalSound(jitter, profile, feel, volumeRatio);
      }

      if (ledMode !== "off") {
        const wid = ++waveIdRef.current;
        setRipple({ id: wid, row: spec.row, col: spec.col });
      }

      // Fade FX pixel dispersion controlled cleanly by Stage Settings `fadeEnabled`
      if (fadeEnabled && spec.echo) {
        const keyNode = keyNodesRef.current.get(spec.id);
        if (keyNode) {
          triggerPixelDispersion({
            element: keyNode,
            label: spec.echo,
            direction: "up",
            intensity: "subtle",
            maxParticles: 110,
            durationScale: 0.56,
          });
        }
      }
    },
    [interactive, muted, feel, volumeRatio, ledMode, fadeEnabled]
  );

  const triggerKeyUp = useCallback(
    (id: string) => {
      if (!interactive) return;
      setPressedIds((prev) => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        if (!muted && volumeRatio > 0) playMechanicalRelease(volumeRatio, feel);
        return next;
      });
    },
    [interactive, muted, volumeRatio, feel]
  );

  useEffect(() => {
    if (!interactive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      const spec = CODE_TO_KEY.get(e.code);
      if (!spec || e.repeat) return;
      if (e.code === "Space") e.preventDefault();
      triggerKeyDown(spec);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const spec = CODE_TO_KEY.get(e.code);
      if (!spec) return;
      triggerKeyUp(spec.id);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [interactive, triggerKeyDown, triggerKeyUp]);

  const cycleLedMode = () => {
    const order: LedMode[] = ["ripple", "ambient", "off"];
    const next = order[(order.indexOf(ledMode) + 1) % order.length];
    setLedMode(next);
    if (!muted) playEncoderClick(0.65, Math.max(0.35, volumeRatio));
  };

  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[605px] font-sans select-none",
        className
      )}
    >
      {/* Machined 65% CNC Aluminum Case */}
      <div className="relative rounded-[19px] bg-[#f1f2f5] p-2.5 shadow-[0_14px_34px_-16px_rgba(15,23,42,0.16),0_1px_3px_rgba(15,23,42,0.06)] ring-1 ring-black/[0.08] dark:bg-[#111115] dark:shadow-[0_20px_42px_-16px_rgba(0,0,0,0.85)] dark:ring-0">
        {/* Engraved Top Control Strip + Interactive CNC Rotary Encoder */}
        <div className="mb-2 flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <span
              title="Fade UI"
              aria-label="Fade UI"
              className="group/brand inline-flex items-center text-foreground/85"
            >
              <BrandMark size="sm" className="size-[16px]" />
            </span>
            <span className="h-2.5 w-px bg-black/[0.1] dark:bg-white/[0.1]" />
            <div className="flex items-center gap-0.5">
              {SWITCH_MODES.map((m) => {
                const active = feel === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setFeel(m.id);
                      if (!muted && volumeRatio > 0) {
                        playMechanicalSound(0, "mod", m.id, volumeRatio);
                      }
                    }}
                    className={cn(
                      "inline-flex h-5 cursor-pointer items-center gap-1 rounded-[5px] px-1.5 text-[9.5px] font-medium transition-colors",
                      active
                        ? "bg-white text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.07)] dark:bg-[#23232c] dark:shadow-none"
                        : "text-muted-foreground/75 hover:text-foreground"
                    )}
                  >
                    <span
                      style={{ backgroundColor: m.coreGlow }}
                      className={cn(
                        "size-1.5 rounded-full transition-opacity",
                        active ? "opacity-100" : "opacity-30"
                      )}
                    />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT HARDWARE CLUSTER: LED MODE + MUTE + DRAG/SCROLL/CLICK CNC ROTARY ENCODER */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cycleLedMode}
              title={`Backlight: ${ledMode} (click to cycle)`}
              className="inline-flex h-5.5 cursor-pointer items-center gap-1 rounded-[5px] bg-white/80 px-1.5 text-[9px] font-medium capitalize text-muted-foreground ring-1 ring-black/[0.07] transition-colors hover:text-foreground dark:bg-[#1c1c22] dark:ring-0"
            >
              <Sun
                className="size-2.5"
                style={ledMode !== "off" ? { color: coreColor } : undefined}
              />
              <span className="hidden sm:inline">{ledMode}</span>
            </button>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              title={muted ? "Unmute switches" : "Mute switches"}
              className="grid size-5.5 cursor-pointer place-items-center rounded-[5px] bg-white/80 text-muted-foreground ring-1 ring-black/[0.07] transition-colors hover:text-foreground dark:bg-[#1c1c22] dark:ring-0"
            >
              {muted ? (
                <VolumeX className="size-3" />
              ) : (
                <Volume2 className="size-3" />
              )}
            </button>

            {/* Live LED Level Pips + Percentage */}
            <div className="hidden items-center gap-1.5 sm:flex">
              <div className="flex items-center gap-0.5">
                {[2, 4, 6, 8, 10].map((lvl) => (
                  <span
                    key={lvl}
                    style={
                      !muted && knobStep >= lvl
                        ? { backgroundColor: coreColor }
                        : undefined
                    }
                    className={cn(
                      "h-1.5 w-1 rounded-full transition-colors",
                      !muted && knobStep >= lvl
                        ? "opacity-90"
                        : "bg-black/[0.1] dark:bg-white/[0.12]"
                    )}
                  />
                ))}
              </div>
              <span className="w-[24px] text-right text-[9px] font-medium text-muted-foreground tabular-nums">
                {knobStep * 10}%
              </span>
            </div>

            {/* Interactive CNC Aluminum Rotary Encoder (Drag, Wheel, or Click) */}
            <button
              type="button"
              title="Drag, scroll, or click rotary encoder (Volume & LED intensity)"
              onWheel={(e) => {
                e.preventDefault();
                setKnobSafely(knobStep + (e.deltaY < 0 ? 1 : -1));
              }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                knobDragRef.current = {
                  startY: e.clientY,
                  startStep: knobStep,
                  moved: false,
                };
              }}
              onPointerMove={(e) => {
                const drag = knobDragRef.current;
                if (!drag) return;
                const dy = drag.startY - e.clientY;
                const deltaSteps = Math.round(dy / 10);
                if (deltaSteps !== 0) {
                  drag.moved = true;
                  setKnobSafely(drag.startStep + deltaSteps);
                }
              }}
              onPointerUp={() => {
                const drag = knobDragRef.current;
                knobDragRef.current = null;
                if (drag && !drag.moved) {
                  setKnobSafely(knobStep >= MAX_KNOB_STEPS ? 2 : knobStep + 2);
                }
              }}
              onPointerCancel={() => {
                knobDragRef.current = null;
              }}
              style={{ transform: `rotate(${-135 + (knobStep / MAX_KNOB_STEPS) * 270}deg)` }}
              className="relative grid size-6.5 cursor-ns-resize touch-none place-items-center rounded-full border border-dashed border-black/[0.24] bg-white shadow-[0_2px_6px_-2px_rgba(15,23,42,0.18)] transition-transform duration-100 ease-out active:scale-95 dark:border-white/[0.22] dark:bg-[#23232c] dark:shadow-none"
            >
              <span className="size-4 rounded-full bg-[#f4f4f6] ring-1 ring-black/[0.08] dark:bg-[#17171d] dark:ring-white/[0.08]" />
              <span
                className="absolute top-[3px] h-1.5 w-[1.75px] rounded-full"
                style={{ backgroundColor: coreColor }}
              />
            </button>
          </div>
        </div>

        {/* Recessed Switch Plate */}
        <div className="rounded-[12px] bg-[#e9ebf0] p-1.5 shadow-[inset_0_1px_2px_rgba(15,23,42,0.06)] dark:bg-[#09090b] dark:shadow-none">
          <div className="flex flex-col gap-[5px]">
            {ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex w-full gap-[5px]">
                {row.map((spec) => {
                  const isActive = pressedIds.has(spec.id);

                  const dist = ripple
                    ? Math.hypot(
                        (spec.row - ripple.row) * 1.12,
                        spec.col - ripple.col
                      )
                    : 99;
                  const isEpicenter = ripple !== null && dist < 0.25;
                  const inRipple = ledMode !== "off" && ripple !== null && dist <= 4.6;
                  const intensityScale = Math.max(0.28, volumeRatio);
                  // Soft, natural gradient spill balanced for Light and Dark modes
                  const peakAlpha =
                    (isEpicenter
                      ? 0.72
                      : Math.max(0.16, 0.48 - dist * 0.082)) * intensityScale;
                  const washAlpha =
                    (isEpicenter
                      ? 0.56
                      : Math.max(0.1, 0.32 - dist * 0.056)) * intensityScale;

                  return (
                    <div
                      key={spec.id}
                      style={{ flexGrow: spec.span ?? 1, flexBasis: 0 }}
                      className="relative"
                    >
                      {/* AMBIENT UNDER-KEYCAP PCB GLOW (WHEN LED MODE === AMBIENT) */}
                      {ledMode === "ambient" && (
                        <span
                          aria-hidden="true"
                          style={{
                            opacity: 0.26 * intensityScale,
                            background: `linear-gradient(180deg, ${deepColor}88 0%, ${coreColor}cc 58%, ${sideColor}dd 100%)`,
                            boxShadow: `0 1px 6px 0px ${coreColor}40`,
                          }}
                          className="pointer-events-none absolute -inset-[1.5px] z-0 rounded-[7.5px] blur-[2.5px]"
                        />
                      )}

                      {/* SMOOTH AREA-COVERING DEEP-GRADIENT PCB UNDER-LID BACKLIGHT */}
                      {inRipple && ripple && (
                        <motion.span
                          key={`pcb-${ripple.id}-${spec.id}`}
                          aria-hidden="true"
                          initial={{ opacity: 0, scale: 0.92 }}
                          animate={{
                            opacity: [0, peakAlpha, 0],
                            scale: isEpicenter
                              ? [0.95, 1.09, 0.99]
                              : [0.96, 1.05, 0.99],
                          }}
                          transition={{
                            duration: isEpicenter ? 0.64 : 0.54,
                            delay: dist * 0.036,
                            ease: "easeOut",
                          }}
                          style={{
                            background: isEpicenter
                              ? `linear-gradient(180deg, ${deepColor}cc 0%, ${coreColor}ee 55%, ${sideColor} 100%)`
                              : `linear-gradient(180deg, ${deepColor}99 0%, ${coreColor}cc 55%, ${sideColor}cc 100%)`,
                            boxShadow: isEpicenter
                              ? `0 2px 13px 1px ${coreColor}88`
                              : `0 1px 8px 0px ${coreColor}55`,
                          }}
                          className="pointer-events-none absolute -inset-[2px] z-0 rounded-[7.5px] blur-[3px]"
                        />
                      )}

                      {/* Sculpted PBT Keycap Lid (z-10) */}
                      <button
                        ref={(el) => {
                          if (el) keyNodesRef.current.set(spec.id, el);
                          else keyNodesRef.current.delete(spec.id);
                        }}
                        type="button"
                        onPointerDown={(e) => {
                          e.currentTarget.setPointerCapture(e.pointerId);
                          triggerKeyDown(spec);
                        }}
                        onPointerUp={() => triggerKeyUp(spec.id)}
                        onPointerCancel={() => triggerKeyUp(spec.id)}
                        className={cn(
                          "relative z-10 flex h-[31px] w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[6.5px] text-[9.5px] font-medium tracking-[0.02em] outline-none",
                          "bg-white text-foreground ring-1 ring-black/[0.07] dark:bg-[#19191f] dark:text-neutral-200 dark:ring-0",
                          isActive
                            ? "translate-y-[2px] bg-[#f7f8fa] shadow-[inset_0_1px_2px_rgba(15,23,42,0.06)] duration-0 dark:bg-[#22222a] dark:shadow-none"
                            : "shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_2px_0_rgba(15,23,42,0.09)] transition-transform duration-100 ease-out dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_2px_0_#050507]"
                        )}
                      >
                        {/* Ambient translucent south-diode light bounce on keycap skirt */}
                        {ledMode === "ambient" && (
                          <span
                            aria-hidden="true"
                            style={{
                              opacity: 0.2 * intensityScale,
                              background: `linear-gradient(0deg, ${coreColor}38 0%, ${coreColor}12 46%, transparent 84%)`,
                              boxShadow: `inset 0 -1px 3px ${coreColor}44`,
                            }}
                            className="pointer-events-none absolute inset-0 rounded-[6.5px]"
                          />
                        )}

                        {/* Reactive south-facing LED gradient wash through PBT keycap (soft & natural in Light & Dark) */}
                        {inRipple && ripple && (
                          <motion.span
                            key={`wash-${ripple.id}-${spec.id}`}
                            aria-hidden="true"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: [0, washAlpha, 0] }}
                            transition={{
                              duration: isEpicenter ? 0.64 : 0.54,
                              delay: dist * 0.036,
                              ease: "easeOut",
                            }}
                            style={{
                              background: isEpicenter
                                ? `linear-gradient(0deg, ${coreColor}42 0%, ${coreColor}1a 50%, transparent 90%)`
                                : `linear-gradient(0deg, ${coreColor}2e 0%, ${coreColor}10 46%, transparent 86%)`,
                              boxShadow: isEpicenter
                                ? `inset 0 -1.5px 4px ${coreColor}66`
                                : `inset 0 -1px 3px ${coreColor}44`,
                            }}
                            className="pointer-events-none absolute inset-0 rounded-[6.5px]"
                          />
                        )}

                        {spec.sub && (
                          <span className="relative z-10 text-[6.5px] leading-none opacity-45">
                            {spec.sub}
                          </span>
                        )}
                        <span
                          className={cn(
                            "relative z-10 leading-none",
                            spec.isMod && "text-[8.5px] opacity-75"
                          )}
                        >
                          {spec.label}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
