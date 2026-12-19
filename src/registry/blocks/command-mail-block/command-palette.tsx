"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCheck,
  Cpu,
  Inbox,
  Pencil,
  Search,
  Send,
  Users,
  X,
} from "lucide-react";
import { playSound } from "@/lib/sound";
import { SILK_EASE } from "./constants";
import type { SplitBucket } from "./types";

interface CommandPaletteProps {
  open: boolean;
  soundEnabled: boolean;
  onClose: () => void;
  onAction: (action: {
    type: "compose" | "mark-all-read" | "done-current" | "switch-bucket";
    bucket?: SplitBucket;
  }) => void;
}

export function MailCommandPalette({
  open,
  soundEnabled,
  onClose,
  onAction,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");

  const commands = useMemo(
    () => [
      {
        id: "compose",
        label: "Compose new message",
        hint: "New mail",
        icon: Pencil,
        run: () => onAction({ type: "compose" }),
      },
      {
        id: "done",
        label: "Mark active conversation done",
        hint: "E",
        icon: Check,
        run: () => onAction({ type: "done-current" }),
      },
      {
        id: "read-all",
        label: "Mark all in current split as read",
        hint: "Inbox zero",
        icon: CheckCheck,
        run: () => onAction({ type: "mark-all-read" }),
      },
      {
        id: "vip",
        label: "Jump to VIP split",
        hint: "Split",
        icon: Inbox,
        run: () => onAction({ type: "switch-bucket", bucket: "vip" }),
      },
      {
        id: "team",
        label: "Jump to Team split",
        hint: "Split",
        icon: Users,
        run: () => onAction({ type: "switch-bucket", bucket: "team" }),
      },
      {
        id: "updates",
        label: "Jump to Updates split",
        hint: "Split",
        icon: Cpu,
        run: () => onAction({ type: "switch-bucket", bucket: "updates" }),
      },
    ],
    [onAction]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
    );
  }, [commands, query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14, ease: SILK_EASE }}
          onClick={onClose}
          className="absolute inset-0 z-50 flex items-start justify-center bg-black/25 p-4 pt-16 backdrop-blur-[2px] dark:bg-black/55"
        >
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: SILK_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] overflow-hidden rounded-[13px] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.16)] ring-1 ring-black/[0.07] dark:bg-[#1c1c22] dark:shadow-[0_24px_60px_rgba(0,0,0,0.6)] dark:ring-0"
          >
            <div className="flex items-center gap-2 border-b border-black/[0.06] px-3.5 py-2.5 dark:border-transparent dark:bg-[#17171d]">
              <Search className="size-3.5 text-zinc-400" strokeWidth={1.85} />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") onClose();
                  if (e.key === "Enter" && filtered[0]) {
                    if (soundEnabled) playSound("tick");
                    filtered[0].run();
                    setQuery("");
                    onClose();
                  }
                }}
                placeholder="Type a command..."
                className="w-full bg-transparent text-[12.5px] text-[#18181b] outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500"
              />
              <button
                type="button"
                onClick={onClose}
                className="grid size-6 cursor-pointer place-items-center rounded-[5px] text-zinc-400 hover:bg-black/[0.05] hover:text-zinc-700 dark:hover:bg-[#23232c] dark:hover:text-zinc-200"
              >
                <X className="size-3.5" strokeWidth={1.9} />
              </button>
            </div>

            <div className="p-1.5">
              {filtered.length === 0 ? (
                <div className="py-6 text-center text-[11.5px] text-zinc-400">
                  No matching commands
                </div>
              ) : (
                filtered.map((cmd) => {
                  const Icon = cmd.icon;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      onClick={() => {
                        if (soundEnabled) playSound("tick");
                        cmd.run();
                        setQuery("");
                        onClose();
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-[8px] px-2.5 py-2 text-left text-[12px] text-zinc-700 transition-colors hover:bg-black/[0.045] hover:text-[#18181b] dark:text-zinc-200 dark:hover:bg-[#23232c] dark:hover:text-white"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="size-3.5 text-zinc-400" strokeWidth={1.85} />
                        <span>{cmd.label}</span>
                      </span>
                      <span className="rounded-[4px] bg-black/[0.045] px-1.5 py-[1px] text-[10px] text-zinc-400 dark:bg-[#2a2a35] dark:text-zinc-500">
                        {cmd.hint}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface QuickComposeSheetProps {
  open: boolean;
  soundEnabled: boolean;
  onClose: () => void;
  onSend: (payload: { to: string; subject: string; body: string }) => void;
}

export function QuickComposeSheet({
  open,
  soundEnabled,
  onClose,
  onSend,
}: QuickComposeSheetProps) {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [drafting, setDrafting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!to.trim() && !subject.trim() && !body.trim()) return;
    onSend({
      to: to.trim() || "team@fadeui.com",
      subject: subject.trim() || "(No subject)",
      body: body.trim() || "Sent from Fade Command Mail.",
    });
    setTo("");
    setSubject("");
    setBody("");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14, ease: SILK_EASE }}
          onClick={onClose}
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-[2px] dark:bg-black/55"
        >
          <motion.form
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: SILK_EASE }}
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[450px] overflow-hidden rounded-[13px] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.16)] ring-1 ring-black/[0.07] dark:bg-[#1c1c22] dark:shadow-[0_24px_60px_rgba(0,0,0,0.6)] dark:ring-0"
          >
            <div className="flex items-center justify-between border-b border-black/[0.06] px-4 py-2.5 dark:border-transparent dark:bg-[#17171d]">
              <span className="text-[12.5px] font-medium text-[#18181b] dark:text-white">
                New message
              </span>
              <button
                type="button"
                onClick={onClose}
                className="grid size-6 cursor-pointer place-items-center rounded-[5px] text-zinc-400 hover:bg-black/[0.05] dark:hover:bg-[#23232c]"
              >
                <X className="size-3.5" strokeWidth={1.9} />
              </button>
            </div>

            <div className="space-y-2 px-4 py-3 text-[12px]">
              <input
                type="email"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="To: riya@fadeui.com"
                className="h-8 w-full rounded-[7px] bg-[#f6f6f8] px-2.5 text-[#18181b] outline-none placeholder:text-zinc-400 dark:bg-[#141416] dark:text-white dark:placeholder:text-zinc-500"
              />
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject"
                className="h-8 w-full rounded-[7px] bg-[#f6f6f8] px-2.5 font-medium text-[#18181b] outline-none placeholder:font-normal placeholder:text-zinc-400 dark:bg-[#141416] dark:text-white dark:placeholder:text-zinc-500"
              />
              <textarea
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write concisely..."
                className="w-full resize-none rounded-[7px] bg-[#f6f6f8] p-2.5 text-[12.5px] leading-[1.58] text-[#18181b] outline-none placeholder:text-zinc-400 dark:bg-[#141416] dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
            </div>

            <div className="flex items-center justify-between border-t border-black/[0.06] bg-[#fafafa] px-4 py-2.5 dark:border-transparent dark:bg-[#17171d]">
              <button
                type="button"
                onClick={() => {
                  if (drafting) return;
                  if (soundEnabled) playSound("morph");
                  setDrafting(true);
                  window.setTimeout(() => {
                    setBody(
                      `Hi,\n\nFollowing up on ${subject.trim() || "our Fade UI release"}. Everything is ready on our end — let me know if you'd like to review today.\n\n— Vikas`
                    );
                    setDrafting(false);
                    if (soundEnabled) playSound("tick");
                  }, 380);
                }}
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] bg-black/[0.05] px-2.5 text-[11px] font-medium text-zinc-700 hover:bg-black/[0.08] dark:bg-[#23232c] dark:text-zinc-200 dark:hover:bg-[#2c2c37]"
              >
                <Cpu className="size-3" strokeWidth={1.85} />
                <span>{drafting ? "Drafting..." : "AI Draft"}</span>
              </button>

              <button
                type="submit"
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] bg-[#18181b] px-3 text-[11.5px] font-medium text-white hover:bg-[#27272a] dark:bg-[#f4f4f5] dark:text-[#141416] dark:hover:bg-white"
              >
                <Send className="size-3" strokeWidth={1.9} />
                <span>Send</span>
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
