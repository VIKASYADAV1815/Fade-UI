"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface PaginatedCatalogItem {
  id: string;
  name: string;
  category: string;
  price: string;
}

export interface PrecisionPaginationProps {
  items?: PaginatedCatalogItem[];
  pageSize?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_CATALOG: PaginatedCatalogItem[] = [
  { id: "c1", name: "Aero Runner 01", category: "Footwear", price: "$185" },
  { id: "c2", name: "Obsidian Daypack", category: "Bags", price: "$210" },
  { id: "c3", name: "Desk Valet Tray", category: "Objects", price: "$75" },
  { id: "c4", name: "Studio Court Low", category: "Footwear", price: "$220" },
  { id: "c5", name: "Weekender Duffel", category: "Bags", price: "$320" },
  { id: "c6", name: "Ceramic Pour-Over", category: "Objects", price: "$92" },
  { id: "c7", name: "Merino Knit Crew", category: "Apparel", price: "$165" },
  { id: "c8", name: "Crossbody Sling", category: "Bags", price: "$135" },
  { id: "c9", name: "Brushed Pen Stand", category: "Objects", price: "$58" },
  { id: "c10", name: "All-Weather Trail", category: "Footwear", price: "$245" },
  { id: "c11", name: "Canvas Studio Tote", category: "Bags", price: "$95" },
  { id: "c12", name: "Stoneware Mug Set", category: "Objects", price: "$64" },
  { id: "c13", name: "Linen Overshirt", category: "Apparel", price: "$150" },
  { id: "c14", name: "Leather Card Folio", category: "Objects", price: "$85" },
  { id: "c15", name: "Suede Mule Slip", category: "Footwear", price: "$175" },
  { id: "c16", name: "Heavyweight Tee", category: "Apparel", price: "$68" },
  { id: "c17", name: "Laptop Folio 14", category: "Bags", price: "$128" },
  { id: "c18", name: "Glass Water Carafe", category: "Objects", price: "$72" },
];

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

function RollingPageNumber({ value }: { value: number }) {
  const str = String(Math.max(1, value)).padStart(2, "0");
  return (
    <span className="inline-flex items-baseline tabular-nums">
      {str.split("").map((ch, idx) => {
        const d = Number(ch);
        return (
          <span
            key={`pg-${idx}`}
            className="relative inline-block h-[1.15em] w-[0.62em] overflow-hidden align-top"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
            }}
          >
            <motion.span
              aria-hidden="true"
              animate={{ y: `${-d * 10}%` }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              className="flex flex-col items-center leading-[1.15em]"
            >
              {DIGITS.map((n) => (
                <span key={n} className="block h-[1.15em]">
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

export function PrecisionPagination({
  items = DEFAULT_CATALOG,
  pageSize = 3,
  defaultPage = 1,
  onPageChange,
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  className,
}: PrecisionPaginationProps) {
  const prefersReduced = useReducedMotion();
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const [page, setPage] = useState(
    Math.min(totalPages, Math.max(1, defaultPage))
  );

  const listWrapRef = useRef<HTMLDivElement | null>(null);

  const goToPage = (next: number) => {
    if (compact) return;
    const clamped = Math.max(1, Math.min(totalPages, next));
    if (clamped === page) return;

    // Signature in-place Fade pixel dispersion on outgoing page rows (no sideways slide!)
    if (fadeEnabled && !prefersReduced && listWrapRef.current) {
      triggerPixelDispersion({
        element: listWrapRef.current,
        label: `Page ${page}`,
        direction: "up",
        intensity: "subtle",
        durationScale: 0.72,
        maxParticles: 520,
      });
    }

    setPage(clamped);
    if (soundEnabled) playSound("tick");
    onPageChange?.(clamped);
  };

  const startIdx = (page - 1) * pageSize;
  const pageItems = items.slice(startIdx, startIdx + pageSize);
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div
      className={cn(
        "relative mx-auto flex w-full flex-col gap-3.5 font-sans select-none",
        compact ? "max-w-[356px]" : "max-w-[446px]",
        className
      )}
    >
      {/* Double-Boxed Architectural SaaS Catalog Sheet */}
      <div className="rounded-[18px] bg-[#f4f4f6] p-[5px] ring-1 ring-black/[0.06] dark:bg-[#0e0e12] dark:ring-0">
        <div className="overflow-hidden rounded-[13px] bg-white ring-1 ring-black/[0.045] dark:bg-[#16161d] dark:ring-0">
          <div className="flex items-center justify-between border-b border-black/[0.05] px-4 py-2.5 text-[11px] dark:border-[#22222c]">
            <span className="font-semibold tracking-[-0.014em] text-zinc-900 dark:text-zinc-100">
              Catalog
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums text-zinc-400 dark:text-zinc-500">
              <span>Page</span>
              <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                <RollingPageNumber value={page} />
              </span>
              <span>/</span>
              <span>{String(totalPages).padStart(2, "0")}</span>
            </span>
          </div>

          {/* Pure In-Place Fade Dispersion + Coalescence Rows (Zero Sideways Slide) */}
          <div ref={listWrapRef} className="relative min-h-[144px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={page}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.08 } }}
                transition={{ duration: 0.22, ease: SILK_EASE }}
                className="divide-y divide-black/[0.045] dark:divide-[#22222c]"
              >
                {pageItems.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, filter: "blur(5px)", scale: 0.99 }
                    }
                    animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                    transition={{
                      duration: 0.26,
                      delay: prefersReduced ? 0 : idx * 0.035,
                      ease: SILK_EASE,
                    }}
                    className="flex h-[48px] items-center justify-between px-4 transition-colors hover:bg-zinc-50/80 dark:hover:bg-[#1b1b24]"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[12.5px] font-medium text-zinc-900 dark:text-zinc-100">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
                        {item.category}
                      </div>
                    </div>
                    <span className="text-[12.5px] font-medium tabular-nums text-zinc-700 dark:text-zinc-300">
                      {item.price}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Geometric Minimal Shadcn Pagination Bar (Non-Capsule) */}
      <nav
        aria-label="Pagination"
        className="flex items-center justify-between gap-2 px-0.5"
      >
        <span className="hidden text-[11px] tabular-nums text-zinc-400 sm:inline dark:text-zinc-500">
          {startIdx + 1}–{Math.min(items.length, startIdx + pageSize)} of{" "}
          {items.length}
        </span>

        <div className="mx-auto inline-flex items-center gap-0.5 rounded-[10px] bg-[#f4f4f6] p-[3px] ring-1 ring-black/[0.06] sm:mx-0 dark:bg-[#14141c] dark:ring-0">
          <button
            type="button"
            aria-label="Previous page"
            disabled={page <= 1 || compact}
            onClick={() => goToPage(page - 1)}
            className="grid size-7 cursor-pointer place-items-center rounded-[7px] text-zinc-600 transition-colors hover:bg-white hover:text-zinc-900 disabled:pointer-events-none disabled:opacity-35 dark:text-zinc-300 dark:hover:bg-[#242431] dark:hover:text-white"
          >
            <ChevronLeft className="size-3.5" strokeWidth={2} />
          </button>

          {pages.map((num) => {
            const active = num === page;
            return (
              <button
                key={num}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => goToPage(num)}
                className={cn(
                  "relative grid size-7 place-items-center rounded-[7px] text-[11.5px] font-medium tabular-nums transition-colors",
                  !compact && "cursor-pointer",
                  active
                    ? "text-zinc-950 dark:text-white"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="precision-pagination-active"
                    transition={{
                      type: "spring",
                      stiffness: 440,
                      damping: 32,
                    }}
                    className="absolute inset-0 rounded-[7px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08)] dark:bg-[#272736]"
                  />
                )}
                <span className="relative z-10">{num}</span>
              </button>
            );
          })}

          <button
            type="button"
            aria-label="Next page"
            disabled={page >= totalPages || compact}
            onClick={() => goToPage(page + 1)}
            className="grid size-7 cursor-pointer place-items-center rounded-[7px] text-zinc-600 transition-colors hover:bg-white hover:text-zinc-900 disabled:pointer-events-none disabled:opacity-35 dark:text-zinc-300 dark:hover:bg-[#242431] dark:hover:text-white"
          >
            <ChevronRight className="size-3.5" strokeWidth={2} />
          </button>
        </div>
      </nav>
    </div>
  );
}

export default PrecisionPagination;
