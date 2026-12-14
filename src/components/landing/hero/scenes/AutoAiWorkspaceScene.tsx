"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Check, ChevronRight, Globe } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import {
  HeroDirectorCursor,
  SILK_EASE,
  useSceneInView,
  VIKAS_PORTRAIT,
} from "./HeroDirectorCursor";

const PROMPT_TEXT = "Audit Frankfurt edge p99 spike after v2.4";
const STREAM_TOKENS = [
  "Found",
  "unbounded",
  "CACHE_WINDOW",
  "coercing",
  "to",
  "NaN",
  "on",
  "cold",
  "writes.",
  "Clamping",
  "to",
  "300s",
  "restores",
  "p99",
  "to",
  "24ms.",
];

type Phase = "typing" | "clicking" | "thinking" | "streaming" | "done";

/**
 * Native 1:1 Lightweight Autopilot AI Workspace Scene:
 * - Zero scale blur — renders crisp Inter 11-12px typography natively
 * - Auto-types prompt -> ghost cursor clicks Send -> shimmers thinking -> streams tokens & metrics
 */
export function AutoAiWorkspaceScene() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inView = useSceneInView(rootRef);

  const [phase, setPhase] = useState<Phase>("typing");
  const [typedLen, setTypedLen] = useState(0);
  const [streamedWords, setStreamedWords] = useState(0);

  useEffect(() => {
    if (!inView) return;

    let disposed = false;
    const timers: number[] = [];

    const runCycle = () => {
      if (disposed) return;
      setPhase("typing");
      setTypedLen(0);
      setStreamedWords(0);

      // Type prompt smoothly (~24ms per char -> ~1.0s)
      for (let i = 1; i <= PROMPT_TEXT.length; i++) {
        timers.push(
          window.setTimeout(() => {
            if (!disposed) setTypedLen(i);
          }, 180 + i * 24)
        );
      }

      // Click send
      timers.push(
        window.setTimeout(() => {
          if (!disposed) setPhase("clicking");
        }, 1350)
      );

      // Thinking shimmer
      timers.push(
        window.setTimeout(() => {
          if (!disposed) setPhase("thinking");
        }, 1680)
      );

      // Stream response tokens smoothly
      timers.push(
        window.setTimeout(() => {
          if (!disposed) setPhase("streaming");
        }, 2480)
      );

      for (let w = 1; w <= STREAM_TOKENS.length; w++) {
        timers.push(
          window.setTimeout(() => {
            if (!disposed) setStreamedWords(w);
          }, 2520 + w * 72)
        );
      }

      // Hold finished state cleanly, then loop
      timers.push(
        window.setTimeout(() => {
          if (!disposed) setPhase("done");
        }, 3800)
      );

      timers.push(
        window.setTimeout(() => {
          if (!disposed) runCycle();
        }, 6800)
      );
    };

    runCycle();
    return () => {
      disposed = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [inView]);

  const sent = phase === "thinking" || phase === "streaming" || phase === "done";
  const cursorPos =
    phase === "typing"
      ? { x: 64, y: 91, clicking: false }
      : phase === "clicking"
        ? { x: 92.5, y: 91, clicking: true }
        : { x: 82, y: 42, clicking: false };

  return (
    <div
      ref={rootRef}
      className="relative grid h-[380px] w-full sm:h-[420px] grid-cols-1 overflow-hidden bg-[#f2f3f5] font-sans text-foreground antialiased sm:grid-cols-[164px_1fr] dark:bg-[#0d0d10]"
    >
      {/* Left Recessed Rail (Exact AI Workspace Signature) */}
      <div className="hidden flex-col justify-between px-2 py-2.5 sm:flex">
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="flex items-center gap-1.5 text-[11px] font-medium tracking-[-0.02em]">
              <BrandMark size="sm" className="size-[13px]" />
              <span>fade ai</span>
            </span>
            <span className="rounded-[4.5px] bg-white px-1.5 py-[1px] text-[9px] font-medium text-muted-foreground shadow-[0_1px_1.5px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.05] dark:bg-[#191920] dark:shadow-none dark:ring-0">
              ⌘K
            </span>
          </div>

          <div className="space-y-0.5 pt-1">
            {[
              { label: "EdgeKV p99 spike", active: true, dot: "#2563eb" },
              { label: "CSP nonce middleware", active: false, dot: "#10b981" },
              { label: "PR #842 summary", active: false, dot: "#7c3aed" },
            ].map((row) => (
              <div
                key={row.label}
                className={`flex items-center gap-1.5 rounded-[7px] px-2 py-1 text-[10.5px] ${
                  row.active
                    ? "bg-white font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.045] dark:bg-[#1a1a22] dark:shadow-none dark:ring-0"
                    : "text-muted-foreground/80"
                }`}
              >
                <span
                  style={{ backgroundColor: row.dot }}
                  className="size-1.5 shrink-0 rounded-full"
                />
                <span className="truncate">{row.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Double-Boxed 16-Seg Gauge + Vikas Pro Profile */}
        <div className="rounded-[11px] bg-[#e6e7ec]/85 p-[2.5px] ring-1 ring-black/[0.05] dark:bg-[#08080a] dark:ring-0">
          <div className="px-2 pb-1.5 pt-1">
            <div className="flex items-center justify-between text-[8.5px] text-muted-foreground tabular-nums">
              <span>Context</span>
              <span className="font-medium text-foreground/80">
                {sent ? "14.2k" : "9.8k"}
              </span>
            </div>
            <div className="mt-1 grid grid-cols-[repeat(12,minmax(0,1fr))] gap-[2px] rounded-[3.5px] bg-black/[0.045] p-[1.5px] dark:bg-white/[0.04]">
              {Array.from({ length: 12 }).map((_, i) => (
                <span
                  key={i}
                  className={`h-[3.5px] rounded-[1px] transition-opacity duration-300 ${
                    i < (sent ? 8 : 5)
                      ? "bg-[#2563eb]"
                      : "bg-foreground/20 dark:bg-white/15"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-1.5 rounded-[8.5px] bg-white px-1.5 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.045] dark:bg-[#15151a] dark:shadow-none dark:ring-0">
            <div className="flex min-w-0 items-center gap-1.5">
              <img
                src={VIKAS_PORTRAIT}
                alt="Vikas Yadav"
                className="size-5 shrink-0 rounded-full object-cover"
              />
              <span className="truncate text-[10px] font-medium text-foreground">
                Vikas
              </span>
            </div>
            <span className="badge-pro !px-1 !py-0 !text-[8px]">Pro</span>
          </div>
        </div>
      </div>

      {/* Right Floating Pure-White / Matte Sheet */}
      <div className="relative flex min-w-0 flex-col justify-between overflow-hidden bg-white p-3 sm:my-1.5 sm:mr-1.5 sm:rounded-[10px] sm:shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:ring-1 sm:ring-black/[0.045] dark:bg-[#16161b] dark:shadow-none dark:ring-0">
        {/* Top Breadcrumb */}
        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          <div className="flex items-center gap-1">
            <span className="font-medium text-foreground/85">Edge Infra</span>
            <ChevronRight className="size-2.5 opacity-55" />
            <span className="truncate">EdgeKV p99 spike</span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-[5px] bg-black/[0.04] px-1.5 py-0.5 text-[9px] font-medium text-foreground/75 dark:bg-white/[0.06]">
            <Globe className="size-2.5 text-[#2563eb]" />
            <span>Claude 3.7</span>
          </span>
        </div>

        {/* Live Conversation Stage */}
        <div className="my-2 flex flex-1 flex-col justify-center gap-2.5 overflow-hidden">
          <AnimatePresence mode="wait">
            {!sent ? (
              <motion.div
                key="idle-prompt"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="px-1"
              >
                <p className="text-[13px] font-medium tracking-[-0.02em] text-foreground">
                  Ready to inspect Edge Infra
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Type a trace query or @mention a service to inspect live telemetry.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="active-thread"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24, ease: SILK_EASE }}
                className="space-y-2"
              >
                {/* User Bubble */}
                <div className="flex justify-end">
                  <div className="max-w-[84%] rounded-[9px] bg-black/[0.045] px-2.5 py-1.5 text-[11px] font-medium text-foreground dark:bg-white/[0.07]">
                    {PROMPT_TEXT}
                  </div>
                </div>

                {/* Assistant Thought + Streaming Response */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    {phase === "thinking" ? (
                      <motion.span
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1, repeat: Infinity }}
                        className="font-medium text-[#2563eb]"
                      >
                        Scanning fra1 traces & KV TTL writes…
                      </motion.span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                        <Check className="size-2.5" strokeWidth={2.4} />
                        <span>Verified in 0.8s · 2 checks</span>
                      </span>
                    )}
                  </div>

                  {phase !== "thinking" && (
                    <p className="text-[11px] leading-[1.48] text-foreground/90">
                      {STREAM_TOKENS.slice(0, streamedWords).join(" ")}
                      {phase === "streaming" && (
                        <span className="ml-0.5 inline-block h-[11px] w-[1.5px] translate-y-[1.5px] bg-[#2563eb]" />
                      )}
                    </p>
                  )}

                  {streamedWords >= 10 && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.24, ease: SILK_EASE }}
                      className="grid grid-cols-3 gap-1.5 pt-0.5"
                    >
                      {[
                        { k: "Frankfurt p99", v: "418 → 24ms", c: "text-emerald-600 dark:text-emerald-400" },
                        { k: "Cache hit", v: "99.4%", c: "text-[#2563eb] dark:text-[#60a5fa]" },
                        { k: "Patched TTL", v: "300s min", c: "text-foreground" },
                      ].map((m) => (
                        <div
                          key={m.k}
                          className="rounded-[7px] bg-black/[0.03] px-2 py-1 dark:bg-[#1f1f27]"
                        >
                          <div className="text-[8.5px] text-muted-foreground">
                            {m.k}
                          </div>
                          <div className={`text-[10.5px] font-medium tabular-nums ${m.c}`}>
                            {m.v}
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Double-Bezel Soft Dock Prompt Bar */}
        <div className="rounded-[11px] bg-[#f2f3f5] p-[2.5px] ring-1 ring-black/[0.05] dark:bg-[#0e0e12] dark:ring-0">
          <div className="flex items-center justify-between gap-2 rounded-[8.5px] bg-white px-2.5 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-[#1a1a22] dark:shadow-none">
            <span className="truncate text-[11px] text-foreground">
              {!sent ? (
                <>
                  {PROMPT_TEXT.slice(0, typedLen)}
                  <motion.span
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 0.7, repeat: Infinity }}
                    className="ml-[1px] inline-block h-[11px] w-[1.5px] translate-y-[1.5px] bg-[#2563eb]"
                  />
                </>
              ) : (
                <span className="text-muted-foreground/60">
                  Ask follow-up or type / for skills…
                </span>
              )}
            </span>
            <span
              className={`grid size-5.5 shrink-0 place-items-center rounded-full transition-colors duration-150 ${
                !sent && typedLen > 0
                  ? "bg-[#2563eb] text-white"
                  : "bg-black/[0.06] text-muted-foreground dark:bg-white/[0.08]"
              }`}
            >
              <ArrowUp className="size-3" strokeWidth={2.2} />
            </span>
          </div>
        </div>
      </div>

      {/* Smooth Director Cursor */}
      <HeroDirectorCursor
        xPct={cursorPos.x}
        yPct={cursorPos.y}
        clicking={cursorPos.clicking}
        visible={phase === "typing" || phase === "clicking"}
      />
    </div>
  );
}
