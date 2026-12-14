"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FileCode2, GitBranch, Layers } from "lucide-react";
import { CurvatureBeam } from "@/components/ui/CurvatureBeam";
import { SILK_EASE, useSceneInView } from "./HeroDirectorCursor";

const SOURCES = [
  {
    id: "github",
    num: 1,
    label: "GitHub AST",
    meta: "412 symbols",
    color: "#2563eb",
    icon: GitBranch,
    path: "M 0 28 C 44 28, 56 84, 108 84",
  },
  {
    id: "notion",
    num: 2,
    label: "Design Tokens",
    meta: "RFC-18 · 14 chunks",
    color: "#7c3aed",
    icon: Layers,
    path: "M 0 84 C 44 84, 64 84, 108 84",
  },
  {
    id: "linear",
    num: 3,
    label: "Edge Traces",
    meta: "ENG-418 · fra1",
    color: "#10b981",
    icon: FileCode2,
    path: "M 0 140 C 44 140, 56 84, 108 84",
  },
] as const;

/**
 * Native 1:1 Lightweight Autopilot Context Router Scene:
 * - Real tapered `CurvatureBeam` SVG comets (viewport-gated!) routing from 3 live sources
 * - Cycles active grounded citation highlight `[1] -> [2] -> [3]` with zero heavy overlays
 */
export function AutoRouterBeamScene() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inView = useSceneInView(rootRef);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const iv = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % SOURCES.length);
    }, 2400);
    return () => window.clearInterval(iv);
  }, [inView]);

  const active = SOURCES[activeIdx];

  return (
    <div
      ref={rootRef}
      className="relative flex h-[284px] w-full flex-col justify-between overflow-hidden bg-[#f2f3f5] p-4 font-sans text-foreground antialiased sm:h-[308px] dark:bg-[#0d0d10]"
    >
      <div className="flex items-center justify-between px-0.5 text-[11px]">
        <span className="font-medium tracking-[-0.015em] text-foreground">
          Context Router{" "}
          <span className="ml-1 font-normal text-muted-foreground tabular-nums">
            3/3 live
          </span>
        </span>
        <span className="text-emerald-600 font-medium tabular-nums dark:text-emerald-400">
          94% grounded
        </span>
      </div>

      <div className="grid flex-1 grid-cols-[minmax(0,1fr)_96px_minmax(0,1.25fr)] items-center gap-0 pt-2">
        {/* Left Source Cards */}
        <div className="flex flex-col gap-2.5">
          {SOURCES.map((src, idx) => {
            const Icon = src.icon;
            const isEmphasized = idx === activeIdx;
            return (
              <motion.div
                key={src.id}
                animate={{
                  scale: isEmphasized ? 1.015 : 1,
                }}
                transition={{ duration: 0.25, ease: SILK_EASE }}
                className={`flex items-center justify-between gap-2 rounded-[9px] px-2.5 py-2 transition-colors ${
                  isEmphasized
                    ? "bg-white shadow-[0_2px_8px_-3px_rgba(15,23,42,0.08)] ring-1 ring-black/[0.06] dark:bg-[#1c1c25] dark:shadow-none dark:ring-0"
                    : "bg-white/70 ring-1 ring-black/[0.035] dark:bg-[#15151b] dark:ring-0"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    style={{ backgroundColor: `${src.color}18`, color: src.color }}
                    className="grid size-6 shrink-0 place-items-center rounded-[6.5px]"
                  >
                    <Icon className="size-3.5" strokeWidth={2} />
                  </span>
                  <div className="min-w-0 leading-[1.2]">
                    <p className="truncate text-[11px] font-medium">
                      {src.label}
                    </p>
                    <p className="truncate text-[9.5px] text-muted-foreground tabular-nums">
                      {src.meta}
                    </p>
                  </div>
                </div>
                <span
                  style={
                    isEmphasized
                      ? { backgroundColor: src.color, color: "#fff" }
                      : undefined
                  }
                  className={`grid size-4.5 shrink-0 place-items-center rounded-[4.5px] text-[9px] font-medium tabular-nums transition-colors ${
                    !isEmphasized
                      ? "bg-black/[0.045] text-muted-foreground dark:bg-white/[0.07]"
                      : ""
                  }`}
                >
                  {src.num}
                </span>
              </motion.div>
            );
          })}
        </div>

        {/* Center Tapered Curvature Beams */}
        <svg
          viewBox="0 0 108 168"
          className="h-[208px] w-full overflow-visible"
          fill="none"
          aria-hidden="true"
        >
          {SOURCES.map((src, idx) => (
            <g key={src.id}>
              <path
                d={src.path}
                stroke="currentColor"
                strokeOpacity={idx === activeIdx ? 0.16 : 0.08}
                strokeWidth="1.25"
                className="text-foreground"
              />
              <CurvatureBeam
                d={src.path}
                color={src.color}
                duration={1.55}
                delay={idx * 0.45}
                repeatDelay={0.95}
                emphasized={idx === activeIdx}
                curveSlowdown={18}
              />
            </g>
          ))}
        </svg>

        {/* Right Grounded Synthesis Sheet */}
        <div className="flex h-[206px] flex-col justify-between rounded-[11px] bg-white p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.045)] ring-1 ring-black/[0.05] dark:bg-[#16161c] dark:shadow-none dark:ring-0">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-foreground">
                Grounded synthesis
              </span>
              <span
                style={{ color: active.color }}
                className="text-[9.5px] font-medium tabular-nums"
              >
                cite [{active.num}]
              </span>
            </div>

            <div className="mt-2.5 space-y-2 text-[11px] leading-[1.48] text-muted-foreground">
              <p className="text-foreground/90">
                <span className="font-medium text-foreground">
                  CSP nonce + KV TTL
                </span>{" "}
                verified across{" "}
                <span
                  style={{
                    backgroundColor: `${active.color}18`,
                    color: active.color,
                  }}
                  className="rounded-[4px] px-1.5 py-[1px] font-medium"
                >
                  {active.label}
                </span>
              </p>
              <p className="text-[10.5px] leading-[1.48]">
                Warm edge cache keeps Frankfurt p99 under 24ms with zero table lock across regional edge nodes.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-black/[0.045] pt-2 text-[9.5px] text-muted-foreground tabular-nums dark:border-white/[0.05]">
            <span>9.4k tokens</span>
            <span className="font-medium text-foreground/80">142ms</span>
          </div>
        </div>
      </div>
    </div>
  );
}
