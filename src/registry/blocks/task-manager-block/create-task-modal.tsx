"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ASSIGNEES,
  AVAILABLE_LABELS,
  COLUMNS,
  PRIORITY_META,
  SILK_EASE,
} from "./constants";
import type { TaskAssignee, TaskPriority, TaskStatus } from "./types";

interface CreateTaskModalProps {
  open: boolean;
  defaultStatus: TaskStatus;
  onClose: () => void;
  onCreate: (data: {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    labels: string[];
    dueDate: string;
    assignee: TaskAssignee;
  }) => void;
}

const DUE_PRESETS = ["Today", "Tomorrow", "Dec 18", "Next week"];

export function CreateTaskModal({
  open,
  defaultStatus,
  onClose,
  onCreate,
}: CreateTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [labels, setLabels] = useState<string[]>(["Core"]);
  const [dueDate, setDueDate] = useState("Tomorrow");
  const [assignee, setAssignee] = useState<TaskAssignee>(ASSIGNEES[0]);

  useEffect(() => {
    setStatus(defaultStatus);
  }, [defaultStatus, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreate({
      title: title.trim(),
      description: description.trim() || "Scoped for current Fade UI sprint.",
      status,
      priority,
      labels,
      dueDate,
      assignee,
    });
    setTitle("");
    setDescription("");
    setPriority("medium");
    setLabels(["Core"]);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/20 backdrop-blur-[2px] dark:bg-black/55"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8, filter: "blur(3px)" }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.96, y: 6, filter: "blur(3px)" }}
            transition={{ duration: 0.2, ease: SILK_EASE }}
            className="relative z-10 w-full max-w-[390px] rounded-[15px] bg-[#f3f4f6] p-[3.5px] shadow-[0_18px_40px_-14px_rgba(15,23,42,0.22)] ring-1 ring-black/[0.07] dark:bg-[#101014] dark:shadow-none dark:ring-0"
          >
            <form
              onSubmit={handleSubmit}
              className="rounded-[12px] bg-white p-4 dark:bg-[#1c1c23]"
            >
              <div className="flex items-center justify-between pb-3">
                <h4 className="text-[13.5px] font-medium tracking-[-0.02em] text-foreground">
                  New sprint task
                </h4>
                <button
                  type="button"
                  onClick={onClose}
                  className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-muted-foreground hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
                >
                  <X className="size-3.5" />
                </button>
              </div>

              <div className="space-y-3">
                <input
                  autoFocus
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Task title..."
                  className="h-9 w-full rounded-[8.5px] bg-[#f6f7f9] px-3 text-[12px] font-medium text-foreground placeholder:text-muted-foreground/55 outline-none focus:bg-[#eef0f4] dark:bg-[#141419] dark:focus:bg-[#23232c]"
                />

                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short context or acceptance note (optional)..."
                  className="w-full resize-none rounded-[8.5px] bg-[#f6f7f9] px-3 py-2 text-[11.5px] text-foreground placeholder:text-muted-foreground/55 outline-none focus:bg-[#eef0f4] dark:bg-[#141419] dark:focus:bg-[#23232c]"
                />

                {/* Stage + Priority */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="mb-1 block text-[9.5px] font-medium text-muted-foreground/75">
                      Column
                    </span>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as TaskStatus)}
                      className="h-8 w-full cursor-pointer rounded-[7.5px] bg-[#f6f7f9] px-2 text-[11px] font-medium text-foreground outline-none dark:bg-[#141419]"
                    >
                      {COLUMNS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="mb-1 block text-[9.5px] font-medium text-muted-foreground/75">
                      Priority
                    </span>
                    <select
                      value={priority}
                      onChange={(e) =>
                        setPriority(e.target.value as TaskPriority)
                      }
                      className="h-8 w-full cursor-pointer rounded-[7.5px] bg-[#f6f7f9] px-2 text-[11px] font-medium text-foreground outline-none dark:bg-[#141419]"
                    >
                      {(
                        ["urgent", "high", "medium", "low"] as TaskPriority[]
                      ).map((p) => (
                        <option key={p} value={p}>
                          {PRIORITY_META[p].label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Labels */}
                <div>
                  <span className="mb-1 block text-[9.5px] font-medium text-muted-foreground/75">
                    Labels
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {AVAILABLE_LABELS.map((lbl) => {
                      const active = labels.includes(lbl);
                      return (
                        <button
                          key={lbl}
                          type="button"
                          onClick={() =>
                            setLabels((prev) =>
                              prev.includes(lbl)
                                ? prev.filter((x) => x !== lbl)
                                : [...prev, lbl]
                            )
                          }
                          className={cn(
                            "cursor-pointer rounded-[6px] px-2 py-0.5 text-[10px] font-medium transition-colors",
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

                {/* Due date + Assignee */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <div className="flex items-center gap-1">
                    {DUE_PRESETS.slice(0, 3).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDueDate(d)}
                        className={cn(
                          "cursor-pointer rounded-[6px] px-2 py-1 text-[9.5px] font-medium transition-colors",
                          dueDate === d
                            ? "bg-[#f1f2f5] text-foreground ring-1 ring-black/[0.08] dark:bg-[#272732] dark:ring-0"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {d}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1">
                    {ASSIGNEES.map((a) => {
                      const sel = assignee.name === a.name;
                      return (
                        <button
                          key={a.name}
                          type="button"
                          title={a.name}
                          onClick={() => setAssignee(a)}
                          className={cn(
                            "rounded-full p-[1.5px] transition-all cursor-pointer",
                            sel
                              ? "ring-2 ring-[#2563eb]"
                              : "opacity-55 hover:opacity-100"
                          )}
                        >
                          {a.avatar ? (
                            <img
                              src={a.avatar}
                              alt={a.name}
                              className="size-5 rounded-full object-cover"
                            />
                          ) : (
                            <span
                              style={{
                                backgroundColor: `color-mix(in srgb, ${a.tint} 18%, transparent)`,
                                color: a.tint,
                              }}
                              className="grid size-5 place-items-center rounded-full text-[8px] font-semibold"
                            >
                              {a.initials}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-1.5 border-t border-black/[0.05] pt-3 dark:border-white/[0.04]">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-7.5 cursor-pointer rounded-[7.5px] px-3 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!title.trim()}
                  className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-[7.5px] bg-[#31343d] px-3 text-[11px] font-medium text-white transition-opacity hover:bg-[#22252d] disabled:opacity-35 dark:bg-[#e7e9ee] dark:text-[#141416]"
                >
                  <Plus className="size-3" strokeWidth={2.2} />
                  <span>Create task</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
