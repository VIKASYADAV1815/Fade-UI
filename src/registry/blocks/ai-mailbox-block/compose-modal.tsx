"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Cpu, Paperclip, Send, X } from "lucide-react";
import { playSound } from "@/lib/sound";
import { SILK_EASE } from "./constants";
import type { MailAttachment } from "./types";

interface ComposeModalProps {
  open: boolean;
  soundEnabled: boolean;
  onClose: () => void;
  onSend: (payload: {
    to: string;
    cc?: string;
    subject: string;
    body: string;
    attachments: MailAttachment[];
  }) => void;
  onSaveDraft: (payload: {
    to: string;
    subject: string;
    body: string;
  }) => void;
}

export function ComposeModal({
  open,
  soundEnabled,
  onClose,
  onSend,
  onSaveDraft,
}: ComposeModalProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [to, setTo] = useState("");
  const [cc, setCc] = useState("");
  const [showCc, setShowCc] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [attachments, setAttachments] = useState<MailAttachment[]>([]);
  const [isDrafting, setIsDrafting] = useState(false);

  const reset = () => {
    setTo("");
    setCc("");
    setShowCc(false);
    setSubject("");
    setBody("");
    setAttachments([]);
    setIsDrafting(false);
  };

  const handleAiDraft = () => {
    if (isDrafting) return;
    if (soundEnabled) playSound("morph");
    setIsDrafting(true);
    const topic = subject.trim() || "Fade UI v2.4 launch";
    window.setTimeout(() => {
      setBody(
        `Hi${to.trim() ? ` ${to.split("@")[0]}` : ""},\n\nSharing a quick update regarding ${topic}. Everything is aligned on our end — let me know if you'd like to review the final specs together tomorrow morning.\n\nBest,\nVikas`
      );
      setIsDrafting(false);
      if (soundEnabled) playSound("tick");
    }, 450);
  };

  const handlePickFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const next: MailAttachment[] = Array.from(files).map((f) => ({
      id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: f.name,
      size:
        f.size < 1024 * 1024
          ? `${Math.max(1, Math.round(f.size / 1024))} KB`
          : `${(f.size / (1024 * 1024)).toFixed(1)} MB`,
      ext: f.name.split(".").pop()?.toUpperCase().slice(0, 4) || "FILE",
    }));
    setAttachments((prev) => [...prev, ...next]);
    if (soundEnabled) playSound("tick");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!to.trim() && !subject.trim() && !body.trim()) return;
    onSend({
      to: to.trim() || "team@fadeui.com",
      cc: cc.trim() || undefined,
      subject: subject.trim() || "(No subject)",
      body: body.trim() || "Sent from Fade Mail.",
      attachments,
    });
    reset();
  };

  const handleDraft = () => {
    if (to.trim() || subject.trim() || body.trim()) {
      onSaveDraft({
        to: to.trim() || "draft@fadeui.com",
        subject: subject.trim() || "(Untitled draft)",
        body: body.trim() || "Draft saved from Fade Mail.",
      });
    }
    reset();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: SILK_EASE }}
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-[2px] dark:bg-black/55"
          onClick={onClose}
        >
          <motion.form
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: SILK_EASE }}
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-[480px] flex-col overflow-hidden rounded-[14px] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.16)] ring-1 ring-black/[0.07] dark:bg-[#1c1c22] dark:shadow-[0_24px_60px_rgba(0,0,0,0.6)] dark:ring-0"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-black/[0.06] px-4 py-3 dark:border-transparent dark:bg-[#17171d]">
              <span className="text-[13px] font-medium tracking-[-0.015em] text-[#18181b] dark:text-white">
                New message
              </span>
              <button
                type="button"
                onClick={onClose}
                className="grid size-6.5 cursor-pointer place-items-center rounded-[6px] text-zinc-400 transition-colors hover:bg-black/[0.05] hover:text-zinc-700 dark:hover:bg-[#23232c] dark:hover:text-zinc-200"
              >
                <X className="size-3.5" strokeWidth={1.9} />
              </button>
            </div>

            {/* Fields */}
            <div className="space-y-2 px-4 py-3 text-[12px]">
              <div className="flex items-center gap-2 border-b border-black/[0.055] pb-2 dark:border-transparent dark:rounded-[8px] dark:bg-[#141416] dark:px-2.5 dark:py-1.5">
                <span className="w-12 shrink-0 text-[11px] text-zinc-400">
                  To
                </span>
                <input
                  type="email"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  placeholder="riya@fadeui.com"
                  className="w-full bg-transparent text-[#18181b] outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500"
                />
                {!showCc && (
                  <button
                    type="button"
                    onClick={() => setShowCc(true)}
                    className="shrink-0 cursor-pointer text-[11px] text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  >
                    Cc
                  </button>
                )}
              </div>

              {showCc && (
                <div className="flex items-center gap-2 border-b border-black/[0.055] pb-2 dark:border-transparent dark:rounded-[8px] dark:bg-[#141416] dark:px-2.5 dark:py-1.5">
                  <span className="w-12 shrink-0 text-[11px] text-zinc-400">
                    Cc
                  </span>
                  <input
                    type="text"
                    value={cc}
                    onChange={(e) => setCc(e.target.value)}
                    placeholder="aarav@fadeui.com"
                    className="w-full bg-transparent text-[#18181b] outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500"
                  />
                </div>
              )}

              <div className="flex items-center gap-2 border-b border-black/[0.055] pb-2 dark:border-transparent dark:rounded-[8px] dark:bg-[#141416] dark:px-2.5 dark:py-1.5">
                <span className="w-12 shrink-0 text-[11px] text-zinc-400">
                  Subject
                </span>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Design review · Fade UI v2.4"
                  className="w-full bg-transparent font-medium text-[#18181b] outline-none placeholder:font-normal placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500"
                />
              </div>

              <textarea
                rows={6}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your message or let AI draft from the subject..."
                className="w-full resize-none rounded-[8px] bg-transparent pt-1 text-[12.5px] leading-[1.6] text-[#18181b] outline-none placeholder:text-zinc-400 dark:bg-[#141416] dark:p-2.5 dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />

              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {attachments.map((att) => (
                    <span
                      key={att.id}
                      className="inline-flex items-center gap-1.5 rounded-[7px] bg-black/[0.045] px-2 py-1 text-[11px] text-zinc-700 dark:bg-[#23232c] dark:text-zinc-300"
                    >
                      <span className="max-w-[140px] truncate">{att.name}</span>
                      <span className="text-[10px] tabular-nums text-zinc-400">
                        {att.size}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setAttachments((prev) =>
                            prev.filter((a) => a.id !== att.id)
                          )
                        }
                        className="cursor-pointer text-zinc-400 hover:text-zinc-700 dark:hover:text-white"
                      >
                        <X className="size-3" strokeWidth={2} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-black/[0.06] bg-[#fafafa] px-4 py-2.5 dark:border-transparent dark:bg-[#17171d]">
              <div className="flex items-center gap-1.5">
                <input
                  ref={fileRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => handlePickFiles(e.target.files)}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  title="Attach file"
                  className="grid size-7 cursor-pointer place-items-center rounded-[7px] text-zinc-500 transition-colors hover:bg-black/[0.05] hover:text-[#18181b] dark:text-zinc-400 dark:hover:bg-[#23232c] dark:hover:text-white"
                >
                  <Paperclip className="size-3.5" strokeWidth={1.85} />
                </button>
                <button
                  type="button"
                  onClick={handleAiDraft}
                  className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] bg-black/[0.045] px-2.5 text-[11px] font-medium text-zinc-700 transition-colors hover:bg-black/[0.07] dark:bg-[#23232c] dark:text-zinc-200 dark:hover:bg-[#2b2b36]"
                >
                  <Cpu className="size-3" strokeWidth={1.85} />
                  <span>{isDrafting ? "Drafting..." : "AI Draft"}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDraft}
                  className="h-7 cursor-pointer rounded-[7px] px-2.5 text-[11.5px] font-normal text-zinc-500 transition-colors hover:bg-black/[0.045] hover:text-[#18181b] dark:text-zinc-400 dark:hover:bg-[#23232c] dark:hover:text-zinc-200"
                >
                  Save draft
                </button>
                <button
                  type="submit"
                  className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] bg-[#18181b] px-3 text-[11.5px] font-medium text-white transition-colors hover:bg-[#27272a] dark:bg-[#f4f4f5] dark:text-[#141416] dark:hover:bg-white"
                >
                  <Send className="size-3" strokeWidth={1.9} />
                  <span>Send</span>
                </button>
              </div>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
