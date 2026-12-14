"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "framer-motion";
import {
  Archive,
  Bell,
  Check,
  ChevronUp,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  triggerPixelCoalescence,
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const APPLE_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

type AppKind = "instagram" | "whatsapp" | "gmail" | "calendar" | "messages";

export interface AppleNotificationItem {
  id: string;
  app: AppKind;
  title: string;
  subtitle: string;
  time: string;
  unread?: boolean;
  groupId?: string;
  isGroupChild?: boolean;
}

export interface AppleNotificationStackProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
}

/* ==========================================================================
   CRISP BRAND SQUIRCLE ICONS (Unique SVG IDs per instance — Zero Collisions)
   ========================================================================== */

function InstagramIcon() {
  const uid = useId();
  return (
    <svg viewBox="0 0 132 132" className="size-full" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-a`} cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect width="132" height="132" rx="30" fill={`url(#${uid}-a)`} />
      <rect
        x="26"
        y="26"
        width="80"
        height="80"
        rx="22"
        fill="none"
        stroke="#fff"
        strokeWidth="9.5"
      />
      <circle
        cx="66"
        cy="66"
        r="19"
        fill="none"
        stroke="#fff"
        strokeWidth="9.5"
      />
      <circle cx="91.5" cy="40.5" r="5.5" fill="#fff" />
    </svg>
  );
}

function WhatsAppIcon() {
  const uid = useId();
  return (
    <svg viewBox="0 0 512 512" className="size-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-wa`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#5ef778" />
          <stop offset="100%" stopColor="#22b638" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="116" fill={`url(#${uid}-wa)`} />
      <path
        fill="#fff"
        fillRule="evenodd"
        d="M379.56 131.67A172.4 172.4 0 0 0 256.67 80.73C161 80.73 83.05 158.64 83.05 254.42a173.47 173.47 0 0 0 23.05 86.66l-24.52 89.53 91.56-24a173.23 173.23 0 0 0 83.53 21.5h.07c95.63 0 173.6-77.93 173.64-173.71a172.6 172.6 0 0 0-50.78-122.73ZM256.74 400.1a144.15 144.15 0 0 1-73.45-20.09l-5.26-3.13-54.58 14.31 14.56-53.19-3.42-5.45a144.37 144.37 0 0 1-22.13-77.12c0-79.67 64.84-144.5 144.55-144.5s144.5 64.84 144.54 144.52-64.82 144.53-144.81 144.65Zm79.31-108.31c-4.34-2.17-25.69-12.67-29.68-14.12s-6.87-2.17-9.76 2.17c-2.9 4.34-11.22 14.12-13.75 17s-5.06 3.25-9.4 1.09-18.35-6.77-34.95-21.57c-13-11.6-21.77-25.92-24.31-30.26s-.27-6.69 1.9-8.85c2-1.94 4.34-5.06 6.51-7.59s3.08-4.16 4.52-7.05.72-5.42-.36-7.59-9.76-23.51-13.38-32.18c-3.52-8.45-7.1-7.31-9.76-7.44s-5.43-.13-8.32-.13-7.6 1.09-11.57 5.42-15.19 14.83-15.19 36.16 15.55 42 17.72 44.85 30.6 46.73 74.15 65.52c30.29 13.07 36.46 10.45 43.14 9.81s21.71-8.85 24.79-17.39 3.08-15.91 2.17-17.39c-.91-1.48-3.26-2.31-7.6-4.48Z"
      />
    </svg>
  );
}

function GmailIcon() {
  return (
    <div className="flex size-full items-center justify-center bg-white p-2">
      <svg viewBox="0 0 122.88 92.12" className="size-full" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M8.36 92.12h19.54V44.67L0 23.76v60.08C0 88.42 3.78 92.12 8.36 92.12z"
        />
        <path
          fill="#34A853"
          d="M94.97 92.12h19.54c4.67 0 8.36-3.78 8.36-8.36v-60L94.97 44.67V92.12z"
        />
        <path
          fill="#FBBC04"
          d="M94.97 8.4v36.27l27.91-20.91V12.58c0-10.37-11.82-16.25-20.11-10.05L94.97 8.4z"
        />
        <polygon
          fill="#EA4335"
          points="27.9 44.67 27.9 8.4 61.44 33.57 94.97 8.4 94.97 44.67 61.44 69.76 27.9 44.67"
        />
        <path
          fill="#C5221F"
          d="M0 12.58v11.18l27.91 20.91V8.4l-7.8-5.87C11.82-3.66 0 2.29 0 12.58z"
        />
      </svg>
    </div>
  );
}

function AppleCalendarIcon() {
  const now = new Date();
  const month = now.toLocaleDateString("en-US", { month: "short" });
  const day = now.getDate();
  return (
    <div className="flex size-full flex-col overflow-hidden bg-white">
      <div className="bg-[#ff3b30] py-[2px] text-center text-[7px] font-semibold uppercase tracking-[0.06em] text-white">
        {month}
      </div>
      <div className="flex flex-1 items-center justify-center text-[15px] font-semibold leading-none tracking-[-0.03em] text-neutral-900 tabular-nums">
        {day}
      </div>
    </div>
  );
}

function MessagesIcon() {
  const uid = useId();
  return (
    <svg viewBox="0 0 100 100" className="size-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-msg`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#66f77b" />
          <stop offset="100%" stopColor="#26c43e" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="22" fill={`url(#${uid}-msg)`} />
      <path
        fill="#fff"
        d="M50 23c-17.6 0-31.8 11.4-31.8 25.5 0 7.7 4.3 14.6 11.1 19.3-.8 4.4-2.8 8.3-5.2 10.6 5.9-.5 11.7-2.6 15.8-5.5 3.1.8 6.5 1.2 10.1 1.2 17.6 0 31.8-11.4 31.8-25.6C81.8 34.4 67.6 23 50 23z"
      />
    </svg>
  );
}

function AppSquircle({ app }: { app: AppKind }) {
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
   INITIAL DATA & LIVE PING POOL
   ========================================================================== */

const INSTAGRAM_STACK_CHILDREN: AppleNotificationItem[] = [
  {
    id: "ig-c1",
    app: "instagram",
    title: "karan",
    subtitle: "Liked your design reel",
    time: "4m ago",
    unread: true,
    groupId: "ig-group",
    isGroupChild: true,
  },
  {
    id: "ig-c2",
    app: "instagram",
    title: "parivesh",
    subtitle: 'Commented: "Super crisp motion!"',
    time: "9m ago",
    unread: true,
    groupId: "ig-group",
    isGroupChild: true,
  },
  {
    id: "ig-c3",
    app: "instagram",
    title: "ekansh",
    subtitle: "Started following you",
    time: "18m ago",
    unread: true,
    groupId: "ig-group",
    isGroupChild: true,
  },
];

const INITIAL_NOTIFICATIONS: AppleNotificationItem[] = [
  {
    id: "ig-parent",
    app: "instagram",
    title: "Instagram",
    subtitle: "Sarah, Mike and 3 others liked your story",
    time: "2m ago",
    unread: true,
    groupId: "ig-group",
  },
  {
    id: "wa-1",
    app: "whatsapp",
    title: "WhatsApp",
    subtitle: "Mom: Are you coming for dinner tonight?",
    time: "14m ago",
    unread: true,
  },
  {
    id: "mail-1",
    app: "gmail",
    title: "Mail",
    subtitle: "Stripe: Payout #1042 settled to bank",
    time: "1h ago",
  },
  {
    id: "cal-1",
    app: "calendar",
    title: "Calendar",
    subtitle: "Design Review starts in 20 minutes",
    time: "11:30 AM",
  },
];

const LIVE_PING_POOL: Omit<AppleNotificationItem, "id" | "time">[] = [
  {
    app: "messages",
    title: "Messages",
    subtitle: "Rohan: Shipping v2.4 tonight — ready?",
    unread: true,
  },
  {
    app: "gmail",
    title: "Mail",
    subtitle: "Linear: 3 issues assigned to you",
    unread: true,
  },
  {
    app: "whatsapp",
    title: "WhatsApp",
    subtitle: "Design Crew: New prototype link shared",
    unread: true,
  },
  {
    app: "calendar",
    title: "Calendar",
    subtitle: "Investor demo moved to 4:00 PM",
    unread: true,
  },
];

/* ==========================================================================
   SWIPEABLE iOS GLASS NOTIFICATION ROW
   ========================================================================== */

function NotificationCard({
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

      {/* Free-Floating Notification Stack Stream with Silky Bottom Alpha Fade */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-0.5 pb-12 pt-0.5 [mask-image:linear-gradient(to_bottom,black_0%,black_78%,transparent_100%)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
