"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { RollingDigit, WarmGridIcon } from "./parts";

export interface NotchIslandActivity {
  /** Change the id to replay the same activity */
  id: string | number;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  /** 0-100, adds a progress bar */
  progress?: number;
  tone?: "default" | "success";
}

export interface NotchIslandAction {
  label: string;
  icon?: ReactNode;
  href?: string;
  onClick?: () => void;
  primary?: boolean;
}

export interface NotchIslandProps {
  name?: string;
  role?: string;
  bio?: string;
  avatar?: string;
  status?: string;
  /** Text scrolling in the closed notch */
  marquee?: string;
  timeZone?: string;
  timeZoneLabel?: string;
  actions?: NotchIslandAction[];
  /** Set to morph the notch into a live activity, set back to null to dismiss */
  activity?: NotchIslandActivity | null;
  soundEnabled?: boolean;
  className?: string;
}

const SPRING = { type: "spring" as const, stiffness: 310, damping: 22, mass: 0.78 };

const DEFAULT_ACTIONS: NotchIslandAction[] = [
  { label: "Workflows", href: "https://fadeui.com/workflows" },
  { label: "Library", href: "https://fadeui.com/library", primary: true },
  { label: "Blocks", href: "https://fadeui.com/blocks" },
];

const STYLES = `
@keyframes fade-notch-marquee { to { transform: translate3d(-50%, 0, 0); } }
@keyframes fade-notch-shimmer { from { background-position: 200% 0; } to { background-position: -40% 0; } }
.fade-notch-marquee { animation: fade-notch-marquee 11s linear infinite; }
.fade-notch-shimmer {
  background: linear-gradient(90deg, rgba(255,255,255,.42) 0%, rgba(255,255,255,.5) 36%, #fff 50%, rgba(255,255,255,.5) 64%, rgba(255,255,255,.42) 100%);
  background-size: 240% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: fade-notch-shimmer 3.2s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .fade-notch-marquee, .fade-notch-shimmer { animation: none; }
}
`;

function useClock(timeZone: string) {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone,
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return time;
}

/**
 * MacBook-style notch that hangs from the top of its nearest positioned parent.
 * Hover (or tap) to expand it, pass `activity` to show a live activity.
 */
export function NotchIsland({
  name = "Fade UI",
  role = "React UI library",
  bio = "Production-ready React components, workflows and blocks that fade with precision. Clean TypeScript you own, added with the shadcn CLI or MCP.",
  avatar = "https://fadeui.com/images/fade-logo.svg",
  status = "Live",
  marquee = "Fade UI · Components, workflows & blocks",
  timeZone = "Asia/Kolkata",
  timeZoneLabel = "IST",
  actions = DEFAULT_ACTIONS,
  activity = null,
  soundEnabled = true,
  className,
}: NotchIslandProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const rootRef = useRef<HTMLDivElement>(null);
  const leaveTimer = useRef<number | undefined>(undefined);
  const [width, setWidth] = useState(800);
  const [expanded, setExpanded] = useState(false);
  const [typed, setTyped] = useState(0);
  const time = useClock(timeZone);

  // sized from the parent, not the window, so it also fits inside cards and frames
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  useEffect(() => {
    if (!expanded) {
      setTyped(0);
      return;
    }
    if (reduceMotion) {
      setTyped(bio.length);
      return;
    }
    let interval: number | undefined;
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        setTyped((n) => Math.min(bio.length, n + 1));
      }, 36);
    }, 140);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(interval);
    };
  }, [expanded, reduceMotion, bio]);

  const open = () => {
    window.clearTimeout(leaveTimer.current);
    if (!expanded && soundEnabled) playSound("morph");
    setExpanded(true);
  };
  const close = () => {
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setExpanded(false), 160);
  };

  const compact = width < 540;
  const mode = expanded ? "expanded" : activity ? "activity" : "idle";
  const hasProgress = activity?.progress !== undefined;

  const dims =
    mode === "expanded"
      ? { width: Math.min(380, width - 36), height: compact ? 236 : 222, radius: 26 }
      : mode === "activity"
        ? { width: Math.min(hasProgress ? 286 : 268, width - 44), height: hasProgress ? 64 : 58, radius: 20 }
        : { width: compact ? 168 : 252, height: compact ? 54 : 58, radius: 19 };

  const [hh = "00", mm = "00", ss = "00"] = time?.split(":") ?? [];
  const statusBadge = (
    <span className="inline-flex shrink-0 items-center gap-1.5">
      <WarmGridIcon reduceMotion={reduceMotion} />
      <span className="fade-notch-shimmer text-[11.5px] font-semibold leading-none tracking-[-0.02em]">
        {status}
      </span>
    </span>
  );

  return (
    <div
      ref={rootRef}
      className={cn("pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center", className)}
    >
      <style>{STYLES}</style>
      <motion.div
        initial={false}
        animate={{
          width: dims.width,
          height: dims.height,
          borderBottomLeftRadius: dims.radius,
          borderBottomRightRadius: dims.radius,
        }}
        transition={reduceMotion ? { duration: 0.01 } : SPRING}
        onPointerEnter={(e) => e.pointerType === "mouse" && open()}
        onPointerLeave={(e) => e.pointerType === "mouse" && close()}
        onPointerUp={(e) => {
          if (e.pointerType === "mouse") return;
          if (expanded) setExpanded(false);
          else open();
        }}
        className="pointer-events-auto relative cursor-pointer select-none bg-black text-white"
      >
        {/* concave shoulders where the notch meets the bezel */}
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden className="pointer-events-none absolute -left-[16px] top-0">
          <path d="M16.5 0H0C8.837 0 16 7.163 16 16H16.5V0Z" fill="#000" />
        </svg>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden className="pointer-events-none absolute -right-[16px] top-0">
          <path d="M-0.5 0H16C7.163 0 0 7.163 0 16H-0.5V0Z" fill="#000" />
        </svg>

        <div className="relative size-full overflow-hidden rounded-b-[inherit]">
          <AnimatePresence initial={false}>
            {mode === "idle" && (
              <motion.div
                key="idle"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.14 }}
                className="absolute inset-0 flex flex-col items-center justify-between px-3.5 pb-[8px] pt-[7px]"
              >
                <div className="flex w-full max-w-[216px] items-center justify-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={avatar} alt={name} className="size-[20px] shrink-0 rounded-full object-cover ring-1 ring-white/25" />
                  <div className="min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
                    <div className="fade-notch-marquee flex w-max items-center whitespace-nowrap text-[11px] font-medium tracking-[-0.01em] text-white/60">
                      <span className="pr-5">{marquee} ·</span>
                      <span className="pr-5" aria-hidden>
                        {marquee} ·
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex w-full max-w-[216px] items-center justify-center gap-2.5">
                  {statusBadge}
                  {!compact && time && (
                    <>
                      <span className="h-2.5 w-px shrink-0 bg-white/20" aria-hidden />
                      <span className="inline-flex shrink-0 items-center text-[9.5px] font-medium tabular-nums leading-none tracking-[-0.01em] text-white/50">
                        <span>
                          {hh}:{mm}:
                        </span>
                        <RollingDigit digit={ss[0] ?? "0"} reduceMotion={reduceMotion} />
                        <RollingDigit digit={ss[1] ?? "0"} reduceMotion={reduceMotion} />
                        <span className="ml-1 text-[8.5px] text-white/35">{timeZoneLabel}</span>
                      </span>
                    </>
                  )}
                </div>
              </motion.div>
            )}

            {mode === "activity" && activity && (
              <motion.div
                key={`activity-${activity.id}`}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="absolute inset-0 flex flex-col justify-center px-4 py-2"
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        "grid size-5 shrink-0 place-items-center overflow-hidden rounded-full [&>svg]:size-3",
                        activity.tone === "success" ? "bg-[#34C759]/20 text-[#34C759]" : "bg-white/10 text-white"
                      )}
                    >
                      {activity.icon ?? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={avatar} alt="" className="size-full object-cover" />
                      )}
                    </span>
                    <div className="min-w-0 leading-tight">
                      <div className="truncate text-[12px] font-medium">{activity.title}</div>
                      {activity.subtitle && (
                        <div className="truncate text-[10px] text-white/50">{activity.subtitle}</div>
                      )}
                    </div>
                  </div>
                  {hasProgress && (
                    <span
                      className={cn(
                        "shrink-0 text-[11px] font-semibold tabular-nums",
                        activity.tone === "success" ? "text-[#34C759]" : "text-white/75"
                      )}
                    >
                      {activity.progress}%
                    </span>
                  )}
                </div>
                {hasProgress && (
                  <div className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-white/15">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: (activity.progress ?? 0) / 100 }}
                      style={{ transformOrigin: "left" }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className={cn("h-full rounded-full", activity.tone === "success" ? "bg-[#34C759]" : "bg-white")}
                    />
                  </div>
                )}
              </motion.div>
            )}

            {mode === "expanded" && (
              <motion.div
                key="expanded"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, delay: 0.04 }}
                className="absolute inset-0 flex flex-col justify-between p-4 text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="shrink-0 rounded-[14px] border border-white/20 bg-white/[0.06] p-[2.5px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={avatar} alt={name} className="size-11 rounded-[11px] object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate text-[14.5px] font-semibold tracking-[-0.015em] text-white">{name}</h3>
                      {statusBadge}
                    </div>
                    <p className="mt-0.5 truncate text-[11.5px] text-white/50">{role}</p>
                  </div>
                </div>

                <p className="min-h-[56px] text-[12px] leading-[1.58] text-white/80">
                  {bio.slice(0, typed)}
                  {typed > 0 && typed < bio.length && (
                    <span className="ml-0.5 inline-block h-3 w-[1.5px] bg-white/70 align-middle" />
                  )}
                </p>

                <div
                  className="grid gap-2 border-t border-white/10 pt-2.5"
                  style={{ gridTemplateColumns: `repeat(${Math.max(1, actions.length)}, minmax(0, 1fr))` }}
                >
                  {actions.map((action) => (
                    <button
                      key={action.label}
                      type="button"
                      onPointerUp={(e) => e.stopPropagation()}
                      onClick={() => {
                        if (soundEnabled) playSound("tap");
                        action.onClick?.();
                        if (action.href) window.open(action.href, "_blank", "noopener,noreferrer");
                      }}
                      className={cn(
                        "inline-flex items-center justify-center gap-1.5 rounded-[10px] px-2 py-1.5 text-[11.5px] font-medium text-white transition-colors [&>svg]:size-3.5",
                        action.primary ? "bg-[#007AFF] hover:bg-[#0071EB]" : "bg-white/10 hover:bg-white/[0.18]"
                      )}
                    >
                      {action.icon}
                      <span className="truncate">{action.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

export default NotchIsland;
