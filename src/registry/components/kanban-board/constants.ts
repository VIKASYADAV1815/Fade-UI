import type { Column, TaskTag } from "./types";

export const TAG_STYLES: Record<TaskTag, string> = {
  Design:
    "bg-[#ec4899]/[0.07] text-[#be185d] border-[#ec4899]/[0.16] dark:bg-[#ec4899]/[0.14] dark:text-[#f9a8d4] dark:border-[#ec4899]/[0.24]",
  Dev:
    "bg-[#2563eb]/[0.07] text-[#1d4ed8] border-[#2563eb]/[0.16] dark:bg-[#3b82f6]/[0.14] dark:text-[#93c5fd] dark:border-[#3b82f6]/[0.24]",
  Marketing:
    "bg-[#ea580c]/[0.07] text-[#c2410c] border-[#ea580c]/[0.16] dark:bg-[#f97316]/[0.14] dark:text-[#fdba74] dark:border-[#f97316]/[0.24]",
};

export const TAG_DOTS: Record<TaskTag, string> = {
  Design: "bg-[#ec4899]",
  Dev: "bg-[#2563eb]",
  Marketing: "bg-[#f97316]",
};

export const COLUMN_DOTS: Record<string, string> = {
  todo: "bg-neutral-400 dark:bg-neutral-500",
  "in-progress": "bg-[#2563eb]",
  done: "bg-[#10b981]",
};

export const DEFAULT_AVATAR =
  "https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg";

export const INITIAL_COLUMNS: Column[] = [
  {
    id: "todo",
    title: "To Do",
    tasks: [
      {
        id: "1",
        content: "Design System",
        tag: "Design",
        date: "Oct 24",
        assignee: "Vikas",
        assigneeAvatar: DEFAULT_AVATAR,
        comments: 2,
      },
      {
        id: "2",
        content: "User Research",
        tag: "Marketing",
        date: "Oct 25",
        assignee: "Sarah",
        comments: 1,
      },
    ],
  },
  {
    id: "in-progress",
    title: "In Progress",
    tasks: [
      {
        id: "3",
        content: "Homepage Hero",
        tag: "Dev",
        date: "Oct 22",
        assignee: "Alex",
        image:
          "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&auto=format&fit=crop",
        attachments: 1,
      },
    ],
  },
  {
    id: "done",
    title: "Done",
    tasks: [
      {
        id: "4",
        content: "Analytics Setup",
        tag: "Dev",
        date: "Oct 20",
        assignee: "James",
      },
    ],
  },
];
