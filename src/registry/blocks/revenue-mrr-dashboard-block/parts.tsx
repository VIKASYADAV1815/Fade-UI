"use client";

import { useId, type ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };

export const usd = (n: number) => `${n < 0 ? "−" : ""}$${Math.abs(Math.round(n)).toLocaleString("en-US")}`;
export const compactK = (k: number) => `$${k >= 100 ? Math.round(k) : k.toFixed(1)}K`;

export type Tone = "good" | "bad" | "info" | "muted";

const TONE: Record<Tone, string> = {
  good: "bg-emerald-500/[0.1] text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400",
  bad: "bg-rose-500/[0.1] text-rose-600 dark:bg-rose-500/[0.16] dark:text-rose-400",
  info: "bg-blue-500/[0.1] text-blue-600 dark:bg-blue-500/[0.18] dark:text-blue-400",
  muted: "bg-black/[0.05] text-black/55 dark:bg-white/[0.07] dark:text-white/55",
};

export function Badge({ tone = "muted", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[9.5px] font-medium tabular-nums",
        TONE[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/** Pill switcher with a gliding thumb */
export function Segmented<T extends string>({
  items,
  value,
  onChange,
  uppercase = false,
}: {
  items: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  uppercase?: boolean;
}) {
  const uid = useId();
  return (
    <div className="inline-flex items-center gap-0.5 rounded-[9px] bg-black/[0.045] p-[3px] dark:bg-[#1a1a24]">
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              "relative cursor-pointer rounded-[6.5px] px-2.5 py-1 text-[10.5px] font-medium tabular-nums transition-colors",
              uppercase && "uppercase",
              active
                ? "text-[#141416] dark:text-[#f4f4f7]"
                : "text-black/50 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
            )}
          >
            {active && (
              <motion.span
                layoutId={`seg-${uid}`}
                transition={SPRING_PILL}
                className="absolute inset-0 rounded-[6.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252534] dark:shadow-none"
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Sparkline({ values, color }: { values: number[]; color: string }) {
  if (values.length < 2) return <span className="h-5 w-12 shrink-0" />;
  const min = Math.min(...values);
  const span = Math.max(1e-6, Math.max(...values) - min);
  const d = values
    .map((v, i) => {
      const x = 1 + (i / (values.length - 1)) * 42;
      const y = 14 - ((v - min) / span) * 12;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox="0 0 44 16" className="h-5 w-12 shrink-0" aria-hidden="true">
      <path d={d} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Per-digit rolling odometer with feathered top/bottom mist fade */
export function RollingUsdText({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center leading-none tabular-nums">
      {value.split("").map((char, idx) => {
        const isDigit = char >= "0" && char <= "9";
        if (!isDigit) {
          return (
            <span
              key={`s-${idx}-${char}`}
              className="inline-flex h-[1.28em] shrink-0 items-center justify-center leading-none"
            >
              {char === " " ? "\u00A0" : char}
            </span>
          );
        }
        const digit = Number(char);
        return (
          <span
            key={`d-${idx}`}
            className="relative inline-block h-[1.28em] w-[0.6em] shrink-0 overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, black 28%, black 72%, rgba(0,0,0,0.45) 86%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, black 28%, black 72%, rgba(0,0,0,0.45) 86%, transparent 100%)",
            }}
          >
            <motion.span
              animate={{ y: `${-digit * 10}%` }}
              transition={{ type: "spring", stiffness: 230, damping: 28, mass: 0.8 }}
              className="absolute inset-x-0 top-0 flex flex-col"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <span
                  key={n}
                  className="flex h-[1.28em] shrink-0 items-center justify-center leading-none"
                >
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

/** Wide area sparkline that fills its container */
function AreaSpark({ values, color }: { values: number[]; color: string }) {
  const id = useId().replace(/:/g, "");
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const span = Math.max(1e-6, Math.max(...values) - min);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * 200, 30 - ((v - min) / span) * 24] as const);
  const line = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return (
    <svg viewBox="0 0 200 34" preserveAspectRatio="none" className="h-7 w-full" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L 200 34 L 0 34 Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Large lead card: double-bezel elevated tile with big rolling number and wide trend */
export function HeroKpi({
  label,
  value,
  badge,
  badgeTone,
  values,
  color,
  innerRef,
  className,
}: {
  label: string;
  value: string;
  badge: string;
  badgeTone: Tone;
  values: number[];
  color: string;
  innerRef?: (el: HTMLDivElement | null) => void;
  className?: string;
}) {
  return (
    <div
      ref={innerRef}
      className={cn(
        "rounded-[13px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]",
        className
      )}
    >
      <div className="flex h-full flex-col justify-between rounded-[10px] bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1a1a25] dark:shadow-none">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[10px] font-medium text-black/45 dark:text-white/45">{label}</span>
          <Badge tone={badgeTone}>{badge}</Badge>
        </div>
        <div className="mt-1 flex items-end justify-between gap-3">
          <span className="text-[25px] font-medium leading-none tracking-[-0.035em] tabular-nums text-[#141416] dark:text-[#f6f6f9]">
            <RollingUsdText value={value} />
          </span>
          <div className="w-[106px] shrink-0">
            <AreaSpark values={values} color={color} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Compact KPI card: double-bezel tray with pill status, crisp numeral, sparkline/meter */
export function MiniKpi({
  label,
  value,
  caption,
  captionTone = "muted",
  badge,
  badgeTone = "muted",
  sparkValues,
  sparkColor = "#2563eb",
  meter,
  innerRef,
}: {
  label: string;
  value: string;
  caption: string;
  captionTone?: Tone;
  badge?: string;
  badgeTone?: Tone;
  sparkValues?: number[];
  sparkColor?: string;
  meter?: { pct: number; color: string };
  innerRef?: (el: HTMLDivElement | null) => void;
}) {
  const captionColor: Record<Tone, string> = {
    good: "text-emerald-600 dark:text-emerald-400",
    bad: "text-rose-600 dark:text-rose-400",
    info: "text-blue-600 dark:text-blue-400",
    muted: "text-black/45 dark:text-white/45",
  };
  return (
    <div
      ref={innerRef}
      className="rounded-[13px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]"
    >
      <div className="flex h-full flex-col justify-between rounded-[10px] bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1a1a25] dark:shadow-none">
        <div className="flex items-center justify-between gap-1.5">
          <span className="truncate text-[10px] font-medium text-black/45 dark:text-white/45">{label}</span>
          {badge && <Badge tone={badgeTone}>{badge}</Badge>}
        </div>
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="text-[20px] font-medium leading-none tracking-[-0.03em] tabular-nums text-[#141416] dark:text-[#f6f6f9]">
            <RollingUsdText value={value} />
          </span>
          {sparkValues && sparkValues.length > 1 && (
            <Sparkline values={sparkValues} color={sparkColor} />
          )}
        </div>
        <div className="mt-1.5">
          {meter && (
            <div className="mb-1 h-[3.5px] overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.09]">
              <motion.div
                animate={{ width: `${Math.max(3, Math.min(100, meter.pct))}%` }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                style={{ backgroundColor: meter.color }}
                className="h-full rounded-full"
              />
            </div>
          )}
          <div className={cn("truncate text-[9.5px] font-medium", captionColor[captionTone])}>{caption}</div>
        </div>
      </div>
    </div>
  );
}

/** Concentric double-bezel card used for every dashboard section */
export function Panel({
  title,
  subtitle,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("flex min-h-0 flex-col rounded-[13px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]", className)}>
      <div className="flex shrink-0 items-center justify-between gap-2 px-3 py-1.5">
        <div className="min-w-0">
          <h3 className="truncate text-[11px] font-medium text-[#141416] dark:text-[#f4f4f7]">{title}</h3>
          {subtitle && <p className="truncate text-[9.5px] text-black/45 dark:text-white/45">{subtitle}</p>}
        </div>
        {actions}
      </div>
      <div className={cn("min-h-0 flex-1 rounded-[10px] bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1a1a25] dark:shadow-none", bodyClassName)}>
        {children}
      </div>
    </section>
  );
}

export function Initials({ name, color }: { name: string; color: string }) {
  const letters = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <span
      className="grid size-7 shrink-0 place-items-center rounded-[8px] text-[10px] font-semibold"
      style={{ backgroundColor: `${color}1f`, color }}
    >
      {letters}
    </span>
  );
}
