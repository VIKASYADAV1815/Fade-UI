export type SchedulerView = "month" | "week" | "day";
export type ModalMode = "create" | "details" | "edit" | "day-list";

export type Event = {
  id: string;
  title: string;
  date: Date;
  type: "meeting" | "personal" | "work" | "urgent";
  duration?: string;
  completed?: boolean;
  description?: string;
  location?: string;
  coverImage?: string;
  avatar?: string;
  hostName?: string;
};

export type EventFormData = {
  title: string;
  type: Event["type"];
  time: string;
  duration: string;
  description: string;
  location: string;
  coverImage: string;
  avatar: string;
  hostName: string;
};

export type ProSchedulerProps = {
  className?: string;
  events?: Event[];
  onAddEvent?: (date: Date) => void;
  accent?: string;
  soundEnabled?: boolean;
};
