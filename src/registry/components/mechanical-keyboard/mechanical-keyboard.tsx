"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Volume2,
  VolumeX,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import {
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

interface GhostEcho {
  id: number;
  keyId: string;
  label: string;
}

export interface MechanicalKeyboardProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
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
  coreGlow: string;
  sideGlow: string;
}[] = [
  { id: "thock", label: "Thock", coreGlow: "#2563eb", sideGlow: "#93c5fd" },
  { id: "tactile", label: "Tactile", coreGlow: "#ea580c", sideGlow: "#fdba74" },
  { id: "linear", label: "Linear", coreGlow: "#059669", sideGlow: "#6ee7b7" },
];

const GHOST_DUST = [
  { dx: -9, dy: -16, delay: 0.04, size: 1.8 },
  { dx: 8, dy: -20, delay: 0.07, size: 1.6 },
  { dx: -4, dy: -26, delay: 0.1, size: 1.4 },
  { dx: 10, dy: -15, delay: 0.06, size: 1.5 },
];

export default function MechanicalKeyboard({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: MechanicalKeyboardProps) {
  const waveIdRef = useRef(0);
  const echoIdRef = useRef(0);
  const keyNodesRef = useRef<Map<string, HTMLElement>>(new Map());

  const [pressedIds, setPressedIds] = useState<Set<string>>(() => new Set());
  const [muted, setMuted] = useState(!soundEnabled);
  const [feel, setFeel] = useState<SwitchFeel>("thock");
  const [knobStep, setKnobStep] = useState(4);
  const [ripple, setRipple] = useState<RippleWave | null>(null);
  const [echoes, setEchoes] = useState<GhostEcho[]>([]);

  useEffect(() => {
    setMuted(!soundEnabled);
  }, [soundEnabled]);

  const activeSwitch =
    SWITCH_MODES.find((s) => s.id === feel) ?? SWITCH_MODES[0];
  const coreColor =
    accent && accent !== "#141416" && accent !== "#2563eb"
      ? accent
      : activeSwitch.coreGlow;
  const sideColor =
    accent && accent !== "#141416" && accent !== "#2563eb"
      ? accent
      : activeSwitch.sideGlow;

  const triggerKeyDown = useCallback(
    (spec: KeySpec) => {
      if (!interactive) return;
      setPressedIds((prev) => {
        if (prev.has(spec.id)) return prev;
        const next = new Set(prev);
        next.add(spec.id);
        return next;
      });

      if (!muted) {
        const profile: SwitchProfile =
          spec.id === "space"
            ? "space"
            : spec.isMod
              ? "mod"
              : "alpha";
        const jitter = (Math.random() - 0.5) * 0.14;
        playMechanicalSound(jitter, profile, feel, knobStep / 5);
      }

      const wid = ++waveIdRef.current;
      setRipple({ id: wid, row: spec.row, col: spec.col });

      if (spec.echo) {
        const eid = ++echoIdRef.current;
        setEchoes((prev) => [
          ...prev.slice(-6),
          { id: eid, keyId: spec.id, label: spec.echo! },
        ]);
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
        window.setTimeout(() => {
          setEchoes((prev) => prev.filter((e) => e.id !== eid));
        }, 680);
      }
    },
    [interactive, muted, feel, knobStep]
  );

  const triggerKeyUp = useCallback(
    (id: string) => {
      if (!interactive) return;
      setPressedIds((prev) => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        if (!muted) playMechanicalRelease(knobStep / 5);
        return next;
      });
    },
    [interactive, muted, knobStep]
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

  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[605px] font-sans select-none",
        className
      )}
    >
      {/* Minimal Architectural Illustrative 65% Frame (Airy Wireframe Style) */}
      <div className="relative rounded-[18px] border border-black/[0.11] bg-background p-2 dark:border-white/[0.1] dark:bg-transparent">
        {/* Minimal Engraved Top Bezel Strip */}
        <div className="mb-1.5 flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <span className="text-[9.5px] font-medium tracking-[0.14em] uppercase text-muted-foreground/75">
              TC-65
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
                      if (!muted) playMechanicalSound(0, "mod", m.id, knobStep / 5);
                    }}
                    className={cn(
                      "inline-flex h-5 cursor-pointer items-center gap-1 rounded-[5px] px-1.5 text-[9.5px] font-medium transition-colors",
                      active
                        ? "bg-black/[0.06] text-foreground dark:bg-white/[0.09]"
                        : "text-muted-foreground/70 hover:text-foreground"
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

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-0.5 sm:flex">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <span
                  key={lvl}
                  style={
                    !muted && lvl <= knobStep
                      ? { backgroundColor: coreColor }
                      : undefined
                  }
                  className={cn(
                    "h-1.5 w-1 rounded-full transition-colors",
                    !muted && lvl <= knobStep
                      ? "opacity-90"
                      : "bg-black/[0.1] dark:bg-white/[0.12]"
                  )}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              title={muted ? "Unmute switches" : "Mute switches"}
              className="grid size-5.5 cursor-pointer place-items-center rounded-[5px] border border-black/[0.09] text-muted-foreground transition-colors hover:text-foreground dark:border-white/[0.1]"
            >
              {muted ? (
                <VolumeX className="size-3" />
              ) : (
                <Volume2 className="size-3" />
              )}
            </button>

            <button
              type="button"
              title="Rotate volume & LED intensity"
              onClick={() => {
                const next = knobStep >= 5 ? 1 : knobStep + 1;
                setKnobStep(next);
                if (!muted) playMechanicalSound(0.2, "mod", feel, next / 5);
              }}
              style={{ transform: `rotate(${knobStep * 42}deg)` }}
              className="relative grid size-6 cursor-pointer place-items-center rounded-full border border-dashed border-black/[0.24] bg-background transition-transform duration-150 ease-out active:scale-95 dark:border-white/[0.26] dark:bg-transparent"
            >
              <span className="size-3.5 rounded-full border border-black/[0.12] dark:border-white/[0.14]" />
              <span className="absolute top-0.5 h-1.5 w-[1.5px] rounded-full bg-foreground" />
            </button>
          </div>
        </div>

        {/* Light Airy Illustrative Keybed */}
        <div className="rounded-[12px] border border-black/[0.075] bg-black/[0.018] p-1.5 dark:border-white/[0.07] dark:bg-white/[0.02]">
          <div className="flex flex-col gap-[5px]">
            {ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex w-full gap-[5px]">
                {row.map((spec) => {
                  const isActive = pressedIds.has(spec.id);
                  const keyEchoes = echoes.filter((e) => e.keyId === spec.id);

                  const dist = ripple
                    ? Math.hypot(
                        (spec.row - ripple.row) * 1.12,
                        spec.col - ripple.col
                      )
                    : 99;
                  const isEpicenter = ripple !== null && dist < 0.2;
                  const inRipple = ripple !== null && dist <= 4.4;
                  const peakAlpha = isEpicenter
                    ? 0.92
                    : Math.max(0.14, 0.56 - dist * 0.1);
                  const glowHex = isEpicenter ? coreColor : sideColor;

                  return (
                    <div
                      key={spec.id}
                      style={{ flexGrow: spec.span ?? 1, flexBasis: 0 }}
                      className="relative"
                    >
                      {/* UNDER-KEYCAP PCB GLOW (z-0 BEHIND Keycap Lid — Richer Core, Lighter Outer Spread) */}
                      {inRipple && ripple && (
                        <motion.span
                          key={`pcb-${ripple.id}-${spec.id}`}
                          aria-hidden="true"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{
                            opacity: [0, peakAlpha, 0],
                            scale: isEpicenter
                              ? [0.94, 1.08, 0.98]
                              : [0.96, 1.04, 0.98],
                          }}
                          transition={{
                            duration: isEpicenter ? 0.58 : 0.48,
                            delay: dist * 0.036,
                            ease: "easeOut",
                          }}
                          style={{
                            backgroundColor: glowHex,
                            boxShadow: isEpicenter
                              ? `0 0 14px 2px ${coreColor}`
                              : `0 0 9px 1px ${sideColor}`,
                          }}
                          className="pointer-events-none absolute -inset-[1.5px] z-0 rounded-[7.5px] blur-[2.5px]"
                        />
                      )}

                      {/* Minimal Evaporating Ghost Keystroke + Fine Dust */}
                      <AnimatePresence>
                        {keyEchoes.map((e) => (
                          <span
                            key={e.id}
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-2.5 left-1/2 z-30 -translate-x-1/2"
                          >
                            <motion.span
                              initial={{
                                opacity: 0.92,
                                y: 0,
                                scale: 0.88,
                                filter: "blur(0px)",
                              }}
                              animate={{
                                opacity: 0,
                                y: -26,
                                scale: 1.18,
                                filter: "blur(3.5px)",
                              }}
                              exit={{ opacity: 0 }}
                              transition={{
                                duration: 0.58,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              style={{ color: coreColor }}
                              className="block text-[10.5px] font-semibold tracking-tight"
                            >
                              {e.label}
                            </motion.span>
                            {GHOST_DUST.map((d, idx) => (
                              <motion.span
                                key={idx}
                                initial={{ opacity: 0.72, x: 0, y: 0, scale: 1 }}
                                animate={{
                                  opacity: 0,
                                  x: d.dx,
                                  y: d.dy,
                                  scale: 0.15,
                                }}
                                transition={{
                                  duration: 0.52,
                                  delay: d.delay,
                                  ease: "easeOut",
                                }}
                                style={{
                                  width: d.size,
                                  height: d.size,
                                  backgroundColor: sideColor,
                                }}
                                className="absolute left-1/2 top-1 rounded-full"
                              />
                            ))}
                          </span>
                        ))}
                      </AnimatePresence>

                      {/* Minimal Unified Illustrative Flat-3D Keycap Lid (z-10) */}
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
                          "relative z-10 flex h-[31px] w-full cursor-pointer flex-col items-center justify-center rounded-[6.5px] border text-[9.5px] font-medium tracking-[0.02em] outline-none",
                          "border-black/[0.11] bg-white text-foreground dark:border-white/[0.11] dark:bg-[#19191d] dark:text-neutral-200",
                          isActive
                            ? "translate-y-[2px] bg-[#f6f6f8] shadow-none duration-0 dark:bg-[#222228]"
                            : "shadow-[0_2px_0_rgba(15,23,42,0.1)] transition-transform duration-100 ease-out dark:shadow-[0_2px_0_rgba(0,0,0,0.55)]"
                        )}
                      >
                        {spec.sub && (
                          <span className="text-[6.5px] leading-none opacity-45">
                            {spec.sub}
                          </span>
                        )}
                        <span
                          className={cn(
                            "leading-none",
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
