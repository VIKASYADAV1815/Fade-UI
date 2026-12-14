"use client";


import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ArrowUp, ArrowUpRight, BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, Copy, Download, Globe, Lightbulb, Mic, Menu as MenuIcon, PanelLeft, Paperclip, Pencil, PenLine, Pin, Plus, RotateCcw, Search, SlidersHorizontal, Square, ThumbsDown, ThumbsUp, Trash2, X } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { ChatModelId, ChatToneId, RefineVariantId, AiChatUiProps, AttachedFile, ChatPair, ChatSession, MetallicAuraId } from "./types";
import { SILK_EASE, SPRING_SNAPPY, SPRING_LAYOUT, USER_AVATAR_URL, MODELS, TONE_OPTIONS, METALLIC_AURAS, QUICK_TEMPLATES, HERO_CHIPS, INITIAL_SESSIONS } from "./constants";
import { ModelGlyph, SessionGlyph, FadeWordmarkGlyph } from "./icons";
import { ShimmerStatus, StreamParagraph, buildReplyVersion } from "./parts";

export type { ChatModelId } from "./types";
export type { ChatToneId } from "./types";
export type { RefineVariantId } from "./types";
export type { SessionIconKind } from "./types";
export type { AiChatUiProps } from "./types";

/**
 * Fade UI — Dedicated Conversational AI Chat UI Block:
 * Refined monochrome-architectural craft (zero blue capsule pills, zero harsh pitch black):
 * - Detailed collapsible History Sidebar: search + All/Pinned filter, 2-line preview thread cards with category icons, Memory toggle, & compact profile footer
 * - Top bar Model Switcher (Claude 3.7 / ChatGPT 4o / Gemini 2.5 / Grok 3) with official vector glyphs, inline chat rename, & Markdown export
 * - Minimal Hero-to-Dock New Chat experience with 4 crisp single-line prompt chips (no heavy 3-row box)
 * - Sculpted 20px floating composer with crisp rounded-[7px] Web/Think/Tone/Templates controls + tactile mechanical keycap `Send ↵` / orbital-ring `Stop` button
 * - Inline prompt editing, versioned regenerate (`< 1/2 >`), checkable action plans (`+ Add`), CSV table export, and expandable citations
 */
export default function AiChatUi({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: AiChatUiProps) {
  const uid = useId();
  const timersRef = useRef<number[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLDivElement>(null);
  const sidebarNodesRef = useRef<Map<string, HTMLElement>>(new Map());
  const attachNodesRef = useRef<Map<string, HTMLElement>>(new Map());

  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";

  const [sessions, setSessions] = useState<ChatSession[]>(INITIAL_SESSIONS);
  const [activeSessionId, setActiveSessionId] = useState<string>(INITIAL_SESSIONS[0].id);
  const [mobileNav, setMobileNav] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [historyQuery, setHistoryQuery] = useState<string>("");
  const [sidebarFilter, setSidebarFilter] = useState<"all" | "pinned">("all");
  const [memoryOn, setMemoryOn] = useState<boolean>(true);

  // Model & Composer Options
  const [modelId, setModelId] = useState<ChatModelId>("claude");
  const [tone, setTone] = useState<ChatToneId>("balanced");
  const [webSearchOn, setWebSearchOn] = useState<boolean>(true);
  const [deepThinkOn, setDeepThinkOn] = useState<boolean>(false);
  const [openMenu, setOpenMenu] = useState<"model" | "tone" | "templates" | null>(null);
  const [draft, setDraft] = useState<string>("");
  const [attachments, setAttachments] = useState<AttachedFile[]>([]);

  // Live Generation & Interaction State
  const [pendingUserText, setPendingUserText] = useState<string | null>(null);
  const [pendingAttachments, setPendingAttachments] = useState<AttachedFile[]>([]);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, "up" | "down">>({});
  const [expandedTrace, setExpandedTrace] = useState<Record<string, boolean>>({});
  const [activeSourceId, setActiveSourceId] = useState<string | null>(null);
  const [pausedToast, setPausedToast] = useState<boolean>(false);

  // Inline Editing & Checklist Add
  const [editingPairId, setEditingPairId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState<string>("");
  const [renamingTitle, setRenamingTitle] = useState<boolean>(false);
  const [titleDraft, setTitleDraft] = useState<string>("");
  const [addingStepPairId, setAddingStepPairId] = useState<string | null>(null);
  const [newStepText, setNewStepText] = useState<string>("");

  // Transient brushed-metallic composer border + soft inner glow aura (auto-fades after ~2.4s)
  const [composerAura, setComposerAura] = useState<{
    id: number;
    kind: MetallicAuraId;
  } | null>(null);
  const auraTimerRef = useRef<number | null>(null);

  const triggerComposerAura = useCallback((kind: MetallicAuraId) => {
    if (auraTimerRef.current) window.clearTimeout(auraTimerRef.current);
    setComposerAura({ id: Date.now(), kind });
    auraTimerRef.current = window.setTimeout(() => {
      setComposerAura(null);
    }, 2400);
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    if (auraTimerRef.current) {
      window.clearTimeout(auraTimerRef.current);
      auraTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const inHeader = headerRef.current?.contains(target);
      const inComposer = composerRef.current?.contains(target);
      if (!inHeader && !inComposer) setOpenMenu(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu]);

  const activeSession =
    sessions.find((s) => s.id === activeSessionId) ?? sessions[0];
  const activeModel = MODELS.find((m) => m.id === modelId) ?? MODELS[0];
  const activeToneSpec = TONE_OPTIONS.find((t) => t.id === tone) ?? TONE_OPTIONS[1];
  const isEmptyChat = activeSession.pairs.length === 0 && !pendingUserText;
  const isGenerating = Boolean(pendingUserText);

  const filteredSessions = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    return sessions.filter((s) => {
      if (sidebarFilter === "pinned" && !s.pinned) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) || s.preview.toLowerCase().includes(q)
      );
    });
  }, [sessions, historyQuery, sidebarFilter]);

  const groupedSessions = useMemo(() => {
    const pinned = filteredSessions.filter((s) => s.pinned);
    const today = filteredSessions.filter((s) => !s.pinned && s.group === "Today");
    const yesterday = filteredSessions.filter((s) => !s.pinned && s.group === "Yesterday");
    return [
      { label: "Pinned", items: pinned },
      { label: "Today", items: today },
      { label: "Yesterday", items: yesterday },
    ].filter((g) => g.items.length > 0);
  }, [filteredSessions]);

  const scrollToBottom = () => {
    window.setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: "smooth",
        });
      }
    }, 50);
  };

  const handleSend = (text: string) => {
    const clean = text.trim();
    if (!interactive || isGenerating || (!clean && attachments.length === 0)) return;

    const finalPrompt = clean || `Summarize attached ${attachments[0].name}`;
    const filesNow = [...attachments];
    const targetSessionId = activeSessionId;

    clearTimers();
    setOpenMenu(null);
    setIsRecording(false);
    setPausedToast(false);
    setEditingPairId(null);
    if (soundEnabled) playSound("tick");

    setDraft("");
    setAttachments([]);
    setPendingUserText(finalPrompt);
    setPendingAttachments(filesNow);

    setSessions((prev) =>
      prev.map((s) =>
        s.id === targetSessionId && s.pairs.length === 0
          ? {
              ...s,
              title: finalPrompt.slice(0, 30),
              preview: `Drafting with ${activeModel.short}...`,
              updatedAt: "Now",
            }
          : s
      )
    );
    scrollToBottom();

    const tDone = window.setTimeout(() => {
      const version = buildReplyVersion(
        finalPrompt,
        modelId,
        tone,
        webSearchOn,
        deepThinkOn,
        filesNow,
        0
      );
      const newPair: ChatPair = {
        id: `p-${Date.now()}`,
        timestamp: "Just now",
        userText: finalPrompt,
        attachments: filesNow.length > 0 ? filesNow : undefined,
        toneUsed: tone,
        usedWeb: webSearchOn,
        usedThink: deepThinkOn,
        versions: [version],
        activeVersionIdx: 0,
        stream: true,
      };
      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId
            ? {
                ...s,
                updatedAt: "Now",
                preview: version.reply.replace(/\n+/g, " ").slice(0, 42),
                pairs: [...s.pairs, newPair],
              }
            : s
        )
      );
      setPendingUserText(null);
      setPendingAttachments([]);
      if (soundEnabled) playSound("copy");
      scrollToBottom();
    }, deepThinkOn ? 1100 : 760);

    timersRef.current.push(tDone);
  };

  const handleStopGenerating = () => {
    if (!isGenerating) return;
    clearTimers();
    setPendingUserText(null);
    setPendingAttachments([]);
    if (soundEnabled) playSound("tick");
    setPausedToast(true);
    const t = window.setTimeout(() => setPausedToast(false), 1800);
    timersRef.current.push(t);
  };

  const handleNewChat = () => {
    if (!interactive) return;
    clearTimers();
    setPendingUserText(null);
    setPendingAttachments([]);
    setOpenMenu(null);
    setIsRecording(false);
    setEditingPairId(null);
    setRenamingTitle(false);
    setDraft("");
    setAttachments([]);
    if (soundEnabled) playSound("tick");

    const existingBlank = sessions.find((s) => s.pairs.length === 0);
    if (existingBlank) {
      setActiveSessionId(existingBlank.id);
      window.setTimeout(() => inputRef.current?.focus(), 60);
      return;
    }

    const newSession: ChatSession = {
      id: `s-${Date.now()}`,
      title: "New conversation",
      preview: "Start a fresh prompt...",
      icon: "chat",
      group: "Today",
      updatedAt: "Now",
      pairs: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    window.setTimeout(() => inputRef.current?.focus(), 80);
  };

  const handleTogglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!interactive) return;
    if (soundEnabled) playSound("tick");
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, pinned: !s.pinned } : s))
    );
  };

  const handleDeleteSession = (
    session: ChatSession,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();
    if (!interactive) return;
    const node = sidebarNodesRef.current.get(session.id);
    if (node) {
      triggerPixelDispersion({
        element: node,
        label: session.title,
        direction: "up-right",
        intensity: "subtle",
        durationScale: 0.8,
        maxParticles: 400,
      });
    }
    if (soundEnabled) playSound("morph");

    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== session.id);
      if (remaining.length === 0) {
        const fresh: ChatSession = {
          id: `s-${Date.now()}`,
          title: "New conversation",
          preview: "Start a fresh prompt...",
          icon: "chat",
          group: "Today",
          updatedAt: "Now",
          pairs: [],
        };
        setActiveSessionId(fresh.id);
        return [fresh];
      }
      if (activeSessionId === session.id) {
        setActiveSessionId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleRemovePair = (pairId: string) => {
    if (!interactive || isGenerating) return;
    if (soundEnabled) playSound("morph");
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? { ...s, pairs: s.pairs.filter((p) => p.id !== pairId) }
          : s
      )
    );
  };

  const handleRegeneratePair = (pairId: string) => {
    if (!interactive || isGenerating) return;
    const pair = activeSession.pairs.find((p) => p.id === pairId);
    if (!pair) return;

    if (soundEnabled) playSound("morph");
    const nextVersion = buildReplyVersion(
      pair.userText,
      modelId,
      tone,
      webSearchOn,
      deepThinkOn,
      pair.attachments ?? [],
      pair.versions.length
    );

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              pairs: s.pairs.map((p) =>
                p.id === pairId
                  ? {
                      ...p,
                      versions: [...p.versions, nextVersion],
                      activeVersionIdx: p.versions.length,
                      activeRefine: "default",
                      stream: true,
                    }
                  : p
              ),
            }
          : s
      )
    );
  };

  const handleSaveEditedPrompt = (pairId: string) => {
    const clean = editingDraft.trim();
    if (!clean) return;
    if (soundEnabled) playSound("tick");

    const pair = activeSession.pairs.find((p) => p.id === pairId);
    if (!pair) return;
    const updatedVersion = buildReplyVersion(
      clean,
      modelId,
      tone,
      webSearchOn,
      deepThinkOn,
      pair.attachments ?? [],
      pair.versions.length
    );

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              pairs: s.pairs.map((p) =>
                p.id === pairId
                  ? {
                      ...p,
                      userText: clean,
                      versions: [...p.versions, updatedVersion],
                      activeVersionIdx: p.versions.length,
                      activeRefine: "default",
                      stream: true,
                    }
                  : p
              ),
            }
          : s
      )
    );
    setEditingPairId(null);
    setEditingDraft("");
  };

  const handleCycleVersion = (pairId: string, delta: -1 | 1) => {
    if (!interactive) return;
    if (soundEnabled) playSound("tick");
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              pairs: s.pairs.map((p) => {
                if (p.id !== pairId) return p;
                const next = Math.max(
                  0,
                  Math.min(p.versions.length - 1, p.activeVersionIdx + delta)
                );
                return { ...p, activeVersionIdx: next, activeRefine: "default" };
              }),
            }
          : s
      )
    );
  };

  const handleToggleChecklist = (pairId: string, versionId: string, itemId: string) => {
    if (!interactive) return;
    if (soundEnabled) playSound("tick");
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              pairs: s.pairs.map((p) =>
                p.id === pairId
                  ? {
                      ...p,
                      versions: p.versions.map((v) =>
                        v.id === versionId && v.checklist
                          ? {
                              ...v,
                              checklist: v.checklist.map((item) =>
                                item.id === itemId ? { ...item, done: !item.done } : item
                              ),
                            }
                          : v
                      ),
                    }
                  : p
              ),
            }
          : s
      )
    );
  };

  const handleAddChecklistStep = (pairId: string, versionId: string) => {
    const label = newStepText.trim();
    if (!label) return;
    if (soundEnabled) playSound("tick");
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              pairs: s.pairs.map((p) =>
                p.id === pairId
                  ? {
                      ...p,
                      versions: p.versions.map((v) =>
                        v.id === versionId
                          ? {
                              ...v,
                              checklist: [
                                ...(v.checklist ?? []),
                                { id: `ck-${Date.now()}`, label, eta: "Custom", done: false },
                              ],
                            }
                          : v
                      ),
                    }
                  : p
              ),
            }
          : s
      )
    );
    setNewStepText("");
    setAddingStepPairId(null);
  };

  const handleSetRefine = (pairId: string, variant: RefineVariantId) => {
    if (!interactive) return;
    if (soundEnabled) playSound("tick");
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              pairs: s.pairs.map((p) =>
                p.id === pairId ? { ...p, activeRefine: variant } : p
              ),
            }
          : s
      )
    );
  };

  const handleExportMarkdown = () => {
    if (!interactive || activeSession.pairs.length === 0) return;
    const md = activeSession.pairs
      .map((p) => {
        const v = p.versions[p.activeVersionIdx] ?? p.versions[0];
        return `### User\n${p.userText}\n\n### Assistant\n${v.reply}`;
      })
      .join("\n\n---\n\n");
    handleCopy("export-md", `# ${activeSession.title}\n\n${md}`);
  };

  const handleCommitRename = () => {
    const trimmed = titleDraft.trim();
    if (trimmed) {
      setSessions((prev) =>
        prev.map((s) => (s.id === activeSessionId ? { ...s, title: trimmed } : s))
      );
      if (soundEnabled) playSound("tick");
    }
    setRenamingTitle(false);
  };

  const handleAttachFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const kb = Math.max(1, Math.round(file.size / 1024));
    setAttachments((prev) => [
      ...prev.slice(-2),
      { id: `att-${Date.now()}`, name: file.name, size: `${kb} KB` },
    ]);
    if (soundEnabled) playSound("tick");
    e.target.value = "";
    inputRef.current?.focus();
  };

  const handleRemoveAttachment = (att: AttachedFile) => {
    const node = attachNodesRef.current.get(att.id);
    if (node) {
      triggerPixelDispersion({
        element: node,
        label: att.name,
        direction: "up-right",
        intensity: "subtle",
        durationScale: 0.78,
        maxParticles: 340,
      });
    }
    if (soundEnabled) playSound("morph");
    setAttachments((prev) => prev.filter((item) => item.id !== att.id));
  };

  const handleToggleVoice = () => {
    if (!interactive) return;
    if (isRecording) {
      setIsRecording(false);
      if (soundEnabled) playSound("tick");
      return;
    }
    setOpenMenu(null);
    setIsRecording(true);
    if (soundEnabled) playSound("tick");

    const t = window.setTimeout(() => {
      setIsRecording(false);
      setDraft("Outline an A/B experiment to improve Free to Pro conversion without hurting activation.");
      if (soundEnabled) playSound("copy");
      inputRef.current?.focus();
    }, 1400);
    timersRef.current.push(t);
  };

  const handleCopy = (id: string, text: string) => {
    if (!interactive) return;
    if (soundEnabled) playSound("copy");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    const t = window.setTimeout(() => setCopiedId(null), 1400);
    timersRef.current.push(t);
  };

  const canSubmit = draft.trim().length > 0 || attachments.length > 0;
  const wordCount = draft.trim() ? draft.trim().split(/\s+/).length : 0;

  /* Sculpted Floating Composer — Crisp Architectural Controls + Mechanical Keycap Send/Stop */
  const renderComposer = (centered: boolean) => (
    <motion.div
      layout="position"
      transition={SPRING_LAYOUT}
      ref={composerRef}
      className={cn(
        "relative mx-auto w-full",
        centered ? "max-w-[548px]" : "max-w-[608px] px-4 pb-3.5 @min-[640px]:px-6"
      )}
    >
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleAttachFile}
      />

      {/* Popovers: Tone Style & Prompt Templates */}
      <AnimatePresence>
        {openMenu === "tone" && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.97 }}
            transition={{ duration: 0.14, ease: SILK_EASE }}
            className={cn(
              "absolute bottom-[calc(100%+8px)] z-30 w-54 rounded-[12px] border border-black/[0.08] bg-white p-1.5 shadow-[0_12px_28px_-12px_rgba(15,23,42,0.16)] dark:border-transparent dark:bg-[#1d1d24] dark:shadow-none",
              centered ? "left-0" : "left-4 @min-[640px]:left-6"
            )}
          >
            <div className="px-2 pt-1 pb-1 text-[9.5px] font-medium text-muted-foreground/75">
              Response style
            </div>
            {TONE_OPTIONS.map((opt) => {
              const selected = tone === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    if (soundEnabled) playSound("tick");
                    setTone(opt.id);
                    setOpenMenu(null);
                    triggerComposerAura(opt.id);
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-[8px] px-2.5 py-1.5 text-left transition-colors",
                    selected
                      ? "bg-[#f3f4f6] text-foreground dark:bg-white/[0.08]"
                      : "text-muted-foreground hover:bg-black/[0.03] hover:text-foreground dark:hover:bg-white/[0.05]"
                  )}
                >
                  <div>
                    <span className="block text-[11.5px] font-medium text-foreground">
                      {opt.label}
                    </span>
                    <span className="block text-[9.5px] text-muted-foreground">
                      {opt.desc}
                    </span>
                  </div>
                  {selected && (
                    <Check className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" strokeWidth={2.4} />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}

        {openMenu === "templates" && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.98 }}
            transition={{ duration: 0.15, ease: SILK_EASE }}
            className={cn(
              "absolute bottom-[calc(100%+8px)] z-30 rounded-[12px] border border-black/[0.08] bg-white p-1.5 shadow-[0_14px_32px_-14px_rgba(15,23,42,0.18)] dark:border-transparent dark:bg-[#1d1d24] dark:shadow-none",
              centered ? "inset-x-0" : "inset-x-4 @min-[640px]:inset-x-6"
            )}
          >
            <div className="flex items-center justify-between px-2 pt-1 pb-1.5 text-[9.5px] font-medium text-muted-foreground/75">
              <span>Prompt templates</span>
              <span>Click to run</span>
            </div>
            <div className="grid grid-cols-1 gap-1 @min-[640px]:grid-cols-2">
              {QUICK_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleSend(tpl.prompt)}
                  className="group flex cursor-pointer flex-col items-start rounded-[8.5px] bg-[#f7f7f9] px-2.5 py-2 text-left transition-colors hover:bg-[#eff0f4] dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-foreground">
                      {tpl.title}
                    </span>
                    <span className="rounded-[5px] bg-white px-1.5 py-[1px] text-[8.5px] font-medium text-muted-foreground ring-1 ring-black/[0.06] dark:bg-white/[0.07] dark:ring-0">
                      {tpl.tag}
                    </span>
                  </div>
                  <span className="mt-0.5 line-clamp-1 text-[9.5px] text-muted-foreground">
                    {tpl.desc}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sculpted Single-Surface Floating Card + Transient Brushed-Metallic Moving Rim */}
      <div className="relative rounded-[17.5px] p-[1.5px]">
        {/* Transient Traveling Metallic Border Gradient (Auto-fades cleanly after ~2.4s) */}
        <AnimatePresence>
          {composerAura && (
            <motion.div
              key={composerAura.id}
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: SILK_EASE }}
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[17.5px]"
            >
              <motion.div
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: 2.35, ease: "linear", repeat: Infinity }}
                style={{
                  backgroundImage: METALLIC_AURAS[composerAura.kind].conic,
                }}
                className="absolute -inset-[120%] opacity-95"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (isGenerating) {
              handleStopGenerating();
              return;
            }
            handleSend(draft);
          }}
          className={cn(
            "relative overflow-hidden rounded-[16px] border bg-white px-3.5 pt-3 pb-2.5 transition-all dark:border-transparent dark:bg-[#1b1b21]",
            composerAura
              ? "border-transparent"
              : "border-black/[0.085] focus-within:border-black/[0.16] dark:focus-within:bg-[#1f1f26]",
            centered
              ? "shadow-[0_12px_28px_-16px_rgba(15,23,42,0.12),0_1px_2px_rgba(0,0,0,0.03)] dark:shadow-none"
              : "shadow-[0_4px_16px_-10px_rgba(15,23,42,0.08),0_1px_2px_rgba(0,0,0,0.025)] dark:shadow-none"
          )}
        >
          {/* Subtle Inward Metallic Wash + Single Specular Sweep (Auto-fades with border) */}
          <AnimatePresence>
            {composerAura && (
              <motion.div
                key={`inner-${composerAura.id}`}
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: SILK_EASE }}
                className="pointer-events-none absolute inset-0 rounded-[16px]"
                style={{
                  background: `radial-gradient(110% 78% at 50% 0%, ${METALLIC_AURAS[composerAura.kind].innerGlow} 0%, transparent 74%)`,
                }}
              >
                <motion.div
                  initial={{ x: "-60%", opacity: 0 }}
                  animate={{ x: "140%", opacity: [0, 0.85, 0] }}
                  transition={{ duration: 1.45, ease: SILK_EASE }}
                  style={{
                    background: `linear-gradient(105deg, transparent 20%, ${METALLIC_AURAS[composerAura.kind].sheen} 50%, transparent 80%)`,
                  }}
                  className="absolute inset-y-0 w-1/2"
                />
              </motion.div>
            )}
          </AnimatePresence>
        {/* Attached File Chips */}
        <AnimatePresence initial={false}>
          {attachments.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: "auto", marginBottom: 8 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.16, ease: SILK_EASE }}
              className="flex flex-wrap gap-1.5 overflow-hidden"
            >
              {attachments.map((att) => (
                <span
                  key={att.id}
                  ref={(el) => {
                    if (el) attachNodesRef.current.set(att.id, el);
                    else attachNodesRef.current.delete(att.id);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-[7px] bg-[#f4f5f7] px-2 py-0.5 text-[10px] font-medium text-foreground/85 ring-1 ring-black/[0.06] dark:bg-white/[0.08] dark:ring-0"
                >
                  <Paperclip className="size-2.5 text-muted-foreground" />
                  <span className="max-w-[140px] truncate">{att.name}</span>
                  <span className="text-[9px] text-muted-foreground/65 tabular-nums">
                    {att.size}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${att.name}`}
                    onClick={() => handleRemoveAttachment(att)}
                    className="grid size-3.5 cursor-pointer place-items-center rounded-[4px] text-muted-foreground transition-colors hover:bg-black/[0.08] hover:text-foreground dark:hover:bg-white/[0.14]"
                  >
                    <X className="size-2.5" strokeWidth={2.2} />
                  </button>
                </span>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Prompt Textarea or Voice Capture Waveform */}
        {isRecording ? (
          <div className="flex h-[38px] items-center justify-between px-1 pb-2">
            <div className="flex items-center gap-2">
              <span className="size-2 animate-pulse rounded-full bg-rose-500" />
              <ShimmerStatus text="Listening to your voice..." />
            </div>
            <div className="flex items-center gap-[3px]">
              {[0.35, 0.85, 0.5, 1, 0.65, 0.9, 0.4].map((h, i) => (
                <motion.span
                  key={i}
                  animate={{ scaleY: [0.3, h, 0.3] }}
                  transition={{
                    duration: 0.65,
                    delay: i * 0.08,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="h-3.5 w-[2px] origin-center rounded-full bg-foreground/55"
                />
              ))}
            </div>
          </div>
        ) : (
          <textarea
            ref={inputRef}
            rows={centered ? 2 : 1}
            value={draft}
            onChange={(e) => {
              const v = e.target.value;
              setDraft(v);
              if (v === "/") setOpenMenu("templates");
              else if (openMenu === "templates" && !v.startsWith("/")) {
                setOpenMenu(null);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (!isGenerating) handleSend(draft);
              }
            }}
            placeholder={
              centered
                ? `Ask ${activeModel.short} anything, or type / for templates...`
                : `Message ${activeModel.short}...`
            }
            className="no-scrollbar max-h-24 w-full resize-none bg-transparent px-0.5 pb-2 text-[12.5px] leading-[1.52] tracking-[-0.008em] text-foreground placeholder:text-muted-foreground/55 outline-none"
          />
        )}

        {/* Crisp Architectural Toolbar (ZERO Blue Capsules!) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          {/* Left Quiet Controls: Attach | Web | Think | Style | Templates */}
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playSound("tick");
                setOpenMenu(null);
                fileInputRef.current?.click();
              }}
              title="Attach file"
              className="grid size-7 cursor-pointer place-items-center rounded-[7.5px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.07]"
            >
              <Plus className="size-3.5" strokeWidth={2} />
            </button>

            {/* Architectural Web Toggle (Crisp 7.5px rounded tile + emerald micro-indicator dot) */}
            <button
              type="button"
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playSound("tick");
                setWebSearchOn((w) => {
                  const next = !w;
                  if (next) triggerComposerAura("web");
                  return next;
                });
              }}
              title="Toggle web citations"
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7.5px] px-2 text-[10.5px] font-medium transition-all",
                webSearchOn
                  ? "bg-[#f4f5f7] text-foreground ring-1 ring-black/[0.07] dark:bg-white/[0.09] dark:ring-0"
                  : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]"
              )}
            >
              <Globe className="size-3 opacity-75" strokeWidth={1.85} />
              <span>Web</span>
              {webSearchOn && (
                <span className="size-1.5 rounded-full bg-emerald-500" />
              )}
            </button>

            {/* Architectural Think Toggle (Crisp 7.5px rounded tile + warm amber dot) */}
            <button
              type="button"
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playSound("tick");
                setDeepThinkOn((t) => {
                  const next = !t;
                  if (next) triggerComposerAura("think");
                  return next;
                });
              }}
              title="Toggle step-by-step reasoning"
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7.5px] px-2 text-[10.5px] font-medium transition-all",
                deepThinkOn
                  ? "bg-[#f4f5f7] text-foreground ring-1 ring-black/[0.07] dark:bg-white/[0.09] dark:ring-0"
                  : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]"
              )}
            >
              <Lightbulb className="size-3 opacity-75" strokeWidth={1.85} />
              <span>Think</span>
              {deepThinkOn && (
                <span className="size-1.5 rounded-full bg-amber-500" />
              )}
            </button>

            <span className="mx-0.5 hidden h-3.5 w-px bg-black/[0.08] @min-[640px]:inline-block dark:bg-white/[0.09]" />

            <button
              type="button"
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playSound("tick");
                setOpenMenu((m) => (m === "tone" ? null : "tone"));
              }}
              title="Response style"
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7.5px] px-2 text-[10.5px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]",
                openMenu === "tone" && "bg-black/[0.05] text-foreground dark:bg-white/[0.08]"
              )}
            >
              <SlidersHorizontal className="size-3 opacity-70" strokeWidth={1.85} />
              <span className="hidden @min-[640px]:inline">{activeToneSpec.label}</span>
              <ChevronDown
                className={cn(
                  "size-2.5 opacity-55 transition-transform",
                  openMenu === "tone" && "rotate-180"
                )}
                strokeWidth={2}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playSound("tick");
                setOpenMenu((m) => (m === "templates" ? null : "templates"));
              }}
              title="Prompt templates (/)"
              className={cn(
                "grid size-7 cursor-pointer place-items-center rounded-[7.5px] text-muted-foreground transition-colors hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]",
                openMenu === "templates" && "bg-black/[0.055] text-foreground dark:bg-white/[0.08]"
              )}
            >
              <BookOpen className="size-3" strokeWidth={1.85} />
            </button>
          </div>

          {/* Right Controls: Word Count | Paused | Voice | Machined Tactile Keycap Send / Stop */}
          <div className="flex items-center gap-1.5">
            {wordCount > 0 && !isGenerating && (
              <span className="hidden text-[9.5px] text-muted-foreground/60 tabular-nums @min-[640px]:inline">
                {wordCount}w
              </span>
            )}

            <AnimatePresence>
              {pausedToast && !isGenerating && (
                <motion.span
                  initial={{ opacity: 0, x: 4, filter: "blur(2px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, x: 3, filter: "blur(2px)" }}
                  transition={{ duration: 0.16 }}
                  className="text-[10px] font-medium text-muted-foreground"
                >
                  Paused
                </motion.span>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={handleToggleVoice}
              title={isRecording ? "Stop voice input" : "Voice input"}
              className={cn(
                "grid size-7 cursor-pointer place-items-center rounded-[7.5px] transition-colors",
                isRecording
                  ? "bg-rose-500/12 text-rose-600 dark:text-rose-400"
                  : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]"
              )}
            >
              <Mic className="size-3.5" strokeWidth={1.85} />
            </button>

            {/* Minimal Compact Icon-Only Send / Orbital-Ring Stop Button */}
            <motion.button
              type="submit"
              whileTap={{ scale: 0.93 }}
              transition={SPRING_SNAPPY}
              disabled={!isGenerating && !canSubmit}
              aria-label={isGenerating ? "Stop response" : "Send message"}
              className={cn(
                "group/send relative grid size-7 shrink-0 cursor-pointer place-items-center rounded-full transition-all disabled:cursor-not-allowed",
                isGenerating
                  ? "bg-amber-500/12 text-amber-700 ring-1 ring-amber-500/25 hover:bg-amber-500/18 dark:text-amber-300 dark:ring-0"
                  : canSubmit
                    ? "bg-[#31343d] text-white shadow-[0_1px_2px_rgba(0,0,0,0.1)] hover:bg-[#23262e] dark:bg-[#e7e9ee] dark:text-[#141416] dark:hover:bg-white"
                    : "bg-black/[0.045] text-muted-foreground/40 dark:bg-white/[0.06]"
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isGenerating ? (
                  <motion.span
                    key="stop"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.14 }}
                    className="relative grid size-4 place-items-center"
                  >
                    <motion.svg
                      viewBox="0 0 16 16"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.05, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-0 size-4"
                    >
                      <circle
                        cx="8"
                        cy="8"
                        r="6.25"
                        fill="none"
                        stroke="currentColor"
                        strokeOpacity="0.22"
                        strokeWidth="1.4"
                      />
                      <circle
                        cx="8"
                        cy="8"
                        r="6.25"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeDasharray="12 28"
                      />
                    </motion.svg>
                    <Square className="size-[5px] fill-current" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="send"
                    initial={{ opacity: 0, y: 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -2 }}
                    transition={{ duration: 0.14 }}
                    className="grid place-items-center"
                  >
                    <ArrowUp
                      className="size-3.5 transition-transform group-hover/send:-translate-y-[0.5px]"
                      strokeWidth={2.2}
                    />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
        </form>
      </div>
    </motion.div>
  );

  return (
    <div className="@container w-full">
      <div
        className={cn(
          "relative flex h-[580px] w-full overflow-hidden bg-white font-sans select-none dark:bg-[#141416]",
          className
        )}
      >
        {/* DETAILED COLLAPSIBLE HISTORY SIDEBAR (SEARCH + ALL/PINNED + 2-LINE PREVIEW CARDS + MEMORY + PROFILE) */}
        {mobileNav && (
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileNav(false)}
            className="absolute inset-0 z-40 bg-black/30 @min-[700px]:hidden"
          />
        )}
        <div
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("button")) setMobileNav(false);
          }}
          className={mobileNav ? "absolute inset-y-0 left-0 z-50 flex w-[240px] flex-col bg-[#f2f3f5] shadow-[12px_0_32px_-12px_rgba(0,0,0,0.3)] dark:bg-[#0d0d10] [&>aside]:flex [&>aside]:min-h-0 [&>aside]:flex-1 @min-[700px]:contents" : "contents"}
        >
        <AnimatePresence initial={false}>
          {sidebarOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 236, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: SILK_EASE }}
              className="hidden h-full shrink-0 flex-col overflow-hidden border-r border-black/[0.055] bg-[#f8f9fa] @min-[700px]:flex dark:border-transparent dark:bg-[#0f0f12]"
            >
              {/* Sidebar Top Brand & New Keycap */}
              <div className="flex w-[236px] shrink-0 items-center justify-between px-3 pt-3 pb-2">
                <span className="flex items-center gap-2 text-[12px] font-medium tracking-[-0.022em] text-foreground">
                  <FadeWordmarkGlyph className="size-3.5 text-foreground/85" />
                  <span>Fade Chat</span>
                </span>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.93 }}
                  onClick={handleNewChat}
                  title="Start new chat"
                  className="inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-[7px] border border-black/[0.08] bg-white px-2 text-[10px] font-medium text-foreground/85 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-black/[0.14] hover:text-foreground dark:border-transparent dark:bg-[#1b1b21] dark:shadow-none dark:hover:border-transparent dark:hover:bg-[#222229]"
                >
                  <PenLine className="size-2.5" strokeWidth={1.9} />
                  <span>New</span>
                </motion.button>
              </div>

              {/* Search Input + All / Pinned Filter */}
              <div className="w-[236px] space-y-1.5 px-2.5 pb-2">
                <div className="flex h-7 items-center gap-1.5 rounded-[8px] border border-black/[0.06] bg-white px-2 text-muted-foreground transition-colors focus-within:border-black/[0.15] dark:border-transparent dark:bg-[#18181d] dark:focus-within:border-transparent dark:focus-within:bg-[#1e1e25]">
                  <Search className="size-3 shrink-0 opacity-60" strokeWidth={1.9} />
                  <input
                    type="text"
                    value={historyQuery}
                    onChange={(e) => setHistoryQuery(e.target.value)}
                    placeholder="Search conversations..."
                    className="w-full bg-transparent text-[10.5px] text-foreground placeholder:text-muted-foreground/55 outline-none"
                  />
                  {historyQuery ? (
                    <button
                      type="button"
                      onClick={() => setHistoryQuery("")}
                      className="cursor-pointer text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-2.5" />
                    </button>
                  ) : (
                    <span className="shrink-0 rounded-[4px] bg-black/[0.045] px-1 text-[8.5px] text-muted-foreground/65 dark:bg-white/[0.06]">
                      ⌘K
                    </span>
                  )}
                </div>

                <LayoutGroup id={`${uid}-sb-filter`}>
                  <div className="grid grid-cols-2 gap-0.5 rounded-[7.5px] bg-black/[0.04] p-[2px] dark:bg-white/[0.045]">
                    {(
                      [
                        { id: "all" as const, label: `All (${sessions.length})` },
                        {
                          id: "pinned" as const,
                          label: `Pinned (${sessions.filter((s) => s.pinned).length})`,
                        },
                      ] as const
                    ).map((f) => {
                      const active = sidebarFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            if (soundEnabled) playSound("tick");
                            setSidebarFilter(f.id);
                          }}
                          className={cn(
                            "relative h-5.5 cursor-pointer rounded-[5.5px] text-[9.5px] font-medium tabular-nums transition-colors",
                            active
                              ? "text-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {active && (
                            <motion.span
                              layoutId={`${uid}-sb-pill`}
                              transition={SPRING_SNAPPY}
                              className="pointer-events-none absolute inset-0 rounded-[5.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.05] dark:bg-[#23232b] dark:ring-0"
                            />
                          )}
                          <span className="relative z-10">{f.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </LayoutGroup>
              </div>

              {/* Detailed 2-Line Preview Thread Cards (Pinned / Today / Yesterday) */}
              <div className="no-scrollbar w-[236px] flex-1 overflow-y-auto px-2 pb-3">
                {groupedSessions.length === 0 ? (
                  <p className="px-2 py-8 text-center text-[10.5px] text-muted-foreground/70">
                    No conversations match
                  </p>
                ) : (
                  <div className="space-y-3">
                    {groupedSessions.map((grp) => (
                      <div key={grp.label}>
                        <div className="mb-1 flex items-center justify-between px-2 text-[9px] font-medium text-muted-foreground/65">
                          <span>{grp.label}</span>
                          <span className="tabular-nums opacity-65">{grp.items.length}</span>
                        </div>
                        <div className="space-y-1">
                          <AnimatePresence initial={false}>
                            {grp.items.map((sess) => {
                              const active = sess.id === activeSessionId;
                              return (
                                <motion.div
                                  key={sess.id}
                                  ref={(el) => {
                                    if (el) sidebarNodesRef.current.set(sess.id, el);
                                    else sidebarNodesRef.current.delete(sess.id);
                                  }}
                                  layout
                                  initial={{ opacity: 0, y: -3, filter: "blur(2px)" }}
                                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                  exit={{
                                    opacity: 0,
                                    height: 0,
                                    overflow: "hidden",
                                    transition: {
                                      opacity: { duration: 0.04 },
                                      height: { duration: 0.24, delay: 0.16, ease: SILK_EASE },
                                    },
                                  }}
                                  transition={{ duration: 0.2, ease: SILK_EASE }}
                                  className={cn(
                                    "group relative flex w-full items-start gap-2 rounded-[9px] px-2 py-1.5 transition-all",
                                    active
                                      ? "bg-white shadow-[0_1px_2px_rgba(0,0,0,0.045)] ring-1 ring-black/[0.065] dark:bg-[#1b1b22] dark:shadow-none dark:ring-0"
                                      : "hover:bg-black/[0.035] dark:hover:bg-white/[0.045]"
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "mt-0.5 grid size-5 shrink-0 place-items-center rounded-[5.5px] transition-colors",
                                      active
                                        ? "bg-[#f2f3f6] text-foreground dark:bg-white/[0.09]"
                                        : "bg-black/[0.035] text-muted-foreground/75 dark:bg-white/[0.05]"
                                    )}
                                  >
                                    <SessionGlyph kind={sess.icon} />
                                  </span>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (!interactive) return;
                                      if (soundEnabled) playSound("tick");
                                      clearTimers();
                                      setPendingUserText(null);
                                      setPendingAttachments([]);
                                      setEditingPairId(null);
                                      setRenamingTitle(false);
                                      setActiveSessionId(sess.id);
                                    }}
                                    className="min-w-0 flex-1 cursor-pointer text-left"
                                  >
                                    <div className="flex items-center gap-1.5">
                                      <span
                                        className={cn(
                                          "truncate text-[11px] tracking-[-0.012em]",
                                          active
                                            ? "font-medium text-foreground"
                                            : "text-foreground/80 group-hover:text-foreground"
                                        )}
                                      >
                                        {sess.title}
                                      </span>
                                    </div>
                                    <span className="mt-[1px] block truncate text-[9.5px] text-muted-foreground/70">
                                      {sess.preview}
                                    </span>
                                  </button>

                                  {/* Clean Right Slot: Persistent Pinned Indicator + Timestamp (Swaps Inline to Pin / Cross on Hover — Zero Overlap!) */}
                                  <div className="mt-0.5 flex shrink-0 items-center">
                                    <div className="flex items-center gap-1 group-hover:hidden">
                                      {sess.pinned && (
                                        <Pin
                                          className="size-2.5 fill-amber-500/80 text-amber-500"
                                          strokeWidth={2}
                                        />
                                      )}
                                      <span className="text-[9px] text-muted-foreground/50 tabular-nums">
                                        {sess.updatedAt}
                                      </span>
                                    </div>
                                    <div className="hidden items-center gap-0.5 group-hover:flex">
                                      <button
                                        type="button"
                                        aria-label={sess.pinned ? "Unpin chat" : "Pin chat"}
                                        title={sess.pinned ? "Unpin chat" : "Pin chat"}
                                        onClick={(e) => handleTogglePin(sess.id, e)}
                                        className={cn(
                                          "grid size-5 cursor-pointer place-items-center rounded-[5px] transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.09]",
                                          sess.pinned
                                            ? "text-amber-500"
                                            : "text-muted-foreground hover:text-foreground"
                                        )}
                                      >
                                        <Pin
                                          className={cn(
                                            "size-2.5",
                                            sess.pinned && "fill-amber-500/80"
                                          )}
                                          strokeWidth={2}
                                        />
                                      </button>
                                      <button
                                        type="button"
                                        aria-label={`Delete ${sess.title}`}
                                        title="Delete chat"
                                        onClick={(e) => handleDeleteSession(sess, e)}
                                        className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-muted-foreground transition-colors hover:bg-rose-500/12 hover:text-rose-600 dark:hover:text-rose-400"
                                      >
                                        <X className="size-2.5" strokeWidth={2.1} />
                                      </button>
                                    </div>
                                  </div>
                                </motion.div>
                              );
                            })}
                          </AnimatePresence>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Detailed Bottom Sidebar Section: Memory Toggle + Compact Profile Row */}
              <div className="w-[236px] shrink-0 space-y-2 border-t border-black/[0.055] px-2.5 py-2.5 dark:border-white/[0.04]">
                {/* Interactive Chat Memory Switch */}
                <button
                  type="button"
                  onClick={() => {
                    if (!interactive) return;
                    if (soundEnabled) playSound("tick");
                    setMemoryOn((m) => !m);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-[8px] px-2 py-1.5 text-[10.5px] transition-colors hover:bg-black/[0.035] dark:hover:bg-white/[0.045]"
                >
                  <span className="flex items-center gap-1.5 font-medium text-foreground/80">
                    <span
                      className={cn(
                        "size-1.5 rounded-full transition-colors",
                        memoryOn ? "bg-emerald-500" : "bg-muted-foreground/35"
                      )}
                    />
                    <span>Chat memory</span>
                  </span>
                  <span
                    className={cn(
                      "relative inline-flex h-4 w-7 items-center rounded-full p-[2px] transition-colors",
                      memoryOn
                        ? "bg-emerald-500/85"
                        : "bg-black/[0.12] dark:bg-white/[0.14]"
                    )}
                  >
                    <motion.span
                      layout
                      transition={SPRING_SNAPPY}
                      className={cn(
                        "size-3 rounded-full bg-white shadow-xs",
                        memoryOn ? "ml-auto" : "mr-auto"
                      )}
                    />
                  </span>
                </button>

                {/* Clean Compact Profile Row (Distinct from AI Workspace's Double-Box Token Card) */}
                <div className="flex items-center justify-between gap-2 px-1.5 pt-0.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <img
                      src={USER_AVATAR_URL}
                      alt="Vikas"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "https://github.com/shadcn.png";
                      }}
                      className="size-6 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-0"
                    />
                    <div className="min-w-0 leading-[1.2]">
                      <span className="block truncate text-[11px] font-medium tracking-[-0.014em] text-foreground">
                        Vikas
                      </span>
                      <span className="block truncate text-[9px] text-muted-foreground/70">
                        Personal workspace
                      </span>
                    </div>
                  </div>
                  <span className="badge-pro shrink-0 !rounded-[5px] !px-1.5 !py-[1px] !text-[8.5px]">
                    Pro
                  </span>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
        </div>

        {/* MAIN CONVERSATION STAGE */}
        <div className="flex h-full min-w-0 flex-1 flex-col bg-white dark:bg-[#141416]">
          {/* TOP HEADER: Sidebar Toggle + MODEL SELECTOR + Inline Rename + Export */}
          <header
            ref={headerRef}
            className="relative z-20 flex shrink-0 items-center justify-between gap-2 border-b border-black/[0.045] px-3.5 py-2 @min-[640px]:px-5 dark:border-white/[0.04]"
          >
            <div className="flex min-w-0 items-center gap-1.5">
              <button
                type="button"
                aria-label="Open menu"
                onClick={() => {
                setSidebarOpen(true);
                setMobileNav(true);
              }}
                className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-[7px] text-muted-foreground hover:bg-black/[0.05] hover:text-foreground @min-[700px]:hidden dark:hover:bg-white/[0.07]"
              >
                <MenuIcon className="size-3.5" strokeWidth={1.8} />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!interactive) return;
                  if (soundEnabled) playSound("tick");
                  setSidebarOpen((o) => !o);
                }}
                title={sidebarOpen ? "Hide history sidebar" : "Show history sidebar"}
                className={cn(
                  "hidden size-7 cursor-pointer place-items-center rounded-[7.5px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground @min-[700px]:grid dark:hover:bg-white/[0.06]",
                  sidebarOpen && "text-foreground"
                )}
              >
                <PanelLeft className="size-3.5" strokeWidth={1.8} />
              </button>

              {/* MODEL SELECTOR IN TOP BAR (Authentic Brand SVGs!) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    if (!interactive) return;
                    if (soundEnabled) playSound("tick");
                    setOpenMenu((m) => (m === "model" ? null : "model"));
                  }}
                  className={cn(
                    "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] px-2 text-[11.5px] font-medium tracking-[-0.015em] text-foreground transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.06]",
                    openMenu === "model" && "bg-black/[0.05] dark:bg-white/[0.08]"
                  )}
                >
                  <ModelGlyph id={modelId} className="size-3.5" />
                  <span>{activeModel.short}</span>
                  <ChevronDown
                    className={cn(
                      "size-3 text-muted-foreground/65 transition-transform",
                      openMenu === "model" && "rotate-180"
                    )}
                    strokeWidth={2}
                  />
                </button>

                <AnimatePresence>
                  {openMenu === "model" && (
                    <motion.div
                      initial={{ opacity: 0, y: -4, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.97 }}
                      transition={{ duration: 0.14, ease: SILK_EASE }}
                      className="absolute top-8.5 left-0 z-40 w-60 rounded-[12px] border border-black/[0.08] bg-white p-1.5 shadow-[0_14px_32px_-12px_rgba(15,23,42,0.18)] dark:border-transparent dark:bg-[#1d1d24] dark:shadow-none"
                    >
                      <div className="px-2 pt-0.5 pb-1 text-[9.5px] font-medium text-muted-foreground/70">
                        Select model
                      </div>
                      {MODELS.map((m) => {
                        const sel = modelId === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              if (soundEnabled) playSound("tick");
                              setModelId(m.id);
                              setOpenMenu(null);
                            }}
                            className={cn(
                              "flex w-full cursor-pointer items-start justify-between gap-2 rounded-[8.5px] px-2 py-1.5 text-left transition-colors",
                              sel
                                ? "bg-[#f3f4f6] text-foreground dark:bg-white/[0.08]"
                                : "text-muted-foreground hover:bg-black/[0.03] hover:text-foreground dark:hover:bg-white/[0.05]"
                            )}
                          >
                            <div className="flex min-w-0 items-start gap-2">
                              <span className="mt-0.5 shrink-0">
                                <ModelGlyph id={m.id} className="size-3.5" />
                              </span>
                              <div className="min-w-0">
                                <span className="block truncate text-[11px] font-medium text-foreground">
                                  {m.name}
                                </span>
                                <span className="block truncate text-[9.5px] text-muted-foreground/80">
                                  {m.desc}
                                </span>
                              </div>
                            </div>
                            <span className="shrink-0 rounded-[4.5px] bg-black/[0.045] px-1.5 py-[1px] text-[8.5px] font-medium text-muted-foreground dark:bg-white/[0.07]">
                              {m.tag}
                            </span>
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {!isEmptyChat && (
                <>
                  <span className="hidden text-muted-foreground/30 @min-[640px]:inline">/</span>
                  {renamingTitle ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleCommitRename();
                      }}
                      className="hidden @min-[640px]:block"
                    >
                      <input
                        autoFocus
                        value={titleDraft}
                        onChange={(e) => setTitleDraft(e.target.value)}
                        onBlur={handleCommitRename}
                        className="h-6 w-40 rounded-[6px] border border-black/[0.15] bg-white px-2 text-[11px] font-medium text-foreground outline-none dark:border-transparent dark:bg-[#1f1f27]"
                      />
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (!interactive) return;
                        setTitleDraft(activeSession.title);
                        setRenamingTitle(true);
                      }}
                      title="Click to rename conversation"
                      className="group hidden min-w-0 cursor-pointer items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-black/[0.035] hover:text-foreground @min-[640px]:inline-flex dark:hover:bg-white/[0.05]"
                    >
                      <span className="max-w-[160px] truncate">{activeSession.title}</span>
                      <Pencil className="size-2.5 opacity-0 transition-opacity group-hover:opacity-70" />
                    </button>
                  )}
                </>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {!isEmptyChat && (
                <>
                  <button
                    type="button"
                    onClick={handleExportMarkdown}
                    title="Copy full chat as Markdown"
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7.5px] px-2 text-[10.5px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]"
                  >
                    {copiedId === "export-md" ? (
                      <>
                        <Check className="size-3 text-emerald-600 dark:text-emerald-400" strokeWidth={2.4} />
                        <span className="text-emerald-700 dark:text-emerald-400">Copied MD</span>
                      </>
                    ) : (
                      <>
                        <Download className="size-3" strokeWidth={1.85} />
                        <span className="hidden @min-[640px]:inline">Export</span>
                      </>
                    )}
                  </button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={handleNewChat}
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7.5px] border border-black/[0.08] bg-white px-2.5 text-[10.5px] font-medium text-foreground/85 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:bg-[#f6f7f9] hover:text-foreground dark:border-transparent dark:bg-[#1c1c22] dark:shadow-none dark:hover:bg-[#24242c]"
                  >
                    <Plus className="size-3" strokeWidth={2.1} />
                    <span>New chat</span>
                  </motion.button>
                </>
              )}
            </div>
          </header>

          {/* HERO-TO-DOCK CONVERSATION BODY */}
          <LayoutGroup id={`${uid}-chat-stage`}>
            {isEmptyChat ? (
              /* CLEAN MINIMAL CENTERED HERO NEW-CHAT (NO BIG BOXES, NO CLUTTER!) */
              <div className="flex flex-1 flex-col items-center justify-center px-4 pb-8 @min-[640px]:px-6">
                <motion.div
                  key="hero-heading"
                  initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.25, ease: SILK_EASE }}
                  className="mb-5 text-center"
                >
                  <div className="mb-2 inline-flex items-center gap-1.5 text-[10.5px] font-medium text-muted-foreground/80">
                    <ModelGlyph id={modelId} className="size-3.5" />
                    <span>{activeModel.name}</span>
                    <span className="opacity-35">·</span>
                    <span>{memoryOn ? "Memory on" : "Incognito"}</span>
                  </div>
                  <h3 className="text-[22px] font-medium tracking-[-0.034em] text-foreground">
                    What are we exploring?
                  </h3>
                </motion.div>

                {renderComposer(true)}

                {/* 4 Ultra-Minimal Single-Line Architectural Prompt Chips (ZERO Heavy 3-Row Box!) */}
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.26, delay: 0.05, ease: SILK_EASE }}
                  className="mt-4 flex w-full max-w-[548px] flex-wrap items-center justify-center gap-1.5"
                >
                  {HERO_CHIPS.map((chip) => {
                    const Icon = chip.icon;
                    return (
                      <motion.button
                        key={chip.label}
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleSend(chip.prompt)}
                        className="group inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] border border-black/[0.065] bg-[#fafafa] px-2.5 text-[11px] font-medium tracking-[-0.01em] text-foreground/80 transition-all hover:border-black/[0.13] hover:bg-white hover:text-foreground dark:border-transparent dark:bg-[#1b1b21] dark:hover:border-transparent dark:hover:bg-[#22222a]"
                      >
                        <Icon
                          className="size-3 text-muted-foreground/75 transition-colors group-hover:text-foreground"
                          strokeWidth={1.8}
                        />
                        <span>{chip.label}</span>
                        <ArrowUpRight
                          className="size-2.5 text-muted-foreground/45 transition-transform group-hover:translate-x-[1px] group-hover:-translate-y-[1px] group-hover:text-foreground"
                          strokeWidth={2}
                        />
                      </motion.button>
                    );
                  })}
                </motion.div>
              </div>
            ) : (
              /* ACTIVE CONVERSATION STREAM + FLOATING BOTTOM COMPOSER */
              <>
                <div
                  ref={scrollRef}
                  style={{
                    WebkitMaskImage:
                      "linear-gradient(to bottom, transparent 0%, black 4%, black 92%, transparent 100%)",
                    maskImage:
                      "linear-gradient(to bottom, transparent 0%, black 4%, black 92%, transparent 100%)",
                  }}
                  className="no-scrollbar flex-1 overflow-y-auto px-4 py-4 @min-[640px]:px-6"
                >
                  <div className="mx-auto max-w-[584px] space-y-6">
                    <AnimatePresence initial={false}>
                      {activeSession.pairs.map((pair, pairIdx) => {
                        const activeVersion =
                          pair.versions[pair.activeVersionIdx] ?? pair.versions[0];
                        const activeRefine = pair.activeRefine ?? "default";
                        const isEditing = editingPairId === pair.id;
                        const isLatestPair = pairIdx === activeSession.pairs.length - 1;
                        const traceKey = `${pair.id}-${activeVersion.id}`;

                        return (
                          <motion.div
                            key={pair.id}
                            layout="position"
                            initial={{ opacity: 0, y: 6, filter: "blur(2px)" }}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            exit={{
                              opacity: 0,
                              scale: 0.985,
                              filter: "blur(6px)",
                              height: 0,
                              overflow: "hidden",
                              transition: { duration: 0.25, ease: SILK_EASE },
                            }}
                            transition={{ duration: 0.24, ease: SILK_EASE }}
                            className="group/pair space-y-4"
                          >
                            {/* USER TURN — WARM NEUTRAL ARCHITECTURAL BUBBLE + INLINE EDIT */}
                            <div className="flex items-start justify-end gap-1.5">
                              {!isEditing && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!interactive || isGenerating) return;
                                    if (soundEnabled) playSound("tick");
                                    setEditingPairId(pair.id);
                                    setEditingDraft(pair.userText);
                                  }}
                                  title="Edit prompt & re-run"
                                  className="mt-1.5 grid size-6 shrink-0 cursor-pointer place-items-center rounded-[7px] text-muted-foreground/60 opacity-0 transition-all hover:bg-black/[0.045] hover:text-foreground group-hover/pair:opacity-100 dark:hover:bg-white/[0.07]"
                                >
                                  <Pencil className="size-2.5" strokeWidth={1.9} />
                                </button>
                              )}

                              {isEditing ? (
                                <div className="w-full max-w-[86%] rounded-[14px] border border-black/[0.14] bg-white p-2.5 shadow-[0_6px_18px_-10px_rgba(15,23,42,0.14)] dark:border-transparent dark:bg-[#1e1e25] dark:shadow-none">
                                  <textarea
                                    autoFocus
                                    rows={2}
                                    value={editingDraft}
                                    onChange={(e) => setEditingDraft(e.target.value)}
                                    className="w-full resize-none bg-transparent text-[12px] leading-[1.5] text-foreground outline-none"
                                  />
                                  <div className="mt-2 flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setEditingPairId(null)}
                                      className="cursor-pointer rounded-[7px] px-2.5 py-1 text-[10.5px] font-medium text-muted-foreground hover:text-foreground"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleSaveEditedPrompt(pair.id)}
                                      className="cursor-pointer rounded-[7px] border border-black/[0.12] bg-gradient-to-b from-white to-[#f1f2f5] px-2.5 py-1 text-[10.5px] font-medium text-foreground shadow-[0_1px_0_rgba(15,23,42,0.08)] dark:border-transparent dark:from-[#2a2b34] dark:to-[#22232b] dark:shadow-none"
                                    >
                                      Update & run
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="max-w-[82%] rounded-[14px] rounded-br-[4px] bg-[#f3f4f6] px-3.5 py-2 text-[12px] leading-[1.52] tracking-[-0.008em] text-foreground ring-1 ring-black/[0.045] dark:bg-[#202028] dark:ring-0">
                                  {pair.attachments && pair.attachments.length > 0 && (
                                    <div className="mb-1.5 flex flex-wrap gap-1">
                                      {pair.attachments.map((att) => (
                                        <span
                                          key={att.id}
                                          className="inline-flex items-center gap-1 rounded-[6px] bg-white/85 px-2 py-0.5 text-[9.5px] font-medium text-foreground/80 ring-1 ring-black/[0.06] dark:bg-white/[0.08] dark:ring-0"
                                        >
                                          <Paperclip className="size-2.5 opacity-65" />
                                          <span className="max-w-[130px] truncate">{att.name}</span>
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                  <span>{pair.userText}</span>
                                </div>
                              )}
                            </div>

                            {/* ASSISTANT TURN — DETAILED STRUCTURED RESPONSE (Unboxed Clean Model Glyph!) */}
                            <div className="flex items-start gap-2.5">
                              <span className="mt-1 shrink-0">
                                <ModelGlyph id={activeVersion.model} className="size-4" />
                              </span>

                              <div className="min-w-0 flex-1">
                                {/* Optional Collapsible Reasoning Trace */}
                                {activeVersion.steps && activeVersion.steps.length > 0 && (
                                  <div className="mb-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (!interactive) return;
                                        if (soundEnabled) playSound("tick");
                                        setExpandedTrace((prev) => ({
                                          ...prev,
                                          [traceKey]: !prev[traceKey],
                                        }));
                                      }}
                                      className="inline-flex cursor-pointer items-center gap-1 text-[10.5px] font-medium text-muted-foreground/85 transition-colors hover:text-foreground"
                                    >
                                      <span>
                                        Reasoned for {activeVersion.thoughtTime ?? "0.8s"} ·{" "}
                                        {activeVersion.steps.length} checks
                                      </span>
                                      <ChevronRight
                                        className={cn(
                                          "size-2.5 transition-transform",
                                          expandedTrace[traceKey] && "rotate-90"
                                        )}
                                        strokeWidth={2.1}
                                      />
                                    </button>

                                    <AnimatePresence initial={false}>
                                      {expandedTrace[traceKey] && (
                                        <motion.div
                                          initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                          animate={{ opacity: 1, height: "auto", marginTop: 5 }}
                                          exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                          transition={{ duration: 0.16, ease: SILK_EASE }}
                                          className="overflow-hidden"
                                        >
                                          <div className="space-y-1 border-l border-black/[0.08] pl-2.5 text-[10.5px] text-muted-foreground dark:border-white/[0.09]">
                                            {activeVersion.steps.map((st) => (
                                              <div
                                                key={st.label}
                                                className="flex items-center justify-between gap-2"
                                              >
                                                <span className="flex items-center gap-1.5 truncate">
                                                  <Check
                                                    className="size-2.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                                                    strokeWidth={2.5}
                                                  />
                                                  <span className="truncate">{st.label}</span>
                                                </span>
                                                <span className="shrink-0 text-[9.5px] opacity-60 tabular-nums">
                                                  {st.meta}
                                                </span>
                                              </div>
                                            ))}
                                          </div>
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                )}

                                {/* Refinable Response Body */}
                                <AnimatePresence mode="wait" initial={false}>
                                  {activeRefine === "bullets" && activeVersion.bulletReply ? (
                                    <motion.ul
                                      key={`${activeVersion.id}-bullets`}
                                      initial={{ opacity: 0, filter: "blur(3px)" }}
                                      animate={{ opacity: 1, filter: "blur(0px)" }}
                                      exit={{ opacity: 0, filter: "blur(3px)" }}
                                      transition={{ duration: 0.18, ease: SILK_EASE }}
                                      className="space-y-1.5 text-[12.5px] leading-[1.56] tracking-[-0.008em] text-foreground/90"
                                    >
                                      {activeVersion.bulletReply.map((b, bIdx) => (
                                        <li key={bIdx} className="flex items-start gap-2">
                                          <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-foreground/45" />
                                          <span>{b}</span>
                                        </li>
                                      ))}
                                    </motion.ul>
                                  ) : (
                                    <motion.p
                                      key={`${activeVersion.id}-${activeRefine}`}
                                      initial={{ opacity: 0, filter: "blur(3px)" }}
                                      animate={{ opacity: 1, filter: "blur(0px)" }}
                                      exit={{ opacity: 0, filter: "blur(3px)" }}
                                      transition={{ duration: 0.18, ease: SILK_EASE }}
                                      className="text-[12.5px] leading-[1.6] tracking-[-0.008em] text-foreground/92"
                                    >
                                      <StreamParagraph
                                        text={
                                          activeRefine === "shorter" && activeVersion.shorterReply
                                            ? activeVersion.shorterReply
                                            : activeVersion.reply
                                        }
                                        animate={Boolean(
                                          pair.stream && activeRefine === "default" && interactive
                                        )}
                                      />
                                    </motion.p>
                                  )}
                                </AnimatePresence>

                                {/* Clickable Citation Sources (Architectural 7px tags, zero blue capsules!) */}
                                {activeVersion.sources && activeVersion.sources.length > 0 && (
                                  <div className="mt-2.5 space-y-1.5">
                                    <div className="flex flex-wrap gap-1.5">
                                      {activeVersion.sources.map((src) => {
                                        const expanded = activeSourceId === src.id;
                                        return (
                                          <button
                                            key={src.id}
                                            type="button"
                                            onClick={() => {
                                              if (soundEnabled) playSound("tick");
                                              setActiveSourceId(expanded ? null : src.id);
                                            }}
                                            className={cn(
                                              "inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-0.5 text-[10px] font-medium transition-colors",
                                              expanded
                                                ? "bg-[#f1f2f5] text-foreground ring-1 ring-black/[0.11] dark:bg-white/[0.12] dark:ring-0"
                                                : "bg-[#f7f7f9] text-muted-foreground ring-1 ring-black/[0.05] hover:text-foreground dark:bg-white/[0.06] dark:ring-0"
                                            )}
                                          >
                                            <Globe className="size-2.5 opacity-65" />
                                            <span>{src.domain}</span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                    <AnimatePresence initial={false}>
                                      {activeVersion.sources.map((src) =>
                                        activeSourceId === src.id ? (
                                          <motion.div
                                            key={`ex-${src.id}`}
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            transition={{ duration: 0.16, ease: SILK_EASE }}
                                            className="overflow-hidden"
                                          >
                                            <div className="rounded-[9px] bg-[#f7f8fa] px-3 py-2 text-[10.5px] leading-[1.5] text-muted-foreground ring-1 ring-black/[0.06] dark:bg-[#1c1c23] dark:ring-0">
                                              <span className="block font-medium text-foreground/90">
                                                {src.title}
                                              </span>
                                              <span className="mt-0.5 block">{src.excerpt}</span>
                                            </div>
                                          </motion.div>
                                        ) : null
                                      )}
                                    </AnimatePresence>
                                  </div>
                                )}

                                {/* Structured Comparison Table + Copy CSV */}
                                {activeVersion.table && (
                                  <div className="mt-3 overflow-hidden rounded-[10px] border border-black/[0.06] bg-[#fafafa] dark:border-transparent dark:bg-[#1b1b21]">
                                    <div className="flex items-center justify-between border-b border-black/[0.05] px-3 py-1.5 text-[10px] font-medium text-muted-foreground dark:border-white/[0.04]">
                                      <span>{activeVersion.table.title}</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const csv = [
                                            activeVersion.table!.headers.join(","),
                                            ...activeVersion.table!.rows.map(
                                              (r) => `${r.segment},${r.metric},${r.delta}`
                                            ),
                                          ].join("\n");
                                          handleCopy(`tbl-${activeVersion.id}`, csv);
                                        }}
                                        className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-[1px] text-[9.5px] transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.07]"
                                      >
                                        {copiedId === `tbl-${activeVersion.id}` ? (
                                          <>
                                            <Check className="size-2.5 text-emerald-600" strokeWidth={2.5} />
                                            <span>Copied CSV</span>
                                          </>
                                        ) : (
                                          <>
                                            <Copy className="size-2.5" strokeWidth={1.85} />
                                            <span>Copy CSV</span>
                                          </>
                                        )}
                                      </button>
                                    </div>
                                    <div className="divide-y divide-black/[0.045] text-[11px] dark:divide-white/[0.05]">
                                      <div className="grid grid-cols-3 px-3 py-1.5 text-[9.5px] font-medium text-muted-foreground/75">
                                        <span>{activeVersion.table.headers[0]}</span>
                                        <span className="text-right">{activeVersion.table.headers[1]}</span>
                                        <span className="text-right">{activeVersion.table.headers[2]}</span>
                                      </div>
                                      {activeVersion.table.rows.map((r) => (
                                        <div
                                          key={r.segment}
                                          className="grid grid-cols-3 items-center px-3 py-1.5 tabular-nums"
                                        >
                                          <span className="font-medium text-foreground/90">
                                            {r.segment}
                                          </span>
                                          <span className="text-right text-foreground/85">
                                            {r.metric}
                                          </span>
                                          <span
                                            className={cn(
                                              "text-right font-medium",
                                              r.positive
                                                ? "text-emerald-600 dark:text-emerald-400"
                                                : "text-rose-600 dark:text-rose-400"
                                            )}
                                          >
                                            {r.delta}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Interactive Checkable Action Plan + Inline Add Step */}
                                {activeVersion.checklist && activeVersion.checklist.length > 0 && (
                                  <div className="mt-3 rounded-[10px] border border-black/[0.06] bg-white p-2 dark:border-transparent dark:bg-[#1b1b21]">
                                    <div className="mb-1.5 flex items-center justify-between px-1.5 text-[10px] font-medium text-muted-foreground">
                                      <span>Action plan</span>
                                      <div className="flex items-center gap-2 tabular-nums">
                                        <span>
                                          {activeVersion.checklist.filter((c) => c.done).length}/
                                          {activeVersion.checklist.length} done
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setAddingStepPairId(
                                              addingStepPairId === pair.id ? null : pair.id
                                            )
                                          }
                                          className="inline-flex cursor-pointer items-center gap-0.5 rounded-[5px] px-1.5 py-[1px] text-[9.5px] font-medium text-foreground/75 transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.07]"
                                        >
                                          <Plus className="size-2.5" strokeWidth={2.2} />
                                          <span>Add</span>
                                        </button>
                                      </div>
                                    </div>
                                    <div className="space-y-1">
                                      {activeVersion.checklist.map((item) => (
                                        <button
                                          key={item.id}
                                          type="button"
                                          onClick={() =>
                                            handleToggleChecklist(pair.id, activeVersion.id, item.id)
                                          }
                                          className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-1.5 py-1 text-left text-[11px] transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
                                        >
                                          <span className="flex min-w-0 items-center gap-2">
                                            <span
                                              className={cn(
                                                "grid size-3.5 shrink-0 place-items-center rounded-[4px] border transition-colors",
                                                item.done
                                                  ? "border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500"
                                                  : "border-black/[0.18] dark:border-white/[0.22]"
                                              )}
                                            >
                                              {item.done && <Check className="size-2.5" strokeWidth={2.8} />}
                                            </span>
                                            <span
                                              className={cn(
                                                "truncate transition-colors",
                                                item.done
                                                  ? "text-muted-foreground line-through"
                                                  : "text-foreground/90"
                                              )}
                                            >
                                              {item.label}
                                            </span>
                                          </span>
                                          <span className="shrink-0 rounded-[4px] bg-black/[0.04] px-1.5 py-[1px] text-[9px] text-muted-foreground tabular-nums dark:bg-white/[0.06]">
                                            {item.eta}
                                          </span>
                                        </button>
                                      ))}
                                    </div>

                                    <AnimatePresence initial={false}>
                                      {addingStepPairId === pair.id && (
                                        <motion.form
                                          initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                          animate={{ opacity: 1, height: "auto", marginTop: 6 }}
                                          exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                          onSubmit={(e) => {
                                            e.preventDefault();
                                            handleAddChecklistStep(pair.id, activeVersion.id);
                                          }}
                                          className="flex items-center gap-1.5 overflow-hidden px-1"
                                        >
                                          <input
                                            autoFocus
                                            value={newStepText}
                                            onChange={(e) => setNewStepText(e.target.value)}
                                            placeholder="Add custom action item..."
                                            className="h-6.5 flex-1 rounded-[6px] border border-black/[0.09] bg-[#fafafa] px-2 text-[10.5px] text-foreground outline-none focus:border-black/[0.2] dark:border-transparent dark:bg-[#141418]"
                                          />
                                          <button
                                            type="submit"
                                            className="h-6.5 cursor-pointer rounded-[6px] border border-black/[0.12] bg-gradient-to-b from-white to-[#f1f2f5] px-2.5 text-[10px] font-medium text-foreground dark:border-transparent dark:from-[#2a2b34] dark:to-[#22232b]"
                                          >
                                            Add
                                          </button>
                                        </motion.form>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                )}

                                {/* Recessed Gliding Refine Switcher + Version Pager + Quiet Actions */}
                                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    {(activeVersion.shorterReply || activeVersion.bulletReply) && (
                                      <LayoutGroup id={`${uid}-refine-${pair.id}`}>
                                        <div className="inline-flex items-center gap-0.5 rounded-[7.5px] bg-[#f2f3f6] p-[2px] dark:bg-white/[0.055]">
                                          {(
                                            [
                                              { id: "default" as const, label: "Full" },
                                              { id: "shorter" as const, label: "Shorter" },
                                              { id: "bullets" as const, label: "Bullets" },
                                            ] as const
                                          ).map((rf) => {
                                            const sel = activeRefine === rf.id;
                                            return (
                                              <button
                                                key={rf.id}
                                                type="button"
                                                onClick={() => handleSetRefine(pair.id, rf.id)}
                                                className={cn(
                                                  "relative cursor-pointer rounded-[5.5px] px-2 py-[2px] text-[10px] font-medium transition-colors",
                                                  sel
                                                    ? "text-foreground"
                                                    : "text-muted-foreground hover:text-foreground"
                                                )}
                                              >
                                                {sel && (
                                                  <motion.span
                                                    layoutId={`${uid}-refine-pill-${pair.id}`}
                                                    transition={SPRING_SNAPPY}
                                                    className="pointer-events-none absolute inset-0 rounded-[5.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.05] dark:bg-[#262630] dark:ring-0"
                                                  />
                                                )}
                                                <span className="relative z-10">{rf.label}</span>
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </LayoutGroup>
                                    )}

                                    {pair.versions.length > 1 && (
                                      <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-[#f4f5f7] px-1.5 py-[2px] text-[9.5px] font-medium text-muted-foreground tabular-nums dark:bg-white/[0.06]">
                                        <button
                                          type="button"
                                          disabled={pair.activeVersionIdx === 0}
                                          onClick={() => handleCycleVersion(pair.id, -1)}
                                          className="grid size-4 cursor-pointer place-items-center rounded-[4px] hover:text-foreground disabled:opacity-30"
                                        >
                                          <ChevronLeft className="size-2.5" />
                                        </button>
                                        <span>
                                          {pair.activeVersionIdx + 1}/{pair.versions.length}
                                        </span>
                                        <button
                                          type="button"
                                          disabled={pair.activeVersionIdx === pair.versions.length - 1}
                                          onClick={() => handleCycleVersion(pair.id, 1)}
                                          className="grid size-4 cursor-pointer place-items-center rounded-[4px] hover:text-foreground disabled:opacity-30"
                                        >
                                          <ChevronRight className="size-2.5" />
                                        </button>
                                      </div>
                                    )}
                                  </div>

                                  {/* Subtle Utility Actions */}
                                  <div className="flex items-center gap-0.5 text-muted-foreground/55">
                                    <button
                                      type="button"
                                      onClick={() => handleCopy(`cp-${pair.id}`, activeVersion.reply)}
                                      title="Copy reply"
                                      className="grid size-6 cursor-pointer place-items-center rounded-[6.5px] transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]"
                                    >
                                      {copiedId === `cp-${pair.id}` ? (
                                        <Check className="size-3 text-emerald-600 dark:text-emerald-400" strokeWidth={2.4} />
                                      ) : (
                                        <Copy className="size-3" strokeWidth={1.8} />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleRegeneratePair(pair.id)}
                                      title="Regenerate new version"
                                      className="grid size-6 cursor-pointer place-items-center rounded-[6.5px] transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]"
                                    >
                                      <RotateCcw className="size-3" strokeWidth={1.8} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (!interactive) return;
                                        if (soundEnabled) playSound("tick");
                                        setFeedback((p) => ({
                                          ...p,
                                          [pair.id]: p[pair.id] === "up" ? undefined! : "up",
                                        }));
                                      }}
                                      title="Helpful"
                                      className={cn(
                                        "grid size-6 cursor-pointer place-items-center rounded-[6.5px] transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]",
                                        feedback[pair.id] === "up" && "text-emerald-600 dark:text-emerald-400"
                                      )}
                                    >
                                      <ThumbsUp className="size-3" strokeWidth={1.8} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (!interactive) return;
                                        if (soundEnabled) playSound("tick");
                                        setFeedback((p) => ({
                                          ...p,
                                          [pair.id]: p[pair.id] === "down" ? undefined! : "down",
                                        }));
                                      }}
                                      title="Not helpful"
                                      className={cn(
                                        "grid size-6 cursor-pointer place-items-center rounded-[6.5px] transition-colors hover:bg-black/[0.045] hover:text-foreground dark:hover:bg-white/[0.06]",
                                        feedback[pair.id] === "down" && "text-rose-600 dark:text-rose-400"
                                      )}
                                    >
                                      <ThumbsDown className="size-3" strokeWidth={1.8} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleRemovePair(pair.id)}
                                      title="Remove exchange"
                                      className="grid size-6 cursor-pointer place-items-center rounded-[6.5px] opacity-0 transition-all hover:bg-rose-500/10 hover:text-rose-600 group-hover/pair:opacity-100 dark:hover:text-rose-400"
                                    >
                                      <Trash2 className="size-3" strokeWidth={1.75} />
                                    </button>
                                  </div>
                                </div>

                                {/* 1-Click Architectural Follow-Up Chips (ZERO Blue Capsules!) */}
                                {isLatestPair &&
                                  !isGenerating &&
                                  activeVersion.followUps &&
                                  activeVersion.followUps.length > 0 && (
                                    <motion.div
                                      initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
                                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                      transition={{ duration: 0.24, delay: 0.12, ease: SILK_EASE }}
                                      className="mt-3 flex flex-wrap gap-1.5"
                                    >
                                      {activeVersion.followUps.map((sug) => (
                                        <button
                                          key={sug}
                                          type="button"
                                          onClick={() => handleSend(sug)}
                                          className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] border border-black/[0.06] bg-[#fafafa] px-2.5 py-1 text-[10.5px] font-medium text-muted-foreground transition-colors hover:border-black/[0.12] hover:bg-white hover:text-foreground dark:border-transparent dark:bg-[#1b1b21] dark:hover:border-transparent dark:hover:bg-[#23232b]"
                                        >
                                          <span>{sug}</span>
                                          <ArrowUpRight className="size-2.5 opacity-55" />
                                        </button>
                                      ))}
                                    </motion.div>
                                  )}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>

                    {/* PENDING LIVE EXCHANGE */}
                    {pendingUserText && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-4"
                      >
                        <div className="flex justify-end">
                          <div className="max-w-[82%] rounded-[14px] rounded-br-[4px] bg-[#f3f4f6] px-3.5 py-2 text-[12px] leading-[1.52] text-foreground ring-1 ring-black/[0.045] dark:bg-[#202028] dark:ring-0">
                            {pendingAttachments.length > 0 && (
                              <div className="mb-1.5 flex flex-wrap gap-1">
                                {pendingAttachments.map((att) => (
                                  <span
                                    key={att.id}
                                    className="inline-flex items-center gap-1 rounded-[6px] bg-white/85 px-2 py-0.5 text-[9.5px] font-medium text-foreground/80 ring-1 ring-black/[0.06] dark:bg-white/[0.08]"
                                  >
                                    <Paperclip className="size-2.5 opacity-65" />
                                    <span>{att.name}</span>
                                  </span>
                                ))}
                              </div>
                            )}
                            <span>{pendingUserText}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="shrink-0">
                            <motion.span
                              animate={{ opacity: [0.35, 1, 0.35] }}
                              transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                            >
                              <ModelGlyph id={modelId} className="size-4" />
                            </motion.span>
                          </span>
                          <ShimmerStatus
                            text={
                              webSearchOn && deepThinkOn
                                ? `${activeModel.short} is searching & reasoning...`
                                : deepThinkOn
                                  ? `${activeModel.short} is reasoning...`
                                  : `${activeModel.short} is drafting...`
                            }
                          />
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>

                {renderComposer(false)}
              </>
            )}
          </LayoutGroup>
        </div>
      </div>
    </div>
  );
}
