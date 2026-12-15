"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, X } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface NotificationDismissCardProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  interactive?: boolean;
}

interface AlertRow {
  id: string;
  brand: "github" | "stripe" | "vercel";
  title: string;
  meta: string;
  time: string;
}

const INITIAL_ALERTS: AlertRow[] = [
  {
    id: "gh",
    brand: "github",
    title: "PR #418 merged to main",
    meta: "fade-ui · 14 files",
    time: "Just now",
  },
  {
    id: "st",
    brand: "stripe",
    title: "Payout #084 cleared",
    meta: "$28,450.00 · Mercury",
    time: "4m",
  },
  {
    id: "vc",
    brand: "vercel",
    title: "Production deployed",
    meta: "fadeui.com · 18ms",
    time: "9m",
  },
];

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

function BrandBadge({ brand }: { brand: AlertRow["brand"] }) {
  return (
    <span className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-[#f4f4f6] ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0">
      {brand === "github" ? (
        <svg viewBox="0 0 24 24" className="size-3.5 fill-foreground" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0112 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.26 10.26 0 0022 12.26C22 6.58 17.52 2 12 2Z" />
        </svg>
      ) : brand === "stripe" ? (
        <svg viewBox="0 0 24 24" className="size-3.5 fill-[#635BFF]" aria-hidden="true">
          <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-3 fill-foreground" aria-hidden="true">
          <path d="M12 3L22 20H2L12 3Z" />
        </svg>
      )}
    </span>
  );
}

export default function NotificationDismissCard({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  fadeEnabled = true,
  interactive = true,
}: NotificationDismissCardProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [alerts, setAlerts] = useState<AlertRow[]>(INITIAL_ALERTS);
  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const dismissAlert = (alert: AlertRow) => {
    if (!interactive) return;

    if (fadeEnabled) {
      const node = rowRefs.current.get(alert.id);
      if (node) {
        triggerPixelDispersion({
          element: node,
          label: alert.title,
          subtitle: alert.meta,
          direction: "up-right",
          durationScale: 0.9,
          maxParticles: 680,
        });
      }
      if (soundEnabled) playSound("morph");
    } else if (soundEnabled) {
      playSound("tick");
    }

    setAlerts((prev) => prev.filter((item) => item.id !== alert.id));
  };

  const restoreAll = () => {
    if (!interactive) return;
    setAlerts(INITIAL_ALERTS);
    if (soundEnabled) playSound("tick");
  };

  return (
    /* ANCHORED OUTER DOUBLE-BEZEL TRAY — REAL FADE DISPERSION ON DISMISS */
    <div
      className={cn(
        "relative mx-auto w-full max-w-[356px] rounded-[17px] bg-[#f4f4f6] p-[4px] font-sans ring-1 ring-black/[0.05] select-none dark:bg-[#0f0f12] dark:ring-0",
        className
      )}
    >
      <div className="flex items-center justify-between px-2.5 pt-1.5 pb-2">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-foreground/85">
          <span>Activity</span>
          <span className="rounded-[5px] bg-black/[0.05] px-1.5 py-[0.5px] text-[10px] text-muted-foreground tabular-nums dark:bg-white/[0.07]">
            {alerts.length}
          </span>
        </div>

        {alerts.length < INITIAL_ALERTS.length ? (
          <button
            type="button"
            onClick={restoreAll}
            className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <RotateCcw className="size-2.5" strokeWidth={2} />
            <span>Restore</span>
          </button>
        ) : (
          <span className="text-[10px] text-muted-foreground/75">
            Dismiss any row
          </span>
        )}
      </div>

      <div className="flex min-h-[168px] flex-col gap-1.5">
        <AnimatePresence initial={false}>
          {alerts.map((alert) => (
            <motion.div
              key={alert.id}
              ref={(el) => {
                if (el) rowRefs.current.set(alert.id, el);
                else rowRefs.current.delete(alert.id);
              }}
              layout
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                fadeEnabled
                  ? { opacity: 0, transition: { duration: 0.08 } }
                  : { opacity: 0, x: 14, transition: { duration: 0.22, ease: SILK_EASE } }
              }
              transition={{ duration: 0.24, ease: SILK_EASE }}
              className="group flex items-center justify-between gap-2.5 rounded-[12px] bg-white px-3 py-2.5 shadow-[0_2px_8px_-4px_rgba(15,23,42,0.08),0_1px_2px_rgba(15,23,42,0.03)] ring-1 ring-black/[0.045] dark:bg-[#141416] dark:shadow-none dark:ring-0"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <BrandBadge brand={alert.brand} />
                <div className="min-w-0">
                  <div className="truncate text-[11.5px] font-medium tracking-[-0.012em] text-foreground">
                    {alert.title}
                  </div>
                  <div className="truncate text-[10px] text-muted-foreground tabular-nums">
                    {alert.meta}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <span className="text-[10px] text-muted-foreground/70 tabular-nums">
                  {alert.time}
                </span>
                <button
                  type="button"
                  aria-label={`Dismiss ${alert.title}`}
                  onClick={() => dismissAlert(alert)}
                  className={cn(
                    "grid size-5 place-items-center rounded-[5px] text-muted-foreground/60 transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]",
                    interactive ? "cursor-pointer" : "cursor-default"
                  )}
                >
                  <X className="size-3" strokeWidth={2} />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {alerts.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center rounded-[12px] bg-white/70 py-6 text-center dark:bg-[#141416]">
            <span className="text-[11.5px] font-medium text-foreground">
              Inbox clear
            </span>
            <button
              type="button"
              onClick={restoreAll}
              className="mt-1.5 inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-black/[0.05] px-2.5 py-1 text-[10.5px] font-medium text-foreground transition-colors hover:bg-black/[0.08] dark:bg-white/[0.08]"
            >
              <RotateCcw className="size-3" strokeWidth={1.8} />
              <span>Restore alerts</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
