import type { AppleNotificationItem } from "./types";

export const APPLE_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

export const SILK_EASE = [0.22, 1, 0.36, 1] as const;

/* ==========================================================================
   INITIAL DATA & LIVE PING POOL
   ========================================================================== */

export const INSTAGRAM_STACK_CHILDREN: AppleNotificationItem[] = [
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

export const INITIAL_NOTIFICATIONS: AppleNotificationItem[] = [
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

export const LIVE_PING_POOL: Omit<AppleNotificationItem, "id" | "time">[] = [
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
