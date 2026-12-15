"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUp, Check } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface PerspectiveAnalyticsDeckProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

type PromptKey = "refactor" | "audit" | "explain";

const THREADS: Record<
  PromptKey,
  {
    tab: string;
    userPrompt: string;
    reply: string;
    tag: string;
    latency: string;
  }
> = {
  refactor: {
    tab: "Refactor",
    userPrompt: "Optimize the dispersion canvas loop for 120Hz displays.",
    reply: "Batched pixel writes into a single offscreen pass and capped DPR at 3x.",
    tag: "+14 / -9 lines",
    latency: "180ms",
  },
  audit: {
    tab: "Audit",
    userPrompt: "Check edge middleware for session token exposure.",
    reply: "Verified HttpOnly cookies and strict SameSite headers across all routes.",
    tag: "0 leaks found",
    latency: "140ms",
  },
  explain: {
    tab: "Explain",
    userPrompt: "How does the 3-tone dark elevation stack work?",
    reply: "Recessed wells sit at #0f0f12, cards at #141416, and controls lift to #23232c.",
    tag: "3 tokens",
    latency: "110ms",
  },
};

export default function PerspectiveAnalyticsDeck({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: PerspectiveAnalyticsDeckProps) {
  const uid = useId().replace(/:/g, "");
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [tab, setTab] = useState<PromptKey>("refactor");

  const active = THREADS[tab];

  const selectTab = (next: PromptKey) => {
    if (!interactive || next === tab) return;
    setTab(next);
    if (soundEnabled) playSound("tick");
  };

  return (
    /* RECEDING INTO-THE-SCREEN AI COPILOT SHEET WITH COMPLETE BOTTOM FEATHER DISSOLVE */
    <div
      className={cn(
        "relative mx-auto flex h-[238px] w-[372px] max-w-full items-start justify-center overflow-hidden px-2 pt-3 font-sans select-none",
        className
      )}
      style={{
        perspective: "860px",
        maskImage:
          "linear-gradient(to bottom, #000 0%, #000 48%, rgba(0,0,0,0.42) 68%, transparent 86%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, #000 0%, #000 48%, rgba(0,0,0,0.42) 68%, transparent 86%)",
      }}
    >
      {/* CLEAN INTO-THE-SCREEN TILT — NO BOTTOM CORNERS, STRAIGHT HORIZONTALLY */}
      <div
        className="w-[348px] rounded-t-[18px] bg-[#eceef2] px-[4px] pt-[4px] pb-0 ring-1 ring-black/[0.065] dark:bg-[#0f0f12] dark:ring-0"
        style={{
          transform: "rotateX(22deg)",
          transformOrigin: "50% 14%",
        }}
      >
        <div className="rounded-t-[14px] bg-white px-4 pt-3.5 pb-12 ring-1 ring-black/[0.05] dark:bg-[#141416] dark:ring-0">
          {/* TOP BAR: OFFICIAL CLAUDE GLYPH + THREAD TITLE + PROMPT TABS */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="grid size-5 shrink-0 place-items-center rounded-[6px] bg-[#f4f4f6] ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0">
                <svg viewBox="0 0 24 24" fill="none" className="size-3" aria-hidden="true">
                  <path
                    d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"
                    fill="#D97757"
                  />
                </svg>
              </span>
              <span className="text-[11px] font-medium tracking-[-0.014em] text-foreground">
                Copilot
              </span>
            </div>

            <div className="inline-flex items-center gap-0.5 rounded-[6px] bg-black/[0.045] p-0.5 dark:bg-white/[0.06]">
              {(["refactor", "audit", "explain"] as PromptKey[]).map((key) => {
                const isSelected = tab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => selectTab(key)}
                    className={cn(
                      "relative rounded-[4px] px-1.5 py-[1.5px] text-[9.5px] font-medium transition-colors",
                      interactive ? "cursor-pointer" : "cursor-default",
                      isSelected
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId={`${uid}-copilot-tab`}
                        transition={{ type: "spring", stiffness: 440, damping: 34 }}
                        className="pointer-events-none absolute inset-0 rounded-[4px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.08)] dark:bg-[#23232c] dark:shadow-none"
                      />
                    )}
                    <span className="relative z-10">{THREADS[key].tab}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* USER MESSAGE ROW */}
          <motion.div
            key={`u-${tab}`}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="mt-3 flex items-start justify-end gap-2"
          >
            <div className="max-w-[244px] rounded-[9px] bg-[#f4f4f6] px-2.5 py-2 text-[10.5px] leading-[1.45] text-foreground/90 dark:bg-[#23232c]">
              {active.userPrompt}
            </div>
            <img
              src="/testimonials/vikas.webp"
              alt="Vikas"
              className="mt-0.5 size-5 shrink-0 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.1]"
            />
          </motion.div>

          {/* ASSISTANT RESPONSE BLOCK */}
          <motion.div
            key={`a-${tab}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, delay: 0.03 }}
            className="mt-3 flex flex-col gap-1.5 border-t border-black/[0.05] pt-2.5 dark:border-white/[0.06]"
          >
            <div className="flex items-center justify-between text-[9.5px]">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground/85">
                <Check className="size-3 text-emerald-500" strokeWidth={2.4} />
                <span className="text-shimmer" style={{ animationDuration: "2.8s" }}>
                  Applied cleanly · {active.latency}
                </span>
              </span>
              <span
                className="rounded-[4px] px-1.5 py-[1px] font-medium tabular-nums"
                style={{
                  backgroundColor: `${primaryColor}16`,
                  color: primaryColor,
                }}
              >
                {active.tag}
              </span>
            </div>

            <p className="text-[11px] leading-[1.5] text-muted-foreground">
              {active.reply}
            </p>
          </motion.div>

          {/* BOTTOM COMPOSER BAR DISSOLVING INTO FADE */}
          <div className="mt-3 flex items-center justify-between rounded-[8px] bg-[#f5f5f7] px-2.5 py-1.5 text-[10px] text-muted-foreground/75 dark:bg-[#101014]">
            <span>Ask a follow-up...</span>
            <span
              className="grid size-4 place-items-center rounded-[5px] text-white"
              style={{ backgroundColor: primaryColor }}
            >
              <ArrowUp className="size-2.5" strokeWidth={2.4} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
