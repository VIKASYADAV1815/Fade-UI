"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Check,
  Flag,
  MessageSquare,
  Paperclip,
  Scissors,
  X,
} from "lucide-react";
import {
  triggerPixelCoalescence,
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import {
  PRIORITY_META,
  SILK_EASE,
  SPRING_BOUNCE_SETTLE,
  SPRING_CARD,
} from "./constants";
import type { TaskItem } from "./types";

interface TaskCardSurfaceProps {
  task: TaskItem;
  accentColor: string;
  isSelected?: boolean;
  isFloating?: boolean;
  interactive?: boolean;
  onQuickComplete?: (taskId: string) => void;
  onDeleteClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

/**
 * Rich Architectural Task Card Surface — shared cleanly between live board slots
 * and the lightweight zero-rerender floating pointer-drag card.
 */
export function TaskCardSurface({
  task,
  accentColor,
  isSelected = false,
  isFloating = false,
  interactive = true,
  onQuickComplete,
  onDeleteClick,
}: TaskCardSurfaceProps) {
  const priority = PRIORITY_META[task.priority];
  const doneSubs = task.subtasks.filter((s) => s.done).length;
  const totalSubs = task.subtasks.length;
  const pct = totalSubs > 0 ? Math.round((doneSubs / totalSubs) * 100) : 0;
  const donutCirc = 2 * Math.PI * 4.6;
  const isDone = task.status === "done";
  const team =
    task.collaborators && task.collaborators.length > 0
      ? task.collaborators
      : [task.assignee];

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-[12px] border border-black/[0.065] bg-white p-3 transition-colors dark:border-transparent dark:bg-[#1e1e25]",
        isFloating
          ? "shadow-[0_20px_38px_-12px_rgba(15,23,42,0.22),0_4px_10px_-3px_rgba(15,23,42,0.1)] ring-1 ring-black/[0.08] dark:bg-[#25252f] dark:shadow-[0_22px_42px_-12px_rgba(0,0,0,0.65)] dark:ring-0"
          : "shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-black/[0.12] hover:shadow-[0_5px_12px_-7px_rgba(15,23,42,0.09)] dark:shadow-none dark:hover:border-transparent dark:hover:bg-[#23232c]",
        isSelected &&
          !isFloating &&
          "ring-1 ring-[#2563eb]/35 dark:bg-[#25252f] dark:ring-0"
      )}
    >
      {/* Row 1: Code + Flag Priority Pill + Hover Actions */}
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="text-[9.5px] font-medium text-muted-foreground/75 tabular-nums">
            {task.code}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1px] text-[8.5px] font-medium",
              priority.badgeClass
            )}
          >
            <Flag className="size-2.5" strokeWidth={2.1} />
            <span>{priority.label}</span>
          </span>
        </div>

        {!isFloating && (
          <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
            <button
              type="button"
              title={isDone ? "Reopen task" : "Mark done"}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                if (interactive && onQuickComplete) onQuickComplete(task.id);
              }}
              className={cn(
                "grid size-5 cursor-pointer place-items-center rounded-[5px] transition-colors",
                isDone
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                  : "text-muted-foreground hover:bg-black/[0.05] hover:text-emerald-600 dark:hover:bg-white/[0.08]"
              )}
            >
              <Check className="size-2.5" strokeWidth={2.5} />
            </button>
            <button
              type="button"
              title="Dissolve task"
              aria-label={`Delete ${task.title}`}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onDeleteClick}
              className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-muted-foreground transition-colors hover:bg-rose-500/12 hover:text-rose-600 dark:hover:text-rose-400"
            >
              <X className="size-2.5" strokeWidth={2.2} />
            </button>
          </div>
        )}
      </div>

      {/* Row 2: Title + Contextual 1-Line Subtitle */}
      <p
        className={cn(
          "mt-2 line-clamp-2 text-[12px] font-medium leading-[1.35] tracking-[-0.014em] text-foreground transition-colors",
          isDone && "text-muted-foreground line-through"
        )}
      >
        {task.title}
      </p>
      <p className="mt-0.5 line-clamp-1 text-[10px] leading-[1.4] text-muted-foreground/75">
        {task.module} · {task.description}
      </p>

      {/* Row 3: Due Date Pill + Labels */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1">
        <span className="inline-flex items-center gap-1 rounded-[5px] bg-[#f4f5f7] px-1.5 py-[2px] text-[9px] font-medium text-foreground/75 tabular-nums dark:bg-white/[0.06]">
          <Calendar className="size-2.5 opacity-60" strokeWidth={1.9} />
          <span>{task.dueDate}</span>
        </span>
        {task.labels.slice(0, 2).map((lbl) => (
          <span
            key={lbl}
            className="rounded-[5px] bg-[#f4f5f7] px-1.5 py-[2px] text-[9px] font-medium text-muted-foreground dark:bg-white/[0.055]"
          >
            {lbl}
          </span>
        ))}
      </div>

      {/* Row 4: Rich Footer — Stacked Avatars + Radial Subtask Donut + Comments & Attachments */}
      <div className="mt-2.5 flex items-center justify-between border-t border-black/[0.045] pt-2 dark:border-white/[0.04]">
        <div className="flex items-center -space-x-1.5">
          {team.slice(0, 3).map((person) =>
            person.avatar ? (
              <img
                key={person.name}
                src={person.avatar}
                alt={person.name}
                title={person.name}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
                className="size-5 rounded-full object-cover ring-[1.5px] ring-white dark:ring-[#1e1e25]"
              />
            ) : (
              <span
                key={person.name}
                title={person.name}
                style={{
                  backgroundColor: `color-mix(in srgb, ${person.tint} 18%, var(--surface))`,
                  color: person.tint,
                }}
                className="grid size-5 place-items-center rounded-full text-[8px] font-semibold ring-[1.5px] ring-white dark:ring-[#1e1e25]"
              >
                {person.initials}
              </span>
            )
          )}
        </div>

        <div className="flex items-center gap-2 text-[9.5px] text-muted-foreground/75 tabular-nums">
          {totalSubs > 0 && (
            <span className="inline-flex items-center gap-1">
              <svg viewBox="0 0 12 12" className="size-3 -rotate-90" aria-hidden="true">
                <circle
                  cx="6"
                  cy="6"
                  r="4.6"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.18"
                  strokeWidth="1.5"
                />
                <circle
                  cx="6"
                  cy="6"
                  r="4.6"
                  fill="none"
                  stroke={doneSubs === totalSubs ? "#10b981" : accentColor}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray={donutCirc}
                  strokeDashoffset={donutCirc * (1 - pct / 100)}
                />
              </svg>
              <span>{pct}%</span>
            </span>
          )}
          {task.comments > 0 && (
            <span className="inline-flex items-center gap-0.5">
              <MessageSquare className="size-2.5 opacity-60" strokeWidth={1.85} />
              <span>{task.comments}</span>
            </span>
          )}
          {task.attachments > 0 && (
            <span className="inline-flex items-center gap-0.5">
              <Paperclip className="size-2.5 opacity-60" strokeWidth={1.85} />
              <span>{task.attachments}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

interface TaskCardProps {
  task: TaskItem;
  isDragging: boolean;
  isDropBefore: boolean;
  dropStamp: number;
  isJustAdded: boolean;
  isSelected: boolean;
  interactive: boolean;
  accentColor: string;
  onSelect: (task: TaskItem) => void;
  onQuickComplete: (taskId: string) => void;
  onDelete: (task: TaskItem) => void;
  onPointerDragStart: (
    task: TaskItem,
    cardEl: HTMLDivElement,
    e: React.PointerEvent<HTMLDivElement>
  ) => void;
}

export function TaskCard({
  task,
  isDragging,
  isDropBefore,
  dropStamp,
  isJustAdded,
  isSelected,
  interactive,
  accentColor,
  onSelect,
  onQuickComplete,
  onDelete,
  onPointerDragStart,
}: TaskCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const coalescedRef = useRef<boolean>(false);
  const isJustDropped = dropStamp > 0;

  // Lightweight reverse Fade pixel coalescence on newly created / undone tasks
  useEffect(() => {
    if (!isJustAdded || coalescedRef.current || !cardRef.current) return;
    coalescedRef.current = true;
    const raf = window.requestAnimationFrame(() => {
      if (!cardRef.current) return;
      triggerPixelCoalescence({
        element: cardRef.current,
        label: task.title,
        subtitle: task.description,
        direction: "up-right",
        intensity: "subtle",
        durationScale: 0.85,
        maxParticles: 900,
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isJustAdded, task.title, task.description]);

  const handleDeleteClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!interactive) return;
    if (cardRef.current) {
      triggerPixelDispersion({
        element: cardRef.current,
        label: task.title,
        subtitle: task.description,
        direction: "up-right",
        intensity: "normal",
        durationScale: 1.05,
        maxParticles: 1350,
      });
    }
    onDelete(task);
  };

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{
        opacity: 0,
        height: 0,
        marginBottom: 0,
        overflow: "hidden",
        transition: {
          opacity: { duration: 0.035 },
          height: { duration: 0.24, delay: 0.16, ease: SILK_EASE },
        },
      }}
      transition={{ layout: SPRING_CARD, duration: 0.22, ease: SILK_EASE }}
      data-tm-card={task.id}
      style={{ perspective: "900px" }}
      className="relative"
    >
      {/* Zero-layout-shift crisp hairline insertion bar (never shifts cards under pointer!) */}
      {isDropBefore && !isDragging && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[5px] inset-x-1 z-20 flex items-center"
        >
          <span
            style={{ backgroundColor: accentColor }}
            className="size-1.5 -ml-0.5 shrink-0 rounded-full"
          />
          <span
            style={{ backgroundColor: accentColor }}
            className="h-[2px] flex-1 rounded-full"
          />
        </div>
      )}

      {/* Subtle straight Z-axis receding depth echo right behind the settled card (zero shimmer!) */}
      <AnimatePresence>
        {isJustDropped && (
          <motion.div
            key={`echo-${dropStamp}`}
            aria-hidden="true"
            initial={{ opacity: 0.35, scale: 1.01 }}
            animate={{ opacity: 0, scale: 1.05 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: SILK_EASE }}
            style={{
              boxShadow: `0 0 0 1.5px color-mix(in srgb, ${accentColor} 38%, transparent)`,
            }}
            className="pointer-events-none absolute inset-0 z-0 rounded-[12px]"
          />
        )}
      </AnimatePresence>

      {/* Crisp Perforated Cutout Footprint while lifted (zero heavy canvas lag!) */}
      {isDragging ? (
        <div className="relative flex min-h-[126px] flex-col items-center justify-center overflow-hidden rounded-[12px] border-[1.5px] border-dashed border-black/[0.14] bg-black/[0.03] px-3 py-4 text-center dark:border-white/[0.11] dark:bg-white/[0.035]">
          <Scissors
            className="mb-1 size-3.5 text-muted-foreground/50"
            strokeWidth={1.75}
          />
          <span className="text-[10px] font-medium text-muted-foreground/75 tabular-nums">
            {task.code}
          </span>
        </div>
      ) : (
        /* Straight Z-Axis Elastic Jump-Settle Bounce toward viewer (NO sideways tilt, NO shimmer!) */
        <motion.div
          key={`settle-${dropStamp}`}
          initial={isJustDropped ? { scale: 1.075, z: 42 } : false}
          animate={{ scale: 1, z: 0 }}
          transition={isJustDropped ? SPRING_BOUNCE_SETTLE : SPRING_CARD}
          style={{ transformStyle: "preserve-3d", willChange: "transform" }}
          className="relative z-10"
        >
          <div
            ref={cardRef}
            onPointerDown={(e) => {
              if (!interactive || e.button !== 0 || !cardRef.current) return;
              onPointerDragStart(task, cardRef.current, e);
            }}
            onClick={() => {
              if (interactive) onSelect(task);
            }}
            className="cursor-grab touch-none active:cursor-grabbing"
          >
            <TaskCardSurface
              task={task}
              accentColor={accentColor}
              isSelected={isSelected}
              interactive={interactive}
              onQuickComplete={onQuickComplete}
              onDeleteClick={handleDeleteClick}
            />
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
