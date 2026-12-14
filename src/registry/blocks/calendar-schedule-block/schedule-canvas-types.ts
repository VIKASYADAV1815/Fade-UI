import React from "react";
import type { CalendarEvent, CalendarViewMode } from "./types";

export interface ScheduleCanvasProps {
  view: CalendarViewMode;
  focusedDayIndex: number;
  events: CalendarEvent[];
  selectedEventId: string | null;
  inspectorOpen: boolean;
  justCreatedId: string | null;
  auraStamp: number;
  auraColor: string;
  accentColor: string;
  interactive: boolean;
  onViewChange: (view: CalendarViewMode) => void;
  onFocusDay: (dayIndex: number) => void;
  onJumpToday: () => void;
  onStepDay: (delta: -1 | 1) => void;
  onSelectEvent: (event: CalendarEvent) => void;
  onSlotClick: (dayIndex: number, hour: number) => void;
  onToggleInspector: () => void;
  onOpenCreate: () => void;
  onJoinCall: (event: CalendarEvent) => void;
  inspectorNode: React.ReactNode;
}
