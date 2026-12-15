"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface SearchIndexTiltProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

interface SearchHit {
  id: string;
  title: string;
  snippet: string;
  source: string;
  score: string;
  tech: "react" | "figma" | "tailwind";
}

const HITS: SearchHit[] = [
  {
    id: "react",
    title: "React 19 Blur-Fade Primitives",
    snippet: "Zero-jitter AnimatePresence transitions with calibrated SILK_EASE.",
    source: "src/lib/tokens.ts",
    score: "0.98",
    tech: "react",
  },
  {
    id: "figma",
    title: "Fade UI Surface Tokens v4",
    snippet: "Double-bezel light sheets paired with borderless 3-tone dark depth.",
    source: "fade-system.fig",
    score: "0.95",
    tech: "figma",
  },
  {
    id: "tailwind",
    title: "Tailwind v4 Semantic Variables",
    snippet: "Auto-extracted CSS theme variables bundled per shadcn registry item.",
    source: "src/app/globals.css",
    score: "0.92",
    tech: "tailwind",
  },
];

function TechBadgeIcon({ tech }: { tech: SearchHit["tech"] }) {
  return (
    <span className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-[#f4f4f6] ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0">
      {tech === "react" ? (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="#0EA5E9" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.7" stroke="#0EA5E9" strokeWidth="1.4" />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.7"
            stroke="#0EA5E9"
            strokeWidth="1.4"
            transform="rotate(60 12 12)"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.7"
            stroke="#0EA5E9"
            strokeWidth="1.4"
            transform="rotate(120 12 12)"
          />
        </svg>
      ) : tech === "figma" ? (
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" aria-hidden="true">
          <path d="M8.5 3h3.5v6H8.5a3 3 0 110-6Z" fill="#F24E1E" />
          <path d="M12 3h3.5a3 3 0 110 6H12V3Z" fill="#FF7262" />
          <path d="M12 9h3.5a3 3 0 110 6H12V9Z" fill="#1ABCFE" />
          <path d="M8.5 9H12v6H8.5a3 3 0 110-6Z" fill="#A259FF" />
          <path d="M8.5 15H12v3a3 3 0 11-3.5-3Z" fill="#0ACF83" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-4 fill-[#38BDF8]" aria-hidden="true">
          <path d="M12 6c-2.667 0-4.333 1.333-5 4 1-1.333 2.167-1.833 3.5-1.5.76.19 1.305.74 1.907 1.35C13.39 10.848 14.527 12 17 12c2.667 0 4.333-1.333 5-4-1 1.333-2.167 1.833-3.5 1.5-.76-.19-1.305-.74-1.907-1.35C15.61 7.152 14.473 6 12 6ZM7 12c-2.667 0-4.333 1.333-5 4 1-1.333 2.167-1.833 3.5-1.5.76.19 1.305.74 1.907 1.35C8.39 16.848 9.527 18 12 18c2.667 0 4.333-1.333 5-4-1 1.333-2.167 1.833-3.5 1.5-.76-.19-1.305-.74-1.907-1.35C10.61 13.152 9.473 12 7 12Z" />
        </svg>
      )}
    </span>
  );
}

export default function SearchIndexTilt({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: SearchIndexTiltProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [activeIdx, setActiveIdx] = useState(0);

  const handleSelect = (idx: number) => {
    if (!interactive) return;
    if (idx !== activeIdx) {
      setActiveIdx(idx);
      if (soundEnabled) playSound("tick");
    }
  };

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-[392px] overflow-hidden py-3 pl-2 font-sans select-none",
        className
      )}
      style={{
        perspective: "1050px",
        maskImage:
          "linear-gradient(to bottom, #000 0%, #000 44%, rgba(0,0,0,0.45) 68%, transparent 88%), linear-gradient(to right, #000 0%, #000 60%, rgba(0,0,0,0.42) 82%, transparent 97%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, #000 0%, #000 44%, rgba(0,0,0,0.45) 68%, transparent 88%), linear-gradient(to right, #000 0%, #000 60%, rgba(0,0,0,0.42) 82%, transparent 97%)",
        maskComposite: "intersect",
        WebkitMaskComposite: "source-in",
      }}
    >
      {/* DOUBLE-BORDERED PERSPECTIVE TRAY MELTING SEAMLESSLY AT BOTTOM & RIGHT */}
      <div
        className="w-[380px] rounded-tl-[19px] rounded-tr-[16px] bg-[#eceef2] p-[4px] ring-1 ring-black/[0.06] dark:bg-[#0f0f12] dark:ring-0"
        style={{
          transform: "rotateX(11deg) rotateY(-9deg) rotateZ(1.4deg)",
          transformOrigin: "20% 18%",
          transformStyle: "preserve-3d",
        }}
      >
        {/* INNER CRISP WHITE / DARK SHEET */}
        <div className="w-full rounded-tl-[15px] rounded-tr-[12px] bg-white px-3.5 pt-3.5 pb-8 ring-1 ring-black/[0.05] dark:bg-[#141416] dark:ring-0">
          {/* TOP QUERY BAR */}
          <div className="mb-2.5 flex items-center justify-between gap-2 rounded-[10px] bg-[#f5f5f7] px-2.5 py-2 dark:bg-[#101014]">
            <div className="flex min-w-0 items-center gap-2 text-[11.5px] text-foreground/85">
              <Search className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.8} />
              <span className="truncate font-medium">React 19 fade tokens</span>
            </div>
            <span
              className="text-shimmer shrink-0 text-[10px] font-medium"
              style={{ animationDuration: "2.6s" }}
            >
              Indexed
            </span>
          </div>

          {/* INNER RESULT CARDS — ONLY ACTIVE ROW LERPS FORWARD */}
          <div className="flex flex-col gap-1.5">
            {HITS.map((hit, idx) => {
              const isActive = idx === activeIdx;
              return (
                <motion.button
                  key={hit.id}
                  type="button"
                  onClick={() => handleSelect(idx)}
                  onMouseEnter={() => interactive && handleSelect(idx)}
                  animate={
                    isActive
                      ? { x: 4, y: -1, opacity: 1 }
                      : { x: 0, y: 0, opacity: 0.66 }
                  }
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  style={{
                    borderColor: isActive ? `${primaryColor}55` : undefined,
                  }}
                  className={cn(
                    "flex w-full items-start gap-2.5 rounded-[11px] border p-2.5 text-left transition-colors",
                    interactive ? "cursor-pointer" : "cursor-default",
                    isActive
                      ? "bg-white shadow-[0_8px_18px_-10px_rgba(15,23,42,0.12)] dark:border-transparent dark:bg-[#22222b] dark:shadow-none"
                      : "border-transparent bg-transparent hover:opacity-90"
                  )}
                >
                  <TechBadgeIcon tech={hit.tech} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11.5px] font-medium tracking-[-0.012em] text-foreground">
                        {hit.title}
                      </span>
                      <span
                        className="shrink-0 text-[9.5px] font-medium tabular-nums"
                        style={{ color: isActive ? primaryColor : undefined }}
                      >
                        {hit.score}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-[10.5px] leading-[1.45] text-muted-foreground">
                      {hit.snippet}
                    </p>
                    <div className="mt-1 text-[9.5px] text-muted-foreground/70">
                      Found in <span className="font-medium text-foreground/75">{hit.source}</span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
