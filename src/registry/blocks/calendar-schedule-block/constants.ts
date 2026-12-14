import type {
  CalendarAttendee,
  CalendarEvent,
  CalendarTrack,
  CalendarTrackId,
  UnscheduledTask,
  WeekDayColumn,
} from "./types";

export const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 460,
  damping: 34,
};

export const OWNER_NAME = "Vikas Yadav";
export const OWNER_EMAIL = "vikas@fadeui.com";
export const OWNER_AVATAR =
  "https://fade-ui.fade-ui.workers.dev/images/vikas-portrait.webp";

export const START_HOUR = 9;
export const END_HOUR = 17;
export const HOUR_HEIGHT = 58;
export const HOURS = [9, 10, 11, 12, 13, 14, 15, 16];
export const CURRENT_DAY_INDEX = 1; // Tue Dec 15
export const CURRENT_TIME_HOUR = 11.33; // 11:20 AM

export const WEEK_DAYS: WeekDayColumn[] = [
  { index: 0, shortLabel: "Mon", fullLabel: "Monday", dateNum: 14 },
  { index: 1, shortLabel: "Tue", fullLabel: "Tuesday", dateNum: 15, isToday: true },
  { index: 2, shortLabel: "Wed", fullLabel: "Wednesday", dateNum: 16 },
  { index: 3, shortLabel: "Thu", fullLabel: "Thursday", dateNum: 17 },
  { index: 4, shortLabel: "Fri", fullLabel: "Friday", dateNum: 18 },
];

export const MINI_CALENDAR_DAYS: {
  dateNum: number;
  dayIndex: number | null;
  inActiveWeek: boolean;
  isToday?: boolean;
  hasDots?: boolean;
}[] = [
  // Week Dec 7 - 13
  { dateNum: 7, dayIndex: null, inActiveWeek: false },
  { dateNum: 8, dayIndex: null, inActiveWeek: false, hasDots: true },
  { dateNum: 9, dayIndex: null, inActiveWeek: false },
  { dateNum: 10, dayIndex: null, inActiveWeek: false, hasDots: true },
  { dateNum: 11, dayIndex: null, inActiveWeek: false },
  { dateNum: 12, dayIndex: null, inActiveWeek: false },
  { dateNum: 13, dayIndex: null, inActiveWeek: false },
  // Active Workweek Dec 14 - 20
  { dateNum: 14, dayIndex: 0, inActiveWeek: true, hasDots: true },
  { dateNum: 15, dayIndex: 1, inActiveWeek: true, isToday: true, hasDots: true },
  { dateNum: 16, dayIndex: 2, inActiveWeek: true, hasDots: true },
  { dateNum: 17, dayIndex: 3, inActiveWeek: true, hasDots: true },
  { dateNum: 18, dayIndex: 4, inActiveWeek: true, hasDots: true },
  { dateNum: 19, dayIndex: null, inActiveWeek: false },
  { dateNum: 20, dayIndex: null, inActiveWeek: false },
  // Next Week Dec 21 - 27
  { dateNum: 21, dayIndex: null, inActiveWeek: false, hasDots: true },
  { dateNum: 22, dayIndex: null, inActiveWeek: false },
  { dateNum: 23, dayIndex: null, inActiveWeek: false, hasDots: true },
  { dateNum: 24, dayIndex: null, inActiveWeek: false },
  { dateNum: 25, dayIndex: null, inActiveWeek: false },
  { dateNum: 26, dayIndex: null, inActiveWeek: false },
  { dateNum: 27, dayIndex: null, inActiveWeek: false },
];

export const TRACKS: CalendarTrack[] = [
  {
    id: "product",
    label: "Product",
    color: "#2563eb",
    softBgLight: "rgba(37, 99, 235, 0.085)",
    softBgDark: "rgba(59, 130, 246, 0.14)",
    textLight: "#1d4ed8",
    textDark: "#93c5fd",
  },
  {
    id: "engineering",
    label: "Engineering",
    color: "#10b981",
    softBgLight: "rgba(16, 185, 129, 0.09)",
    softBgDark: "rgba(16, 185, 129, 0.14)",
    textLight: "#047857",
    textDark: "#6ee7b7",
  },
  {
    id: "design",
    label: "Design",
    color: "#7c3aed",
    softBgLight: "rgba(124, 58, 237, 0.085)",
    softBgDark: "rgba(139, 92, 246, 0.15)",
    textLight: "#6d28d9",
    textDark: "#c4b5fd",
  },
  {
    id: "personal",
    label: "Focus",
    color: "#d97706",
    softBgLight: "rgba(217, 119, 6, 0.095)",
    softBgDark: "rgba(245, 158, 11, 0.14)",
    textLight: "#b45309",
    textDark: "#fcd34d",
  },
];

export const TRACK_MAP: Record<CalendarTrackId, CalendarTrack> = {
  product: TRACKS[0],
  engineering: TRACKS[1],
  design: TRACKS[2],
  personal: TRACKS[3],
};

export const TEAM_ATTENDEES: Record<string, CalendarAttendee> = {
  vikas: {
    id: "a-vikas",
    name: OWNER_NAME,
    initials: "VY",
    role: "Founder · Host",
    avatar: OWNER_AVATAR,
    tint: "#2563eb",
    accepted: true,
  },
  elena: {
    id: "a-elena",
    name: "Elena Park",
    initials: "EP",
    role: "Design Lead",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces&auto=format&q=80",
    tint: "#7c3aed",
    accepted: true,
  },
  aarav: {
    id: "a-aarav",
    name: "Aarav Mehta",
    initials: "AM",
    role: "Infra Engineer",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=96&h=96&fit=crop&crop=faces&auto=format&q=80",
    tint: "#10b981",
    accepted: true,
  },
  rohan: {
    id: "a-rohan",
    name: "Rohan Kapoor",
    initials: "RK",
    role: "Product Ops",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&h=96&fit=crop&crop=faces&auto=format&q=80",
    tint: "#d97706",
    accepted: true,
  },
  nadia: {
    id: "a-nadia",
    name: "Nadia Lin",
    initials: "NL",
    role: "Motion Craft",
    avatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=96&h=96&fit=crop&crop=faces&auto=format&q=80",
    tint: "#0891b2",
    accepted: false,
  },
};

export const INITIAL_EVENTS: CalendarEvent[] = [
  {
    id: "ev-sprint-plan",
    title: "Weekly Sprint Alignment",
    dayIndex: 0,
    startHour: 9.5,
    duration: 1.25,
    track: "product",
    location: "Fade Meet · Room A",
    meetingUrl: "meet.fadeui.com/sprint-w50",
    notes:
      "Lock registry ship list for v2.5 blocks, confirm dark matte contrast audit, and assign release owner.",
    attendees: [TEAM_ATTENDEES.vikas, TEAM_ATTENDEES.elena, TEAM_ATTENDEES.rohan],
  },
  {
    id: "ev-motion-spec",
    title: "Fade Dispersion Spec Review",
    dayIndex: 0,
    startHour: 13.5,
    duration: 1.5,
    track: "design",
    location: "Figma Live · Studio",
    meetingUrl: "meet.fadeui.com/fade-physics",
    notes:
      "Tune micro-shard erosion curve and Bayer 4x4 top aura damping across light and matte surfaces.",
    attendees: [TEAM_ATTENDEES.vikas, TEAM_ATTENDEES.elena, TEAM_ATTENDEES.nadia],
  },
  {
    id: "ev-edge-telemetry",
    title: "Edge KV Latency Sync",
    dayIndex: 1,
    startHour: 9.25,
    duration: 1,
    track: "engineering",
    location: "Fade Meet · Infra",
    meetingUrl: "meet.fadeui.com/edge-kv",
    notes:
      "Verify Frankfurt and Mumbai regional p99 cache warm-up after stale-while-revalidate rollout.",
    attendees: [TEAM_ATTENDEES.vikas, TEAM_ATTENDEES.aarav],
  },
  {
    id: "ev-design-crit",
    title: "Design Critique · Calendar v2",
    dayIndex: 1,
    startHour: 11,
    duration: 1.25,
    track: "product",
    location: "Fade Meet · Main Stage",
    meetingUrl: "meet.fadeui.com/crit-cal-v2",
    isLive: true,
    notes:
      "Walk through recessed rail proportions, inspector transition timing, and zero-border matte dark tokens.",
    attendees: [
      TEAM_ATTENDEES.vikas,
      TEAM_ATTENDEES.elena,
      TEAM_ATTENDEES.aarav,
      TEAM_ATTENDEES.nadia,
    ],
  },
  {
    id: "ev-deep-build",
    title: "Deep Work · Registry CLI",
    dayIndex: 1,
    startHour: 14,
    duration: 1.75,
    track: "personal",
    location: "Do Not Disturb",
    notes:
      "Protected maker block for finalizing block manifest schema and TypeScript strict checks.",
    attendees: [TEAM_ATTENDEES.vikas],
  },
  {
    id: "ev-token-handoff",
    title: "Design Tokens Handoff",
    dayIndex: 2,
    startHour: 10,
    duration: 1.25,
    track: "design",
    location: "Fade Meet · Craft",
    meetingUrl: "meet.fadeui.com/tokens-sync",
    notes:
      "Align 3-tone matte dark surface variables (#0d0d10 / #16161b / #1d1d24) across all shipped blocks.",
    attendees: [TEAM_ATTENDEES.vikas, TEAM_ATTENDEES.elena],
  },
  {
    id: "ev-sdk-bench",
    title: "Canvas 120fps Perf Pass",
    dayIndex: 2,
    startHour: 13,
    duration: 1.5,
    track: "engineering",
    location: "DevTools Trace Lab",
    meetingUrl: "meet.fadeui.com/perf-pass",
    notes:
      "Profile HiDPI canvas pixel budget on 4K displays and cap memory footprint under 4MB per burst.",
    attendees: [TEAM_ATTENDEES.vikas, TEAM_ATTENDEES.aarav, TEAM_ATTENDEES.nadia],
  },
  {
    id: "ev-customer-beta",
    title: "Founding Studio Feedback",
    dayIndex: 3,
    startHour: 9.5,
    duration: 1.25,
    track: "product",
    location: "Fade Meet · External",
    meetingUrl: "meet.fadeui.com/studio-beta",
    notes:
      "Live walkthrough with three founding design engineering teams adopting Fade UI blocks in Next.js 15.",
    attendees: [TEAM_ATTENDEES.vikas, TEAM_ATTENDEES.rohan, TEAM_ATTENDEES.elena],
  },
  {
    id: "ev-focus-docs",
    title: "Focus · Release Changelog",
    dayIndex: 3,
    startHour: 13.25,
    duration: 1.5,
    track: "personal",
    location: "Quiet Focus",
    notes:
      "Draft concise release highlights, interactive demo presets, and CLI installation snippets.",
    attendees: [TEAM_ATTENDEES.vikas],
  },
  {
    id: "ev-ship-check",
    title: "v2.5 Release Readiness",
    dayIndex: 4,
    startHour: 10.5,
    duration: 1.25,
    track: "engineering",
    location: "Fade Meet · Ship Room",
    meetingUrl: "meet.fadeui.com/release-v25",
    notes:
      "Run final smoke checks on light/dark parity, keyboard navigation, and edge bundle checksums.",
    attendees: [
      TEAM_ATTENDEES.vikas,
      TEAM_ATTENDEES.aarav,
      TEAM_ATTENDEES.elena,
      TEAM_ATTENDEES.rohan,
    ],
  },
  {
    id: "ev-weekly-wrap",
    title: "Studio Demo & Wrap",
    dayIndex: 4,
    startHour: 14.5,
    duration: 1,
    track: "design",
    location: "Fade Meet · All Hands",
    meetingUrl: "meet.fadeui.com/friday-demo",
    notes:
      "Short 5-minute live demos of shipped blocks and preview of Pricing Matrix & Team Access.",
    attendees: [
      TEAM_ATTENDEES.vikas,
      TEAM_ATTENDEES.elena,
      TEAM_ATTENDEES.aarav,
      TEAM_ATTENDEES.rohan,
      TEAM_ATTENDEES.nadia,
    ],
  },
];

export const INITIAL_UNSCHEDULED_TASKS: UnscheduledTask[] = [
  {
    id: "ut-1",
    title: "Audit dark surface contrast",
    duration: 0.75,
    durationLabel: "45m",
    track: "design",
    notes: "Double-check #16161b card luminance and hairline divider opacity.",
  },
  {
    id: "ut-2",
    title: "Pricing matrix state machine",
    duration: 1,
    durationLabel: "1h",
    track: "product",
    notes: "Sketch interactive monthly/annual seat estimator & add-on switches.",
  },
  {
    id: "ut-3",
    title: "Edge cache dry-run deploy",
    duration: 0.75,
    durationLabel: "45m",
    track: "engineering",
    notes: "Verify zero cold-start warm cache across US-East and AP-South.",
  },
];

export function formatHourLabel(hour: number): string {
  const whole = Math.floor(hour);
  const mins = Math.round((hour - whole) * 60);
  const suffix = whole >= 12 ? "PM" : "AM";
  const display12 = whole % 12 === 0 ? 12 : whole % 12;
  if (mins === 0) return `${display12} ${suffix}`;
  return `${display12}:${mins.toString().padStart(2, "0")} ${suffix}`;
}

export function formatTimeRange(startHour: number, duration: number): string {
  const formatCompact = (h: number) => {
    const whole = Math.floor(h);
    const mins = Math.round((h - whole) * 60);
    const display12 = whole % 12 === 0 ? 12 : whole % 12;
    const suffix = whole >= 12 ? "PM" : "AM";
    return `${display12}:${mins.toString().padStart(2, "0")} ${suffix}`;
  };
  const endHour = startHour + duration;
  const startStr = formatCompact(startHour);
  const endStr = formatCompact(endHour);
  // Strip duplicate AM/PM on start when both match
  if (startStr.slice(-2) === endStr.slice(-2)) {
    return `${startStr.slice(0, -3)} – ${endStr}`;
  }
  return `${startStr} – ${endStr}`;
}
