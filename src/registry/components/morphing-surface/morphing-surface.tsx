"use client";

import React, { useEffect, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  Check,
  Copy,
  Globe,
  Lock,
  MessageSquare,
  Send,
  Share2,
  UserPlus,
  X,
} from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export type MorphPanelMode = "idle" | "share" | "feedback" | "invite" | "sent";

export interface MorphingSurfaceProps {
  defaultMode?: MorphPanelMode;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const MORPH_SPRING = {
  type: "spring" as const,
  stiffness: 340,
  damping: 32,
  mass: 0.85,
};

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const METALLIC_DOCK_BG =
  "bg-[linear-gradient(180deg,#f5f6fa_0%,#e4e6ee_55%,#d7dae4_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(15,23,42,0.12),0_14px_30px_-14px_rgba(15,23,42,0.28),0_1px_2px_rgba(15,23,42,0.08)] ring-1 ring-black/[0.08] dark:bg-[linear-gradient(180deg,#262832_0%,#181920_52%,#111218_100%)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-1px_0_rgba(0,0,0,0.65),0_18px_38px_-12px_rgba(0,0,0,0.75)] dark:ring-0";

export function MorphingSurface({
  defaultMode = "idle",
  soundEnabled = true,
  compact = false,
  className,
}: MorphingSurfaceProps) {
  const prefersReduced = useReducedMotion();
  const [mode, setMode] = useState<MorphPanelMode>(defaultMode);
  const [sentMessage, setSentMessage] = useState("Feedback received");

  // Share state
  const [access, setAccess] = useState<"public" | "team">("public");
  const [copied, setCopied] = useState(false);

  // Feedback state
  const [mood, setMood] = useState<"Smooth" | "Idea" | "Issue">("Smooth");
  const [note, setNote] = useState("");

  // Invite state
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"Editor" | "Viewer">("Editor");

  useEffect(() => {
    if (compact || mode === "idle") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMode("idle");
        if (soundEnabled) playSound("tick");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [compact, mode, soundEnabled]);

  const openPanel = (next: Exclude<MorphPanelMode, "idle" | "sent">) => {
    if (compact) return;
    if (soundEnabled) playSound("tick");
    setMode(next);
  };

  const closePanel = () => {
    if (compact) return;
    if (soundEnabled) playSound("tick");
    setMode("idle");
  };

  const triggerSentMorph = (msg: string) => {
    if (soundEnabled) playSound("copy");
    setSentMessage(msg);
    setMode("sent");
    window.setTimeout(() => {
      setMode("idle");
      setNote("");
      setEmail("");
    }, 1550);
  };

  const handleCopyLink = () => {
    if (compact) return;
    if (soundEnabled) playSound("copy");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText("https://fadeui.com/studio/release-04").catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center justify-center font-sans select-none",
        compact ? "min-h-[140px]" : "min-h-[300px]",
        className
      )}
    >
      <LayoutGroup id="morphing-metallic-surface">
        <AnimatePresence mode="popLayout" initial={false}>
          {/* STATE 1: COMPACT BRUSHED METALLIC ACTION DOCK */}
          {mode === "idle" && (
            <motion.div
              key="morph-dock"
              layoutId="morphing-metallic-shell"
              transition={prefersReduced ? { duration: 0.12 } : MORPH_SPRING}
              style={{ borderRadius: 13 }}
              className={cn(
                "relative flex items-center gap-1 overflow-hidden p-1.5",
                METALLIC_DOCK_BG
              )}
            >
              {/* Subtle center-bright white micro-dot matrix fading cleanly toward edges */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-65 dark:opacity-35"
                style={{
                  backgroundImage:
                    "radial-gradient(circle, rgba(255,255,255,0.9) 0.7px, transparent 0.85px)",
                  backgroundSize: "5px 5px",
                  maskImage:
                    "radial-gradient(ellipse 64% 80% at 50% 50%, black 0%, transparent 100%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 64% 80% at 50% 50%, black 0%, transparent 100%)",
                }}
              />

              {(
                [
                  { id: "share", label: "Share", icon: Share2 },
                  { id: "feedback", label: "Feedback", icon: MessageSquare },
                  { id: "invite", label: "Invite", icon: UserPlus },
                ] as const
              ).map((act) => {
                const Icon = act.icon;
                return (
                  <motion.button
                    key={act.id}
                    layout="position"
                    type="button"
                    onClick={() => openPanel(act.id)}
                    className="relative z-10 inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-[9px] px-3 text-[12.5px] font-medium tracking-[-0.012em] text-zinc-800 transition-colors hover:bg-white/75 hover:text-zinc-950 active:scale-[0.98] dark:text-zinc-200 dark:hover:bg-white/[0.08] dark:hover:text-white"
                  >
                    <Icon className="size-3.5 opacity-80" strokeWidth={1.85} />
                    <span>{act.label}</span>
                  </motion.button>
                );
              })}
            </motion.div>
          )}

          {/* STATE 2: SMOOTHLY MORPHED SHARE SHEET */}
          {mode === "share" && (
            <motion.div
              key="morph-share"
              layoutId="morphing-metallic-shell"
              transition={prefersReduced ? { duration: 0.14 } : MORPH_SPRING}
              style={{ borderRadius: 16 }}
              className={cn(
                "relative w-full max-w-[344px] overflow-hidden p-1.5",
                METALLIC_DOCK_BG
              )}
            >
              <motion.div
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, filter: "blur(4px)" }
                }
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, transition: { duration: 0.08 } }}
                transition={{ duration: 0.22, delay: 0.04, ease: SILK_EASE }}
                className="rounded-[12px] bg-white/94 p-3.5 dark:bg-[#191a22]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Share2 className="size-3.5 text-zinc-500 dark:text-zinc-400" />
                    <span className="text-[13px] font-semibold tracking-[-0.015em] text-zinc-950 dark:text-white">
                      Share Studio Release
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={closePanel}
                    className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-zinc-400 transition-colors hover:bg-black/[0.05] hover:text-zinc-900 dark:hover:bg-white/[0.08] dark:hover:text-white"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>

                {/* Access Switch */}
                <div className="mt-3 grid grid-cols-2 gap-1 rounded-[8px] bg-[#f1f2f5] p-[3px] dark:bg-[#22232f]">
                  {(
                    [
                      { id: "public", label: "Public link", icon: Globe },
                      { id: "team", label: "Team only", icon: Lock },
                    ] as const
                  ).map((opt) => {
                    const Icon = opt.icon;
                    const active = access === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setAccess(opt.id);
                          if (soundEnabled) playSound("tick");
                        }}
                        className={cn(
                          "relative flex cursor-pointer items-center justify-center gap-1.5 rounded-[6px] py-1.5 text-[11.5px] font-medium transition-colors",
                          active
                            ? "text-zinc-950 dark:text-white"
                            : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="morph-share-access"
                            transition={MORPH_SPRING}
                            className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#2e2f3f] dark:shadow-none"
                          />
                        )}
                        <Icon className="relative z-10 size-3" />
                        <span className="relative z-10">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Copy URL Field */}
                <div className="mt-2.5 flex items-center gap-1.5 rounded-[8px] bg-[#f4f5f8] p-1 pl-2.5 dark:bg-[#21222d]">
                  <span className="min-w-0 flex-1 truncate text-[11.5px] text-zinc-600 dark:text-zinc-300">
                    fadeui.com/studio/release-04
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-[6px] bg-[#16161c] px-2.5 text-[11px] font-medium text-white transition-all active:scale-[0.97] dark:bg-zinc-100 dark:text-[#111114]"
                  >
                    {copied ? (
                      <>
                        <Check className="size-3 text-emerald-400 dark:text-emerald-600" strokeWidth={2.4} />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-black/[0.05] pt-2.5 dark:border-[#272836]">
                  <div className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="https://www.vikass.me/images/vikas-portrait.webp"
                      alt="Vikas Yadav"
                      draggable={false}
                      className="size-5 rounded-full object-cover"
                    />
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {access === "public"
                        ? "Anyone with link can view"
                        : "Vikas + 2 studio editors"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={closePanel}
                    className="cursor-pointer text-[11.5px] font-medium text-zinc-900 hover:opacity-75 dark:text-zinc-100"
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* STATE 3: SMOOTHLY MORPHED FEEDBACK COMPOSER */}
          {mode === "feedback" && (
            <motion.div
              key="morph-feedback"
              layoutId="morphing-metallic-shell"
              transition={prefersReduced ? { duration: 0.14 } : MORPH_SPRING}
              style={{ borderRadius: 16 }}
              className={cn(
                "relative w-full max-w-[344px] overflow-hidden p-1.5",
                METALLIC_DOCK_BG
              )}
            >
              <motion.div
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, filter: "blur(4px)" }
                }
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, transition: { duration: 0.08 } }}
                transition={{ duration: 0.22, delay: 0.04, ease: SILK_EASE }}
                className="rounded-[12px] bg-white/94 p-3.5 dark:bg-[#191a22]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold tracking-[-0.015em] text-zinc-950 dark:text-white">
                    Send Feedback
                  </span>
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={closePanel}
                    className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-zinc-400 transition-colors hover:bg-black/[0.05] hover:text-zinc-900 dark:hover:bg-white/[0.08] dark:hover:text-white"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>

                <div className="mt-2.5 flex items-center gap-1.5">
                  {(["Smooth", "Idea", "Issue"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setMood(m);
                        if (soundEnabled) playSound("tick");
                      }}
                      className={cn(
                        "cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors",
                        mood === m
                          ? "bg-[#16161c] text-white dark:bg-zinc-100 dark:text-[#111114]"
                          : "bg-[#f2f3f6] text-zinc-600 hover:text-zinc-900 dark:bg-[#232431] dark:text-zinc-300"
                      )}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Share a quick thought on motion, spacing, or feel…"
                  className="mt-2.5 w-full resize-none rounded-[8px] bg-[#f4f5f8] p-2.5 text-[12px] leading-[1.5] text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:bg-[#21222d] dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />

                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-[10.5px] text-zinc-400 dark:text-zinc-500">
                    Esc to fold back
                  </span>
                  <button
                    type="button"
                    onClick={() => triggerSentMorph("Feedback received")}
                    className="inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-[7px] bg-[#16161c] px-3 text-[11.5px] font-medium text-white transition-all hover:opacity-90 active:scale-[0.97] dark:bg-zinc-100 dark:text-[#111114]"
                  >
                    <Send className="size-3" />
                    <span>Send</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* STATE 4: SMOOTHLY MORPHED INVITE CARD */}
          {mode === "invite" && (
            <motion.div
              key="morph-invite"
              layoutId="morphing-metallic-shell"
              transition={prefersReduced ? { duration: 0.14 } : MORPH_SPRING}
              style={{ borderRadius: 16 }}
              className={cn(
                "relative w-full max-w-[344px] overflow-hidden p-1.5",
                METALLIC_DOCK_BG
              )}
            >
              <motion.div
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, filter: "blur(4px)" }
                }
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, transition: { duration: 0.08 } }}
                transition={{ duration: 0.22, delay: 0.04, ease: SILK_EASE }}
                className="rounded-[12px] bg-white/94 p-3.5 dark:bg-[#191a22]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold tracking-[-0.015em] text-zinc-950 dark:text-white">
                    Invite to Workspace
                  </span>
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={closePanel}
                    className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-zinc-400 transition-colors hover:bg-black/[0.05] hover:text-zinc-900 dark:hover:bg-white/[0.08] dark:hover:text-white"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="maya@studio.design"
                    className="h-8.5 min-w-0 flex-1 rounded-[8px] bg-[#f4f5f8] px-2.5 text-[12px] text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:bg-[#21222d] dark:text-zinc-100 dark:placeholder:text-zinc-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setRole((r) => (r === "Editor" ? "Viewer" : "Editor"));
                      if (soundEnabled) playSound("tick");
                    }}
                    className="h-8.5 shrink-0 cursor-pointer rounded-[8px] bg-[#f2f3f6] px-2.5 text-[11.5px] font-medium text-zinc-700 transition-colors hover:bg-[#e7e8ee] dark:bg-[#242533] dark:text-zinc-200"
                  >
                    {role}
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={closePanel}
                    className="h-7.5 cursor-pointer rounded-[7px] bg-[#f2f3f6] px-2.5 text-[11.5px] font-medium text-zinc-600 hover:text-zinc-900 dark:bg-[#242533] dark:text-zinc-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerSentMorph(
                        `Invited as ${role}`
                      )
                    }
                    className="inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-[7px] bg-[#16161c] px-3 text-[11.5px] font-medium text-white transition-all hover:opacity-90 active:scale-[0.97] dark:bg-zinc-100 dark:text-[#111114]"
                  >
                    <UserPlus className="size-3" />
                    <span>Send invite</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* STATE 5: COMPACT METALLIC CONFIRMATION MORPH PILL */}
          {mode === "sent" && (
            <motion.div
              key="morph-sent"
              layoutId="morphing-metallic-shell"
              transition={prefersReduced ? { duration: 0.14 } : MORPH_SPRING}
              style={{ borderRadius: 13 }}
              className={cn(
                "relative inline-flex h-11 items-center gap-2 overflow-hidden px-4",
                METALLIC_DOCK_BG
              )}
            >
              <motion.span
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, ease: SILK_EASE }}
                className="grid size-5 place-items-center rounded-full bg-emerald-500 text-white"
              >
                <Check className="size-3" strokeWidth={2.6} />
              </motion.span>
              <motion.span
                initial={{ opacity: 0, filter: "blur(3px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                transition={{ duration: 0.2, ease: SILK_EASE }}
                className="text-[12.5px] font-medium tracking-[-0.012em] text-zinc-900 dark:text-white"
              >
                {sentMessage}
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>
      </LayoutGroup>

      {!compact && (
        <p className="mt-4 text-[11px] text-zinc-400 dark:text-zinc-500">
          Click any metallic action to watch the shared surface morph seamlessly.
        </p>
      )}
    </div>
  );
}

export default MorphingSurface;
