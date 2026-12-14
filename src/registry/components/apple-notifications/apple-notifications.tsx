"use client";


import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Check, ChevronUp, Plus, RotateCcw } from "lucide-react";
import { triggerPixelCoalescence, triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { AppleNotificationItem, AppleNotificationStackProps } from "./types";
import { SILK_EASE, INSTAGRAM_STACK_CHILDREN, INITIAL_NOTIFICATIONS, LIVE_PING_POOL } from "./constants";
import { NotificationCard } from "./parts";

export type { AppleNotificationItem } from "./types";
export type { AppleNotificationStackProps } from "./types";

/* ==========================================================================
   MAIN APPLE NOTIFICATION STACK COMPONENT
   ========================================================================== */

export function AppleNotificationStack({
  className,
  soundEnabled = true,
}: AppleNotificationStackProps) {
  const [items, setItems] = useState<AppleNotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [groupChildren, setGroupChildren] = useState<AppleNotificationItem[]>(
    INSTAGRAM_STACK_CHILDREN
  );
  const [isGroupExpanded, setIsGroupExpanded] = useState(false);
  const [pingCursor, setPingCursor] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const toastRef = useRef<number | null>(null);
  const cardNodesRef = useRef<Map<string, HTMLElement>>(new Map());
  const freshPingIdRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (toastRef.current) window.clearTimeout(toastRef.current);
    };
  }, []);

  const flashToast = (msg: string) => {
    setToast(msg);
    if (toastRef.current) window.clearTimeout(toastRef.current);
    toastRef.current = window.setTimeout(() => setToast(null), 1800);
  };

  const handleAction = (
    id: string,
    action: "delete" | "archive",
    el?: HTMLElement | null
  ) => {
    const target =
      items.find((i) => i.id === id) ?? groupChildren.find((c) => c.id === id);
    const node = el ?? cardNodesRef.current.get(id);
    if (node && target) {
      triggerPixelDispersion({
        element: node,
        label: target.title,
        subtitle: target.subtitle,
        direction: action === "archive" ? "right" : "up-right",
        durationScale: 0.92,
        maxParticles: 920,
      });
    }
    if (soundEnabled) playSound(action === "delete" ? "morph" : "tick");
    setItems((prev) => prev.filter((item) => item.id !== id));
    setGroupChildren((prev) => prev.filter((item) => item.id !== id));
    flashToast(action === "delete" ? "Dissolved notification" : "Archived");
  };

  const toggleGroup = () => {
    if (soundEnabled) playSound("tick");
    setIsGroupExpanded((prev) => !prev);
  };

  const handleSimulatePing = () => {
    if (soundEnabled) playSound("tap");
    const sample = LIVE_PING_POOL[pingCursor % LIVE_PING_POOL.length];
    setPingCursor((c) => c + 1);
    const freshId = `ping-${Date.now()}`;
    freshPingIdRef.current = freshId;
    const fresh: AppleNotificationItem = {
      ...sample,
      id: freshId,
      time: "now",
    };
    setItems((prev) => [fresh, ...prev]);
    flashToast(`New from ${sample.title}`);
  };

  useEffect(() => {
    const pid = freshPingIdRef.current;
    if (!pid) return;
    freshPingIdRef.current = null;
    const raf = window.requestAnimationFrame(() => {
      const node = cardNodesRef.current.get(pid);
      const target = items.find((i) => i.id === pid);
      if (node && target) {
        triggerPixelCoalescence({
          element: node,
          label: target.title,
          subtitle: target.subtitle,
          intensity: "subtle",
          maxParticles: 460,
        });
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [items]);

  const handleReset = () => {
    if (soundEnabled) playSound("tick");
    setItems(INITIAL_NOTIFICATIONS);
    setGroupChildren(INSTAGRAM_STACK_CHILDREN);
    setIsGroupExpanded(false);
    flashToast("Restored notifications");
  };

  // Build visible flat list respecting group collapse/expand
  const visibleItems: AppleNotificationItem[] = [];
  for (const item of items) {
    visibleItems.push(item);
    if (item.groupId === "ig-group" && isGroupExpanded) {
      visibleItems.push(...groupChildren);
    }
  }

  const totalUnread =
    items.filter((i) => i.unread).length +
    (items.some((i) => i.groupId === "ig-group")
      ? groupChildren.filter((c) => c.unread).length
      : 0);

  return (
    <div
      className={cn(
        "relative mx-auto flex h-[430px] w-full max-w-[380px] flex-col font-sans",
        className
      )}
    >
      {/* Anchored Top iOS Header — Stays Rock-Steady When Ping Adds Items Below */}
      <div className="mb-3 flex shrink-0 items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2.5">
          <div className="grid size-8 place-items-center rounded-[10px] border border-black/[0.07] bg-white text-foreground shadow-[0_1px_3px_rgba(15,23,42,0.06)] dark:border-transparent dark:bg-[#1c1c22]">
            <Bell className="size-4" strokeWidth={1.85} />
          </div>
          <div>
            <h3 className="text-[14px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
              Notifications
            </h3>
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {totalUnread > 0 ? `${totalUnread} unread` : "All caught up"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleSimulatePing}
            title="Simulate incoming notification"
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-black/[0.08] bg-white px-2.5 text-[11px] font-medium text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition-colors hover:bg-[#fafafa] active:scale-[0.97] dark:border-transparent dark:bg-[#1c1c22] dark:hover:bg-[#24242c]"
          >
            <Plus className="size-3" strokeWidth={2.2} />
            <span>Ping</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            title="Reset notifications"
            aria-label="Reset notifications"
            className="grid size-7 cursor-pointer place-items-center rounded-full border border-black/[0.08] bg-white text-muted-foreground shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition-colors hover:bg-[#fafafa] hover:text-foreground active:scale-[0.97] dark:border-transparent dark:bg-[#1c1c22] dark:hover:bg-[#24242c]"
          >
            <RotateCcw className="size-3.5" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* Expanded Stack Collapse Pill */}
      <AnimatePresence>
        {isGroupExpanded &&
          items.some((i) => i.groupId === "ig-group") &&
          groupChildren.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: "auto", marginBottom: 8 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.22, ease: SILK_EASE }}
              className="flex shrink-0 items-center justify-between overflow-hidden px-1"
            >
              <span className="text-[11px] font-medium text-muted-foreground">
                Instagram
              </span>
              <button
                type="button"
                onClick={toggleGroup}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-black/[0.06] px-2.5 py-0.5 text-[10.5px] font-medium text-foreground/85 transition-colors hover:bg-black/[0.1] dark:bg-white/[0.1] dark:hover:bg-white/[0.16]"
              >
                <ChevronUp className="size-3" />
                <span>Show less</span>
              </button>
            </motion.div>
          )}
      </AnimatePresence>

      {/* Free-floating notification stack */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-0.5 pb-12 pt-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <AnimatePresence initial={false}>
          {visibleItems.map((item) => {
            const isParent = item.groupId === "ig-group" && !item.isGroupChild;
            return (
              <NotificationCard
                key={item.id}
                item={item}
                stackRemaining={isParent ? groupChildren.length : 0}
                isGroupExpanded={isGroupExpanded}
                onAction={handleAction}
                onToggleGroup={isParent ? toggleGroup : undefined}
                onRegister={(el) => {
                  if (el) cardNodesRef.current.set(item.id, el);
                  else cardNodesRef.current.delete(item.id);
                }}
              />
            );
          })}
        </AnimatePresence>

        {visibleItems.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, filter: "blur(4px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.3, ease: SILK_EASE }}
            className="flex flex-col items-center justify-center py-14 text-center"
          >
            <div className="mb-3 grid size-12 place-items-center rounded-full border border-emerald-500/20 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
              <Check className="size-5" strokeWidth={2.4} />
            </div>
            <p className="text-[13.5px] font-medium text-foreground">
              All caught up
            </p>
            <p className="mt-0.5 text-[11.5px] text-muted-foreground">
              No new notifications right now.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3 text-[11px] font-medium text-foreground shadow-2xs transition-colors hover:bg-[#fafafa] dark:border-white/[0.1] dark:bg-[#1c1c22]"
            >
              <RotateCcw className="size-3" />
              <span>Restore stack</span>
            </button>
          </motion.div>
        )}
      </div>

      {/* Quiet Gesture Hint / Action Toast */}
      <div className="mt-1 flex h-5 shrink-0 items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          {toast ? (
            <motion.span
              key={toast}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              className="text-[10.5px] font-medium text-foreground/75"
            >
              {toast}
            </motion.span>
          ) : (
            <motion.span
              key="gesture-hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-[10.5px] text-muted-foreground/65"
            >
              Tap stack to expand · Swipe left or right to dismiss
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default AppleNotificationStack;
