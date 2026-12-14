"use client";

import { useRef } from "react";
import { motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { Archive, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AppKind, AppleNotificationItem } from "./types";
import { APPLE_SPRING, SILK_EASE } from "./constants";
import { InstagramIcon, WhatsAppIcon, GmailIcon, AppleCalendarIcon, MessagesIcon } from "./icons";

export function AppSquircle({ app }: { app: AppKind }) {
  return (
    <div className="size-10 shrink-0 overflow-hidden rounded-[11px] shadow-[0_2px_8px_rgba(15,23,42,0.14)] ring-1 ring-black/[0.06] dark:ring-white/[0.1]">
      {app === "instagram" && <InstagramIcon />}
      {app === "whatsapp" && <WhatsAppIcon />}
      {app === "gmail" && <GmailIcon />}
      {app === "calendar" && <AppleCalendarIcon />}
      {app === "messages" && <MessagesIcon />}
    </div>
  );
}

/* ==========================================================================
   SWIPEABLE iOS GLASS NOTIFICATION ROW
   ========================================================================== */

export function NotificationCard({
  item,
  stackRemaining,
  isGroupExpanded,
  onAction,
  onToggleGroup,
  onRegister,
}: {
  item: AppleNotificationItem;
  stackRemaining: number;
  isGroupExpanded: boolean;
  onAction: (id: string, action: "delete" | "archive", el?: HTMLElement | null) => void;
  onToggleGroup?: () => void;
  onRegister?: (el: HTMLElement | null) => void;
}) {
  const pillRef = useRef<HTMLDivElement | null>(null);
  const x = useMotionValue(0);
  const archiveOpacity = useTransform(x, [22, 82], [0, 1]);
  const deleteOpacity = useTransform(x, [-22, -82], [0, 1]);
  const archiveScale = useTransform(x, [22, 92], [0.85, 1]);
  const deleteScale = useTransform(x, [-22, -92], [0.85, 1]);
  const backdropBg = useTransform(
    x,
    [-110, -25, 0, 25, 110],
    [
      "rgba(239, 68, 68, 0.16)",
      "rgba(239, 68, 68, 0.04)",
      "rgba(0, 0, 0, 0)",
      "rgba(37, 99, 235, 0.04)",
      "rgba(37, 99, 235, 0.16)",
    ]
  );

  const isCollapsedStack = stackRemaining > 0 && !isGroupExpanded;

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -86 || info.velocity.x < -520) {
      onAction(item.id, "delete", pillRef.current);
    } else if (info.offset.x > 86 || info.velocity.x > 520) {
      onAction(item.id, "archive", pillRef.current);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -12, scale: 0.94, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      exit={{
        opacity: 0,
        height: 0,
        marginBottom: 0,
        transition: {
          opacity: { duration: 0.04 },
          height: { duration: 0.34, delay: 0.22, ease: SILK_EASE },
          marginBottom: { duration: 0.34, delay: 0.22, ease: SILK_EASE },
        },
      }}
      transition={APPLE_SPRING}
      className={cn(
        "relative w-full",
        isCollapsedStack ? "mb-4" : "mb-2"
      )}
    >
      {/* iOS Peeking Stacked Depth Cards (Collapsed Group Only) */}
      {isCollapsedStack && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 -bottom-[6px] h-full rounded-[18px] border border-black/[0.06] bg-white/70 shadow-[0_4px_14px_-6px_rgba(15,23,42,0.1)] backdrop-blur-xl transition-transform duration-300 dark:border-transparent dark:bg-[#1a1a20]/70"
          />
          {stackRemaining > 1 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 -bottom-[11px] h-full rounded-[18px] border border-black/[0.05] bg-white/45 backdrop-blur-lg transition-transform duration-300 dark:border-transparent dark:bg-[#1a1a20]/45"
            />
          )}
        </>
      )}

      {/* Elastic Swipe Action Underlay */}
      {!isCollapsedStack && (
        <motion.div
          style={{ backgroundColor: backdropBg }}
          className="pointer-events-none absolute inset-0 flex items-center justify-between rounded-[18px] px-4"
        >
          <motion.div
            style={{ opacity: archiveOpacity, scale: archiveScale }}
            className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#2563eb] dark:text-[#60a5fa]"
          >
            <Archive className="size-3.5" strokeWidth={2} />
            <span>Archive</span>
          </motion.div>
          <motion.div
            style={{ opacity: deleteOpacity, scale: deleteScale }}
            className="flex items-center gap-1.5 text-[11.5px] font-medium text-rose-600 dark:text-rose-400"
          >
            <span>Clear</span>
            <Trash2 className="size-3.5" strokeWidth={2} />
          </motion.div>
        </motion.div>
      )}

      {/* Frosted Apple Glass Foreground Pill */}
      <motion.div
        ref={(el) => {
          pillRef.current = el;
          onRegister?.(el);
        }}
        drag={isCollapsedStack ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.45}
        onDragEnd={handleDragEnd}
        onClick={isCollapsedStack ? onToggleGroup : undefined}
        style={{ x }}
        whileTap={{ scale: 0.985 }}
        className={cn(
          "relative z-10 flex items-center gap-3 rounded-[18px] border border-black/[0.075] bg-white/88 px-3.5 py-3 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08),0_1px_2px_rgba(15,23,42,0.04)] backdrop-blur-2xl select-none dark:border-transparent dark:bg-[#1c1c22]/95 dark:shadow-[0_6px_20px_-6px_rgba(0,0,0,0.65)]",
          isCollapsedStack
            ? "cursor-pointer"
            : "cursor-grab active:cursor-grabbing"
        )}
      >
        <div className="relative shrink-0">
          <AppSquircle app={item.app} />
          {isCollapsedStack && (
            <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#ff3b30] px-1 text-[9.5px] font-semibold leading-none text-white ring-2 ring-white tabular-nums dark:ring-[#1c1c22]">
              {stackRemaining + 1}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <h4 className="truncate text-[13px] font-semibold tracking-[-0.015em] text-foreground">
                {item.title}
              </h4>
              {isCollapsedStack && (
                <span className="shrink-0 rounded-full bg-black/[0.055] px-1.5 py-[1px] text-[9.5px] font-medium text-muted-foreground tabular-nums dark:bg-white/[0.09]">
                  +{stackRemaining}
                </span>
              )}
              {!isCollapsedStack && item.unread && (
                <span className="size-1.5 shrink-0 rounded-full bg-[#2563eb]" />
              )}
            </div>
            <span className="shrink-0 text-[10.5px] font-normal text-muted-foreground/75 tabular-nums">
              {item.time}
            </span>
          </div>
          <p className="mt-0.5 truncate text-[12px] leading-snug text-muted-foreground">
            {item.subtitle}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
