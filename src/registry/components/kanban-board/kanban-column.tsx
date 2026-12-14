"use client";

import { useState } from "react";
import { AnimatePresence, Reorder } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { COLUMN_DOTS } from "./constants";
import { TaskCard } from "./task-card";
import type { Column } from "./types";

type KanbanColumnProps = {
  column: Column;
  canMoveNext: boolean;
  onReorder: (tasks: Column["tasks"]) => void;
  onAddTask: (columnId: string) => void;
  onMoveTask: (taskId: string, fromColumnId: string, toColumnId: string) => void;
  onMoveNext: (taskId: string, fromColumnId: string) => void;
  onDeleteTask: (taskId: string, columnId: string) => void;
};

export function KanbanColumn({
  column,
  canMoveNext,
  onReorder,
  onAddTask,
  onMoveTask,
  onMoveNext,
  onDeleteTask,
}: KanbanColumnProps) {
  const [isDropOver, setIsDropOver] = useState(false);

  return (
    /* Precision Concentric Tactile Column Tray (p-[3px] bezel) */
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!isDropOver) setIsDropOver(true);
      }}
      onDragLeave={() => setIsDropOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDropOver(false);
        try {
          const raw = e.dataTransfer.getData("text/plain");
          const parsed = JSON.parse(raw) as {
            taskId?: string;
            fromColumnId?: string;
          };
          if (parsed.taskId && parsed.fromColumnId) {
            onMoveTask(parsed.taskId, parsed.fromColumnId, column.id);
          }
        } catch {
          // Ignore non-task drag payloads
        }
      }}
      className={cn(
        "flex w-[248px] shrink-0 snap-center flex-col @max-[560px]:w-[84cqw] rounded-[14px] border bg-[#f2f2f4] p-[3px] transition-[border-color,background-color] duration-200 dark:border-transparent dark:bg-[#0e0e10]",
        isDropOver
          ? "border-foreground/25 bg-[#ececf0] dark:bg-[#18181c]"
          : "border-black/[0.075]"
      )}
    >
      {/* Top Column Header Strip */}
      <div className="flex items-center justify-between px-2.5 py-2">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "size-2 rounded-full",
              COLUMN_DOTS[column.id] ?? "bg-neutral-400"
            )}
          />
          <h3 className="text-[12.5px] font-medium tracking-[-0.015em] text-foreground">
            {column.title}
          </h3>
          <span className="rounded-[5px] bg-black/[0.05] px-1.5 py-[1px] text-[10px] font-medium text-muted-foreground tabular-nums dark:bg-white/[0.08]">
            {column.tasks.length}
          </span>
        </div>

        <button
          type="button"
          title={`Add to ${column.title}`}
          aria-label={`Add task to ${column.title}`}
          onClick={() => onAddTask(column.id)}
          className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.055] hover:text-foreground dark:hover:bg-white/[0.08]"
        >
          <Plus className="size-3.5" strokeWidth={2} />
        </button>
      </div>

      {/* Inner Reorderable Task Stack */}
      <div className="flex flex-1 flex-col gap-1.5">
        <Reorder.Group
          axis="y"
          values={column.tasks}
          onReorder={onReorder}
          className="space-y-1.5"
        >
          <AnimatePresence initial={false}>
            {column.tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                columnId={column.id}
                canMoveNext={canMoveNext}
                onMoveNext={(taskId) => onMoveNext(taskId, column.id)}
                onDelete={(taskId) => onDeleteTask(taskId, column.id)}
              />
            ))}
          </AnimatePresence>
        </Reorder.Group>

        {column.tasks.length === 0 && (
          <div className="flex min-h-[76px] items-center justify-center rounded-[11px] border border-dashed border-black/[0.08] text-[11px] text-muted-foreground/60 dark:border-white/[0.08]">
            Drop task here
          </div>
        )}

        <button
          type="button"
          onClick={() => onAddTask(column.id)}
          className="mt-0.5 flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-black/[0.09] text-[11px] font-medium text-muted-foreground transition-colors hover:border-black/[0.18] hover:bg-white/60 hover:text-foreground dark:border-white/[0.09] dark:hover:bg-white/[0.04]"
        >
          <Plus className="size-3" strokeWidth={2} />
          <span>Add task</span>
        </button>
      </div>
    </div>
  );
}
