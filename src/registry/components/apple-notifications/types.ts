export type AppKind = "instagram" | "whatsapp" | "gmail" | "calendar" | "messages";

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
