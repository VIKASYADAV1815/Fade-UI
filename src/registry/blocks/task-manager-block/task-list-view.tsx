"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Check, CheckSquare, ChevronDown, GripVertical, Plus, X } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import { COLUMNS, PRIORITY_META, SILK_EASE, SPRING_CARD } from "./constants";
import type { TaskItem, TaskStatus } from "./types";

interface TaskListViewProps {
  tasks: TaskItem[];
  draggingId: string | null;
  dragOverStatus: TaskStatus | null;
  selectedId: string | null;
  interactive: boolean;
  onSelect: (task: TaskItem) => void;
  onQuickComplete: (taskId: string) => void;
  onDelete: (task: TaskItem) => void;
  onOpenCreate: (status: TaskStatus) => void;
  onDragStart: (taskId: string, e: React.DragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
  onDragOverGroup: (status: TaskStatus, e: React.DragEvent<HTMLDivElement>) => void;
  onDropOnGroup: (status: TaskStatus, e: React.DragEvent<HTMLDivElement>) => void;
}

const LIST_ORDER: TaskStatus[] = ["in-progress", "review", "backlog", "done"];

export function TaskListView({
  tasks,
  draggingId,
  dragOverStatus,
  selectedId,
  interactive,
  onSelect,
  onQuickComplete,
  onDelete,
  onOpenCreate,
  onDragStart,
  onDragEnd,
  onDragOverGroup,
  onDropOnGroup,
}: TaskListViewProps) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const rowNodesRef = useRef<Map<string, HTMLElement>>(new Map());

  const orderedCols = LIST_ORDER.map(
    (id) => COLUMNS.find((c) => c.id === id) ?? COLUMNS[0]
  );

  return (
    <div
      style={{
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, black 3%, black 92%, transparent 100%)",
        maskImage:
          "linear-gradient(to bottom, transparent 0%, black 3%, black 92%, transparent 100%)",
      }}
      className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-4 pt-3 pb-6 @min-[640px]:px-5"
    >
      {orderedCols.map((col) => {
        const items = tasks.filter((t) => t.status === col.id);
        const isCollapsed = Boolean(collapsed[col.id]);
        const isDropTarget = dragOverStatus === col.id && draggingId !== null;

        return (
          <div
            key={col.id}
            onDragOver={(e) => onDragOverGroup(col.id, e)}
            onDrop={(e) => onDropOnGroup(col.id, e)}
            className={cn(
              "overflow-hidden rounded-[11px] bg-white transition-all dark:bg-[#17171d]",
              isDropTarget
                ? "ring-1 ring-[#2563eb]/40 dark:bg-[#1c1f2b] dark:ring-0"
                : "border border-black/[0.055] dark:border-transparent"
            )}
          >
            {/* Group Header */}
            <div className="flex items-center justify-between px-3 py-2">
              <button
                type="button"
                onClick={() =>
                  setCollapsed((prev) => ({ ...prev, [col.id]: !prev[col.id] }))
                }
                className="flex cursor-pointer items-center gap-2 text-[11px] font-medium text-foreground"
              >
                <ChevronDown
                  className={cn(
                    "size-3 text-muted-foreground/70 transition-transform",
                    isCollapsed && "-rotate-90"
                  )}
                  strokeWidth={2}
                />
                <span
                  style={{ backgroundColor: col.dot }}
                  className="size-1.5 rounded-full"
                />
                <span>{col.label}</span>
                <span className="rounded-[5px] bg-black/[0.045] px-1.5 py-[0.5px] text-[9.5px] text-muted-foreground tabular-nums dark:bg-white/[0.07]">
                  {items.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => interactive && onOpenCreate(col.id)}
                title={`Add task to ${col.label}`}
                className="grid size-5.5 cursor-pointer place-items-center rounded-[5.5px] text-muted-foreground/75 transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
              >
                <Plus className="size-3" strokeWidth={2.1} />
              </button>
            </div>

            {/* Group Task Rows */}
            <AnimatePresence initial={false}>
              {!isCollapsed && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.18, ease: SILK_EASE }}
                  className="divide-y divide-black/[0.045] border-t border-black/[0.045] dark:divide-white/[0.04] dark:border-white/[0.04]"
                >
                  {items.length === 0 ? (
                    <div className="px-4 py-3 text-center text-[10.5px] text-muted-foreground/55">
                      {isDropTarget ? "Drop task here" : "No tasks in this stage"}
                    </div>
                  ) : (
                    <AnimatePresence initial={false}>
                      {items.map((task) => {
                        const priority = PRIORITY_META[task.priority];
                        const isDone = task.status === "done";
                        const doneSubs = task.subtasks.filter((s) => s.done).length;
                        const isDragging = draggingId === task.id;

                        return (
                          <motion.div
                            key={task.id}
                            layout
                            initial={{ opacity: 0, filter: "blur(2px)" }}
                            animate={{
                              opacity: isDragging ? 0.35 : 1,
                              filter: "blur(0px)",
                            }}
                            exit={{
                              opacity: 0,
                              height: 0,
                              overflow: "hidden",
                              transition: {
                                opacity: { duration: 0.04 },
                                height: { duration: 0.22, delay: 0.15, ease: SILK_EASE },
                              },
                            }}
                            transition={{ layout: SPRING_CARD, duration: 0.2 }}
                            ref={(el) => {
                              if (el) rowNodesRef.current.set(task.id, el);
                              else rowNodesRef.current.delete(task.id);
                            }}
                            draggable={interactive}
                            onDragStart={(e) =>
                              onDragStart(
                                task.id,
                                e as unknown as React.DragEvent<HTMLDivElement>
                              )
                            }
                            onDragEnd={onDragEnd}
                            onClick={() => interactive && onSelect(task)}
                            className={cn(
                              "group flex cursor-pointer items-center justify-between gap-3 px-3 py-2 transition-colors hover:bg-[#f7f8fa] dark:hover:bg-[#1f1f27]",
                              selectedId === task.id && "bg-[#f3f5f9] dark:bg-[#22222c]"
                            )}
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-2">
                              <GripVertical
                                className="size-3 shrink-0 cursor-grab text-muted-foreground/30 group-hover:text-muted-foreground/70"
                                strokeWidth={1.8}
                              />
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (interactive) onQuickComplete(task.id);
                                }}
                                className={cn(
                                  "grid size-3.5 shrink-0 cursor-pointer place-items-center rounded-[4px] border transition-colors",
                                  isDone
                                    ? "border-emerald-600 bg-emerald-600 text-white"
                                    : "border-black/[0.18] hover:border-emerald-600 dark:border-white/[0.22]"
                                )}
                              >
                                {isDone && <Check className="size-2.5" strokeWidth={2.8} />}
                              </button>
                              <span className="shrink-0 text-[10px] font-medium text-muted-foreground/70 tabular-nums">
                                {task.code}
                              </span>
                              <span
                                className={cn(
                                  "truncate text-[11.5px] font-medium tracking-[-0.012em] text-foreground",
                                  isDone && "text-muted-foreground line-through"
                                )}
                              >
                                {task.title}
                              </span>
                              <div className="hidden items-center gap-1 @min-[700px]:flex">
                                {task.labels.slice(0, 2).map((lbl) => (
                                  <span
                                    key={lbl}
                                    className="rounded-[5px] bg-[#f3f4f6] px-1.5 py-[1px] text-[9px] font-medium text-muted-foreground dark:bg-white/[0.06]"
                                  >
                                    {lbl}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2.5">
                              {task.subtasks.length > 0 && (
                                <span className="hidden items-center gap-1 text-[9.5px] text-muted-foreground/75 tabular-nums @min-[640px]:inline-flex">
                                  <CheckSquare className="size-2.5 opacity-60" />
                                  <span>
                                    {doneSubs}/{task.subtasks.length}
                                  </span>
                                </span>
                              )}

                              <span
                                className={cn(
                                  "inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1px] text-[9px] font-medium",
                                  priority.badgeClass
                                )}
                              >
                                <span
                                  style={{ backgroundColor: priority.dot }}
                                  className="size-1 rounded-full"
                                />
                                <span>{priority.label}</span>
                              </span>

                              <span className="hidden items-center gap-1 text-[9.5px] text-muted-foreground/70 tabular-nums @min-[640px]:inline-flex">
                                <Calendar className="size-2.5 opacity-60" />
                                <span>{task.dueDate}</span>
                              </span>

                              {task.assignee.avatar ? (
                                <img
                                  src={task.assignee.avatar}
                                  alt={task.assignee.name}
                                  className="size-5 rounded-full object-cover"
                                />
                              ) : (
                                <span
                                  style={{
                                    backgroundColor: `color-mix(in srgb, ${task.assignee.tint} 16%, transparent)`,
                                    color: task.assignee.tint,
                                  }}
                                  className="grid size-5 place-items-center rounded-full text-[8.5px] font-semibold"
                                >
                                  {task.assignee.initials}
                                </span>
                              )}

                              <button
                                type="button"
                                aria-label={`Delete ${task.title}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (!interactive) return;
                                  const node = rowNodesRef.current.get(task.id);
                                  if (node) {
                                    triggerPixelDispersion({
                                      element: node,
                                      label: task.title,
                                      direction: "up-right",
                                      intensity: "normal",
                                      durationScale: 1.12,
                                      maxParticles: 860,
                                    });
                                  }
                                  onDelete(task);
                                }}
                                className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-muted-foreground/60 opacity-0 transition-all hover:bg-rose-500/12 hover:text-rose-600 group-hover:opacity-100"
                              >
                                <X className="size-2.5" strokeWidth={2.2} />
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
