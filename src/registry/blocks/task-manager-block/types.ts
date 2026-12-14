export type TaskStatus = "backlog" | "in-progress" | "review" | "done";
export type TaskPriority = "urgent" | "high" | "medium" | "low";
export type TaskViewMode = "board" | "list";

export interface SubtaskItem {
  id: string;
  label: string;
  done: boolean;
}

export interface TaskAssignee {
  name: string;
  initials: string;
  avatar?: string;
  tint: string;
}

export interface TaskItem {
  id: string;
  code: string;
  module: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  labels: string[];
  dueDate: string;
  assignee: TaskAssignee;
  collaborators?: TaskAssignee[];
  comments: number;
  attachments: number;
  subtasks: SubtaskItem[];
}

export interface TaskManagerBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}
