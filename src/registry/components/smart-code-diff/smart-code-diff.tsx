"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  Columns2,
  Copy,
  FileCode2,
  FolderOpen,
  GitBranch,
  Plus,
  RotateCcw,
  Rows2,
  Send,
  X,
} from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export interface SmartCodeDiffProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
}

interface DiffSpan {
  text: string;
  emphasis?: boolean;
  tone?: "keyword" | "tag" | "prop" | "string" | "comment" | "type" | "plain";
}

interface UnifiedLine {
  id: string;
  oldNum?: number;
  newNum?: number;
  kind: "context" | "removed" | "added";
  spans: DiffSpan[];
}

interface DiffFileSpec {
  id: string;
  name: string;
  folder: string;
  stickyHeader: { oldNum: number; newNum: number; text: string };
  addedCount: number;
  removedCount: number;
  lines: UnifiedLine[];
  rawPatched: string;
}

interface MistMote {
  leftPct: number;
  topPct: number;
  dx: number;
  dy: number;
  size: number;
  delay: number;
  duration: number;
}

/** 52 ultra-fine microscopic mist motes for evaporating rejected/replaced diff hunks */
const HUNK_MOTES: MistMote[] = Array.from({ length: 52 }, (_, i) => {
  const row = i % 4;
  const col = Math.floor(i / 4);
  const leftPct = Math.min(97, Math.max(3, Math.round(3 + (col / 12.5) * 94)));
  const topPct = row === 0 ? 18 : row === 1 ? 42 : row === 2 ? 66 : 86;
  const dx = (i % 2 === 0 ? 1 : -1) * (2 + ((i * 7) % 14));
  const dy = -(16 + ((i * 11) % 28));
  const size = i % 5 === 0 ? 1.35 : i % 2 === 0 ? 1.05 : 0.8;
  const delay = Number(((i % 10) * 0.018).toFixed(3));
  const duration = Number((0.76 + ((i * 5) % 7) * 0.045).toFixed(3));
  return { leftPct, topPct, dx, dy, size, delay, duration };
});

const DIFF_FILES: DiffFileSpec[] = [
  {
    id: "file-tree.tsx",
    name: "file-tree.tsx",
    folder: "file-tree",
    stickyHeader: {
      oldNum: 406,
      newNum: 342,
      text: "export default function InteractiveFileTree({",
    },
    addedCount: 8,
    removedCount: 6,
    lines: [
      {
        id: "ft-1",
        oldNum: 409,
        newNum: 598,
        kind: "context",
        spans: [{ text: "      </div>", tone: "tag" }],
      },
      {
        id: "ft-2",
        oldNum: 410,
        newNum: 599,
        kind: "context",
        spans: [{ text: " " }],
      },
      {
        id: "ft-3",
        oldNum: 411,
        kind: "removed",
        spans: [
          { text: "      " },
          { text: "{/* Quiet Bottom Path Bar */}", tone: "comment", emphasis: true },
        ],
      },
      {
        id: "ft-4",
        oldNum: 412,
        kind: "removed",
        spans: [
          { text: "      <" },
          { text: "div", tone: "tag" },
          { text: " " },
          { text: "className", tone: "prop" },
          { text: "=" },
          {
            text: '"flex items-center justify-between gap-2 px-2.5 py-1.5"',
            tone: "string",
            emphasis: true,
          },
          { text: ">" },
        ],
      },
      {
        id: "ft-5",
        oldNum: 413,
        kind: "removed",
        spans: [
          { text: "        <" },
          { text: "span", tone: "tag" },
          { text: " " },
          { text: "className", tone: "prop" },
          { text: "=" },
          { text: '"truncate"', tone: "string" },
          { text: ">" },
        ],
      },
      {
        id: "ft-6",
        oldNum: 414,
        kind: "removed",
        spans: [
          { text: "          {" },
          { text: "copiedPath", tone: "plain", emphasis: true },
          { text: " ? " },
          { text: "`Copied ${copiedPath}`", tone: "string", emphasis: true },
          { text: " : activeEntry?.path}" },
        ],
      },
      {
        id: "ft-7",
        oldNum: 415,
        kind: "removed",
        spans: [{ text: "        </span>", tone: "tag" }],
      },
      {
        id: "ft-8",
        oldNum: 416,
        kind: "removed",
        spans: [
          { text: "        {activeEntry?.node.lines && " },
          { text: "!copiedPath", tone: "plain", emphasis: true },
          { text: " && <span>{activeEntry.node.lines} lines</span>}" },
        ],
      },
      {
        id: "ft-10",
        newNum: 600,
        kind: "added",
        spans: [
          { text: "      " },
          { text: "{/* Subtle Morphing Status Footer */}", tone: "comment", emphasis: true },
        ],
      },
      {
        id: "ft-11",
        newNum: 601,
        kind: "added",
        spans: [
          { text: "      <" },
          { text: "div", tone: "tag" },
          { text: " " },
          { text: "className", tone: "prop" },
          { text: "=" },
          {
            text: '"flex h-8 items-center justify-between gap-2 border-t px-3"',
            tone: "string",
            emphasis: true,
          },
          { text: ">" },
        ],
      },
      {
        id: "ft-12",
        newNum: 602,
        kind: "added",
        spans: [
          { text: "        <" },
          { text: "AnimatePresence", tone: "type", emphasis: true },
          { text: " " },
          { text: "mode", tone: "prop" },
          { text: "=" },
          { text: '"wait"', tone: "string" },
          { text: " " },
          { text: "initial", tone: "prop" },
          { text: "={false}>" },
        ],
      },
      {
        id: "ft-13",
        newNum: 603,
        kind: "added",
        spans: [
          { text: "          <" },
          { text: "motion.span", tone: "type", emphasis: true },
          { text: " " },
          { text: "key", tone: "prop" },
          { text: "={statusMsg ?? activeEntry?.path}" },
        ],
      },
      {
        id: "ft-14",
        newNum: 604,
        kind: "added",
        spans: [
          { text: "            " },
          { text: "initial", tone: "prop" },
          { text: "={{ opacity: 0, y: 3 }} " },
          { text: "animate", tone: "prop" },
          { text: "={{ opacity: 1, y: 0 }}" },
        ],
      },
      {
        id: "ft-15",
        newNum: 605,
        kind: "added",
        spans: [
          { text: "            " },
          { text: "transition", tone: "prop" },
          { text: "={{ duration: 0.18 }}>{" },
          { text: "statusMsg", tone: "plain", emphasis: true },
          { text: " ?? activeEntry?.path}</" },
          { text: "motion.span", tone: "type" },
          { text: ">" },
        ],
      },
      {
        id: "ft-16",
        newNum: 606,
        kind: "added",
        spans: [
          { text: "        </" },
          { text: "AnimatePresence", tone: "type", emphasis: true },
          { text: ">" },
        ],
      },
      {
        id: "ft-17",
        newNum: 607,
        kind: "added",
        spans: [
          { text: "        {activeEntry?.node.lines && " },
          { text: "!statusMsg", tone: "plain", emphasis: true },
          { text: " && <span>{activeEntry.node.lines} ln</span>}" },
        ],
      },
      {
        id: "ft-19",
        oldNum: 421,
        newNum: 617,
        kind: "context",
        spans: [{ text: "      </div>", tone: "tag" }],
      },
      {
        id: "ft-20",
        oldNum: 422,
        newNum: 618,
        kind: "context",
        spans: [{ text: "  );" }],
      },
    ],
    rawPatched: `      {/* Subtle Morphing Status Footer */}\n      <div className="flex h-8 items-center justify-between gap-2 border-t px-3">\n        <AnimatePresence mode="wait" initial={false}>\n          <motion.span key={statusMsg ?? activeEntry?.path} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}>\n            {statusMsg ?? activeEntry?.path}\n          </motion.span>\n        </AnimatePresence>\n        {activeEntry?.node.lines && !statusMsg && <span>{activeEntry.node.lines} ln</span>}\n      </div>`,
  },
  {
    id: "kv-edge.ts",
    name: "kv-edge.ts",
    folder: "cache",
    stickyHeader: {
      oldNum: 78,
      newNum: 78,
      text: "export async function writeEdgeSnapshot(key: string, payload: unknown) {",
    },
    addedCount: 4,
    removedCount: 3,
    lines: [
      {
        id: "kv-1",
        oldNum: 80,
        newNum: 80,
        kind: "context",
        spans: [
          { text: "  " },
          { text: "const", tone: "keyword" },
          { text: " serialized = JSON.stringify(payload);" },
        ],
      },
      {
        id: "kv-2",
        oldNum: 81,
        kind: "removed",
        spans: [
          { text: "  " },
          { text: "const", tone: "keyword" },
          { text: " ttl = " },
          { text: "Number(process.env.CACHE_WINDOW ?? 0)", tone: "plain", emphasis: true },
          { text: ";" },
        ],
      },
      {
        id: "kv-3",
        oldNum: 82,
        kind: "removed",
        spans: [
          { text: "  " },
          { text: "// Warning: 0 evicts edge entries immediately", tone: "comment", emphasis: true },
        ],
      },
      {
        id: "kv-4",
        oldNum: 83,
        kind: "removed",
        spans: [
          { text: "  " },
          { text: "return", tone: "keyword" },
          { text: " kv.put(key, serialized, { " },
          { text: "ttl", tone: "prop", emphasis: true },
          { text: " });" },
        ],
      },
      {
        id: "kv-5",
        newNum: 81,
        kind: "added",
        spans: [
          { text: "  " },
          { text: "const", tone: "keyword" },
          { text: " rawWindow = Number(process.env.CACHE_WINDOW);" },
        ],
      },
      {
        id: "kv-6",
        newNum: 82,
        kind: "added",
        spans: [
          { text: "  " },
          { text: "const", tone: "keyword" },
          { text: " safeTtl = " },
          { text: "Number.isFinite(rawWindow) && rawWindow > 0 ? rawWindow : 300", tone: "plain", emphasis: true },
          { text: ";" },
        ],
      },
      {
        id: "kv-7",
        newNum: 83,
        kind: "added",
        spans: [
          { text: "  " },
          { text: "// Clamp to 300s default to prevent cold edge hydration", tone: "comment", emphasis: true },
        ],
      },
      {
        id: "kv-8",
        newNum: 84,
        kind: "added",
        spans: [
          { text: "  " },
          { text: "return", tone: "keyword" },
          { text: " kv.put(key, serialized, { " },
          { text: "expirationTtl: safeTtl", tone: "prop", emphasis: true },
          { text: " });" },
        ],
      },
      {
        id: "kv-9",
        oldNum: 84,
        newNum: 85,
        kind: "context",
        spans: [{ text: "}" }],
      },
    ],
    rawPatched: `export async function writeEdgeSnapshot(key: string, payload: unknown) {\n  const serialized = JSON.stringify(payload);\n  const rawWindow = Number(process.env.CACHE_WINDOW);\n  const safeTtl = Number.isFinite(rawWindow) && rawWindow > 0 ? rawWindow : 300;\n  return kv.put(key, serialized, { expirationTtl: safeTtl });\n}`,
  },
];

function toneClass(tone?: DiffSpan["tone"]) {
  switch (tone) {
    case "keyword":
      return "text-[#af00db] dark:text-[#c586c0]";
    case "tag":
      return "text-[#0b7285] dark:text-[#569cd6]";
    case "type":
      return "text-[#0f766e] dark:text-[#4ec9b0]";
    case "prop":
      return "text-[#0284c7] dark:text-[#9cdcfe]";
    case "string":
      return "text-[#b45309] dark:text-[#ce9178]";
    case "comment":
      return "text-[#15803d]/80 dark:text-[#6a9955]";
    default:
      return "text-[#1f2328] dark:text-[#d4d4d4]";
  }
}

export default function SmartCodeDiff({
  className,
  accent = "#2563eb",
  soundEnabled = true,
}: SmartCodeDiffProps) {
  const uid = useId();
  const timersRef = useRef<number[]>([]);
  const [activeFileId, setActiveFileId] = useState<string>(DIFF_FILES[0].id);
  const [viewMode, setViewMode] = useState<"inline" | "split">("inline");
  const [hunkDecision, setHunkDecision] = useState<
    Record<string, "accepted" | "rejected" | undefined>
  >({});
  const [evaporatingKind, setEvaporatingKind] = useState<
    "removed" | "added" | null
  >(null);
  const [evapKey, setEvapKey] = useState(0);
  const [streamStage, setStreamStage] = useState<"scanning" | "streaming" | "ready">(
    "scanning"
  );
  const [streamAddedCount, setStreamAddedCount] = useState(0);
  const [commentLineId, setCommentLineId] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [savedComments, setSavedComments] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const primaryAccent = accent && accent !== "#141416" ? accent : "#2563eb";

  const file = useMemo(
    () => DIFF_FILES.find((f) => f.id === activeFileId) ?? DIFF_FILES[0],
    [activeFileId]
  );

  const decision = hunkDecision[file.id];

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  // Logical Live AI Patch Streaming on Mount & File Switch
  const startPatchStream = useCallback(
    (targetFile: DiffFileSpec) => {
      clearTimers();
      setEvaporatingKind(null);
      setCommentLineId(null);

      // If user already accepted/rejected this file, render settled state immediately
      if (hunkDecision[targetFile.id]) {
        setStreamStage("ready");
        setStreamAddedCount(targetFile.addedCount);
        return;
      }

      setStreamStage("scanning");
      setStreamAddedCount(0);

      const tScan = window.setTimeout(() => {
        setStreamStage("streaming");
        for (let i = 1; i <= targetFile.addedCount; i++) {
          const tLine = window.setTimeout(() => {
            setStreamAddedCount(i);
            if (i === targetFile.addedCount) {
              setStreamStage("ready");
            }
          }, i * 95);
          timersRef.current.push(tLine);
        }
      }, 620);
      timersRef.current.push(tScan);
    },
    [clearTimers, hunkDecision]
  );

  useEffect(() => {
    startPatchStream(file);
    return clearTimers;
  }, [file.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const visibleLines = useMemo(() => {
    let addedSeen = 0;
    return file.lines.filter((line) => {
      if (decision === "accepted" && line.kind === "removed") return false;
      if (decision === "rejected" && line.kind === "added") return false;
      if (line.kind === "added" && !decision) {
        addedSeen += 1;
        return addedSeen <= streamAddedCount;
      }
      return true;
    });
  }, [file, decision, streamAddedCount]);

  const splitRows = useMemo(() => {
    const left = visibleLines.filter((l) => l.kind !== "added");
    const right = visibleLines.filter((l) => l.kind !== "removed");
    const len = Math.max(left.length, right.length);
    return Array.from({ length: len }, (_, i) => ({
      left: left[i],
      right: right[i],
    }));
  }, [visibleLines]);

  // 2-Phase Microscopic Mist Evaporation on Accept / Reject Hunk
  const triggerDecision = (next: "accepted" | "rejected") => {
    if (evaporatingKind) return;
    if (soundEnabled) playSound(next === "accepted" ? "copy" : "morph");
    setEvapKey((k) => k + 1);
    setEvaporatingKind(next === "accepted" ? "removed" : "added");

    const t = window.setTimeout(() => {
      setHunkDecision((prev) => ({ ...prev, [file.id]: next }));
      setEvaporatingKind(null);
    }, 580);
    timersRef.current.push(t);
  };

  const restoreDiff = () => {
    if (soundEnabled) playSound("tick");
    setHunkDecision((prev) => ({ ...prev, [file.id]: undefined }));
    setStreamStage("streaming");
    setStreamAddedCount(0);
    for (let i = 1; i <= file.addedCount; i++) {
      const t = window.setTimeout(() => {
        setStreamAddedCount(i);
        if (i === file.addedCount) setStreamStage("ready");
      }, i * 85);
      timersRef.current.push(t);
    }
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(file.rawPatched).catch(() => {});
    if (soundEnabled) playSound("copy");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const submitComment = (lineId: string) => {
    if (!commentDraft.trim()) return;
    if (soundEnabled) playSound("copy");
    setSavedComments((prev) => ({ ...prev, [lineId]: commentDraft.trim() }));
    setCommentDraft("");
    setCommentLineId(null);
  };

  const firstRemovedIdx = visibleLines.findIndex((l) => l.kind === "removed");
  const firstAddedIdx = visibleLines.findIndex((l) => l.kind === "added");

  return (
    <div
      className={cn(
        "@container relative flex h-[476px] w-full flex-col overflow-hidden rounded-[14px] border border-black/[0.08] bg-white font-sans text-[12px] text-[#1f2328] shadow-[0_1px_2px_rgba(15,23,42,0.03),0_14px_34px_-18px_rgba(15,23,42,0.08)] dark:border-transparent dark:bg-[#141416] dark:text-[#d4d4d4] dark:shadow-none",
        className
      )}
    >
      {/* TOP IDE TAB & ACTION BAR */}
      <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-black/[0.065] bg-[#f7f7f9] px-2.5 dark:border-white/[0.06] dark:bg-[#101012]">
        <div className="flex min-w-0 items-center gap-1 overflow-x-auto">
          {DIFF_FILES.map((f) => {
            const active = f.id === file.id;
            const fileDec = hunkDecision[f.id];
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setActiveFileId(f.id);
                  if (soundEnabled) playSound("tick");
                }}
                className={cn(
                  "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[11px] font-medium transition-colors",
                  active
                    ? "bg-white text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.06)] dark:bg-[#1b1b20] dark:text-white dark:shadow-none"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <FileCode2
                  className={cn(
                    "size-3",
                    fileDec === "accepted" ? "text-emerald-500" : "text-[#3b82f6]"
                  )}
                  strokeWidth={1.85}
                />
                <span>Diff: {f.name}</span>
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {/* Live AI Scanning / Streaming Pill */}
          <AnimatePresence mode="wait" initial={false}>
            {streamStage !== "ready" && !decision && (
              <motion.span
                key={streamStage}
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2 }}
                transition={{ duration: 0.16 }}
                style={{
                  backgroundColor: `color-mix(in srgb, ${primaryAccent} 12%, transparent)`,
                  color: primaryAccent,
                }}
                className="hidden items-center gap-1.5 rounded-[6px] px-2 py-[2px] text-[10px] font-medium @md:inline-flex"
              >
                <span
                  style={{ backgroundColor: primaryAccent }}
                  className="size-1.5 animate-pulse rounded-full"
                />
                <span>
                  {streamStage === "scanning" ? "Analyzing diff..." : "Streaming patch..."}
                </span>
              </motion.span>
            )}
          </AnimatePresence>

          {/* Inline / Split Gliding Toggle */}
          <div className="hidden items-center rounded-[7px] bg-black/[0.045] p-0.5 @md:inline-flex dark:bg-white/[0.06]">
            {(
              [
                { id: "inline", label: "Inline", icon: Rows2 },
                { id: "split", label: "Split", icon: Columns2 },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = viewMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setViewMode(opt.id);
                    if (soundEnabled) playSound("tick");
                  }}
                  className={cn(
                    "relative inline-flex h-5.5 cursor-pointer items-center gap-1 rounded-[5px] px-2 text-[10px] font-medium transition-colors",
                    active
                      ? "text-foreground dark:text-white"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`${uid}-diffmode`}
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="pointer-events-none absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06)] dark:bg-[#23232a]"
                    />
                  )}
                  <Icon className="relative z-10 size-2.5" />
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {decision && (
            <button
              type="button"
              onClick={restoreDiff}
              className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-black/[0.05] px-2 text-[10.5px] font-medium text-foreground transition-colors hover:bg-black/[0.09] dark:bg-white/[0.08] dark:hover:bg-white/[0.14]"
            >
              <RotateCcw className="size-2.5" />
              <span>Restore</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            title="Copy patched code"
            className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
          >
            {copied ? (
              <Check className="size-3 text-emerald-500" strokeWidth={2.3} />
            ) : (
              <Copy className="size-3" strokeWidth={1.85} />
            )}
          </button>
        </div>
      </div>

      {/* MAIN WORKBENCH: EXPLORER + INLINE DIFF + VERTICAL MINIMAP */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Compact Left Explorer Tree */}
        <aside className="hidden w-[166px] shrink-0 flex-col border-r border-black/[0.06] bg-[#fafafa] p-2 @xl:flex dark:border-white/[0.055] dark:bg-[#101012]">
          <div className="mb-1.5 flex items-center gap-1 px-1 text-[10px] font-medium tracking-[0.04em] uppercase text-muted-foreground/70">
            <ChevronDown className="size-3" />
            <span>fade-ui</span>
          </div>
          <div className="space-y-0.5 pl-1">
            {DIFF_FILES.map((f) => {
              const active = f.id === file.id;
              const fDec = hunkDecision[f.id];
              return (
                <div key={f.id}>
                  <div className="flex items-center gap-1.5 px-1.5 py-1 text-[11px] text-muted-foreground/80">
                    <FolderOpen className="size-3 text-[#3b82f6]/85" />
                    <span className="truncate">{f.folder}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFileId(f.id);
                      if (soundEnabled) playSound("tick");
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-1.5 rounded-[6px] py-1 pl-5 pr-2 text-left text-[11px] transition-colors",
                      active
                        ? "bg-black/[0.06] font-medium text-foreground dark:bg-white/[0.09] dark:text-white"
                        : "text-muted-foreground hover:bg-black/[0.03] hover:text-foreground dark:hover:bg-white/[0.04]"
                    )}
                  >
                    <span className="truncate">{f.name}</span>
                    {fDec === "accepted" ? (
                      <Check className="size-3 text-emerald-500" strokeWidth={2.4} />
                    ) : fDec === "rejected" ? (
                      <X className="size-3 text-rose-500" strokeWidth={2.2} />
                    ) : (
                      <span className="text-[9.5px] font-medium text-amber-600 dark:text-amber-400">
                        M
                      </span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Center Code Diff Surface */}
        <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-white dark:bg-[#141416]">
          {/* Sticky Function Header */}
          <div className="relative z-20 flex h-7 shrink-0 items-center justify-between border-b border-black/[0.06] bg-[#fafafa]/95 px-2 text-[11px] shadow-[0_2px_6px_-4px_rgba(15,23,42,0.08)] dark:border-white/[0.06] dark:bg-[#17171b] dark:shadow-none">
            <div className="flex min-w-0 items-center">
              <span className="w-8 shrink-0 pr-2 text-right text-[10px] text-muted-foreground/50 tabular-nums">
                {file.stickyHeader.oldNum}
              </span>
              <span className="w-8 shrink-0 pr-2 text-right text-[10px] text-muted-foreground/50 tabular-nums">
                {file.stickyHeader.newNum}
              </span>
              <span className="ml-2 truncate font-medium text-foreground/85">
                {file.stickyHeader.text}
              </span>
            </div>

            {/* Inline Floating Hunk Decision Pill (Springs In Right After Patch Streams!) */}
            <AnimatePresence>
              {streamStage === "ready" && !decision && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: -3 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -3 }}
                  transition={{ duration: 0.2, ease: SILK_EASE }}
                  className="flex shrink-0 items-center gap-1"
                >
                  <button
                    type="button"
                    disabled={Boolean(evaporatingKind)}
                    onClick={() => triggerDecision("rejected")}
                    className="inline-flex h-5 cursor-pointer items-center gap-1 rounded-[5px] bg-rose-500/12 px-1.5 text-[10px] font-medium text-rose-600 transition-colors hover:bg-rose-500/20 dark:text-rose-400"
                  >
                    <X className="size-2.5" strokeWidth={2.2} />
                    <span>Reject</span>
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(evaporatingKind)}
                    onClick={() => triggerDecision("accepted")}
                    className="inline-flex h-5 cursor-pointer items-center gap-1 rounded-[5px] bg-emerald-500/14 px-1.5 text-[10px] font-medium text-emerald-700 transition-colors hover:bg-emerald-500/24 dark:text-emerald-400"
                  >
                    <Check className="size-2.5" strokeWidth={2.3} />
                    <span>Accept</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Luminous Vertical AI Scan Beam During Initial Analysis */}
          <AnimatePresence>
            {streamStage === "scanning" && (
              <motion.div
                aria-hidden="true"
                initial={{ top: 24, opacity: 0 }}
                animate={{ top: ["28px", "260px"], opacity: [0, 0.95, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.62, ease: "easeInOut" }}
                style={{
                  backgroundImage: `linear-gradient(to bottom, transparent, color-mix(in srgb, ${primaryAccent} 18%, transparent), ${primaryAccent})`,
                }}
                className="pointer-events-none absolute inset-x-0 z-30 h-10"
              />
            )}
          </AnimatePresence>

          {/* Scrollable Animated Diff Lines */}
          <div className="no-scrollbar relative flex-1 overflow-auto py-1">
            {viewMode === "inline" ? (
              <div className="relative min-w-[460px]">
                <AnimatePresence initial={false}>
                  {visibleLines.map((line, idx) => {
                    const isRemoved = line.kind === "removed";
                    const isAdded = line.kind === "added";
                    const isDissolving =
                      (evaporatingKind === "removed" && isRemoved) ||
                      (evaporatingKind === "added" && isAdded);
                    const spawnMistHere =
                      (evaporatingKind === "removed" && idx === firstRemovedIdx) ||
                      (evaporatingKind === "added" && idx === firstAddedIdx);
                    const isSettledAccepted = decision === "accepted" && isAdded;
                    const isCommentOpen = commentLineId === line.id;
                    const savedNote = savedComments[line.id];

                    return (
                      <motion.div
                        key={`${file.id}-${line.id}`}
                        layout="position"
                        initial={
                          isAdded
                            ? { opacity: 0, x: -8 }
                            : { opacity: 0 }
                        }
                        animate={{
                          opacity: isDissolving ? 0.08 : 1,
                          x: 0,
                          filter: isDissolving ? "blur(4px)" : "blur(0px)",
                        }}
                        exit={{
                          opacity: 0,
                          height: 0,
                          transition: { duration: 0.24, ease: SILK_EASE },
                        }}
                        transition={{ duration: isDissolving ? 0.42 : 0.24, ease: SILK_EASE }}
                        className="relative"
                      >
                        {/* 52-Mote Microscopic Rising Mist Burst Spanning the Evaporating Hunk */}
                        {spawnMistHere && (
                          <span
                            key={`evap-${evapKey}`}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 z-40 h-[120px] overflow-visible"
                          >
                            {HUNK_MOTES.map((m, mIdx) => (
                              <motion.span
                                key={mIdx}
                                initial={{ opacity: 0.9, x: 0, y: 0, scale: 1 }}
                                animate={{ opacity: 0, x: m.dx, y: m.dy, scale: 0.12 }}
                                transition={{
                                  duration: m.duration,
                                  delay: m.delay,
                                  ease: SILK_EASE,
                                }}
                                style={{
                                  left: `${m.leftPct}%`,
                                  top: `${m.topPct}%`,
                                  width: m.size,
                                  height: m.size,
                                  backgroundColor:
                                    evaporatingKind === "removed"
                                      ? "#f43f5e"
                                      : "#10b981",
                                }}
                                className="absolute rounded-full"
                              />
                            ))}
                          </span>
                        )}

                        <div
                          className={cn(
                            "group relative flex min-h-[22px] items-center overflow-hidden px-2 leading-[22px] transition-colors duration-300",
                            isRemoved &&
                              "bg-rose-500/[0.095] dark:bg-[#49191d]/80",
                            isAdded &&
                              !isSettledAccepted &&
                              "bg-emerald-500/[0.095] dark:bg-[#1a3320]/80",
                            isSettledAccepted &&
                              "bg-emerald-500/[0.03] dark:bg-emerald-500/[0.04]",
                            !isRemoved &&
                              !isAdded &&
                              "hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                          )}
                        >
                          {/* Subtle Emerald Arrival Sheen When New Line Streams In */}
                          {isAdded && !decision && (
                            <motion.span
                              aria-hidden="true"
                              initial={{ x: "-100%", opacity: 0.5 }}
                              animate={{ x: "220%", opacity: 0 }}
                              transition={{ duration: 0.72, ease: SILK_EASE }}
                              className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-emerald-400/20 to-transparent"
                            />
                          )}

                          {/* Dual Line Numbers + Hover '+' Review Comment Trigger */}
                          <span className="w-8 shrink-0 pr-2 text-right text-[10px] text-muted-foreground/50 tabular-nums select-none">
                            {line.oldNum ?? ""}
                          </span>
                          <span className="relative flex w-8 shrink-0 items-center justify-end pr-2 text-right text-[10px] text-muted-foreground/50 tabular-nums select-none">
                            <span className="group-hover:opacity-0">
                              {line.newNum ?? ""}
                            </span>
                            <button
                              type="button"
                              title="Add inline review note"
                              onClick={() => {
                                if (soundEnabled) playSound("tick");
                                setCommentLineId(isCommentOpen ? null : line.id);
                              }}
                              className="absolute right-1.5 grid size-4 cursor-pointer place-items-center rounded-[4px] bg-[#2563eb] text-white opacity-0 transition-opacity group-hover:opacity-100"
                            >
                              <Plus className="size-2.5" strokeWidth={2.5} />
                            </button>
                          </span>

                          {/* Gutter + / - Marker */}
                          <span
                            className={cn(
                              "w-4 shrink-0 text-center text-[11px] font-medium select-none",
                              isRemoved && "text-rose-600 dark:text-rose-400",
                              isAdded &&
                                !isSettledAccepted &&
                                "text-emerald-600 dark:text-emerald-400",
                              (isSettledAccepted || (!isRemoved && !isAdded)) &&
                                "opacity-0"
                            )}
                          >
                            {isRemoved ? "−" : isAdded ? "+" : ""}
                          </span>

                          {/* Syntax Code + Word-Level Token Emphasis */}
                          <span className="whitespace-pre text-[11.5px]">
                            {line.spans.map((sp, sIdx) => (
                              <span
                                key={sIdx}
                                className={cn(
                                  toneClass(sp.tone),
                                  sp.emphasis &&
                                    isRemoved &&
                                    "rounded-[2px] bg-rose-500/[0.22] px-[1px] dark:bg-[#7f1d1d]/85",
                                  sp.emphasis &&
                                    isAdded &&
                                    !isSettledAccepted &&
                                    "rounded-[2px] bg-emerald-500/[0.22] px-[1px] dark:bg-[#225431]/90"
                                )}
                              >
                                {sp.text}
                              </span>
                            ))}
                          </span>
                        </div>

                        {/* Saved Inline Review Note */}
                        {savedNote && !isCommentOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="mx-10 my-1 flex items-center justify-between rounded-[7px] border border-black/[0.07] bg-[#fafafa] px-2.5 py-1 text-[11px] text-foreground/85 dark:border-transparent dark:bg-[#1c1c22]"
                          >
                            <span>{savedNote}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setSavedComments((prev) => {
                                  const next = { ...prev };
                                  delete next[line.id];
                                  return next;
                                })
                              }
                              className="cursor-pointer text-muted-foreground hover:text-foreground"
                            >
                              <X className="size-3" />
                            </button>
                          </motion.div>
                        )}

                        {/* Inline Review Composer */}
                        <AnimatePresence>
                          {isCommentOpen && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.18, ease: SILK_EASE }}
                              className="overflow-hidden px-10 py-1"
                            >
                              <div className="flex items-center gap-1.5 rounded-[8px] border border-black/[0.09] bg-[#fafafa] p-1 pl-2.5 dark:border-transparent dark:bg-[#1c1c22]">
                                <input
                                  autoFocus
                                  type="text"
                                  value={commentDraft}
                                  onChange={(e) => setCommentDraft(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") submitComment(line.id);
                                    if (e.key === "Escape") setCommentLineId(null);
                                  }}
                                  placeholder="Add inline review note..."
                                  className="h-6 flex-1 bg-transparent text-[11px] text-foreground outline-none placeholder:text-muted-foreground/55"
                                />
                                <button
                                  type="button"
                                  disabled={!commentDraft.trim()}
                                  onClick={() => submitComment(line.id)}
                                  className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[5px] bg-foreground px-2 text-[10px] font-medium text-background disabled:opacity-40"
                                >
                                  <Send className="size-2.5" />
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            ) : (
              <div className="grid min-w-[540px] grid-cols-2 divide-x divide-black/[0.06] dark:divide-white/[0.06]">
                <div>
                  {splitRows.map((row, idx) => (
                    <div
                      key={`l-${idx}`}
                      className={cn(
                        "flex min-h-[22px] items-center px-2 leading-[22px]",
                        row.left?.kind === "removed" &&
                          "bg-rose-500/[0.095] dark:bg-[#49191d]/80"
                      )}
                    >
                      <span className="w-7 shrink-0 pr-2 text-right text-[10px] text-muted-foreground/50 tabular-nums">
                        {row.left?.oldNum ?? ""}
                      </span>
                      <span className="truncate whitespace-pre text-[11px]">
                        {row.left?.spans.map((sp, i) => (
                          <span key={i} className={toneClass(sp.tone)}>
                            {sp.text}
                          </span>
                        ))}
                      </span>
                    </div>
                  ))}
                </div>
                <div>
                  {splitRows.map((row, idx) => (
                    <div
                      key={`r-${idx}`}
                      className={cn(
                        "flex min-h-[22px] items-center px-2 leading-[22px]",
                        row.right?.kind === "added" &&
                          !decision &&
                          "bg-emerald-500/[0.095] dark:bg-[#1a3320]/80"
                      )}
                    >
                      <span className="w-7 shrink-0 pr-2 text-right text-[10px] text-muted-foreground/50 tabular-nums">
                        {row.right?.newNum ?? ""}
                      </span>
                      <span className="truncate whitespace-pre text-[11px]">
                        {row.right?.spans.map((sp, i) => (
                          <span key={i} className={toneClass(sp.tone)}>
                            {sp.text}
                          </span>
                        ))}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT VERTICAL DIFF OVERVIEW MINIMAP BAR */}
        <div
          aria-hidden="true"
          className="relative flex w-3 shrink-0 flex-col justify-start gap-[2px] border-l border-black/[0.06] bg-[#fafafa] px-[2px] py-3 dark:border-white/[0.055] dark:bg-[#101012]"
        >
          {visibleLines.map((line) => (
            <span
              key={`mm-${line.id}`}
              className={cn(
                "h-[3px] w-full rounded-[1px] transition-colors duration-300",
                line.kind === "removed" && !decision
                  ? "bg-rose-500/75"
                  : line.kind === "added" && !decision
                    ? "bg-emerald-500/75"
                    : "bg-transparent"
              )}
            />
          ))}
        </div>
      </div>

      {/* CLEAN BOTTOM IDE STATUS BAR */}
      <div className="flex h-7 shrink-0 items-center justify-between gap-2 border-t border-black/[0.065] bg-[#f7f7f9] px-3 text-[10.5px] text-muted-foreground tabular-nums dark:border-white/[0.06] dark:bg-[#101012]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 text-foreground/80">
            <GitBranch className="size-3" strokeWidth={1.9} />
            <span>main</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="text-emerald-600 dark:text-emerald-400">
              +{decision === "rejected" ? 0 : streamAddedCount}
            </span>
            <span className="text-rose-600 dark:text-rose-400">
              −{decision === "accepted" ? 0 : file.removedCount}
            </span>
          </span>
          {decision && (
            <span
              className={cn(
                "rounded-[4px] px-1.5 py-[0.5px] text-[9.5px] font-medium capitalize",
                decision === "accepted"
                  ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                  : "bg-rose-500/12 text-rose-600 dark:text-rose-400"
              )}
            >
              Patch {decision}
            </span>
          )}
        </div>

        <div className="hidden items-center gap-3 @sm:flex">
          <span>Hover line # to comment</span>
          <span>TypeScript</span>
        </div>
      </div>
    </div>
  );
}
