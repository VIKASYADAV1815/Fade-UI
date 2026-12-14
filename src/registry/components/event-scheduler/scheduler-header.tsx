"use client";

import { useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  Plus,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { SchedulerView } from "./types";

type SchedulerHeaderProps = {
  headerLabel: string;
  eventCount: number;
  view: SchedulerView;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onNavigate: (direction: "prev" | "next") => void;
  onToday: () => void;
  onSwitchView: (view: SchedulerView) => void;
  onCreateNew: () => void;
  onDownload: () => void;
};

export function SchedulerHeader({
  headerLabel,
  eventCount,
  view,
  searchQuery,
  onSearchChange,
  onNavigate,
  onToday,
  onSwitchView,
  onCreateNew,
  onDownload,
}: SchedulerHeaderProps) {
  const switchId = useId();
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const openSearch = () => {
    setSearchOpen(true);
    window.setTimeout(() => searchInputRef.current?.focus(), 60);
  };

  const closeSearch = () => {
    onSearchChange("");
    setSearchOpen(false);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-1.5">
      {/* Left: Clean Monochrome Title + Muted Count */}
      <div className="flex items-center gap-2">
        <span className="grid size-6 shrink-0 place-items-center rounded-[7px] border border-black/[0.06] bg-white text-muted-foreground shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-white/[0.08] dark:bg-[#1a1a21]">
          <Calendar className="size-3.5" strokeWidth={1.75} />
        </span>
        <div className="flex items-baseline gap-2">
          <h3 className="text-[13px] font-medium tracking-[-0.02em] text-foreground tabular-nums">
            {headerLabel}
          </h3>
          <span className="hidden text-[11px] text-muted-foreground/70 tabular-nums @md:inline">
            {eventCount} events
          </span>
        </div>
      </div>

      {/* Right: Responsive Compact Controls */}
      <div className="flex flex-wrap items-center gap-1.5">
        {/* Morphing Inline Search */}
        <AnimatePresence mode="wait" initial={false}>
          {searchOpen ? (
            <motion.div
              key="search-input"
              initial={{ width: 28, opacity: 0 }}
              animate={{ width: 136, opacity: 1 }}
              exit={{ width: 28, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-6.5 items-center gap-1.5 overflow-hidden rounded-[7px] border border-black/[0.09] bg-white px-2 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-white/[0.1] dark:bg-[#191920]"
            >
              <Search className="size-3 shrink-0 text-muted-foreground/70" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") closeSearch();
                }}
                placeholder="Search..."
                className="w-full bg-transparent text-[11px] text-foreground outline-none placeholder:text-muted-foreground/55"
              />
              <button
                type="button"
                aria-label="Clear search"
                onClick={closeSearch}
                className="shrink-0 cursor-pointer text-muted-foreground/65 hover:text-foreground"
              >
                <X className="size-3" />
              </button>
            </motion.div>
          ) : (
            <motion.button
              key="search-btn"
              type="button"
              title="Search events"
              aria-label="Search events"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={openSearch}
              className="grid size-6.5 cursor-pointer place-items-center rounded-[7px] border border-black/[0.065] bg-white text-muted-foreground shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:text-foreground dark:border-white/[0.08] dark:bg-[#191920]"
            >
              <Search className="size-3.5" strokeWidth={1.75} />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Quiet Date Stepper */}
        <div className="inline-flex h-6.5 items-center rounded-[7px] border border-black/[0.065] bg-white p-0.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-white/[0.08] dark:bg-[#191920]">
          <button
            type="button"
            aria-label="Previous"
            onClick={() => onNavigate("prev")}
            className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.08]"
          >
            <ChevronLeft className="size-3" strokeWidth={1.9} />
          </button>
          <button
            type="button"
            onClick={onToday}
            className="h-5 cursor-pointer rounded-[5px] px-1.5 text-[10.5px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.08]"
          >
            Today
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={() => onNavigate("next")}
            className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.08]"
          >
            <ChevronRight className="size-3" strokeWidth={1.9} />
          </button>
        </div>

        {/* Gliding View Switcher */}
        <div className="relative flex h-6.5 items-center rounded-[7px] border border-black/[0.06] bg-black/[0.035] p-0.5 dark:border-white/[0.07] dark:bg-white/[0.05]">
          {(["month", "week", "day"] as const).map((v) => {
            const active = view === v;
            return (
              <button
                key={v}
                type="button"
                onClick={() => onSwitchView(v)}
                className={cn(
                  "relative h-5 cursor-pointer rounded-[5px] px-2 text-[10.5px] font-medium capitalize transition-colors",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`${switchId}-view`}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="pointer-events-none absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.07)] dark:bg-[#25252e]"
                  />
                )}
                <span className="relative z-10">{v}</span>
              </button>
            );
          })}
        </div>

        {/* Quick + New */}
        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-[7px] bg-foreground px-2 text-[10.5px] font-medium text-background shadow-[0_1px_2px_rgba(15,23,42,0.1)] transition-opacity hover:opacity-90 active:translate-y-[0.5px]"
        >
          <Plus className="size-3" strokeWidth={2.2} />
          <span className="hidden @sm:inline">New</span>
        </button>

        {/* Export CSV */}
        <button
          type="button"
          title="Export CSV"
          aria-label="Export CSV"
          onClick={onDownload}
          className="hidden size-6.5 cursor-pointer place-items-center rounded-[7px] border border-black/[0.065] bg-white text-muted-foreground shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:text-foreground @sm:grid dark:border-white/[0.08] dark:bg-[#191920]"
        >
          <Download className="size-3" strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}
