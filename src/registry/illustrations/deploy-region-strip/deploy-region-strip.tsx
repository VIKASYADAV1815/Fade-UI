"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface DeployRegionStripProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

interface RegionTile {
  id: string;
  code: string;
  city: string;
  ms: string;
  uptime: string;
}

const REGIONS: RegionTile[] = [
  { id: "iad", code: "IAD1", city: "US East", ms: "12ms", uptime: "99.99%" },
  { id: "fra", code: "FRA1", city: "Frankfurt", ms: "18ms", uptime: "99.98%" },
  { id: "bom", code: "BOM1", city: "Mumbai", ms: "24ms", uptime: "99.99%" },
];

export default function DeployRegionStrip({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: DeployRegionStripProps) {
  const uid = useId();
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [activeIdx, setActiveIdx] = useState(0);

  const handleSelect = (idx: number) => {
    if (!interactive || idx === activeIdx) return;
    setActiveIdx(idx);
    if (soundEnabled) playSound("tick");
  };

  return (
    /* LOW-PROFILE HORIZONTAL 3-REGION DOUBLE-BEZEL STRIP */
    <div
      className={cn(
        "relative mx-auto w-full max-w-[368px] rounded-[16px] bg-[#f4f4f6] p-[4px] font-sans ring-1 ring-black/[0.05] select-none dark:bg-[#0f0f12] dark:ring-0",
        className
      )}
    >
      <div className="grid grid-cols-3 gap-1">
        {REGIONS.map((region, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={region.id}
              type="button"
              onClick={() => handleSelect(idx)}
              onMouseEnter={() => interactive && handleSelect(idx)}
              className={cn(
                "relative flex flex-col rounded-[12px] px-3 py-2.5 text-left transition-colors",
                interactive ? "cursor-pointer" : "cursor-default"
              )}
            >
              {active && (
                <motion.span
                  layoutId={`${uid}-region-card`}
                  transition={{ type: "spring", stiffness: 460, damping: 34 }}
                  className="pointer-events-none absolute inset-0 rounded-[12px] bg-white shadow-[0_6px_16px_-8px_rgba(15,23,42,0.12),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.05] dark:bg-[#141416] dark:shadow-none dark:ring-0"
                />
              )}

              <div className="relative z-10 flex items-center justify-between gap-1">
                <span className="text-[10px] font-medium text-muted-foreground tabular-nums">
                  {region.code}
                </span>
                <span
                  className="size-1.5 rounded-full transition-colors duration-200"
                  style={{
                    backgroundColor: active ? "#10b981" : "rgba(115,115,115,0.35)",
                  }}
                />
              </div>

              <div
                className={cn(
                  "relative z-10 mt-1.5 text-[12px] font-medium tracking-[-0.014em] transition-colors",
                  active ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {region.city}
              </div>

              <div className="relative z-10 mt-1 flex items-baseline justify-between gap-1 text-[10.5px] tabular-nums">
                <span
                  className="font-medium"
                  style={{ color: active ? primaryColor : undefined }}
                >
                  {region.ms}
                </span>
                <span className="text-[9.5px] text-muted-foreground/70">
                  {region.uptime}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
