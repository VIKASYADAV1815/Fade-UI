"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, FileCode2 } from "lucide-react";
import { triggerPixelCoalescence } from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import { SILK_EASE } from "./constants";
import type { ThreadMessage } from "./types";

export function MorphText({ text, className }: { text: string; className?: string }) {
  return (
    <span className={cn("inline-flex overflow-hidden align-bottom", className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={text}
          initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
          transition={{ duration: 0.16, ease: SILK_EASE }}
          className="inline-block truncate"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* Lightweight editorial syntax coloring (Inter + tabular-nums — zero monospace!) */
export function SyntaxLine({ line }: { line: string }) {
  const parts = line.split(/(\b(?:const|if|return|Math)\b|\b\d+(?:\.\d+)?\b)/g);
  return (
    <>
      {parts.map((tok, i) => {
        if (/^(const|if|return)$/.test(tok)) {
          return (
            <span key={i} className="font-medium text-[#2563eb] dark:text-[#60a5fa]">
              {tok}
            </span>
          );
        }
        if (/^Math$/.test(tok)) {
          return (
            <span key={i} className="text-indigo-700 dark:text-indigo-300">
              {tok}
            </span>
          );
        }
        if (/^\d+(?:\.\d+)?$/.test(tok)) {
          return (
            <span key={i} className="text-amber-700 dark:text-amber-400">
              {tok}
            </span>
          );
        }
        return <React.Fragment key={i}>{tok}</React.Fragment>;
      })}
    </>
  );
}

export function EditorialMessageRow({
  msg,
  isJustSent,
  accentColor,
  copiedId,
  onCopy,
}: {
  msg: ThreadMessage;
  isJustSent: boolean;
  accentColor: string;
  copiedId: string | null;
  onCopy: (id: string, text: string) => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const firedRef = useRef(false);

  useEffect(() => {
    if (!isJustSent || firedRef.current || !ref.current) return;
    firedRef.current = true;
    const raf = window.requestAnimationFrame(() => {
      if (!ref.current) return;
      triggerPixelCoalescence({
        element: ref.current,
        label: msg.body.slice(0, 44),
        accent: accentColor,
        direction: "up-right",
        intensity: "subtle",
        durationScale: 0.82,
        maxParticles: 680,
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isJustSent, msg.body, accentColor]);

  if (msg.isOwner && !msg.isNote) {
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: SILK_EASE }}
        className="flex justify-end"
      >
        <div className="max-w-[82%] rounded-[12px] rounded-br-[3px] bg-[#f2f3f5] px-3 py-1.5 text-[12px] leading-[1.48] tracking-[-0.008em] text-foreground dark:bg-[#22222b]">
          {msg.body}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: SILK_EASE }}
      className={cn(
        "flex items-start gap-2.5",
        msg.isNote &&
          "rounded-[10px] bg-amber-500/[0.07] p-2.5 dark:bg-amber-400/[0.07]"
      )}
    >
      {msg.avatar ? (
        <img
          src={msg.avatar}
          alt={msg.author}
          className="mt-0.5 size-5.5 shrink-0 rounded-full object-cover ring-1 ring-black/[0.07] dark:ring-white/[0.1]"
        />
      ) : (
        <span
          style={{
            backgroundColor: `color-mix(in srgb, ${msg.tint} 15%, var(--surface))`,
            color: msg.tint,
          }}
          className="mt-0.5 grid size-5.5 shrink-0 place-items-center rounded-full text-[8.5px] font-semibold"
        >
          {msg.initials}
        </span>
      )}

      <div className="min-w-0 flex-1">
        {/* Subtle author + handle + timestamp */}
        <div className="mb-0.5 flex items-center gap-1.5 text-[10.5px]">
          <span className="font-medium tracking-[-0.012em] text-foreground">
            {msg.author}
          </span>
          <span className="text-[9.5px] text-muted-foreground/65">
            {msg.handle}
          </span>
          {msg.isNote && (
            <span className="rounded-[4.5px] bg-amber-500/[0.14] px-1.5 py-[0.5px] text-[8.5px] font-medium text-amber-700 dark:text-amber-300">
              Internal note
            </span>
          )}
          <span className="ml-auto text-[9.5px] text-muted-foreground/60 tabular-nums">
            {msg.timeAgo}
          </span>
        </div>

        {/* Crisp Editorial Copy */}
        <p className="text-[12px] leading-[1.56] tracking-[-0.008em] text-foreground/90">
          {msg.body}
        </p>

        {/* Compact 3-Column Telemetry Highlights Row (Exact AI Workspace Craft!) */}
        {msg.highlights && msg.highlights.length > 0 && (
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {msg.highlights.map((hl) => (
              <div
                key={hl.label}
                className="rounded-[7.5px] bg-[#f6f7f9] px-2 py-1.5 ring-1 ring-black/[0.04] dark:bg-[#1c1c23] dark:ring-0"
              >
                <span className="block text-[8.5px] text-muted-foreground/80">
                  {hl.label}
                </span>
                <span
                  className={cn(
                    "mt-0.5 block truncate text-[11px] font-medium tracking-[-0.014em] tabular-nums",
                    hl.tone === "emerald"
                      ? "text-emerald-700 dark:text-emerald-400"
                      : hl.tone === "amber"
                        ? "text-amber-700 dark:text-amber-400"
                        : "text-foreground"
                  )}
                >
                  {hl.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Recessed Syntax-Tinted Code Well (Exact AI Workspace Craft!) */}
        {msg.codeSnippet && (
          <div className="mt-2.5 overflow-hidden rounded-[9px] bg-[#f6f7f9] ring-1 ring-black/[0.045] dark:bg-[#111116] dark:ring-0">
            <div className="flex items-center justify-between border-b border-black/[0.045] px-2.5 py-1.5 text-[10px] text-muted-foreground dark:border-white/[0.05]">
              <span className="flex items-center gap-1.5 font-medium text-foreground/80">
                <FileCode2 className="size-3 opacity-65" strokeWidth={1.8} />
                <span className="truncate">{msg.codeSnippet.file}</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  onCopy(`code-${msg.id}`, msg.codeSnippet!.lines.join("\n"))
                }
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[4px] px-1.5 py-[1px] text-[9.5px] font-medium transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.07]"
              >
                {copiedId === `code-${msg.id}` ? (
                  <>
                    <Check
                      className="size-2.5 text-emerald-600 dark:text-emerald-400"
                      strokeWidth={2.5}
                    />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-2.5" strokeWidth={1.85} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <div className="overflow-x-auto px-2.5 py-2 text-[11px] leading-[1.6] tabular-nums">
              {msg.codeSnippet.lines.map((line, idx) => (
                <div key={idx} className="flex gap-3 whitespace-pre">
                  <span className="w-3 shrink-0 select-none text-right text-[9.5px] text-muted-foreground/45">
                    {idx + 1}
                  </span>
                  <span className="text-foreground/85">
                    <SyntaxLine line={line} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quiet Micro Action Bar */}
        <div className="mt-1.5 flex items-center gap-0.5 text-muted-foreground/50">
          <button
            type="button"
            onClick={() => onCopy(`msg-${msg.id}`, msg.body)}
            title="Copy message"
            className="grid size-5.5 cursor-pointer place-items-center rounded-[5px] transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]"
          >
            {copiedId === `msg-${msg.id}` ? (
              <Check
                className="size-2.5 text-emerald-600 dark:text-emerald-400"
                strokeWidth={2.4}
              />
            ) : (
              <Copy className="size-2.5" strokeWidth={1.85} />
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
