"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  FileCode2,
  GitBranch,
  GitPullRequest,
  Plus,
  RotateCcw,
  Search,
  Terminal,
} from "lucide-react";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { REVIEW_BRANCHES, REVIEWER_MODELS } from "./constants";
import type { AiCodeReviewerProps, ReviewBranch, ReviewerModelId } from "./types";

export type { AiCodeReviewerProps } from "./types";

const SILK_EASE = [0.22, 1, 0.36, 1] as const;
const TAB_SPRING = { type: "spring" as const, stiffness: 420, damping: 34 };

/* Official Fade UI Overlapping-Tile Logo Mark (from public/images/fade-logo.svg) */
function FadeLogoMark({ className = "size-4" }: { className?: string }) {
  const uid = useId();
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-r`} x1="9" y1="2" x2="22" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.48" />
          <stop offset="0.55" stopColor="currentColor" stopOpacity="0.18" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={`${uid}-f`} x1="2" y1="7" x2="17" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.96" />
          <stop offset="0.58" stopColor="currentColor" stopOpacity="0.64" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <path
        d="M12.2 2.4H18.4C20.2 2.4 21.6 3.8 21.6 5.6V11.8C21.6 14.3 19.6 16.3 17.1 16.3H11.4C9.5 16.3 8 14.8 8 12.9V6.6C8 4.3 9.9 2.4 12.2 2.4Z"
        fill={`url(#${uid}-r)`}
      />
      <path
        d="M6.8 7.5H12.9C14.7 7.5 16.2 9 16.2 10.8V17C16.2 19.5 14.2 21.6 11.7 21.6H5.6C3.8 21.6 2.4 20.2 2.4 18.4V11.9C2.4 9.5 4.4 7.5 6.8 7.5Z"
        fill={`url(#${uid}-f)`}
      />
    </svg>
  );
}

/* Official Model Vector Marks (Claude, OpenAI Codex, Google Gemini) */
function ModelMark({
  id,
  className = "size-3",
}: {
  id: ReviewerModelId;
  className?: string;
}) {
  const uid = useId();
  if (id === "claude") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <path
          d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"
          fill="#D97757"
        />
      </svg>
    );
  }
  if (id === "gemini") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-gemini`} cx="22%" cy="20%" r="88%">
            <stop offset="0%" stopColor="#1BA1E3" />
            <stop offset="44%" stopColor="#5489D6" />
            <stop offset="76%" stopColor="#9B72CB" />
            <stop offset="100%" stopColor="#D96570" />
          </radialGradient>
        </defs>
        <path
          d="M12 0.8C12.35 6.85 17.15 11.65 23.2 12C17.15 12.35 12.35 17.15 12 23.2C11.65 17.15 6.85 12.35 0.8 12C6.85 11.65 11.65 6.85 12 0.8Z"
          fill={`url(#${uid}-gemini)`}
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={`${className} shrink-0`} aria-hidden="true">
      <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z" />
    </svg>
  );
}

function CalibratedShimmer({
  text,
  isDark,
}: {
  text: string;
  isDark: boolean;
}) {
  return (
    <motion.span
      animate={{ backgroundPosition: ["180% 0%", "-80% 0%"] }}
      transition={{ duration: 1.45, repeat: Infinity, ease: "linear" }}
      style={{
        backgroundImage: isDark
          ? "linear-gradient(100deg, #71717a 26%, #ffffff 50%, #71717a 74%)"
          : "linear-gradient(100deg, #94a3b8 26%, #0f172a 50%, #94a3b8 74%)",
        backgroundSize: "240% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
      }}
      className="text-[11px] font-medium"
    >
      {text}
    </motion.span>
  );
}

interface FollowUpMessage {
  id: string;
  prompt: string;
  reply: string;
  modelId: ReviewerModelId;
}

type MobilePane = "branches" | "review" | "files";

export function AiCodeReviewer({
  accent = "#2563eb",
  fadeEnabled = true,
  soundEnabled = true,
  compact = false,
  onCreatePr,
  className = "",
}: AiCodeReviewerProps = {}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const diffCardRef = useRef<HTMLDivElement | null>(null);
  const transcriptRef = useRef<HTMLDivElement | null>(null);
  const modelMenuRef = useRef<HTMLDivElement | null>(null);
  const replyTimerRef = useRef<number | null>(null);
  const layoutUid = useId();

  const [isDark, setIsDark] = useState(false);
  const [branchId, setBranchId] = useState<string>(REVIEW_BRANCHES[0].id);
  const [modelId, setModelId] = useState<ReviewerModelId>("claude");
  const [modelMenuOpen, setModelMenuOpen] = useState<boolean>(false);
  const [mobilePane, setMobilePane] = useState<MobilePane>("review");
  const [thinkingOpen, setThinkingOpen] = useState<boolean>(false);
  const [thinkingMode, setThinkingMode] = useState<boolean>(true);
  const [copiedDiff, setCopiedDiff] = useState<boolean>(false);
  const [prompt, setPrompt] = useState<string>("");
  const [isReplying, setIsReplying] = useState<boolean>(false);
  const [ditherStamp, setDitherStamp] = useState<number>(0);
  const [prCreated, setPrCreated] = useState<Record<string, boolean>>({});
  const [followUps, setFollowUps] = useState<Record<string, FollowUpMessage[]>>({});
  const [termTab, setTermTab] = useState<"tests" | "tsc">("tests");

  const activeModel = useMemo(
    () => REVIEWER_MODELS.find((m) => m.id === modelId) ?? REVIEWER_MODELS[0],
    [modelId]
  );

  // Detect nearest `.dark` ancestor
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const sync = () => {
      const dark =
        Boolean(el.closest(".dark")) ||
        document.documentElement.classList.contains("dark");
      setIsDark(dark);
    };
    sync();
    const obs = new MutationObserver(sync);
    let cur: HTMLElement | null = el;
    while (cur) {
      obs.observe(cur, { attributes: true, attributeFilter: ["class"] });
      cur = cur.parentElement;
    }
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!modelMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!modelMenuRef.current?.contains(e.target as Node)) setModelMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModelMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [modelMenuOpen]);

  const branch: ReviewBranch = useMemo(
    () => REVIEW_BRANCHES.find((b) => b.id === branchId) ?? REVIEW_BRANCHES[0],
    [branchId]
  );

  const isPrDone = Boolean(prCreated[branch.id]);
  const branchFollowUps = followUps[branch.id] ?? [];

  useEffect(() => {
    const el = transcriptRef.current;
    if (!el || (branchFollowUps.length === 0 && !isReplying)) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [branchFollowUps.length, isReplying]);

  const handleSelectModel = useCallback(
    (id: ReviewerModelId) => {
      setModelId(id);
      setModelMenuOpen(false);
      setDitherStamp((s) => s + 1);
      if (soundEnabled) playSound("morph");
    },
    [soundEnabled]
  );

  const handleCopyDiff = useCallback(() => {
    const patch = branch.diffRows
      .filter((r) => r.kind === "add")
      .map((r) => r.code)
      .join("\n");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(patch).catch(() => { });
    }
    setCopiedDiff(true);
    if (soundEnabled) playSound("copy");
    window.setTimeout(() => setCopiedDiff(false), 1400);
  }, [branch.diffRows, soundEnabled]);

  const handleSelectBranch = useCallback(
    (id: string) => {
      if (soundEnabled) playSound("tick");
      setBranchId(id);
      setMobilePane("review");
      setThinkingOpen(false);
      setDitherStamp((s) => s + 1);
    },
    [soundEnabled]
  );

  const handleCreatePr = useCallback(() => {
    if (soundEnabled) playSound("toggleOn");
    setDitherStamp((s) => s + 1);
    if (fadeEnabled && diffCardRef.current && !isPrDone) {
      triggerPixelDispersion({
        element: diffCardRef.current,
        label: `${branch.prNumber} · ${branch.shortFile}`,
        direction: "up",
        durationScale: 0.62,
        intensity: "subtle",
      });
    }
    setPrCreated((prev) => ({ ...prev, [branch.id]: true }));
    onCreatePr?.(branch.id);
  }, [soundEnabled, fadeEnabled, isPrDone, branch, onCreatePr]);

  const handleSendPrompt = useCallback(
    (e?: React.FormEvent) => {
      e?.preventDefault();
      const text = prompt.trim();
      if (!text || isReplying) return;
      if (soundEnabled) playSound("tap");
      setPrompt("");
      setIsReplying(true);
      setDitherStamp((s) => s + 1);

      const curId = branch.id;
      const shortFile = branch.shortFile;
      const chosenModel = modelId;
      const modelName = activeModel.fullName;
      const deepTrace = thinkingMode;
      replyTimerRef.current = window.setTimeout(() => {
        const reply = /test|build/i.test(text)
          ? `${modelName} re-ran npm run registry:build & tsc --noEmit on ${shortFile} — 0 errors, all 90 registry bundles clean.`
          : chosenModel === "codex"
            ? `${modelName}: Static types & GLSL ES 1.0 bounds verified on ${shortFile}${deepTrace ? " (deep pass)" : ""}. Zero regressions for ${branch.prNumber}.`
            : chosenModel === "gemini"
              ? `${modelName}: 60fps paint & canvas teardown audit passed on ${shortFile}${deepTrace ? " with full-repo context" : ""}. Ready for ${branch.prNumber}.`
              : `${modelName}: Verified ${shortFile} against Fade UI craft rules (borderless dark elevation, 60fps canvas teardown). Ready for ${branch.prNumber}.`;
        setFollowUps((prev) => ({
          ...prev,
          [curId]: [
            ...(prev[curId] ?? []),
            { id: `${Date.now()}`, prompt: text, reply, modelId: chosenModel },
          ],
        }));
        setIsReplying(false);
        if (soundEnabled) playSound("toggleOn");
      }, 650);
    },
    [prompt, isReplying, soundEnabled, branch, modelId, activeModel.fullName, thinkingMode]
  );

  const handleAddTermToContext = useCallback(() => {
    if (soundEnabled) playSound("tick");
    setPrompt(`Verify registry build output for ${branch.shortFile}`);
    setMobilePane("review");
  }, [soundEnabled, branch.shortFile]);

  const dotColor = (dot: ReviewBranch["statusDot"], done: boolean) => {
    if (done) return "bg-emerald-500";
    if (dot === "rose") return "bg-rose-500";
    if (dot === "amber") return "bg-amber-500";
    return "bg-blue-500";
  };

  const borderLine = isDark ? "border-transparent" : "border-black/[0.065]";
  const sidebarBg = isDark ? "bg-[#0d0d11]" : "bg-[#f8f8f9]";
  const mainBg = isDark ? "bg-[#121217]" : "bg-white";

  return (
    /* Full-Bleed Edge-to-Edge Responsive AI Code Review Block */
    <div
      ref={rootRef}
      className={`@container relative flex h-full w-full flex-col overflow-hidden select-none ${mainBg} ${compact ? "min-h-[540px]" : "min-h-[580px]"
        } ${className}`}
    >
      {/* Mobile / Narrow Container Pane Switcher (< 560px) */}
      <div
        className={`flex h-[44px] shrink-0 items-center justify-between border-b px-3.5 @[560px]:hidden ${borderLine} ${sidebarBg}`}
      >
        <div
          className={`flex items-center gap-2 ${isDark ? "text-neutral-100" : "text-neutral-900"
            }`}
        >
          <FadeLogoMark className="size-4" />
          <span className="text-[12px] font-medium tracking-[-0.02em]">
            Fade Review
          </span>
        </div>

        <div
          className={`inline-flex items-center rounded-[7px] p-[2px] ${isDark ? "bg-[#16161f]" : "bg-black/[0.05]"
            }`}
        >
          {(
            [
              { id: "branches" as const, label: "Branches" },
              { id: "review" as const, label: "Review" },
              { id: "files" as const, label: "Files" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                if (soundEnabled) playSound("tick");
                setMobilePane(t.id);
              }}
              className={`cursor-pointer rounded-[5px] px-2 py-[3px] text-[10.5px] font-medium transition-colors ${mobilePane === t.id
                ? isDark
                  ? "bg-[#252532] text-white"
                  : "bg-white text-neutral-900 shadow-xs"
                : isDark
                  ? "text-neutral-400"
                  : "text-neutral-500"
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Container-Responsive 3-Pane Workspace Grid */}
      <div className="grid flex-1 grid-cols-1 @[560px]:grid-cols-[minmax(0,1fr)_236px] @[760px]:grid-cols-[216px_minmax(0,1fr)_264px]">
        {/* ===================================================================
            PANE 1 (LEFT): FADE UI BRAND HEADER + REVIEW BRANCHES
           =================================================================== */}
        <aside
          className={`flex-col justify-between border-r ${borderLine} ${sidebarBg} ${mobilePane === "branches" ? "flex" : "hidden @[760px]:flex"
            }`}
        >
          <div>
            {/* Fade UI Logo Brand Header (visible on desktop 3-pane) */}
            <div
              className={`hidden h-[44px] items-center justify-between border-b px-4 @[760px]:flex ${borderLine}`}
            >
              <div
                className={`flex items-center gap-2 ${isDark ? "text-neutral-100" : "text-neutral-900"
                  }`}
              >
                <FadeLogoMark className="size-4" />
                <span className="text-[12.5px] font-medium tracking-[-0.02em]">
                  Fade Review
                </span>
              </div>
              <span
                className={`rounded-[5px] px-1.5 py-[1px] text-[9.5px] font-medium ${isDark
                  ? "bg-[#1a1a23] text-neutral-400"
                  : "bg-black/[0.045] text-neutral-500"
                  }`}
              >
                PR
              </span>
            </div>

            {/* Repo Section */}
            <div className="p-2.5">
              <div
                className={`mb-2 flex items-center justify-between px-2 pt-0.5 text-[10.5px] font-medium ${isDark ? "text-neutral-500" : "text-neutral-400"
                  }`}
              >
                <span>fade-ui</span>
                <span className="tabular-nums">3 active</span>
              </div>

              <div className="space-y-1">
                {REVIEW_BRANCHES.map((b) => {
                  const active = b.id === branchId;
                  const done = Boolean(prCreated[b.id]);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleSelectBranch(b.id)}
                      className={`relative w-full cursor-pointer rounded-[8px] px-2.5 py-2 text-left transition-colors ${active
                        ? isDark
                          ? "text-neutral-100"
                          : "text-neutral-900"
                        : isDark
                          ? "text-neutral-400 hover:bg-white/[0.03] hover:text-neutral-200"
                          : "text-neutral-600 hover:bg-black/[0.03] hover:text-neutral-900"
                        }`}
                    >
                      {active && (
                        <motion.span
                          layoutId={`branch-pill-${layoutUid}`}
                          transition={TAB_SPRING}
                          className={`absolute inset-0 rounded-[8px] ${isDark
                            ? "bg-[#191922]"
                            : "bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
                            }`}
                        />
                      )}
                      <div className="relative z-10 flex items-center gap-1.5">
                        <span
                          className={`size-1.5 shrink-0 rounded-full ${dotColor(
                            b.statusDot,
                            done
                          )}`}
                        />
                        <span className="truncate text-[11.5px] font-medium tracking-[-0.012em]">
                          {b.branchName}
                        </span>
                      </div>
                      <div className="relative z-10 mt-1 flex items-center justify-between gap-1 pl-3">
                        <span
                          className={`truncate text-[9.5px] ${isDark ? "text-neutral-500" : "text-neutral-400"
                            }`}
                        >
                          {done ? `${b.prNumber} ready` : b.meta}
                        </span>
                        <span className="shrink-0 text-[9.5px] font-medium tabular-nums">
                          <span className="text-emerald-600 dark:text-emerald-400">
                            +{b.addedCount}
                          </span>{" "}
                          <span className="text-rose-500 dark:text-rose-400">
                            -{b.removedCount}
                          </span>
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar Footer */}
          <div
            className={`flex items-center justify-between border-t px-4 py-2.5 text-[10.5px] ${borderLine} ${isDark ? "text-neutral-500" : "text-neutral-400"
              }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <GitBranch className="size-3" strokeWidth={1.8} />
              <span>main</span>
            </span>
            <button
              type="button"
              onClick={() => {
                if (soundEnabled) playSound("tick");
                setPrCreated({});
                setFollowUps({});
              }}
              title="Reset review session"
              className="cursor-pointer transition-colors hover:text-foreground"
            >
              <RotateCcw className="size-3" strokeWidth={1.8} />
            </button>
          </div>
        </aside>

        {/* ===================================================================
            PANE 2 (CENTER): AGENT REVIEW STREAM + INLINE DIFF + PROMPT BOX
           =================================================================== */}
        <section
          className={`relative flex-col justify-between ${mainBg} ${mobilePane === "review" ? "flex" : "hidden @[560px]:flex"
            }`}
        >
          {/* 1.1px Bayer Micro-Pixel Ripple along top edge on branch switch / send */}
          <DitherTopAura stamp={ditherStamp} accentColor={accent} />

          {/* Center Top Header */}
          <div
            className={`relative z-10 flex h-[44px] shrink-0 items-center justify-between gap-2 border-b px-5 ${borderLine}`}
          >
            <div className="flex min-w-0 items-center gap-2">
              <GitBranch
                className={`size-3.5 shrink-0 ${isDark ? "text-neutral-500" : "text-neutral-400"
                  }`}
                strokeWidth={1.8}
              />
              <span
                className={`truncate text-[12.5px] font-medium tracking-[-0.014em] ${isDark ? "text-neutral-100" : "text-neutral-900"
                  }`}
              >
                {branch.branchName}
              </span>
              {isPrDone && (
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium ${isDark
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-emerald-500/12 text-emerald-700"
                    }`}
                >
                  <Check className="size-2.5" strokeWidth={2.5} />
                  {branch.prNumber}
                </span>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span
                className={`hidden items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium @[640px]:inline-flex ${isDark
                  ? "bg-[#1a1a24] text-neutral-300"
                  : "bg-black/[0.045] text-neutral-600"
                  }`}
              >
                <ModelMark id={modelId} className="size-2.5" />
                <span>{activeModel.label}</span>
              </span>
              <span
                className={`text-[10.5px] font-medium tabular-nums ${isDark ? "text-neutral-500" : "text-neutral-400"
                  }`}
              >
                3 tool calls
              </span>
            </div>
          </div>

          {/* Center Scrollable Agent Review Transcript + Inline Edit Diff */}
          <div
            ref={transcriptRef}
            className="relative z-10 flex-1 overflow-y-auto px-5 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={branch.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: SILK_EASE }}
                className="space-y-3"
              >
                {/* User Prompt Pill */}
                <div className="flex justify-end">
                  <div
                    className={`max-w-[86%] rounded-[9px] px-3 py-1.5 text-[11.5px] leading-[1.5] ${isDark
                      ? "bg-[#1c1c25] text-neutral-200"
                      : "bg-[#f3f4f6] text-neutral-800"
                      }`}
                  >
                    {branch.userPrompt}
                  </div>
                </div>

                {/* Collapsible Thinking Row */}
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      if (soundEnabled) playSound("tick");
                      setThinkingOpen((v) => !v);
                    }}
                    className={`flex w-full cursor-pointer items-center gap-1.5 text-left text-[11px] transition-colors ${isDark
                      ? "text-neutral-400 hover:text-neutral-200"
                      : "text-neutral-500 hover:text-neutral-800"
                      }`}
                  >
                    <ChevronRight
                      className={`size-3 shrink-0 transition-transform duration-150 ${thinkingOpen ? "rotate-90" : ""
                        }`}
                      strokeWidth={2}
                    />
                    <span className="font-medium">Thinking</span>
                    <span className="truncate opacity-65">
                      {branch.thinkingSummary}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {thinkingOpen && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: SILK_EASE }}
                        className="mt-1 overflow-hidden pl-4 text-[11px] leading-[1.55] text-neutral-500"
                      >
                        {branch.thinkingSummary}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                {/* Tool Trace Lines (grep + Read) */}
                <div
                  className={`space-y-1 text-[11px] ${isDark ? "text-neutral-400" : "text-neutral-500"
                    }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Search className="size-3 shrink-0 opacity-65" strokeWidth={1.9} />
                    <span>
                      grep for &lsquo;
                      <span className={isDark ? "text-neutral-200" : "text-neutral-800"}>
                        {branch.grepQuery}
                      </span>
                      &rsquo;
                    </span>
                    <span className="tabular-nums opacity-60">
                      {branch.grepMatches} matches
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <FileCode2 className="size-3 shrink-0 opacity-65" strokeWidth={1.9} />
                    <span>Read {branch.readLines} lines</span>
                    <span
                      className={`inline-flex items-center gap-0.5 truncate font-medium ${isDark ? "text-rose-300/90" : "text-rose-600/85"
                        }`}
                    >
                      {branch.filePath}
                      <ArrowUpRight className="size-2.5" strokeWidth={2} />
                    </span>
                  </div>
                </div>

                {/* Crisp Review Explanation */}
                <p
                  className={`text-[12px] leading-[1.6] ${isDark ? "text-neutral-300" : "text-neutral-700"
                    }`}
                >
                  {branch.analysisText}
                </p>

                {/* Inline Edit Unified Diff Block + Integrated Header & Create PR CTA */}
                <div
                  ref={diffCardRef}
                  className={`relative overflow-hidden rounded-[10px] ${isDark
                    ? "bg-[#0d0d12]"
                    : "border border-black/[0.07] bg-[#fafafa]"
                    }`}
                >
                  <div
                    className={`flex items-center justify-between gap-2 px-3 py-2 text-[11px] ${isDark
                      ? "bg-[#15151d]"
                      : "border-b border-black/[0.055] bg-white/80"
                      }`}
                  >
                    <span className="inline-flex min-w-0 items-center gap-1.5">
                      <span
                        className={`font-medium ${isDark ? "text-neutral-200" : "text-neutral-800"
                          }`}
                      >
                        Edit
                      </span>
                      <span
                        className={`truncate ${isDark ? "text-rose-300/90" : "text-rose-600/85"
                          }`}
                      >
                        {branch.filePath}
                      </span>
                      <span className="shrink-0 font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
                        +{branch.addedCount}
                      </span>
                      <span className="shrink-0 font-medium tabular-nums text-rose-500 dark:text-rose-400">
                        -{branch.removedCount}
                      </span>
                    </span>

                    <button
                      type="button"
                      onClick={handleCopyDiff}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium transition-colors ${isDark
                        ? "text-neutral-400 hover:bg-white/[0.06] hover:text-neutral-200"
                        : "text-neutral-500 hover:bg-black/[0.05] hover:text-neutral-800"
                        }`}
                    >
                      {copiedDiff ? (
                        <>
                          <Check className="size-2.5 text-emerald-500" strokeWidth={2.4} />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-2.5" strokeWidth={1.9} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="relative py-1.5 text-[11px] leading-[1.68]">
                    <div className="overflow-x-auto pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {branch.diffRows.map((row, i) => (
                        <div
                          key={`${branch.id}-${i}`}
                          className={`flex items-baseline gap-2 px-2.5 whitespace-pre ${row.kind === "del"
                            ? isDark
                              ? "bg-rose-500/[0.13] text-rose-300"
                              : "bg-rose-500/[0.1] text-rose-800"
                            : row.kind === "add"
                              ? isDark
                                ? "bg-emerald-500/[0.13] text-emerald-300"
                                : "bg-emerald-500/[0.11] text-emerald-800"
                              : isDark
                                ? "text-neutral-400"
                                : "text-neutral-600"
                            }`}
                        >
                          <span className="w-6 shrink-0 text-right tabular-nums opacity-45">
                            {row.oldNo ?? ""}
                          </span>
                          <span className="w-6 shrink-0 text-right tabular-nums opacity-45">
                            {row.newNo ?? ""}
                          </span>
                          <span className="w-2.5 shrink-0 text-center opacity-75">
                            {row.kind === "del" ? "-" : row.kind === "add" ? "+" : " "}
                          </span>
                          <span>{row.code}</span>
                        </div>
                      ))}
                    </div>

                    {/* Floating Create PR CTA tucked cleanly bottom-right */}
                    {!compact && (
                      <button
                        type="button"
                        onClick={handleCreatePr}
                        className={`absolute bottom-1.5 right-1.5 inline-flex h-[24px] cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[10.5px] font-medium transition-all active:scale-[0.97] ${isPrDone
                          ? isDark
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-emerald-500/15 text-emerald-700"
                          : isDark
                            ? "bg-[#1f1f2a] text-neutral-100 shadow-sm hover:bg-[#2a2a38]"
                            : "bg-white text-neutral-800 shadow-sm ring-1 ring-black/[0.08] hover:bg-neutral-50"
                          }`}
                      >
                        {isPrDone ? (
                          <>
                            <Check className="size-3" strokeWidth={2.4} />
                            <span>{branch.prNumber} ready</span>
                          </>
                        ) : (
                          <>
                            <GitPullRequest className="size-3" strokeWidth={1.9} />
                            <span>Create PR</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Follow-up User & Model Messages */}
                {branchFollowUps.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: SILK_EASE }}
                    className="space-y-1.5 pt-1"
                  >
                    <div className="flex justify-end">
                      <div
                        className={`max-w-[84%] rounded-[8px] px-2.5 py-1 text-[11px] ${isDark
                          ? "bg-[#1c1c25] text-neutral-200"
                          : "bg-[#f3f4f6] text-neutral-800"
                          }`}
                      >
                        {msg.prompt}
                      </div>
                    </div>
                    <p
                      className={`flex items-start gap-1.5 text-[11.5px] leading-[1.55] ${isDark ? "text-neutral-300" : "text-neutral-700"
                        }`}
                    >
                      <ModelMark id={msg.modelId} className="mt-0.5 size-3" />
                      <span>{msg.reply}</span>
                    </p>
                  </motion.div>
                ))}

                {isReplying && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.16, ease: SILK_EASE }}
                    className="flex items-center gap-1.5 pt-1"
                  >
                    <ModelMark id={modelId} className="size-3" />
                    <CalibratedShimmer
                      text={`${activeModel.fullName} is checking ${branch.shortFile}...`}
                      isDark={isDark}
                    />
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Embedded Prompt Box ("Ask Claude / Codex / Gemini anything...") */}
          <form
            onSubmit={handleSendPrompt}
            className={`relative z-20 shrink-0 border-t px-5 py-3.5 ${borderLine}`}
          >
            <div
              className={`rounded-[11px] p-2.5 transition-colors ${isDark
                ? "bg-[#171720] focus-within:bg-[#1a1a24]"
                : "border border-black/[0.08] bg-[#fafafa] focus-within:border-black/[0.16] focus-within:bg-white"
                }`}
            >
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={`Ask ${activeModel.fullName} anything...`}
                className={`w-full bg-transparent px-1 pb-2 text-[12px] outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-500 ${isDark ? "text-neutral-100" : "text-neutral-900"
                  }`}
              />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {/* Interactive Multi-Model Selector (Claude Opus · OpenAI Codex · Gemini 2.5) */}
                  <div ref={modelMenuRef} className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        if (soundEnabled) playSound("tick");
                        setModelMenuOpen((v) => !v);
                      }}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-[10.5px] font-medium transition-colors ${isDark
                        ? "bg-[#22222d] text-neutral-200 hover:bg-[#2a2a38]"
                        : "bg-black/[0.055] text-neutral-800 hover:bg-black/[0.09]"
                        }`}
                    >
                      <ModelMark id={modelId} className="size-2.5" />
                      <span>{activeModel.label}</span>
                      <ChevronDown
                        className={`size-2.5 opacity-60 transition-transform duration-150 ${modelMenuOpen ? "rotate-180" : ""
                          }`}
                        strokeWidth={2.2}
                      />
                    </button>

                    <AnimatePresence>
                      {modelMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 6, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.97 }}
                          transition={{ duration: 0.15, ease: SILK_EASE }}
                          className={`absolute bottom-[calc(100%+6px)] left-0 z-50 w-[212px] rounded-[9px] p-1 ${isDark
                            ? "bg-[#1a1a24] shadow-[0_14px_32px_-8px_rgba(0,0,0,0.75)]"
                            : "border border-black/[0.08] bg-white shadow-[0_12px_28px_-8px_rgba(0,0,0,0.12)]"
                            }`}
                        >
                          {REVIEWER_MODELS.map((m) => {
                            const selected = m.id === modelId;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => handleSelectModel(m.id)}
                                className={`flex w-full cursor-pointer items-center gap-2 rounded-[6px] px-2 py-1.5 text-left transition-colors ${selected
                                  ? isDark
                                    ? "bg-[#252534] text-white"
                                    : "bg-black/[0.055] text-neutral-900"
                                  : isDark
                                    ? "text-neutral-300 hover:bg-[#21212e]"
                                    : "text-neutral-700 hover:bg-black/[0.035]"
                                  }`}
                              >
                                <ModelMark id={m.id} className="size-3" />
                                <div className="min-w-0 flex-1">
                                  <div className="truncate text-[11px] font-medium">
                                    {m.fullName}
                                  </div>
                                  <div
                                    className={`truncate text-[9.5px] ${isDark ? "text-neutral-400" : "text-neutral-500"
                                      }`}
                                  >
                                    {m.tagline}
                                  </div>
                                </div>
                                {selected && (
                                  <Check className="size-3 shrink-0 text-emerald-500" strokeWidth={2.4} />
                                )}
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (soundEnabled) playSound("tick");
                      setThinkingMode((v) => !v);
                    }}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-[10.5px] font-medium transition-colors ${thinkingMode
                      ? isDark
                        ? "bg-blue-500/15 text-sky-300"
                        : "bg-blue-600/10 text-blue-700"
                      : isDark
                        ? "text-neutral-500 hover:bg-white/[0.05] hover:text-neutral-300"
                        : "text-neutral-500 hover:bg-black/[0.05] hover:text-neutral-800"
                      }`}
                  >
                    <span>{thinkingMode ? "Thinking on" : "Add thinking"}</span>
                    {!thinkingMode && <Plus className="size-2.5" strokeWidth={2.2} />}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!prompt.trim() || isReplying}
                  aria-label="Send prompt"
                  className={`grid size-[23px] cursor-pointer place-items-center rounded-[6px] transition-colors disabled:opacity-35 ${isDark
                    ? "bg-[#eceef2] text-[#111114] hover:bg-white"
                    : "bg-[#18191e] text-white hover:bg-[#101114]"
                    }`}
                >
                  <ArrowUp className="size-3" strokeWidth={2.3} />
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* ===================================================================
            PANE 3 (RIGHT): CHANGED FADE UI FILES + LIVE TERMINAL
           =================================================================== */}
        <aside
          className={`flex-col border-l ${borderLine} ${sidebarBg} ${mobilePane === "files" ? "flex" : "hidden @[560px]:flex"
            }`}
        >
          {/* Top Half: Changed Files */}
          <div
            className={`flex h-[44px] shrink-0 items-center justify-between border-b px-4 ${borderLine}`}
          >
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium">
              <span className={isDark ? "text-neutral-200" : "text-neutral-800"}>
                Files
              </span>
              <span
                className={`rounded-[4px] px-1.5 py-[1px] text-[9.5px] font-medium tabular-nums ${isDark
                  ? "bg-[#1a1a23] text-neutral-400"
                  : "bg-black/[0.05] text-neutral-500"
                  }`}
              >
                {REVIEW_BRANCHES.length} CHANGED
              </span>
            </span>
          </div>

          <div className="flex-1 space-y-1 p-2.5">
            {REVIEW_BRANCHES.map((b) => {
              const active = b.id === branchId;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => handleSelectBranch(b.id)}
                  className={`relative flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2.5 py-2 text-left transition-colors ${active
                    ? isDark
                      ? "text-neutral-100"
                      : "text-neutral-900"
                    : isDark
                      ? "text-neutral-400 hover:bg-white/[0.03] hover:text-neutral-200"
                      : "text-neutral-600 hover:bg-black/[0.03] hover:text-neutral-900"
                    }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`file-pill-${layoutUid}`}
                      transition={TAB_SPRING}
                      className={`absolute inset-0 rounded-[7px] ${isDark
                        ? "bg-[#191922]"
                        : "bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
                        }`}
                    />
                  )}
                  <span className="relative z-10 truncate text-[11px] font-medium">
                    {b.filePath.replace("src/", "")}
                  </span>
                  <span className="relative z-10 shrink-0 text-[9.5px] font-medium tabular-nums">
                    <span className="text-emerald-600 dark:text-emerald-400">
                      +{b.addedCount}
                    </span>{" "}
                    <span className="text-rose-500 dark:text-rose-400">
                      -{b.removedCount}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Bottom Half: Live Terminal Output */}
          <div className={`shrink-0 border-t ${borderLine}`}>
            <div
              className={`flex items-center justify-between gap-2 border-b px-3 py-2 text-[10.5px] ${borderLine}`}
            >
              <div className="flex shrink-0 items-center gap-2.5">
                {(["tests", "tsc"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      if (soundEnabled) playSound("tick");
                      setTermTab(t);
                    }}
                    className={`cursor-pointer whitespace-nowrap font-medium transition-colors ${termTab === t
                      ? isDark
                        ? "text-neutral-100"
                        : "text-neutral-900"
                      : isDark
                        ? "text-neutral-500 hover:text-neutral-300"
                        : "text-neutral-400 hover:text-neutral-700"
                      }`}
                  >
                    {t === "tests" ? "Terminal" : "Typecheck"}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddTermToContext}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-[5px] px-1.5 py-0.5 text-[9.5px] font-medium transition-colors ${isDark
                  ? "bg-[#1a1a24] text-neutral-300 hover:bg-[#242432] hover:text-white"
                  : "bg-black/[0.05] text-neutral-600 hover:bg-black/[0.09] hover:text-neutral-900"
                  }`}
              >
                <Terminal className="size-2.5" strokeWidth={2} />
                <span>+ Context</span>
              </button>
            </div>

            <div
              className={`h-[188px] overflow-y-auto p-3 text-[10.5px] leading-[1.6] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${isDark ? "text-neutral-400" : "text-neutral-600"
                }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${branch.id}-${termTab}`}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.14, ease: SILK_EASE }}
                  className="space-y-1"
                >
                  {termTab === "tests" ? (
                    branch.terminalLines.map((line, idx) => (
                      <p
                        key={`${branch.id}-t-${idx}`}
                        className={`break-words ${line.startsWith("✓")
                          ? "text-emerald-600 dark:text-emerald-400"
                          : line.startsWith("$")
                            ? isDark
                              ? "font-medium text-neutral-200"
                              : "font-medium text-neutral-800"
                            : ""
                          }`}
                      >
                        {line}
                      </p>
                    ))
                  ) : (
                    <>
                      <p
                        className={
                          isDark
                            ? "font-medium text-neutral-200"
                            : "font-medium text-neutral-800"
                        }
                      >
                        $ tsc --noEmit
                      </p>
                      <p className="text-emerald-600 dark:text-emerald-400">
                        ✓ Checked {branch.filePath}
                      </p>
                      <p>0 errors · 0 warnings · 284ms</p>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default AiCodeReviewer;
