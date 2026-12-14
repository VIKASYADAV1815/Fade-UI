import type { CalendarTrackId } from "./types";

export const TRACK_SURFACE_CLASSES: Record<
  CalendarTrackId,
  {
    card: string;
    selected: string;
    time: string;
    meta: string;
    pill: string;
    ring: string;
  }
> = {
  product: {
    card: "bg-gradient-to-b from-[#f4f8ff] to-[#ebf2ff]/90 shadow-[0_1px_2px_rgba(15,23,42,0.045),inset_0_1px_0_rgba(255,255,255,0.85)] ring-1 ring-[#2563eb]/[0.13] hover:from-[#edf4ff] hover:to-[#e3ecff] hover:shadow-[0_3px_10px_-4px_rgba(37,99,235,0.18)] dark:bg-none dark:bg-[#182033] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:ring-0 dark:hover:bg-[#1e2840]",
    selected:
      "bg-gradient-to-b from-[#edf4ff] to-[#e2ecff] shadow-[0_4px_14px_-6px_rgba(37,99,235,0.28),inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-[#2563eb]/35 dark:bg-none dark:bg-[#212d47] dark:shadow-[0_6px_16px_-8px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(147,197,253,0.12)] dark:ring-0",
    time: "text-[#1d4ed8]/85 dark:text-[#93c5fd]/90",
    meta: "text-[#1e40af]/65 dark:text-[#93c5fd]/65",
    pill: "bg-[#2563eb] text-white shadow-[0_1px_2px_rgba(37,99,235,0.3)]",
    ring: "ring-[#ebf2ff] dark:ring-[#182033]",
  },
  engineering: {
    card: "bg-gradient-to-b from-[#f1fdf7] to-[#e5f9ef]/90 shadow-[0_1px_2px_rgba(15,23,42,0.045),inset_0_1px_0_rgba(255,255,255,0.85)] ring-1 ring-[#10b981]/[0.15] hover:from-[#e8fbf1] hover:to-[#dbf6e8] hover:shadow-[0_3px_10px_-4px_rgba(16,185,129,0.18)] dark:bg-none dark:bg-[#14251f] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:ring-0 dark:hover:bg-[#182e27]",
    selected:
      "bg-gradient-to-b from-[#e7fbf0] to-[#daf6e7] shadow-[0_4px_14px_-6px_rgba(16,185,129,0.28),inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-[#10b981]/38 dark:bg-none dark:bg-[#1a342c] dark:shadow-[0_6px_16px_-8px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(110,231,183,0.12)] dark:ring-0",
    time: "text-[#047857]/85 dark:text-[#6ee7b7]/90",
    meta: "text-[#065f46]/65 dark:text-[#6ee7b7]/65",
    pill: "bg-[#10b981] text-white shadow-[0_1px_2px_rgba(16,185,129,0.3)]",
    ring: "ring-[#e8f9f0] dark:ring-[#14251f]",
  },
  design: {
    card: "bg-gradient-to-b from-[#f8f5ff] to-[#f0eaff]/90 shadow-[0_1px_2px_rgba(15,23,42,0.045),inset_0_1px_0_rgba(255,255,255,0.85)] ring-1 ring-[#7c3aed]/[0.13] hover:from-[#f3edff] hover:to-[#e9e0ff] hover:shadow-[0_3px_10px_-4px_rgba(124,58,237,0.18)] dark:bg-none dark:bg-[#201933] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:ring-0 dark:hover:bg-[#271f3e]",
    selected:
      "bg-gradient-to-b from-[#f1eaff] to-[#e7dcff] shadow-[0_4px_14px_-6px_rgba(124,58,237,0.26),inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-[#7c3aed]/35 dark:bg-none dark:bg-[#2d2248] dark:shadow-[0_6px_16px_-8px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(196,181,253,0.12)] dark:ring-0",
    time: "text-[#6d28d9]/85 dark:text-[#c4b5fd]/90",
    meta: "text-[#5b21b6]/65 dark:text-[#c4b5fd]/65",
    pill: "bg-[#7c3aed] text-white shadow-[0_1px_2px_rgba(124,58,237,0.3)]",
    ring: "ring-[#f0eaff] dark:ring-[#201933]",
  },
  personal: {
    card: "bg-gradient-to-b from-[#fffaf0] to-[#fef2dc]/90 shadow-[0_1px_2px_rgba(15,23,42,0.045),inset_0_1px_0_rgba(255,255,255,0.85)] ring-1 ring-[#d97706]/[0.15] hover:from-[#fff5e2] hover:to-[#fdebd0] hover:shadow-[0_3px_10px_-4px_rgba(217,119,6,0.18)] dark:bg-none dark:bg-[#272015] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:ring-0 dark:hover:bg-[#302719]",
    selected:
      "bg-gradient-to-b from-[#fff4de] to-[#fce7c1] shadow-[0_4px_14px_-6px_rgba(217,119,6,0.26),inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-[#d97706]/38 dark:bg-none dark:bg-[#372c1c] dark:shadow-[0_6px_16px_-8px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(252,211,77,0.12)] dark:ring-0",
    time: "text-[#b45309]/85 dark:text-[#fcd34d]/90",
    meta: "text-[#92400e]/65 dark:text-[#fcd34d]/65",
    pill: "bg-[#d97706] text-white shadow-[0_1px_2px_rgba(217,119,6,0.3)]",
    ring: "ring-[#fef2dc] dark:ring-[#272015]",
  },
};
