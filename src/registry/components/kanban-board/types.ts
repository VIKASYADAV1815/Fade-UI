export type TaskTag = "Design" | "Dev" | "Marketing";

export type Task = {
  id: string;
  content: string;
  tag: TaskTag;
  date?: string;
  assignee?: string;
  assigneeAvatar?: string;
  image?: string;
  attachments?: number;
  comments?: number;
};

export type Column = {
  id: string;
  title: string;
  tasks: Task[];
};

export type KanbanBoardProps = {
  className?: string;
  initialData?: Column[];
  onTaskAdd?: (columnId: string, task: Task) => void;
  accent?: string;
  soundEnabled?: boolean;
};
