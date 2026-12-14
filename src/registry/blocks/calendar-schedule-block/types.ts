export type CalendarViewMode = "week" | "day" | "agenda";

export type CalendarTrackId = "product" | "engineering" | "design" | "personal";

export interface CalendarTrack {
  id: CalendarTrackId;
  label: string;
  color: string;
  softBgLight: string;
  softBgDark: string;
  textLight: string;
  textDark: string;
}

export interface CalendarAttendee {
  id: string;
  name: string;
  initials: string;
  role: string;
  avatar?: string;
  tint: string;
  accepted: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  /** 0 = Mon 14, 1 = Tue 15, 2 = Wed 16, 3 = Thu 17, 4 = Fri 18 */
  dayIndex: number;
  /** Decimal hour in 24h clock, e.g. 9.5 = 9:30 AM, 13 = 1:00 PM */
  startHour: number;
  /** Duration in hours, e.g. 0.5, 1, 1.5 */
  duration: number;
  track: CalendarTrackId;
  location: string;
  meetingUrl?: string;
  isLive?: boolean;
  notes: string;
  attendees: CalendarAttendee[];
}

export interface UnscheduledTask {
  id: string;
  title: string;
  duration: number;
  durationLabel: string;
  track: CalendarTrackId;
  notes: string;
}

export interface WeekDayColumn {
  index: number;
  shortLabel: string;
  fullLabel: string;
  dateNum: number;
  isToday?: boolean;
}

export interface CalendarScheduleBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}
