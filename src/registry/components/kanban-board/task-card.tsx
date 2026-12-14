"use client";

import { useRef } from "react";
import { Reorder } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  MessageSquare,
  Paperclip,
  Trash2,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import { TAG_DOTS, TAG_STYLES } from "./constants";
import type { Task } from "./types";

type TaskCardProps = {
  task: Task;
  columnId: string;
  canMoveNext: boolean;
  onMoveNext: (taskId: string) => void;
  onDelete: (taskId: string) => void;
};

export function TaskCard({
  task,
  columnId,
  canMoveNext,
  onMoveNext,
  onDelete,
}: TaskCardProps) {
  const cardRef = useRef<HTMLLIElement | null>(null);

  return (
    <Reorder.Item
      ref={cardRef}
      value={task}
      initial={{ opacity: 0, y: 6, scale: 0.96, filter: "blur(3px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      exit={{
        opacity: 0,
        transition: { duration: 0.05 },
      }}
      whileDrag={{
        scale: 1.02,
        boxShadow: "0 12px 28px -10px rgba(15,23,42,0.18)",
        zIndex: 30,
      }}
      transition={{ type: "spring", stiffness: 360, damping: 30 }}
      draggable
      onDragStart={(e) => {
        const dragEvent = e as unknown as React.DragEvent;
        if (dragEvent?.dataTransfer) {
          dragEvent.dataTransfer.setData(
            "text/plain",
            JSON.stringify({ taskId: task.id, fromColumnId: columnId })
          );
          dragEvent.dataTransfer.effectAllowed = "move";
        }
      }}
      className="group relative cursor-grab overflow-hidden rounded-[11px] border border-black/[0.07] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.045),0_4px_12px_-5px_rgba(15,23,42,0.07)] transition-[border-color] hover:border-black/[0.13] active:cursor-grabbing dark:border-transparent dark:bg-[#141416] dark:shadow-none dark:hover:bg-[#19191d]"
    >
      {task.image && (
        <div className="px-2 pt-2">
          <div className="relative h-20 w-full overflow-hidden rounded-[8px] border border-black/[0.05] dark:border-white/[0.06]">
            <img
              src={task.image}
              alt=""
              className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
        </div>
      )}

      <div className="p-3">
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[5px] border px-1.5 py-[1.5px] text-[10px] font-medium",
              TAG_STYLES[task.tag]
            )}
          >
            <span
              className={cn("h-2 w-[2px] rounded-full", TAG_DOTS[task.tag])}
            />
            {task.tag}
          </span>

          {/* Subtle Hover Quick Actions */}
          <div className="flex items-center gap-0.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
            {canMoveNext && (
              <button
                type="button"
                title="Move to next column"
                aria-label="Move to next column"
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveNext(task.id);
                }}
                className="grid size-5.5 cursor-pointer place-items-center rounded-[5px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
              >
                <ArrowRight className="size-3" strokeWidth={2} />
              </button>
            )}
            <button
              type="button"
              title="Delete task"
              aria-label="Delete task"
              onClick={(e) => {
                e.stopPropagation();
                if (cardRef.current) {
                  triggerPixelDispersion({
                    element: cardRef.current,
                    label: task.content,
                    subtitle: task.tag,
                    direction: "up-right",
                    durationScale: 0.96,
                    maxParticles: 950,
                  });
                }
                onDelete(task.id);
              }}
              className="grid size-5.5 cursor-pointer place-items-center rounded-[5px] text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
            >
              <Trash2 className="size-3" strokeWidth={1.9} />
            </button>
          </div>
        </div>

        <p className="mt-2 text-[12.5px] font-medium leading-snug tracking-[-0.01em] text-foreground">
          {task.content}
        </p>

        <div className="mt-3 flex items-center justify-between text-muted-foreground/75">
          <div className="flex items-center gap-2.5 text-[10.5px] tabular-nums">
            {task.date && (
              <span className="flex items-center gap-1">
                <Calendar className="size-3 opacity-70" />
                {task.date}
              </span>
            )}
            {task.attachments ? (
              <span className="flex items-center gap-1">
                <Paperclip className="size-3 opacity-70" />
                {task.attachments}
              </span>
            ) : null}
            {task.comments ? (
              <span className="flex items-center gap-1">
                <MessageSquare className="size-3 opacity-70" />
                {task.comments}
              </span>
            ) : null}
          </div>

          {task.assigneeAvatar ? (
            <img
              src={task.assigneeAvatar}
              alt={task.assignee || "Assignee"}
              className="size-5.5 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.14]"
            />
          ) : task.assignee ? (
            <span className="grid size-5.5 place-items-center rounded-full bg-black/[0.055] text-[9.5px] font-medium text-foreground/75 dark:bg-white/[0.09]">
              {task.assignee.slice(0, 1).toUpperCase()}
            </span>
          ) : null}
        </div>
      </div>
    </Reorder.Item>
  );
}
