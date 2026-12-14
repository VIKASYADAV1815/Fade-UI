"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence } from "framer-motion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { DEFAULT_AVATAR, INITIAL_COLUMNS } from "./constants";
import { KanbanToast } from "./toast";
import { KanbanColumn } from "./kanban-column";
import { AddTaskModal } from "./add-task-modal";
import type { KanbanBoardProps, Task, TaskTag } from "./types";

export type { Task, KanbanBoardProps } from "./types";

export default function KanbanBoard({
  className,
  initialData = INITIAL_COLUMNS,
  onTaskAdd,
  accent,
  soundEnabled = true,
}: KanbanBoardProps) {
  const [columns, setColumns] = useState(initialData);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeColumnId, setActiveColumnId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2000);
  };

  const openAddTaskModal = (columnId: string) => {
    if (soundEnabled) playSound("tick");
    setActiveColumnId(columnId);
    setIsModalOpen(true);
  };

  const handleAddTask = (data: {
    content: string;
    tag: TaskTag;
    image?: string;
  }) => {
    if (!activeColumnId) return;
    if (soundEnabled) playSound("copy");

    const newTask: Task = {
      id: Math.random().toString(36).slice(2, 11),
      content: data.content,
      tag: data.tag,
      date: "Today",
      assignee: "You",
      assigneeAvatar: DEFAULT_AVATAR,
      image: data.image,
    };

    setColumns((prev) =>
      prev.map((col) =>
        col.id === activeColumnId
          ? { ...col, tasks: [...col.tasks, newTask] }
          : col
      )
    );
    onTaskAdd?.(activeColumnId, newTask);
    setIsModalOpen(false);
    showToast("Task created");
  };

  const handleMoveTask = (
    taskId: string,
    fromColumnId: string,
    toColumnId: string
  ) => {
    if (fromColumnId === toColumnId) return;
    const sourceCol = columns.find((c) => c.id === fromColumnId);
    const task = sourceCol?.tasks.find((t) => t.id === taskId);
    const targetCol = columns.find((c) => c.id === toColumnId);
    if (!task || !targetCol) return;

    if (soundEnabled) playSound("copy");
    setColumns((prev) =>
      prev.map((col) => {
        if (col.id === fromColumnId) {
          return { ...col, tasks: col.tasks.filter((t) => t.id !== taskId) };
        }
        if (col.id === toColumnId) {
          return { ...col, tasks: [...col.tasks, task] };
        }
        return col;
      })
    );
    showToast(`Moved to ${targetCol.title}`);
  };

  const handleMoveNext = (taskId: string, fromColumnId: string) => {
    const idx = columns.findIndex((c) => c.id === fromColumnId);
    if (idx === -1 || idx >= columns.length - 1) return;
    handleMoveTask(taskId, fromColumnId, columns[idx + 1].id);
  };

  const handleDeleteTask = (taskId: string, columnId: string) => {
    if (soundEnabled) playSound("morph");
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? { ...col, tasks: col.tasks.filter((t) => t.id !== taskId) }
          : col
      )
    );
    showToast("Task removed");
  };

  const activeColTitle =
    columns.find((c) => c.id === activeColumnId)?.title ?? "Board";

  const accentStyle: CSSProperties | undefined =
    accent && accent !== "#141416" && accent !== "#2563eb"
      ? {
          background: `linear-gradient(180deg, color-mix(in srgb, ${accent} 86%, white) 0%, ${accent} 52%, color-mix(in srgb, ${accent} 82%, black) 100%)`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -1.5px 0 rgba(0,0,0,0.24), 0 0 0 1px color-mix(in srgb, ${accent} 80%, black)`,
        }
      : undefined;

  return (
    <div className={cn("@container relative w-full min-h-[430px] font-sans", className)}>
      <div className="w-full snap-x snap-mandatory overflow-x-auto pb-10 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex w-max min-w-full items-start justify-center gap-3 px-2">
        {columns.map((column, colIdx) => (
          <KanbanColumn
            key={column.id}
            column={column}
            canMoveNext={colIdx < columns.length - 1}
            onAddTask={openAddTaskModal}
            onMoveTask={handleMoveTask}
            onMoveNext={handleMoveNext}
            onDeleteTask={handleDeleteTask}
            onReorder={(newTasks) => {
              setColumns((prev) =>
                prev.map((c) =>
                  c.id === column.id ? { ...c, tasks: newTasks } : c
                )
              );
            }}
          />
        ))}
      </div>
      </div>

      <AnimatePresence>{toast && <KanbanToast message={toast} />}</AnimatePresence>

      <AddTaskModal
        isOpen={isModalOpen}
        columnTitle={activeColTitle}
        accentStyle={accentStyle}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddTask}
      />
    </div>
  );
}
