"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  Kanban,
  List,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import {
  ASSIGNEES,
  COLUMNS,
  INITIAL_TASKS,
  SILK_EASE,
  SPRING_SNAPPY,
} from "./constants";
import { CreateTaskModal } from "./create-task-modal";
import { TaskCard, TaskCardSurface } from "./task-card";
import { TaskInspectorDrawer } from "./task-inspector-drawer";
import { TaskListView } from "./task-list-view";
import type {
  TaskAssignee,
  TaskItem,
  TaskManagerBlockProps,
  TaskPriority,
  TaskStatus,
  TaskViewMode,
} from "./types";

interface DragSessionMeta {
  task: TaskItem;
  width: number;
  initialX: number;
  initialY: number;
  isDark: boolean;
}

/**
 * Fade UI — Modular Task Manager Workspace Block:
 * - Zero-rerender 120fps pointer-driven drag-and-drop (direct DOM translate3d ref + static cached midpoint hit-testing = rock-solid accuracy!)
 * - Perforated cutout origin footprint + zero-layout-shift hairline target indicator
 * - Straight Z-axis elastic jump-settle bounce (`stiffness: 430, damping: 11`) on drop (zero sideways tilt, zero shimmer)
 * - Lightweight area-adaptive HiDPI Canvas pixel dispersion on delete + Undo restore
 */
export default function TaskManagerBlock({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: TaskManagerBlockProps) {
  const uid = useId();
  const undoTimerRef = useRef<number | null>(null);
  const addTimerRef = useRef<number | null>(null);
  const suppressClickRef = useRef<boolean>(false);
  const nextCodeNumRef = useRef<number>(121);

  // Direct DOM refs for 120fps zero-rerender pointer drag & accurate midpoint hit-testing
  const floatCardRef = useRef<HTMLDivElement | null>(null);
  const colRefs = useRef<Record<TaskStatus, HTMLDivElement | null>>({
    backlog: null,
    "in-progress": null,
    review: null,
    done: null,
  });

  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";

  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [viewMode, setViewMode] = useState<TaskViewMode>("board");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">("all");
  const [ownerFilter, setOwnerFilter] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState<boolean>(false);
  const [createDefaultStatus, setCreateDefaultStatus] = useState<TaskStatus>("backlog");

  // Mounted ONLY when drag starts and cleared on drop (zero state updates during mouse movement!)
  const [dragMeta, setDragMeta] = useState<DragSessionMeta | null>(null);
  const [listDraggingId, setListDraggingId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<TaskStatus | null>(null);
  const [dragOverCardId, setDragOverCardId] = useState<string | null>(null);

  const [dropStamps, setDropStamps] = useState<Record<string, number>>({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [lastDeleted, setLastDeleted] = useState<TaskItem | null>(null);

  const dragOverStatusRef = useRef<TaskStatus | null>(null);
  const dragOverCardIdRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      if (addTimerRef.current) window.clearTimeout(addTimerRef.current);
      document.body.style.cursor = "";
    };
  }, []);

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) ?? null,
    [tasks, selectedTaskId]
  );

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
      if (ownerFilter && t.assignee.name !== ownerFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        t.module.toLowerCase().includes(q) ||
        t.labels.some((l) => l.toLowerCase().includes(q)) ||
        t.assignee.name.toLowerCase().includes(q)
      );
    });
  }, [tasks, searchQuery, priorityFilter, ownerFilter]);

  const doneCount = tasks.filter((t) => t.status === "done").length;
  const reviewCount = tasks.filter((t) => t.status === "review").length;
  const activeCount = tasks.filter((t) => t.status === "in-progress").length;
  const totalCount = tasks.length;
  const progressRatio = totalCount > 0 ? doneCount / totalCount : 0;
  const progressPct = Math.round(progressRatio * 100);
  const ringCircumference = 2 * Math.PI * 7.5;

  const markJustAdded = (id: string) => {
    setJustAddedId(id);
    if (addTimerRef.current) window.clearTimeout(addTimerRef.current);
    addTimerRef.current = window.setTimeout(() => setJustAddedId(null), 950);
  };

  const triggerBounceSettle = (id: string) => {
    const stamp = Date.now();
    setDropStamps((prev) => ({ ...prev, [id]: stamp }));
  };

  const openCreateModal = (status: TaskStatus = "backlog") => {
    if (!interactive) return;
    if (soundEnabled) playSound("tick");
    setCreateDefaultStatus(status);
    setCreateOpen(true);
  };

  const handleCreateTask = (data: {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    labels: string[];
    dueDate: string;
    assignee: TaskAssignee;
  }) => {
    const code = `FD-${nextCodeNumRef.current++}`;
    const created: TaskItem = {
      id: `tsk-${Date.now()}`,
      code,
      module: data.labels[0] ? `${data.labels[0]} Track` : "Core Sprint",
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      labels: data.labels,
      dueDate: data.dueDate,
      assignee: data.assignee,
      collaborators: [data.assignee],
      comments: 0,
      attachments: 0,
      subtasks: [],
    };
    setTasks((prev) => [created, ...prev]);
    markJustAdded(created.id);
    if (soundEnabled) playSound("copy");
  };

  const handleUpdateTask = (taskId: string, patch: Partial<TaskItem>) => {
    if (soundEnabled && (patch.status || patch.priority)) playSound("tick");
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, ...patch } : t))
    );
  };

  const handleQuickComplete = (taskId: string) => {
    if (soundEnabled) playSound("copy");
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: t.status === "done" ? "in-progress" : "done",
              dueDate: t.status === "done" ? "Today" : "Completed",
            }
          : t
      )
    );
    triggerBounceSettle(taskId);
  };

  const handleDeleteTask = (task: TaskItem) => {
    if (soundEnabled) playSound("morph");
    setTasks((prev) => prev.filter((t) => t.id !== task.id));
    if (selectedTaskId === task.id) setSelectedTaskId(null);

    setLastDeleted(task);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => {
      setLastDeleted(null);
    }, 4200);
  };

  const handleUndoDelete = () => {
    if (!lastDeleted) return;
    if (soundEnabled) playSound("tick");
    setTasks((prev) => [lastDeleted, ...prev]);
    markJustAdded(lastDeleted.id);
    setLastDeleted(null);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  };

  const moveTask = (
    sourceId: string,
    targetStatus: TaskStatus,
    beforeTaskId?: string
  ) => {
    setTasks((prev) => {
      const moving = prev.find((t) => t.id === sourceId);
      if (!moving) return prev;

      const updated: TaskItem = {
        ...moving,
        status: targetStatus,
        dueDate:
          targetStatus === "done"
            ? "Completed"
            : moving.dueDate === "Completed"
              ? "Today"
              : moving.dueDate,
      };

      const withoutMoving = prev.filter((t) => t.id !== sourceId);
      if (beforeTaskId && beforeTaskId !== sourceId) {
        const insertIdx = withoutMoving.findIndex((t) => t.id === beforeTaskId);
        if (insertIdx >= 0) {
          const copy = [...withoutMoving];
          copy.splice(insertIdx, 0, updated);
          return copy;
        }
      }
      return [...withoutMoving, updated];
    });

    triggerBounceSettle(sourceId);
    if (soundEnabled) playSound(targetStatus === "done" ? "copy" : "tick");
  };

  /**
   * 120fps Zero-Rerender Pointer Drag:
   * - Captures static column & card midpoint rects ONCE on lift (zero DOM layout shift oscillation!)
   * - Moves portaled card directly via GPU `translate3d` on `floatCardRef` (ZERO React re-renders per mouse move!)
   * - Releases straight into a Z-axis elastic jump-settle bounce!
   */
  const handlePointerDragStart = (
    task: TaskItem,
    cardEl: HTMLDivElement,
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    if (!interactive) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const rect = cardEl.getBoundingClientRect();
    const offsetX = startX - rect.left;
    const offsetY = startY - rect.top;
    const isDark = Boolean(cardEl.closest(".dark"));

    let started = false;
    let cachedCols: {
      status: TaskStatus;
      rect: DOMRect;
      cards: { id: string; midY: number }[];
    }[] = [];

    const captureTargets = () => {
      cachedCols = COLUMNS.flatMap((c) => {
        const el = colRefs.current[c.id];
        if (!el) return [];
        const cRect = el.getBoundingClientRect();
        const cardEls = el.querySelectorAll<HTMLElement>("[data-tm-card]");
        const cards: { id: string; midY: number }[] = [];
        cardEls.forEach((node) => {
          const cid = node.dataset.tmCard;
          if (!cid || cid === task.id) return;
          const r = node.getBoundingClientRect();
          cards.push({ id: cid, midY: r.top + r.height * 0.5 });
        });
        return [{ status: c.id, rect: cRect, cards }];
      });
    };

    const onPointerMove = (moveEv: PointerEvent) => {
      const mx = moveEv.clientX;
      const my = moveEv.clientY;

      if (!started) {
        if (Math.hypot(mx - startX, my - startY) < 5) return;
        started = true;
        suppressClickRef.current = true;
        document.body.style.cursor = "grabbing";
        captureTargets();
        setDragMeta({
          task,
          width: rect.width,
          initialX: mx - offsetX,
          initialY: my - offsetY,
          isDark,
        });
        if (soundEnabled) playSound("tick");
        return;
      }

      // Direct GPU transform — zero React re-renders while moving!
      if (floatCardRef.current) {
        floatCardRef.current.style.transform = `translate3d(${mx - offsetX}px, ${my - offsetY}px, 0) scale(1.03)`;
      }

      // Accurate static-geometry column & card midpoint hit-testing (zero jumping!)
      let foundCol: TaskStatus | null = null;
      let foundBeforeCard: string | null = null;

      for (const col of cachedCols) {
        if (
          mx >= col.rect.left - 8 &&
          mx <= col.rect.right + 8 &&
          my >= col.rect.top - 24 &&
          my <= col.rect.bottom + 24
        ) {
          foundCol = col.status;
          for (const card of col.cards) {
            if (my < card.midY) {
              foundBeforeCard = card.id;
              break;
            }
          }
          break;
        }
      }

      if (dragOverStatusRef.current !== foundCol) {
        dragOverStatusRef.current = foundCol;
        setDragOverStatus(foundCol);
      }
      if (dragOverCardIdRef.current !== foundBeforeCard) {
        dragOverCardIdRef.current = foundBeforeCard;
        setDragOverCardId(foundBeforeCard);
      }
    };

    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      document.body.style.cursor = "";

      if (started) {
        const targetCol = dragOverStatusRef.current;
        const targetCard = dragOverCardIdRef.current;

        dragOverStatusRef.current = null;
        dragOverCardIdRef.current = null;
        setDragMeta(null);
        setDragOverStatus(null);
        setDragOverCardId(null);

        if (targetCol) {
          moveTask(task.id, targetCol, targetCard ?? undefined);
        } else {
          triggerBounceSettle(task.id);
        }

        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 60);
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
  };

  // List view drag handlers
  const handleListDragStart = (
    taskId: string,
    e: React.DragEvent<HTMLDivElement>
  ) => {
    if (!interactive) return;
    setListDraggingId(taskId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", taskId);
    if (soundEnabled) playSound("tick");
  };

  const handleListDragEnd = () => {
    setListDraggingId(null);
    setDragOverStatus(null);
  };

  const handleListDragOverGroup = (
    status: TaskStatus,
    e: React.DragEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverStatus !== status) setDragOverStatus(status);
  };

  const handleListDropOnGroup = (
    status: TaskStatus,
    e: React.DragEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    const id = listDraggingId || e.dataTransfer.getData("text/plain");
    if (id) moveTask(id, status);
    handleListDragEnd();
  };

  const draggingId = dragMeta?.task.id ?? null;

  return (
    <div className="@container w-full">
      <div
        className={cn(
          "relative flex h-[580px] w-full flex-col overflow-hidden bg-[#f6f7f9] font-sans select-none dark:bg-[#101013]",
          className
        )}
      >
        {/* TOP WORKSPACE HEADER BAR */}
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-black/[0.05] bg-white px-3.5 py-2.5 @min-[640px]:px-4 dark:border-white/[0.04] dark:bg-[#141418]">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-[7px] bg-[#f3f4f6] text-foreground dark:bg-white/[0.07]">
                <svg viewBox="0 0 18 18" className="size-4 -rotate-90" aria-hidden="true">
                  <circle
                    cx="9"
                    cy="9"
                    r="7.5"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.14"
                    strokeWidth="2"
                  />
                  <motion.circle
                    cx="9"
                    cy="9"
                    r="7.5"
                    fill="none"
                    stroke={progressRatio === 1 ? "#10b981" : primaryColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    animate={{
                      strokeDashoffset: ringCircumference * (1 - progressRatio),
                    }}
                    transition={{ duration: 0.45, ease: SILK_EASE }}
                  />
                </svg>
              </span>
              <div className="leading-[1.2]">
                <h3 className="text-[12.5px] font-medium tracking-[-0.02em] text-foreground">
                  Fade Core · Q4 Sprint
                </h3>
                <span className="block text-[9.5px] text-muted-foreground tabular-nums">
                  {doneCount} of {totalCount} completed · {progressPct}%
                </span>
              </div>
            </div>

            <span className="hidden h-4 w-px bg-black/[0.07] @min-[740px]:block dark:bg-white/[0.08]" />

            {/* Clickable Team Avatar Filter */}
            <div className="hidden items-center -space-x-1 @min-[740px]:flex">
              {ASSIGNEES.map((person) => {
                const active = ownerFilter === person.name;
                return (
                  <button
                    key={person.name}
                    type="button"
                    title={
                      active
                        ? `Showing ${person.name} (click to clear)`
                        : `Filter by ${person.name}`
                    }
                    onClick={() => {
                      if (!interactive) return;
                      if (soundEnabled) playSound("tick");
                      setOwnerFilter((cur) =>
                        cur === person.name ? null : person.name
                      );
                    }}
                    className={cn(
                      "relative cursor-pointer rounded-full ring-2 ring-white transition-all hover:z-10 hover:scale-105 dark:ring-[#141418]",
                      active
                        ? "z-10 scale-105 ring-[#2563eb] dark:ring-[#60a5fa]"
                        : ownerFilter
                          ? "opacity-40 hover:opacity-85"
                          : "opacity-90 hover:opacity-100"
                    )}
                  >
                    {person.avatar ? (
                      <img
                        src={person.avatar}
                        alt={person.name}
                        className="size-5.5 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        style={{
                          backgroundColor: `color-mix(in srgb, ${person.tint} 18%, var(--surface))`,
                          color: person.tint,
                        }}
                        className="grid size-5.5 place-items-center rounded-full text-[8.5px] font-semibold"
                      >
                        {person.initials}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: View Switcher + Search + Priority + New Task */}
          <div className="flex flex-wrap items-center gap-1.5">
            <LayoutGroup id={`${uid}-tm-views`}>
              <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.04] p-[2px] dark:bg-white/[0.05]">
                {(
                  [
                    { id: "board" as const, label: "Board", icon: Kanban },
                    { id: "list" as const, label: "List", icon: List },
                  ] as const
                ).map((v) => {
                  const Icon = v.icon;
                  const active = viewMode === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        if (!interactive) return;
                        if (soundEnabled) playSound("tick");
                        setViewMode(v.id);
                      }}
                      className={cn(
                        "relative inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 text-[10.5px] font-medium transition-colors",
                        active
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={`${uid}-view-pill`}
                          transition={SPRING_SNAPPY}
                          className="pointer-events-none absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0"
                        />
                      )}
                      <Icon className="relative z-10 size-3 opacity-75" strokeWidth={1.85} />
                      <span className="relative z-10">{v.label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            <div className="hidden h-7 w-32 items-center gap-1.5 rounded-[8px] bg-[#f4f5f7] px-2 text-muted-foreground transition-colors focus-within:bg-[#eceef2] @min-[640px]:flex dark:bg-[#1c1c23] dark:focus-within:bg-[#22222b]">
              <Search className="size-3 shrink-0 opacity-60" strokeWidth={1.9} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter..."
                className="w-full bg-transparent text-[10.5px] text-foreground placeholder:text-muted-foreground/55 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="cursor-pointer hover:text-foreground"
                >
                  <X className="size-2.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playSound("tick");
                setPriorityFilter((cur) =>
                  cur === "all" ? "urgent" : cur === "urgent" ? "high" : "all"
                );
              }}
              title="Cycle priority filter"
              className={cn(
                "hidden h-7 cursor-pointer items-center gap-1 rounded-[8px] px-2 text-[10.5px] font-medium transition-colors @min-[700px]:inline-flex",
                priorityFilter !== "all"
                  ? "bg-[#f1f2f5] text-foreground ring-1 ring-black/[0.08] dark:bg-[#25252f] dark:ring-0"
                  : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]"
              )}
            >
              <SlidersHorizontal className="size-3 opacity-75" strokeWidth={1.85} />
              <span>
                {priorityFilter === "all"
                  ? "Priority"
                  : priorityFilter === "urgent"
                    ? "Urgent"
                    : "High"}
              </span>
            </button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => openCreateModal("in-progress")}
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[8px] bg-[#31343d] px-2.5 text-[10.5px] font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.09)] transition-colors hover:bg-[#23262e] dark:bg-[#e7e9ee] dark:text-[#141416] dark:hover:bg-white"
            >
              <Plus className="size-3" strokeWidth={2.3} />
              <span>New task</span>
            </motion.button>
          </div>
        </header>

        {/* QUIET LIVE SPRINT TELEMETRY RIBBON */}
        <div className="hidden shrink-0 items-center justify-between border-b border-black/[0.045] bg-[#fafbfc] px-4 py-1.5 text-[10px] tabular-nums @min-[640px]:flex dark:border-white/[0.035] dark:bg-[#121216]">
          <div className="flex items-center gap-4 text-muted-foreground">
            <span>
              <strong className="font-medium text-foreground">{activeCount}</strong> in progress
            </span>
            <span>
              <strong className="font-medium text-foreground">{reviewCount}</strong> in review
            </span>
            <span>
              <strong className="font-medium text-foreground">{doneCount}</strong> shipped
            </span>
          </div>
          <span className="text-muted-foreground/75">
            Drag cards smoothly across stages
          </span>
        </div>

        {/* MAIN STAGE: FLUID 4-COLUMN BOARD OR LIST VIEW */}
        <AnimatePresence mode="wait" initial={false}>
          {viewMode === "board" ? (
            <motion.div
              key="board"
              initial={{ opacity: 0, filter: "blur(3px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(3px)" }}
              transition={{ duration: 0.18, ease: SILK_EASE }}
              className="no-scrollbar flex-1 overflow-x-auto overflow-y-hidden px-3 py-3 @min-[640px]:px-3.5"
            >
              <LayoutGroup id={`${uid}-kanban-board`}>
                <div className="grid h-full min-w-[660px] grid-cols-4 gap-2.5">
                  {COLUMNS.map((col) => {
                    const colTasks = filteredTasks.filter((t) => t.status === col.id);
                    const isDropTarget =
                      dragOverStatus === col.id &&
                      draggingId !== null &&
                      dragMeta?.task.status !== col.id;
                    const showTailLine =
                      dragOverStatus === col.id &&
                      draggingId !== null &&
                      !dragOverCardId;

                    return (
                      <div
                        key={col.id}
                        ref={(el) => {
                          colRefs.current[col.id] = el;
                        }}
                        data-tm-col={col.id}
                        className={cn(
                          "flex h-full min-h-0 flex-col rounded-[12px] p-2 transition-colors duration-150",
                          isDropTarget
                            ? "bg-[#e8edf6]/90 ring-1 ring-[#2563eb]/25 dark:bg-[#191d29] dark:ring-0"
                            : "bg-[#edeff3]/70 dark:bg-[#15151a]"
                        )}
                      >
                        {/* Column Header */}
                        <div className="mb-2 flex shrink-0 items-center justify-between px-1 pt-0.5">
                          <div className="flex items-center gap-1.5">
                            <span
                              style={{ backgroundColor: col.dot }}
                              className="h-3 w-[2.5px] rounded-full"
                            />
                            <span className="text-[11px] font-medium tracking-[-0.012em] text-foreground">
                              {col.label}
                            </span>
                            <span className="rounded-[5px] bg-black/[0.05] px-1.5 py-[0.5px] text-[9.5px] font-medium text-muted-foreground tabular-nums dark:bg-white/[0.07]">
                              {colTasks.length}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => openCreateModal(col.id)}
                            title={`Add to ${col.label}`}
                            className="grid size-5.5 cursor-pointer place-items-center rounded-[5.5px] text-muted-foreground/75 transition-colors hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.08]"
                          >
                            <Plus className="size-3" strokeWidth={2.1} />
                          </button>
                        </div>

                        {/* Column Scrollable Track with Soft Bottom Fade Mask */}
                        <div
                          style={{
                            WebkitMaskImage:
                              "linear-gradient(to bottom, black 0%, black 88%, transparent 100%)",
                            maskImage:
                              "linear-gradient(to bottom, black 0%, black 88%, transparent 100%)",
                          }}
                          className="no-scrollbar flex-1 space-y-2 overflow-y-auto pt-1 pb-6"
                        >
                          <AnimatePresence initial={false}>
                            {colTasks.map((task) => (
                              <TaskCard
                                key={task.id}
                                task={task}
                                isDragging={draggingId === task.id}
                                isDropBefore={
                                  dragOverCardId === task.id &&
                                  draggingId !== null &&
                                  draggingId !== task.id
                                }
                                dropStamp={dropStamps[task.id] ?? 0}
                                isJustAdded={justAddedId === task.id}
                                isSelected={selectedTaskId === task.id}
                                interactive={interactive}
                                accentColor={primaryColor}
                                onSelect={(t) => {
                                  if (suppressClickRef.current) return;
                                  if (soundEnabled) playSound("tick");
                                  setSelectedTaskId(t.id);
                                }}
                                onQuickComplete={handleQuickComplete}
                                onDelete={handleDeleteTask}
                                onPointerDragStart={handlePointerDragStart}
                              />
                            ))}
                          </AnimatePresence>

                          {/* Crisp Zero-Shift Tail Insertion Bar when dropping at end of column */}
                          {showTailLine && (
                            <div
                              aria-hidden="true"
                              className="flex items-center px-1 py-0.5"
                            >
                              <span
                                style={{ backgroundColor: primaryColor }}
                                className="size-1.5 rounded-full"
                              />
                              <span
                                style={{ backgroundColor: primaryColor }}
                                className="h-[2px] flex-1 rounded-full"
                              />
                            </div>
                          )}

                          {colTasks.length === 0 && !showTailLine && (
                            <div className="flex h-16 items-center justify-center rounded-[10px] border border-dashed border-black/[0.07] text-[10px] text-muted-foreground/55 dark:border-white/[0.06]">
                              <span>No tasks</span>
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => openCreateModal(col.id)}
                            className="flex w-full cursor-pointer items-center gap-1.5 rounded-[8px] px-2 py-1.5 text-[10.5px] font-medium text-muted-foreground/75 transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.055]"
                          >
                            <Plus className="size-3 opacity-75" strokeWidth={2} />
                            <span>Add task</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </LayoutGroup>
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0, filter: "blur(3px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(3px)" }}
              transition={{ duration: 0.18, ease: SILK_EASE }}
              className="flex min-h-0 flex-1 flex-col"
            >
              <TaskListView
                tasks={filteredTasks}
                draggingId={listDraggingId}
                dragOverStatus={dragOverStatus}
                selectedId={selectedTaskId}
                interactive={interactive}
                onSelect={(t) => {
                  if (soundEnabled) playSound("tick");
                  setSelectedTaskId(t.id);
                }}
                onQuickComplete={handleQuickComplete}
                onDelete={handleDeleteTask}
                onOpenCreate={openCreateModal}
                onDragStart={handleListDragStart}
                onDragEnd={handleListDragEnd}
                onDragOverGroup={handleListDragOverGroup}
                onDropOnGroup={handleListDropOnGroup}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ZERO-RERENDER 120FPS PORTALED FLOATING DRAG CARD (Direct GPU translate3d!) */}
        {dragMeta &&
          typeof document !== "undefined" &&
          createPortal(
            <div
              ref={floatCardRef}
              className={cn(dragMeta.isDark && "dark")}
              style={{
                position: "fixed",
                left: 0,
                top: 0,
                width: dragMeta.width,
                zIndex: 9990,
                pointerEvents: "none",
                willChange: "transform",
                transform: `translate3d(${dragMeta.initialX}px, ${dragMeta.initialY}px, 0) scale(1.03)`,
              }}
            >
              <TaskCardSurface
                task={dragMeta.task}
                accentColor={primaryColor}
                isFloating
                interactive={false}
              />
            </div>,
            document.body
          )}

        {/* FLOATING UNDO TOAST */}
        <AnimatePresence>
          {lastDeleted && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 8, scale: 0.96, filter: "blur(3px)" }}
              transition={{ duration: 0.2, ease: SILK_EASE }}
              className="absolute bottom-3.5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2.5 rounded-[10px] border border-black/[0.08] bg-white px-3 py-1.5 text-[11px] shadow-[0_10px_26px_-10px_rgba(15,23,42,0.18)] dark:border-transparent dark:bg-[#22222b] dark:shadow-none"
            >
              <span className="max-w-[180px] truncate text-muted-foreground">
                Dissolved{" "}
                <span className="font-medium text-foreground">
                  {lastDeleted.code}
                </span>
              </span>
              <button
                type="button"
                onClick={handleUndoDelete}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-[#f3f4f6] px-2 py-0.5 text-[10.5px] font-medium text-foreground transition-colors hover:bg-[#e7e9ee] dark:bg-white/[0.1] dark:hover:bg-white/[0.16]"
              >
                <RotateCcw className="size-2.5" strokeWidth={2.1} />
                <span>Undo</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SLIDE-OVER TASK INSPECTOR DRAWER */}
        <TaskInspectorDrawer
          task={selectedTask}
          onClose={() => setSelectedTaskId(null)}
          onUpdate={handleUpdateTask}
          onDelete={handleDeleteTask}
        />

        {/* DOUBLE-BEZEL CREATE TASK MODAL */}
        <CreateTaskModal
          open={createOpen}
          defaultStatus={createDefaultStatus}
          onClose={() => setCreateOpen(false)}
          onCreate={handleCreateTask}
        />
      </div>
    </div>
  );
}
