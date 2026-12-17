import { addDays, setHours, setMinutes, startOfMonth } from "date-fns";
import type { Event } from "./types";

export const USER_IMAGE = "/images/vikas-portrait.webp";

export const COVER_IMAGE = "/images/dehradun-hills.jpg";

export const COVER_PRESETS: { id: string; label: string; src: string }[] = [
  { id: "none", label: "None", src: "" },
  { id: "dehradun", label: "Dehradun", src: "/images/dehradun-hills.jpg" },
];

export const PROFILE_PRESETS: { id: string; name: string; src: string }[] = [
  { id: "none", name: "No host", src: "" },
  { id: "vikas", name: "Vikas Yadav", src: "/images/vikas-portrait.webp" },
];

export const PROFILE_DAY = 15;

/**
 * Original Fade UI subtle-tinted pill surfaces with crisp colorful typography
 * anchored by a razor-thin 2px left indicator pip.
 */
export const EVENT_COLORS: Record<Event["type"], string> = {
  meeting:
    "bg-[#2563eb]/[0.06] text-[#1d4ed8] border-[#2563eb]/[0.14] hover:bg-[#2563eb]/[0.1] dark:bg-[#3b82f6]/[0.12] dark:text-[#93c5fd] dark:border-[#3b82f6]/[0.22]",
  personal:
    "bg-[#7c3aed]/[0.06] text-[#6d28d9] border-[#7c3aed]/[0.14] hover:bg-[#7c3aed]/[0.1] dark:bg-[#8b5cf6]/[0.12] dark:text-[#c4b5fd] dark:border-[#8b5cf6]/[0.22]",
  work:
    "bg-[#059669]/[0.06] text-[#047857] border-[#059669]/[0.14] hover:bg-[#059669]/[0.1] dark:bg-[#10b981]/[0.12] dark:text-[#6ee7b7] dark:border-[#10b981]/[0.22]",
  urgent:
    "bg-[#ea580c]/[0.06] text-[#c2410c] border-[#ea580c]/[0.14] hover:bg-[#ea580c]/[0.1] dark:bg-[#f97316]/[0.12] dark:text-[#fdba74] dark:border-[#f97316]/[0.22]",
};

export const EVENT_PILL_SURFACE = EVENT_COLORS.meeting;

export const EVENT_DOTS: Record<Event["type"], string> = {
  meeting: "bg-[#2563eb]",
  personal: "bg-[#7c3aed]",
  work: "bg-[#10b981]",
  urgent: "bg-[#f97316]",
};

export const EVENT_HEX: Record<Event["type"], string> = {
  meeting: "#2563eb",
  personal: "#7c3aed",
  work: "#10b981",
  urgent: "#f97316",
};

export const EVENT_CATEGORIES: { id: Event["type"]; label: string }[] = [
  { id: "meeting", label: "Meeting" },
  { id: "personal", label: "Personal" },
  { id: "work", label: "Work" },
  { id: "urgent", label: "Urgent" },
];

export const DURATION_OPTIONS = ["30m", "45m", "1h", "2h"] as const;

export const STATIC_MOCK_EVENTS = (): Event[] => {
  const today = new Date();
  const start = startOfMonth(today);
  const types: Event["type"][] = ["meeting", "personal", "work", "urgent"];
  const titles = [
    "Team sync",
    "Client call",
    "Design review",
    "Offsite prep",
    "Code review",
    "Sprint plan",
    "Deploy v2.4",
    "Metrics digest",
  ];
  const durations = ["30m", "45m", "1h", "1h", "45m", "1h", "30m", "30m"];
  const offsets = [2, 4, 7, 9, 12, 14, 18, 21, 24, 26];

  return offsets.map((offset, i) => {
    const date = addDays(start, offset);
    return {
      id: `mock-${i}`,
      title: titles[i % titles.length],
      date: setMinutes(setHours(date, 9 + (i % 8)), i % 2 === 0 ? 0 : 30),
      type: types[i % types.length],
      duration: durations[i % durations.length],
      completed: false,
      description: "Align on milestones, open PRs, and upcoming release dates.",
      location: i % 2 === 0 ? "Studio · Meet" : "Design Room 2",
    };
  });
};
