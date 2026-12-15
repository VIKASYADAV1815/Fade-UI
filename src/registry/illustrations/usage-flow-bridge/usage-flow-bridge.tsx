"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandMark } from "@/components/ui/BrandMark";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface UsageFlowBridgeProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

type ProviderId = "vercel" | "supabase" | "stripe";

interface ProviderSpec {
  id: ProviderId;
  label: string;
  metricA: string;
  metricB: string;
  amount: string;
  color: string;
  path: string;
}

const PROVIDERS: ProviderSpec[] = [
  {
    id: "vercel",
    label: "Vercel",
    metricA: "1.2M edge req",
    metricB: "84 GB transfer",
    amount: "$48.00",
    color: "#18181b",
    path: "M 62 0 L 62 22 Q 62 34 74 34 L 166 34 Q 176 34 176 44 L 176 54",
  },
  {
    id: "supabase",
    label: "Supabase",
    metricA: "18 GB Postgres",
    metricB: "14.2k MAU",
    amount: "$34.80",
    color: "#10b981",
    path: "M 180 0 L 180 54",
  },
  {
    id: "stripe",
    label: "Stripe",
    metricA: "412 payouts",
    metricB: "99.98% hooks",
    amount: "$60.00",
    color: "#635bff",
    path: "M 298 0 L 298 22 Q 298 34 286 34 L 194 34 Q 184 34 184 44 L 184 54",
  },
];

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

function ProviderMark({ id }: { id: ProviderId }) {
  return (
    <span className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-[#f4f4f6] ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0">
      {id === "vercel" ? (
        <svg viewBox="0 0 24 24" className="size-3 fill-foreground" aria-hidden="true">
          <path d="M12 3L22 20H2L12 3Z" />
        </svg>
      ) : id === "supabase" ? (
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" aria-hidden="true">
          <path
            d="M13.35 21.39c-.52.66-1.58.3-1.6-.55l-.18-8.28h8.34c1.51 0 2.35 1.74 1.41 2.93l-7.97 5.9Z"
            fill="#3ECF8E"
          />
          <path
            d="M13.35 21.39c-.52.66-1.58.3-1.6-.55l-.18-8.28h8.34c1.51 0 2.35 1.74 1.41 2.93l-7.97 5.9Z"
            fill="url(#sb-shade)"
            fillOpacity="0.22"
          />
          <path
            d="M10.65 2.61c.52-.66 1.58-.3 1.6.55l.1 8.28H4.09c-1.51 0-2.35-1.74-1.41-2.93l7.97-5.9Z"
            fill="#3ECF8E"
          />
          <defs>
            <linearGradient id="sb-shade" x1="12" y1="12.5" x2="18.5" y2="17" gradientUnits="userSpaceOnUse">
              <stop stopColor="#000000" />
              <stop offset="1" stopColor="#000000" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-3.5 fill-[#635BFF]" aria-hidden="true">
          <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z" />
        </svg>
      )}
    </span>
  );
}

export default function UsageFlowBridge({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: UsageFlowBridgeProps) {
  const uid = useId().replace(/:/g, "");
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [activeIdx, setActiveIdx] = useState(1);
  const [hovered, setHovered] = useState(false);

  const active = PROVIDERS[activeIdx];

  const handleSelect = (idx: number) => {
    if (!interactive) return;
    if (idx !== activeIdx) {
      setActiveIdx(idx);
      if (soundEnabled) playSound("tick");
    }
  };

  return (
    /* ANCHORED OUTER CANVAS — ONLY INNER CARDS & SVG FILAMENTS ANIMATE */
    <div
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseLeave={() => interactive && setHovered(false)}
      className={cn(
        "relative mx-auto w-[360px] max-w-full py-1 font-sans select-none",
        className
      )}
    >
      {/* TOP ROW: 3 MINIATURE PROVIDER USAGE CARDS */}
      <div className="relative z-10 grid grid-cols-3 gap-2.5 px-1">
        {PROVIDERS.map((prov, idx) => {
          const isActive = idx === activeIdx;
          return (
            <motion.button
              key={prov.id}
              type="button"
              onClick={() => handleSelect(idx)}
              onMouseEnter={() => interactive && handleSelect(idx)}
              animate={isActive ? { y: -3 } : { y: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className={cn(
                "flex flex-col rounded-[11px] bg-white p-2.5 text-left transition-shadow dark:bg-[#141416]",
                interactive ? "cursor-pointer" : "cursor-default",
                isActive
                  ? "shadow-[0_10px_22px_-10px_rgba(15,23,42,0.16),0_1px_3px_rgba(15,23,42,0.05)] ring-1 ring-black/[0.08] dark:shadow-[0_14px_26px_-12px_rgba(0,0,0,0.75)] dark:ring-0"
                  : "shadow-[0_2px_6px_-2px_rgba(15,23,42,0.06)] ring-1 ring-black/[0.05] opacity-85 hover:opacity-100 dark:shadow-none dark:ring-0"
              )}
            >
              <div className="flex items-center justify-between gap-1.5">
                <ProviderMark id={prov.id} />
                <span className="truncate text-[10.5px] font-medium text-foreground">
                  {prov.label}
                </span>
              </div>

              <div className="mt-1.5 space-y-0.5 text-[9px] leading-[1.35] font-normal tabular-nums">
                <div
                  className={cn(
                    "truncate transition-colors duration-200",
                    isActive
                      ? "font-medium text-foreground/90"
                      : "text-muted-foreground/75"
                  )}
                >
                  {prov.metricA}
                </div>
                <div className="truncate text-muted-foreground/60">
                  {prov.metricB}
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between text-[9.5px] font-medium tabular-nums">
                <span
                  style={{ color: isActive ? primaryColor : undefined }}
                  className={isActive ? "" : "text-muted-foreground"}
                >
                  {prov.amount}
                </span>
                {isActive && (
                  <span className="text-shimmer text-[8.5px] font-medium">
                    Sync
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* CONVERGING ORTHOGONAL SVG RAILS + TRAVELING SIGNAL FILAMENT */}
      <div className="relative h-[108px] w-full">
        <svg
          viewBox="0 0 360 108"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          fill="none"
          aria-hidden="true"
        >
          {/* Resting subtle orthogonal tracks */}
          {PROVIDERS.map((prov) => (
            <path
              key={prov.id}
              d={prov.path}
              className="stroke-foreground/[0.11] dark:stroke-white/[0.1]"
              strokeWidth={1.1}
              strokeLinecap="round"
            />
          ))}
          {/* Output trunk from hub down to invoice */}
          <path
            d="M 180 72 L 180 108"
            className="stroke-foreground/[0.11] dark:stroke-white/[0.1]"
            strokeWidth={1.1}
            strokeLinecap="round"
          />

          {/* Active rail highlight + traveling accent light filament */}
          <path
            d={active.path}
            stroke={primaryColor}
            strokeOpacity={0.28}
            strokeWidth={1.35}
            strokeLinecap="round"
          />
          {interactive && (
            <motion.path
              key={`pulse-${active.id}-${uid}`}
              d={active.path}
              stroke={primaryColor}
              strokeWidth={2}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="0.24 0.76"
              initial={{ strokeDashoffset: 1, opacity: 0 }}
              animate={{
                strokeDashoffset: [1, -0.24],
                opacity: [0, 0.95, 0.95, 0],
              }}
              transition={{
                duration: 1.45,
                repeat: Infinity,
                repeatDelay: 0.45,
                ease: SILK_EASE,
              }}
            />
          )}

          {/* Output filament from hub to bottom sheet */}
          {interactive && (
            <motion.path
              key={`out-${active.id}-${uid}`}
              d="M 180 72 L 180 108"
              stroke={primaryColor}
              strokeWidth={2}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="0.45 0.55"
              initial={{ strokeDashoffset: 1, opacity: 0 }}
              animate={{
                strokeDashoffset: [1, -0.45],
                opacity: [0, 0.9, 0],
              }}
              transition={{
                duration: 0.9,
                delay: 0.55,
                repeat: Infinity,
                repeatDelay: 1.0,
                ease: SILK_EASE,
              }}
            />
          )}
        </svg>

        {/* CENTERED MACHINED HUB NODE WITH FADE UI BRAND MARK */}
        <motion.div
          animate={{ scale: hovered ? 1.06 : 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 24 }}
          className="absolute top-[36px] left-1/2 z-10 grid size-9 -translate-x-1/2 place-items-center rounded-full bg-[#18181d] text-white shadow-[0_8px_20px_-6px_rgba(15,23,42,0.35)] ring-4 ring-[#f4f4f6] dark:bg-[#23232c] dark:ring-[#0b0b0d]"
        >
          <BrandMark size="sm" className="text-white" />
        </motion.div>
      </div>

      {/* BOTTOM CONSOLIDATED RECEIPT CARD */}
      <div className="relative z-10 mx-auto w-[178px] rounded-[12px] bg-white px-3.5 py-2.5 shadow-[0_10px_24px_-12px_rgba(15,23,42,0.14),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-none dark:ring-0">
        <div className="flex items-center justify-between">
          <span className="text-[9.5px] font-medium tracking-[0.03em] text-muted-foreground uppercase">
            Rollup
          </span>
          <span className="rounded-[4px] bg-[#e11d48] px-1 py-[0.5px] text-[7.5px] font-medium text-white">
            PDF
          </span>
        </div>

        <div className="mt-1 text-[16px] font-medium tracking-[-0.028em] text-foreground tabular-nums">
          $142.80
        </div>

        <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={active.id}
              initial={{ opacity: 0, y: 2, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -2, filter: "blur(2px)" }}
              transition={{ duration: 0.18, ease: SILK_EASE }}
              className="truncate"
            >
              + {active.label}
            </motion.span>
          </AnimatePresence>
          <span className="tabular-nums opacity-75">{active.amount}</span>
        </div>
      </div>
    </div>
  );
}
