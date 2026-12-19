"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface InlineEditableFieldProps {
  defaultTitle?: string;
  defaultSummary?: string;
  defaultNote?: string;
  onSave?: (data: { title: string; summary: string; note: string }) => void;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

type FieldKey = "title" | "summary" | "note";

const DEFAULT_TITLE = "Autumn Editorial Shoot";
const DEFAULT_SUMMARY = "Minimal lookbook layout & studio lighting notes";
const DEFAULT_NOTE =
  "Keep daylight diffusers soft on the left backdrop and leave generous breathing space around portrait crops.";

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export function InlineEditableField({
  defaultTitle = DEFAULT_TITLE,
  defaultSummary = DEFAULT_SUMMARY,
  defaultNote = DEFAULT_NOTE,
  onSave,
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  className,
}: InlineEditableFieldProps) {
  const prefersReduced = useReducedMotion();
  const [title, setTitle] = useState(defaultTitle);
  const [summary, setSummary] = useState(defaultSummary);
  const [note, setNote] = useState(defaultNote);

  const [editing, setEditing] = useState<FieldKey | null>(null);
  const [draft, setDraft] = useState("");
  const [savedLabel, setSavedLabel] = useState<string | null>(null);

  const noteBoxRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const flashSaved = (msg: string) => {
    setSavedLabel(msg);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setSavedLabel(null), 1700);
  };

  const beginEdit = (field: FieldKey, currentVal: string) => {
    if (compact) return;
    setEditing(field);
    setDraft(currentVal);
    if (soundEnabled) playSound("tick");
  };

  const commitEdit = () => {
    if (!editing) return;
    const cleaned = draft.trim();
    const nextTitle = editing === "title" && cleaned ? cleaned : title;
    const nextSummary = editing === "summary" && cleaned ? cleaned : summary;
    const nextNote = editing === "note" ? cleaned : note;

    setTitle(nextTitle);
    setSummary(nextSummary);
    setNote(nextNote);
    setEditing(null);

    if (soundEnabled) playSound("copy");
    flashSaved("Saved");
    onSave?.({ title: nextTitle, summary: nextSummary, note: nextNote });
  };

  const cancelEdit = () => {
    setEditing(null);
    if (soundEnabled) playSound("tick");
  };

  const clearNoteWithFade = () => {
    if (compact || !note) return;
    if (fadeEnabled && !prefersReduced && noteBoxRef.current) {
      triggerPixelDispersion({
        element: noteBoxRef.current,
        label: note.slice(0, 40),
        direction: "up-right",
        intensity: "subtle",
        durationScale: 0.78,
        maxParticles: 520,
      });
    }
    if (soundEnabled) playSound("morph");
    setNote("");
    setEditing(null);
    flashSaved("Cleared note");
  };

  const restoreNote = () => {
    setNote(defaultNote);
    if (soundEnabled) playSound("tick");
    flashSaved("Restored");
  };

  return (
    <div
      className={cn(
        "relative mx-auto w-full font-sans",
        compact ? "max-w-[366px]" : "max-w-[456px]",
        className
      )}
    >
      {/* Clean Minimal Shadcn Double-Bezel Card */}
      <div className="rounded-[18px] bg-[#f4f4f6] p-[5px] ring-1 ring-black/[0.06] dark:bg-[#0e0e12] dark:ring-0">
        <div className="overflow-hidden rounded-[13px] bg-white p-4 ring-1 ring-black/[0.045] dark:bg-[#16161d] dark:ring-0">
          {/* Quiet Header Bar */}
          <div className="mb-3 flex items-center justify-between text-[11px]">
            <span className="font-medium text-zinc-400 dark:text-zinc-500">
              Click any field to edit
            </span>
            <AnimatePresence mode="wait" initial={false}>
              {savedLabel ? (
                <motion.span
                  key={savedLabel}
                  initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
                  transition={{ duration: 0.16, ease: SILK_EASE }}
                  className="inline-flex items-center gap-1 rounded-[6px] bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-700 dark:text-emerald-400"
                >
                  <Check className="size-3" strokeWidth={2.5} />
                  <span>{savedLabel}</span>
                </motion.span>
              ) : (
                <motion.span
                  key="hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-zinc-400 dark:text-zinc-500"
                >
                  ↵ Save · Esc Cancel
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {/* Inline Editable Title (Zero Layout Shift) */}
          <div className="min-h-[34px]">
            {editing === "title" ? (
              <input
                autoFocus
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={commitEdit}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitEdit();
                  if (e.key === "Escape") cancelEdit();
                }}
                className="w-full rounded-[8px] bg-[#f4f4f6] px-2 py-1 text-[16px] font-semibold tracking-[-0.02em] text-zinc-950 ring-1 ring-black/[0.12] focus:outline-none dark:bg-[#22222d] dark:text-white dark:ring-0"
              />
            ) : (
              <button
                type="button"
                onClick={() => beginEdit("title", title)}
                className={cn(
                  "group flex w-full items-center justify-between gap-2 rounded-[8px] px-2 py-1 text-left transition-colors hover:bg-zinc-100/80 dark:hover:bg-[#1f1f2a]",
                  !compact && "cursor-text"
                )}
              >
                <span className="truncate text-[16px] font-semibold tracking-[-0.02em] text-zinc-950 dark:text-white">
                  {title}
                </span>
                {!compact && (
                  <Pencil className="size-3.5 shrink-0 text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100" />
                )}
              </button>
            )}
          </div>

          {/* Inline Editable Subtitle */}
          <div className="mt-0.5 min-h-[28px]">
            {editing === "summary" ? (
              <input
                autoFocus
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={commitEdit}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitEdit();
                  if (e.key === "Escape") cancelEdit();
                }}
                className="w-full rounded-[7px] bg-[#f4f4f6] px-2 py-1 text-[12.5px] font-normal text-zinc-700 ring-1 ring-black/[0.12] focus:outline-none dark:bg-[#22222d] dark:text-zinc-200 dark:ring-0"
              />
            ) : (
              <button
                type="button"
                onClick={() => beginEdit("summary", summary)}
                className={cn(
                  "group flex w-full items-center justify-between gap-2 rounded-[7px] px-2 py-1 text-left transition-colors hover:bg-zinc-100/80 dark:hover:bg-[#1f1f2a]",
                  !compact && "cursor-text"
                )}
              >
                <span className="truncate text-[12.5px] font-normal text-zinc-500 dark:text-zinc-400">
                  {summary}
                </span>
                {!compact && (
                  <Pencil className="size-3 shrink-0 text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100" />
                )}
              </button>
            )}
          </div>

          {/* Inline Editable Notes Well with Fade Clear */}
          <div className="mt-3 border-t border-black/[0.05] pt-3 dark:border-[#22222c]">
            <div className="mb-1.5 flex items-center justify-between px-2">
              <span className="text-[10.5px] font-medium text-zinc-400 dark:text-zinc-500">
                Notes
              </span>
              {!compact &&
                (note ? (
                  <button
                    type="button"
                    onClick={clearNoteWithFade}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-[10.5px] font-medium text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-500 dark:hover:bg-[#23232f] dark:hover:text-zinc-200"
                  >
                    <Trash2 className="size-2.5" />
                    <span>Clear</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={restoreNote}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-[10.5px] font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-[#23232f] dark:hover:text-white"
                  >
                    <RotateCcw className="size-2.5" />
                    <span>Restore</span>
                  </button>
                ))}
            </div>

            <div ref={noteBoxRef}>
              {editing === "note" ? (
                <textarea
                  autoFocus
                  rows={3}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onBlur={commitEdit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      commitEdit();
                    }
                    if (e.key === "Escape") cancelEdit();
                  }}
                  className="w-full resize-none rounded-[9px] bg-[#f4f4f6] px-2.5 py-2 text-[12.5px] leading-[1.58] text-zinc-800 ring-1 ring-black/[0.12] focus:outline-none dark:bg-[#22222d] dark:text-zinc-200 dark:ring-0"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => beginEdit("note", note)}
                  className={cn(
                    "w-full rounded-[9px] px-2.5 py-2 text-left text-[12.5px] leading-[1.58] transition-colors hover:bg-zinc-100/75 dark:hover:bg-[#1f1f2a]",
                    !compact && "cursor-text",
                    note
                      ? "text-zinc-600 dark:text-zinc-300"
                      : "text-zinc-400 italic dark:text-zinc-500"
                  )}
                >
                  {note || "Add a quick note…"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InlineEditableField;
