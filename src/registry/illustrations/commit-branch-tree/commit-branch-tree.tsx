"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface CommitBranchTreeProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

type BranchKey = "main" | "feat";

interface CommitRow {
  id: string;
  title: string;
  branch: BranchKey | "base";
  lane: 0 | 1;
}

const COMMITS: CommitRow[] = [
  {
    id: "c0",
    title: "Tuned spring damping curve for drawer sheet",
    branch: "feat",
    lane: 1,
  },
  {
    id: "c1",
    title: "Updated borderless dark elevation tokens",
    branch: "main",
    lane: 0,
  },
  {
    id: "c2",
    title: "Created Fade UI v2.4 release branch",
    branch: "main",
    lane: 0,
  },
  {
    id: "c3",
    title: "Verified optical typography across themes",
    branch: "main",
    lane: 0,
  },
  {
    id: "c4",
    title: "Refined HiDPI pixel dispersion kernel",
    branch: "feat",
    lane: 1,
  },
  {
    id: "c5",
    title: "Synced tactile audio cues with state morph",
    branch: "feat",
    lane: 1,
  },
  {
    id: "c6",
    title: "Initialized core registry manifest schema",
    branch: "base",
    lane: 0,
  },
];

const ROW_H = 34;
const PAD_Y = 10;
const SVG_H = PAD_Y * 2 + COMMITS.length * ROW_H; // 258px
const LANE_X = [18, 34] as const;
const ROW_Y = COMMITS.map((_, i) => PAD_Y + i * ROW_H + ROW_H / 2);

const BRANCH_COLORS = {
  main: "#3b82f6",
  feat: "#ef4444",
} as const;

export default function CommitBranchTree({
  className,
  soundEnabled = true,
  interactive = true,
}: CommitBranchTreeProps) {
  const uid = useId().replace(/:/g, "");
  const [activeBranch, setActiveBranch] = useState<BranchKey>("main");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const focusRow = (row: CommitRow, idx: number, playAudio: boolean) => {
    if (!interactive) return;
    setHoveredIdx(idx);
    if (row.branch !== "base" && row.branch !== activeBranch) {
      setActiveBranch(row.branch);
      if (playAudio && soundEnabled) playSound("tick");
    } else if (playAudio && soundEnabled) {
      playSound("tick");
    }
  };

  // Tight surgical S-curve merging Lane 1 (feat) cleanly into Lane 0 (main) just above base commit
  const lastFeatY = ROW_Y[5]; // 197
  const baseY = ROW_Y[6]; // 231
  const featPath = `M ${LANE_X[1]} 0 L ${LANE_X[1]} ${lastFeatY + 10} C ${LANE_X[1]} ${lastFeatY + 19}, ${LANE_X[0]} ${baseY - 18}, ${LANE_X[0]} ${baseY - 8}`;

  return (
    /* EDITORIAL DUAL-RAIL COMMIT GRAPH WITH SOFT HALO NODES */
    <div
      className={cn(
        "relative mx-auto w-full max-w-[356px] py-1.5 font-sans select-none",
        className
      )}
    >
      <div
        onMouseLeave={() => setHoveredIdx(null)}
        className="relative overflow-hidden rounded-[16px] bg-white px-2.5 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.11),0_1px_3px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-none dark:ring-0"
      >
        {/* DUAL VERTICAL RAILS + S-CURVE MERGE + HALOED COMMIT NODES */}
        <div className="relative" style={{ height: SVG_H }}>
          <svg
            viewBox={`0 0 52 ${SVG_H}`}
            className="pointer-events-none absolute top-0 left-0 z-10 h-full w-[52px]"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id={`${uid}-main`}
                x1="0"
                y1="0"
                x2="0"
                y2={SVG_H}
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor={BRANCH_COLORS.main} stopOpacity="0" />
                <stop offset="8%" stopColor={BRANCH_COLORS.main} stopOpacity="1" />
                <stop offset="92%" stopColor={BRANCH_COLORS.main} stopOpacity="1" />
                <stop offset="100%" stopColor={BRANCH_COLORS.main} stopOpacity="0" />
              </linearGradient>
              <linearGradient
                id={`${uid}-feat`}
                x1="0"
                y1="0"
                x2="0"
                y2={baseY}
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor={BRANCH_COLORS.feat} stopOpacity="0" />
                <stop offset="10%" stopColor={BRANCH_COLORS.feat} stopOpacity="1" />
                <stop offset="100%" stopColor={BRANCH_COLORS.feat} stopOpacity="1" />
              </linearGradient>
            </defs>

            {/* Lane 0: main continuous trunk */}
            <path
              d={`M ${LANE_X[0]} 0 L ${LANE_X[0]} ${SVG_H}`}
              stroke={`url(#${uid}-main)`}
              strokeWidth={activeBranch === "main" ? 1.45 : 1.3}
              style={{ opacity: activeBranch === "main" ? 0.88 : 0.52 }}
              className="transition-opacity duration-200"
            />

            {/* Lane 1: feature branch with crisp lower S-curve merge into main */}
            <path
              d={featPath}
              stroke={`url(#${uid}-feat)`}
              strokeWidth={activeBranch === "feat" ? 1.45 : 1.3}
              strokeLinecap="round"
              style={{ opacity: activeBranch === "feat" ? 0.88 : 0.56 }}
              className="transition-opacity duration-200"
            />

            {/* Soft haloed commit dots */}
            {COMMITS.map((row, idx) => {
              const cx = LANE_X[row.lane];
              const cy = ROW_Y[idx];
              const color =
                row.lane === 0 ? BRANCH_COLORS.main : BRANCH_COLORS.feat;
              const isBranchActive = row.branch === activeBranch;
              const isHovered = hoveredIdx === idx;

              return (
                <g key={row.id}>
                  {/* Clean surface knockout so rail terminates cleanly at halo edge */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={7.8}
                    className="fill-white dark:fill-[#141416]"
                  />
                  {/* Soft tinted circular halo */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 7.6 : 6.8}
                    fill={color}
                    fillOpacity={isHovered ? 0.24 : isBranchActive ? 0.17 : 0.12}
                    className="transition-all duration-200"
                  />
                  {/* Crisp solid inner dot */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 3.5 : 3.05}
                    fill={color}
                    fillOpacity={
                      isHovered
                        ? 1
                        : isBranchActive
                          ? 0.96
                          : row.branch === "base"
                            ? 0.62
                            : 0.72
                    }
                    className="transition-all duration-200"
                  />
                </g>
              );
            })}
          </svg>

          {/* COMMIT MESSAGE ROWS WITH RIGHT-EDGE EDITORIAL FEATHER */}
          <div
            className="flex flex-col"
            style={{
              paddingTop: PAD_Y,
              paddingBottom: PAD_Y,
              maskImage:
                "linear-gradient(to right, #000 0%, #000 84%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to right, #000 0%, #000 84%, transparent 100%)",
            }}
          >
            {COMMITS.map((row, idx) => {
              const isBranchActive = row.branch === activeBranch;
              const isHovered = hoveredIdx === idx;

              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => focusRow(row, idx, true)}
                  onMouseEnter={() => focusRow(row, idx, false)}
                  style={{ height: ROW_H }}
                  className={cn(
                    "relative flex w-full items-center pl-[52px] pr-2 text-left focus:outline-none",
                    interactive ? "cursor-pointer" : "cursor-default"
                  )}
                >
                  <motion.span
                    animate={{ x: isHovered ? 2.5 : 0 }}
                    transition={{ type: "spring", stiffness: 460, damping: 32 }}
                    className={cn(
                      "block whitespace-nowrap text-[12px] leading-none tracking-[-0.014em] transition-colors duration-200",
                      isBranchActive
                        ? "font-medium text-foreground/92"
                        : isHovered
                          ? "font-normal text-foreground/80"
                          : "font-normal text-muted-foreground/52 dark:text-muted-foreground/45"
                    )}
                  >
                    {row.title}
                  </motion.span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
