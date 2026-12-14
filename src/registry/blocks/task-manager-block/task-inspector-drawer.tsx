"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Check, Plus, Trash2, X } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import {
  ASSIGNEES,
  AVAILABLE_LABELS,
  COLUMNS,
  PRIORITY_META,
  SILK_EASE,
} from "./constants";
import type { TaskItem, TaskPriority, TaskStatus } from "./types";

interface TaskInspectorDrawerProps {
  task: TaskItem | null;
  onClose: () => void;
  onUpdate: (taskId: string, patch: Partial<TaskItem>) => void;
  onDelete: (task: TaskItem) => void;
}

export function TaskInspectorDrawer({
  task,
  onClose,
  onUpdate,
  onDelete,
}: TaskInspectorDrawerProps) {
  const [newSubtask, setNewSubtask] = useState("");
  const subtaskNodesRef = useRef<Map<string, HTMLElement>>(new Map());
  const labelNodesRef = useRef<Map<string, HTMLElement>>(new Map());
  const drawerRef = useRef<HTMLDivElement | null>(null);

  const handleToggleSubtask = (subId: string) => {
    if (!task) return;
    onUpdate(task.id, {
      subtasks: task.subtasks.map((s) =>
        s.id === subId ? { ...s, done: !s.done } : s
      ),
    });
  };

  const handleRemoveSubtask = (subId: string, label: string) => {
    if (!task) return;
    const node = subtaskNodesRef.current.get(subId);
    if (node) {
      triggerPixelDispersion({
        element: node,
        label,
        direction: "up-right",
        intensity: "normal",
        durationScale: 1.08,
        maxParticles: 640,
      });
    }
    onUpdate(task.id, {
      subtasks: task.subtasks.filter((s) => s.id !== subId),
    });
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || !newSubtask.trim()) return;
    onUpdate(task.id, {
      subtasks: [
        ...task.subtasks,
        { id: `st-${Date.now()}`, label: newSubtask.trim(), done: false },
      ],
    });
    setNewSubtask("");
  };

  const handleToggleLabel = (lbl: string) => {
    if (!task) return;
    const exists = task.labels.includes(lbl);
    if (exists) {
      const node = labelNodesRef.current.get(lbl);
      if (node) {
        triggerPixelDispersion({
          element: node,
          label: lbl,
          direction: "up-right",
          intensity: "normal",
          durationScale: 0.96,
          maxParticles: 480,
        });
      }
      onUpdate(task.id, { labels: task.labels.filter((l) => l !== lbl) });
    } else {
      onUpdate(task.id, { labels: [...task.labels, lbl] });
    }
  };

  return (
    <AnimatePresence>
      {task && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 z-30 bg-black/[0.12] backdrop-blur-[1.5px] dark:bg-black/45"
          />

          <motion.aside
            ref={drawerRef}
            initial={{ x: "100%", opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0.5 }}
            transition={{ duration: 0.24, ease: SILK_EASE }}
            className="absolute inset-y-0 right-0 z-40 flex w-full max-w-[324px] flex-col border-l border-black/[0.07] bg-white shadow-[-12px_0_32px_-16px_rgba(15,23,42,0.16)] dark:border-transparent dark:bg-[#191920] dark:shadow-none"
          >
            {/* Drawer Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-black/[0.05] px-4 py-3 dark:border-white/[0.04]">
              <div className="flex items-center gap-2">
                <span className="rounded-[5px] bg-[#f4f5f7] px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground tabular-nums dark:bg-white/[0.07]">
                  {task.code}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Calendar className="size-2.5 opacity-65" />
                  <span>{task.dueDate}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close inspector"
                className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
              >
                <X className="size-3.5" strokeWidth={2} />
              </button>
            </div>

            {/* Drawer Scrollable Body with Feathered Top/Bottom Fade (Zero Hard Clip on Add Subtask!) */}
            <div
              style={{
                WebkitMaskImage:
                  "linear-gradient(to bottom, transparent 0%, black 3%, black 93%, transparent 100%)",
                maskImage:
                  "linear-gradient(to bottom, transparent 0%, black 3%, black 93%, transparent 100%)",
              }}
              className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-4 pt-3.5 pb-7"
            >
              {/* Editable Title & Description */}
              <div className="space-y-1.5">
                <input
                  type="text"
                  value={task.title}
                  onChange={(e) => onUpdate(task.id, { title: e.target.value })}
                  className="w-full bg-transparent text-[14px] font-medium tracking-[-0.02em] text-foreground outline-none"
                />
                <textarea
                  rows={3}
                  value={task.description}
                  onChange={(e) =>
                    onUpdate(task.id, { description: e.target.value })
                  }
                  placeholder="Add notes or acceptance criteria..."
                  className="w-full resize-none rounded-[8px] bg-[#f7f7f9] p-2.5 text-[11.5px] leading-[1.52] text-foreground/85 placeholder:text-muted-foreground/55 outline-none transition-colors focus:bg-[#f1f2f5] dark:bg-[#131318] dark:focus:bg-[#1f1f27]"
                />
              </div>

              {/* Status Selector */}
              <div>
                <span className="mb-1.5 block text-[10px] font-medium text-muted-foreground/80">
                  Stage
                </span>
                <div className="grid grid-cols-2 gap-1">
                  {COLUMNS.map((col) => {
                    const active = task.status === col.id;
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() =>
                          onUpdate(task.id, { status: col.id as TaskStatus })
                        }
                        className={cn(
                          "flex cursor-pointer items-center gap-1.5 rounded-[7.5px] px-2.5 py-1.5 text-[10.5px] font-medium transition-colors",
                          active
                            ? "bg-[#f1f2f5] text-foreground ring-1 ring-black/[0.08] dark:bg-[#262630] dark:ring-0"
                            : "bg-[#f8f9fa] text-muted-foreground hover:text-foreground dark:bg-[#141419] dark:hover:bg-[#1f1f27]"
                        )}
                      >
                        <span
                          style={{ backgroundColor: col.dot }}
                          className="size-1.5 rounded-full"
                        />
                        <span>{col.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Priority Selector */}
              <div>
                <span className="mb-1.5 block text-[10px] font-medium text-muted-foreground/80">
                  Priority
                </span>
                <div className="grid grid-cols-4 gap-1">
                  {(["urgent", "high", "medium", "low"] as TaskPriority[]).map(
                    (p) => {
                      const meta = PRIORITY_META[p];
                      const active = task.priority === p;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => onUpdate(task.id, { priority: p })}
                          className={cn(
                            "flex cursor-pointer items-center justify-center gap-1 rounded-[7px] py-1.5 text-[10px] font-medium transition-colors",
                            active
                              ? "bg-[#f1f2f5] text-foreground ring-1 ring-black/[0.08] dark:bg-[#262630] dark:ring-0"
                              : "bg-[#f8f9fa] text-muted-foreground hover:text-foreground dark:bg-[#141419]"
                          )}
                        >
                          <span
                            style={{ backgroundColor: meta.dot }}
                            className="size-1.5 rounded-full"
                          />
                          <span>{meta.label}</span>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {/* Assignee Switcher */}
              <div>
                <span className="mb-1.5 block text-[10px] font-medium text-muted-foreground/80">
                  Owner
                </span>
                <div className="flex flex-wrap gap-1">
                  {ASSIGNEES.map((person) => {
                    const active = task.assignee.name === person.name;
                    return (
                      <button
                        key={person.name}
                        type="button"
                        onClick={() => onUpdate(task.id, { assignee: person })}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1.5 rounded-[7.5px] px-2 py-1 text-[10.5px] font-medium transition-colors",
                          active
                            ? "bg-[#f1f2f5] text-foreground ring-1 ring-black/[0.08] dark:bg-[#262630] dark:ring-0"
                            : "bg-[#f8f9fa] text-muted-foreground hover:text-foreground dark:bg-[#141419]"
                        )}
                      >
                        {person.avatar ? (
                          <img
                            src={person.avatar}
                            alt={person.name}
                            className="size-4 rounded-full object-cover"
                          />
                        ) : (
                          <span
                            style={{
                              backgroundColor: `color-mix(in srgb, ${person.tint} 18%, transparent)`,
                              color: person.tint,
                            }}
                            className="grid size-4 place-items-center rounded-full text-[8px] font-semibold"
                          >
                            {person.initials}
                          </span>
                        )}
                        <span>{person.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Labels */}
              <div>
                <span className="mb-1.5 block text-[10px] font-medium text-muted-foreground/80">
                  Labels
                </span>
                <div className="flex flex-wrap gap-1">
                  {AVAILABLE_LABELS.map((lbl) => {
                    const active = task.labels.includes(lbl);
                    return (
                      <button
                        key={lbl}
                        ref={(el) => {
                          if (el) labelNodesRef.current.set(lbl, el);
                          else labelNodesRef.current.delete(lbl);
                        }}
                        type="button"
                        onClick={() => handleToggleLabel(lbl)}
                        className={cn(
                          "cursor-pointer rounded-[6.5px] px-2 py-0.5 text-[10px] font-medium transition-colors",
                          active
                            ? "bg-[#31343d] text-white dark:bg-[#e7e9ee] dark:text-[#141416]"
                            : "bg-[#f4f5f7] text-muted-foreground hover:text-foreground dark:bg-white/[0.06]"
                        )}
                      >
                        {lbl}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Subtasks with Fade Pixel Dispersion on Delete */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[10px] font-medium text-muted-foreground/80 tabular-nums">
                  <span>Subtasks</span>
                  <span>
                    {task.subtasks.filter((s) => s.done).length}/
                    {task.subtasks.length}
                  </span>
                </div>
                <div className="space-y-1">
                  <AnimatePresence initial={false}>
                    {task.subtasks.map((st) => (
                      <motion.div
                        key={st.id}
                        ref={(el) => {
                          if (el) subtaskNodesRef.current.set(st.id, el);
                          else subtaskNodesRef.current.delete(st.id);
                        }}
                        layout
                        initial={{ opacity: 0, y: -3 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{
                          opacity: 0,
                          height: 0,
                          overflow: "hidden",
                          transition: {
                            opacity: { duration: 0.04 },
                            height: { duration: 0.22, delay: 0.14, ease: SILK_EASE },
                          },
                        }}
                        className="group flex items-center justify-between gap-2 rounded-[7.5px] bg-[#f7f7f9] px-2.5 py-1.5 dark:bg-[#141419]"
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleSubtask(st.id)}
                          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-[11px]"
                        >
                          <span
                            className={cn(
                              "grid size-3.5 shrink-0 place-items-center rounded-[4px] border transition-colors",
                              st.done
                                ? "border-emerald-600 bg-emerald-600 text-white"
                                : "border-black/[0.18] dark:border-white/[0.22]"
                            )}
                          >
                            {st.done && <Check className="size-2.5" strokeWidth={2.8} />}
                          </span>
                          <span
                            className={cn(
                              "truncate",
                              st.done
                                ? "text-muted-foreground line-through"
                                : "text-foreground/90"
                            )}
                          >
                            {st.label}
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${st.label}`}
                          onClick={() => handleRemoveSubtask(st.id, st.label)}
                          className="grid size-4.5 shrink-0 cursor-pointer place-items-center rounded-[4px] text-muted-foreground/60 opacity-0 transition-all hover:bg-rose-500/12 hover:text-rose-600 group-hover:opacity-100"
                        >
                          <X className="size-2.5" strokeWidth={2.2} />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <form onSubmit={handleAddSubtask} className="mt-2 flex gap-1.5">
                  <input
                    type="text"
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    placeholder="Add subtask..."
                    className="h-7 flex-1 rounded-[7px] bg-[#f4f5f7] px-2.5 text-[11px] text-foreground placeholder:text-muted-foreground/55 outline-none focus:bg-[#eceef2] dark:bg-[#131318] dark:focus:bg-[#1f1f27]"
                  />
                  <button
                    type="submit"
                    disabled={!newSubtask.trim()}
                    className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-[7px] bg-[#31343d] text-white transition-opacity disabled:opacity-30 dark:bg-[#e7e9ee] dark:text-[#141416]"
                  >
                    <Plus className="size-3.5" strokeWidth={2.2} />
                  </button>
                </form>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="flex shrink-0 items-center justify-between border-t border-black/[0.05] px-4 py-2.5 dark:border-white/[0.04]">
              <button
                type="button"
                onClick={() => {
                  if (drawerRef.current) {
                    triggerPixelDispersion({
                      element: drawerRef.current,
                      label: task.title,
                      direction: "up-right",
                      intensity: "normal",
                      durationScale: 1.12,
                      maxParticles: 960,
                    });
                  }
                  onDelete(task);
                  onClose();
                }}
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[11px] font-medium text-rose-600 transition-colors hover:bg-rose-500/10 dark:text-rose-400"
              >
                <Trash2 className="size-3" strokeWidth={1.9} />
                <span>Delete task</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-7 cursor-pointer rounded-[7px] bg-[#f3f4f6] px-3 text-[11px] font-medium text-foreground transition-colors hover:bg-[#e7e9ee] dark:bg-white/[0.08] dark:hover:bg-white/[0.12]"
              >
                Done
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
