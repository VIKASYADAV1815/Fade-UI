"use client";

import { useId, type ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };

export type EdgeTone = "good" | "bad" | "info" | "muted";

const TONE_MAP: Record<EdgeTone, string> = {
  good: "bg-emerald-500/[0.1] text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400",
  bad: "bg-rose-500/[0.1] text-rose-600 dark:bg-rose-500/[0.16] dark:text-rose-400",
  info: "bg-blue-500/[0.1] text-blue-600 dark:bg-blue-500/[0.18] dark:text-blue-400",
  muted: "bg-black/[0.05] text-black/55 dark:bg-white/[0.07] dark:text-white/55",
};

export function EdgeBadge({
  tone = "muted",
  children,
  className,
}: {
  tone?: EdgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[9.5px] font-medium tabular-nums",
        TONE_MAP[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function EdgeSegmented<T extends string>({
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
                layoutId={`eseg-${uid}`}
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

function AreaTrend({ values, color }: { values: number[]; color: string }) {
  const id = useId().replace(/:/g, "");
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const span = Math.max(1e-6, Math.max(...values) - min);
  const pts = values.map(
    (v, i) => [(i / (values.length - 1)) * 200, 34 - ((v - min) / span) * 28] as const
  );
  const line = pts
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
  return (
    <svg viewBox="0 0 200 40" preserveAspectRatio="none" className="h-10 w-full" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.26" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L 200 40 L 0 40 Z`} fill={`url(#${id})`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function EdgeHeroKpi({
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
  badgeTone: EdgeTone;
  values: number[];
  color: string;
  innerRef?: (el: HTMLDivElement | null) => void;
  className?: string;
}) {
  return (
    <div
      ref={innerRef}
      className={cn(
        "flex flex-col justify-between rounded-[11px] bg-[#fafafa] p-3.5 dark:bg-[#171720]",
        className
      )}
    >
      <div>
        <div className="text-[10.5px] font-medium text-black/45 dark:text-white/45">{label}</div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-2 tabular-nums">
          <span className="text-[30px] font-medium leading-none tracking-[-0.035em] text-[#141416] dark:text-[#f6f6f9]">
            {value}
          </span>
          <EdgeBadge tone={badgeTone}>{badge}</EdgeBadge>
        </div>
      </div>
      <div className="mt-3">
        <AreaTrend values={values} color={color} />
      </div>
    </div>
  );
}

export function EdgeMiniKpi({
  label,
  value,
  caption,
  captionTone = "muted",
  meter,
  innerRef,
}: {
  label: string;
  value: string;
  caption: string;
  captionTone?: EdgeTone;
  meter?: { pct: number; color: string };
  innerRef?: (el: HTMLDivElement | null) => void;
}) {
  const captionColor: Record<EdgeTone, string> = {
    good: "text-emerald-600 dark:text-emerald-400",
    bad: "text-rose-600 dark:text-rose-400",
    info: "text-blue-600 dark:text-blue-400",
    muted: "text-black/45 dark:text-white/45",
  };
  return (
    <div
      ref={innerRef}
      className="flex flex-col justify-between rounded-[11px] bg-[#fafafa] p-3.5 dark:bg-[#171720]"
    >
      <div>
        <div className="truncate text-[10.5px] font-medium text-black/45 dark:text-white/45">
          {label}
        </div>
        <div className="mt-1.5 text-[22px] font-medium leading-none tracking-[-0.03em] tabular-nums text-[#141416] dark:text-[#f6f6f9]">
          {value}
        </div>
      </div>
      <div className="mt-3">
        {meter && (
          <div className="mb-2 h-[4px] overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.09]">
            <motion.div
              animate={{ width: `${Math.max(3, Math.min(100, meter.pct))}%` }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{ backgroundColor: meter.color }}
              className="h-full rounded-full"
            />
          </div>
        )}
        <div className={cn("truncate text-[10px] font-medium", captionColor[captionTone])}>
          {caption}
        </div>
      </div>
    </div>
  );
}

/** Concentric double-bezel panel matching Fade UI Soft-Dock craft */
export function EdgePanel({
  title,
  subtitle,
  actions,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "flex flex-col rounded-[13px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
        <div className="min-w-0">
          <h3 className="truncate text-[11.5px] font-medium text-[#141416] dark:text-[#f4f4f7]">
            {title}
          </h3>
          {subtitle && (
            <p className="truncate text-[10px] text-black/45 dark:text-white/45">{subtitle}</p>
          )}
        </div>
        {actions}
      </div>
      <div className="flex-1 rounded-[10px] bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1a1a25] dark:shadow-none">
        {children}
      </div>
    </section>
  );
}
