import type { TaskItem } from "./types";

export interface DragSessionMeta {
  task: TaskItem;
  width: number;
  initialX: number;
  initialY: number;
  isDark: boolean;
}
