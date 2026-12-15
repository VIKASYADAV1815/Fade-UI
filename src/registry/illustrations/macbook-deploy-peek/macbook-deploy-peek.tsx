"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface MacbookDeployPeekProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

type ViewTab = "overview" | "deploys" | "edge";

const TABS: {
  id: ViewTab;
  label: string;
  metric: string;
  delta: string;
  sub: string;
  bars: number[];
}[] = [
  {
    id: "overview",
    label: "Overview",
    metric: "99.98%",
    delta: "+0.12%",
    sub: "Global availability · 30d",
    bars: [38, 52, 46, 68, 62, 84, 78, 94],
  },
  {
    id: "deploys",
    label: "Deploys",
    metric: "1.4s",
    delta: "-320ms",
    sub: "Production build · v2.4.1",
    bars: [64, 58, 72, 54, 48, 42, 36, 30],
  },
  {
    id: "edge",
    label: "Edge",
    metric: "18ms",
    delta: "38 PoPs",
    sub: "Median TTFB · Global",
    bars: [44, 48, 56, 60, 74, 70, 86, 92],
  },
];

export default function MacbookDeployPeek({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: MacbookDeployPeekProps) {
  const uid = useId();
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [tab, setTab] = useState<ViewTab>("overview");

  const active = TABS.find((t) => t.id === tab) ?? TABS[0];

  const selectTab = (next: ViewTab) => {
    if (!interactive || next === tab) return;
    setTab(next);
    if (soundEnabled) playSound("tick");
  };

  return (
    /* CROPPED MINIMAL DESKTOP DEVICE CORNER PEEK WITH 2-AXIS BOTTOM & RIGHT FEATHER FADE */
    <div
      className={cn(
        "relative mx-auto w-[364px] max-w-full pt-2 pl-2 font-sans select-none",
        className
      )}
    >
      {/* 2-AXIS FEATHER MASK SO DEVICE DISSOLVES ORGANICALLY ON BOTTOM & RIGHT */}
      <div
        className="relative"
        style={{
          maskImage:
            "linear-gradient(to bottom, #000 0%, #000 66%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, #000 0%, #000 66%, transparent 100%)",
        }}
      >
        <div
          style={{
            maskImage:
              "linear-gradient(to right, #000 0%, #000 78%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, #000 0%, #000 78%, transparent 100%)",
          }}
        >
          {/* OUTER MACHINED CHASSIS BEZEL */}
          <div className="rounded-tl-[18px] rounded-tr-[14px] bg-[#eceef2] pt-[5px] pr-0 pb-0 pl-[5px] ring-1 ring-black/[0.07] dark:bg-[#0f0f12] dark:ring-0">
            {/* INNER DESKTOP SCREEN (#141416 DARK) */}
            <div className="overflow-hidden rounded-tl-[13px] rounded-tr-[10px] bg-white ring-1 ring-black/[0.05] dark:bg-[#141416] dark:ring-0">
              {/* WINDOW CHROME BAR */}
              <div className="flex items-center justify-between border-b border-black/[0.055] px-3.5 py-2.5 dark:border-white/[0.06]">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-black/[0.12] dark:bg-white/[0.14]" />
                  <span className="size-2 rounded-full bg-black/[0.12] dark:bg-white/[0.14]" />
                  <span className="size-2 rounded-full bg-black/[0.12] dark:bg-white/[0.14]" />
                </div>

                <div className="rounded-[6px] bg-[#f4f4f6] px-2.5 py-[2px] text-[9.5px] font-medium text-muted-foreground dark:bg-[#1e1e24]">
                  app.fadeui.com
                </div>

                <span className="w-8" aria-hidden="true" />
              </div>

              {/* SPLIT APP VIEWPORT: QUIET SIDEBAR + LIVE CONTENT */}
              <div className="grid grid-cols-[104px_minmax(0,1fr)]">
                {/* LEFT SIDEBAR NAV */}
                <div className="flex flex-col gap-0.5 border-r border-black/[0.05] p-2.5 dark:border-white/[0.05]">
                  {TABS.map((item) => {
                    const isSelected = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectTab(item.id)}
                        className={cn(
                          "relative rounded-[7px] px-2 py-1.5 text-left text-[10.5px] transition-colors",
                          interactive ? "cursor-pointer" : "cursor-default",
                          isSelected
                            ? "font-medium text-foreground"
                            : "font-normal text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId={`${uid}-device-tab`}
                            transition={{ type: "spring", stiffness: 440, damping: 34 }}
                            className="pointer-events-none absolute inset-0 rounded-[7px] bg-[#f4f4f6] dark:bg-[#23232c]"
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* RIGHT MAIN CANVAS */}
                <div className="p-3.5 pb-7">
                  <div className="flex items-baseline justify-between gap-2">
                    <motion.span
                      key={active.id}
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18 }}
                      className="text-[20px] font-medium leading-none tracking-[-0.03em] text-foreground tabular-nums"
                    >
                      {active.metric}
                    </motion.span>
                    <span
                      className="rounded-[5px] px-1.5 py-[1px] text-[9.5px] font-medium tabular-nums"
                      style={{
                        backgroundColor: `${primaryColor}16`,
                        color: primaryColor,
                      }}
                    >
                      {active.delta}
                    </span>
                  </div>

                  <div className="mt-1 text-[10px] text-muted-foreground">
                    {active.sub}
                  </div>

                  {/* CLEAN MICRO METRIC BARS */}
                  <div className="mt-3.5 flex h-[54px] items-end gap-1.5">
                    {active.bars.map((val, idx) => {
                      const isPeak = idx === active.bars.length - 1;
                      return (
                        <motion.span
                          key={idx}
                          animate={{ height: `${val}%` }}
                          transition={{ type: "spring", stiffness: 320, damping: 28 }}
                          style={{
                            backgroundColor: isPeak ? primaryColor : undefined,
                          }}
                          className={cn(
                            "flex-1 rounded-t-[4px]",
                            !isPeak && "bg-black/[0.08] dark:bg-white/[0.1]"
                          )}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
