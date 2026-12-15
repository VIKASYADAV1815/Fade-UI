"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, ChevronDown, Cpu, Paperclip } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { BrandAiIcon, type BrandAiId } from "./icons";

export interface AiPromptLensProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

interface ModelOption {
  id: BrandAiId;
  name: string;
  multiplier: string;
  latency: string;
}

const MODELS: ModelOption[] = [
  { id: "claude", name: "Claude 4.5", multiplier: "2x", latency: "320ms" },
  { id: "gemini", name: "Gemini 2.5", multiplier: "1x", latency: "240ms" },
  { id: "openai", name: "ChatGPT 4.1", multiplier: "3x", latency: "380ms" },
  { id: "cursor", name: "Cursor", multiplier: "1x", latency: "190ms" },
];

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export default function AiPromptLens({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: AiPromptLensProps) {
  const uid = useId();
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [selectedId, setSelectedId] = useState<BrandAiId>("claude");
  const [hovered, setHovered] = useState(false);

  const activeModel = MODELS.find((m) => m.id === selectedId) ?? MODELS[0];

  const handleSelect = (id: BrandAiId) => {
    if (!interactive) return;
    if (id !== selectedId) {
      setSelectedId(id);
      if (soundEnabled) playSound("tick");
    }
  };

  return (
    /* ANCHORED OUTER BASE — ONLY INNER FLOATING POPOVER & CONTROLS ANIMATE */
    <div
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseLeave={() => interactive && setHovered(false)}
      className={cn(
        "relative mx-auto flex w-full max-w-[356px] flex-col items-center pt-2 pb-1 font-sans select-none",
        className
      )}
    >
      {/* FLOATING ELEVATED MODEL POPOVER — SUBTLE INNER LIFT ON HOVER */}
      <motion.div
        animate={hovered ? { y: -5, rotate: 0.5 } : { y: 0, rotate: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        className="relative z-20 -mb-3.5 ml-10 w-[216px] rounded-[13px] bg-white p-1.5 shadow-[0_14px_30px_-12px_rgba(15,23,42,0.16),0_2px_6px_-2px_rgba(15,23,42,0.06)] ring-1 ring-black/[0.065] dark:bg-[#1e1e24] dark:shadow-[0_18px_36px_-14px_rgba(0,0,0,0.65)] dark:ring-0"
      >
        <div className="flex flex-col gap-0.5">
          {MODELS.map((model) => {
            const active = model.id === selectedId;
            return (
              <button
                key={model.id}
                type="button"
                onClick={() => handleSelect(model.id)}
                onMouseEnter={() => interactive && handleSelect(model.id)}
                className={cn(
                  "relative flex w-full items-center justify-between rounded-[8px] px-2.5 py-1.5 text-left transition-colors",
                  interactive ? "cursor-pointer" : "cursor-default",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`${uid}-active-model`}
                    transition={{ type: "spring", stiffness: 520, damping: 36, mass: 0.65 }}
                    className="pointer-events-none absolute inset-0 rounded-[8px] bg-[#f4f4f6] dark:bg-[#282832]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2 text-[12px] font-medium tracking-[-0.012em]">
                  <BrandAiIcon id={model.id} className="size-3.5 shrink-0" />
                  <span>{model.name}</span>
                </span>
                <span className="relative z-10 text-[10px] text-muted-foreground/80 tabular-nums">
                  {model.multiplier}
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* ANCHORED COMPOSER BAR */}
      <div className="relative z-10 w-full rounded-[14px] bg-white px-3.5 pt-4 pb-3 shadow-[0_6px_18px_-8px_rgba(15,23,42,0.09),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-none dark:ring-0">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="truncate text-[12px] text-muted-foreground/85">
            Plan, build and ship release notes...
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-[#f4f4f6] px-1.5 py-0.5 text-[9.5px] font-medium text-muted-foreground tabular-nums dark:bg-[#1e1e25]">
            <Paperclip className="size-2.5 opacity-70" strokeWidth={1.8} />
            <span>3 files</span>
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-[7px] bg-[#f4f4f6] px-2 py-1 text-[11px] font-medium text-muted-foreground dark:bg-[#1e1e25]">
              <Cpu className="size-3 opacity-75" strokeWidth={1.75} />
              <span>Agent</span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-1.5 py-1 text-[11.5px] font-medium text-foreground">
              <BrandAiIcon id={activeModel.id} className="size-3.5 shrink-0" />
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={activeModel.id}
                  initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
                  transition={{ duration: 0.2, ease: SILK_EASE }}
                  className="inline-block"
                >
                  {activeModel.name}
                </motion.span>
              </AnimatePresence>
              <ChevronDown className="size-3 text-muted-foreground" strokeWidth={1.75} />
            </span>
          </div>

          <motion.button
            type="button"
            aria-label="Cycle model"
            whileTap={interactive ? { scale: 0.92 } : undefined}
            onClick={() => {
              const idx = MODELS.findIndex((m) => m.id === selectedId);
              handleSelect(MODELS[(idx + 1) % MODELS.length].id);
            }}
            className={cn(
              "grid size-6 shrink-0 place-items-center rounded-full text-white transition-opacity hover:opacity-90",
              interactive ? "cursor-pointer" : "cursor-default"
            )}
            style={{ backgroundColor: primaryColor }}
          >
            <ArrowUp className="size-3.5" strokeWidth={2} />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
