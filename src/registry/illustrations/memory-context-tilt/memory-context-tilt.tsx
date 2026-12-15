"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface MemoryContextTiltProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

type TechKind = "ts" | "nextjs" | "tailwind" | "github";

interface MemoryFact {
  id: string;
  text: string;
  scope: string;
  tech: TechKind;
}

const MEMORIES: MemoryFact[] = [
  {
    id: "ts",
    text: "Strict TypeScript with zero implicit any",
    scope: "Lang",
    tech: "ts",
  },
  {
    id: "nextjs",
    text: "Next.js 15 App Router & server actions",
    scope: "Stack",
    tech: "nextjs",
  },
  {
    id: "tailwind",
    text: "Tailwind v4 borderless 3-tone dark tokens",
    scope: "Style",
    tech: "tailwind",
  },
  {
    id: "github",
    text: "Auto-syncs registry JSON on prebuild",
    scope: "CI",
    tech: "github",
  },
];

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

function MiniTechIcon({ tech }: { tech: TechKind }) {
  return (
    <span className="grid size-5 shrink-0 place-items-center rounded-[6px] bg-white ring-1 ring-black/[0.05] dark:bg-[#191920] dark:ring-0">
      {tech === "ts" ? (
        <svg viewBox="0 0 24 24" className="size-3" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#3178C6" />
          <path
            d="M7 11.2h5.2v1.4h-1.85V18H8.85v-5.4H7v-1.4Zm6.3 5.05c.42.34 1.04.58 1.75.58.74 0 1.18-.3 1.18-.76 0-.44-.34-.68-1.22-.97-1.18-.38-1.92-.98-1.92-1.97 0-1.13.94-1.96 2.45-1.96.82 0 1.44.18 1.84.42l-.38 1.24a2.8 2.8 0 00-1.44-.38c-.66 0-1.02.28-1.02.66 0 .42.38.62 1.28.94 1.22.42 1.86 1.02 1.86 2.02 0 1.16-.9 2.05-2.62 2.05-.88 0-1.66-.22-2.08-.5l.32-1.37Z"
            fill="#fff"
          />
        </svg>
      ) : tech === "nextjs" ? (
        <svg viewBox="0 0 24 24" className="size-3 fill-foreground" aria-hidden="true">
          <path d="M12 2a10 10 0 1010 10A10 10 0 0012 2Zm3.9 14.4L9.7 8.4H8.3v7.2h1.3v-5.1l5.4 7a8.5 8.5 0 01-3 .55A8.45 8.45 0 1120.45 12a8.4 8.4 0 01-4.55 4.4ZM14.4 8.4h1.3v5.4l-1.3-1.7V8.4Z" />
        </svg>
      ) : tech === "tailwind" ? (
        <svg viewBox="0 0 24 24" className="size-3.5 fill-[#38BDF8]" aria-hidden="true">
          <path d="M12 6c-2.667 0-4.333 1.333-5 4 1-1.333 2.167-1.833 3.5-1.5.76.19 1.305.74 1.907 1.35C13.39 10.848 14.527 12 17 12c2.667 0 4.333-1.333 5-4-1 1.333-2.167 1.833-3.5 1.5-.76-.19-1.305-.74-1.907-1.35C15.61 7.152 14.473 6 12 6ZM7 12c-2.667 0-4.333 1.333-5 4 1-1.333 2.167-1.833 3.5-1.5.76.19 1.305.74 1.907 1.35C8.39 16.848 9.527 18 12 18c2.667 0 4.333-1.333 5-4-1 1.333-2.167 1.833-3.5 1.5-.76-.19-1.305-.74-1.907-1.35C10.61 13.152 9.473 12 7 12Z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-3 fill-foreground" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0112 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.26 10.26 0 0022 12.26C22 6.58 17.52 2 12 2Z" />
        </svg>
      )}
    </span>
  );
}

export default function MemoryContextTilt({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: MemoryContextTiltProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [activeIdx, setActiveIdx] = useState(0);

  const handleSelect = (idx: number) => {
    if (!interactive) return;
    if (idx !== activeIdx) {
      setActiveIdx(idx);
      if (soundEnabled) playSound("tick");
    }
  };

  const usedK = activeIdx === 0 ? "11.2k" : activeIdx === 1 ? "12.4k" : "13.8k";
  const filledSegments = activeIdx === 0 ? 11 : activeIdx === 1 ? 13 : 14;

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-[366px] overflow-hidden py-3 pl-2 font-sans select-none",
        className
      )}
      style={{
        perspective: "1050px",
        maskImage:
          "linear-gradient(to bottom, #000 0%, #000 44%, rgba(0,0,0,0.42) 68%, transparent 86%), linear-gradient(to right, #000 0%, #000 62%, rgba(0,0,0,0.42) 82%, transparent 97%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, #000 0%, #000 44%, rgba(0,0,0,0.42) 68%, transparent 86%), linear-gradient(to right, #000 0%, #000 62%, rgba(0,0,0,0.42) 82%, transparent 97%)",
        maskComposite: "intersect",
        WebkitMaskComposite: "source-in",
      }}
    >
      {/* PERSPECTIVE-TILTED MEMORY SHEET — MELTS SEAMLESSLY INTO BOTTOM & RIGHT */}
      <div
        className="w-[356px] rounded-tl-[16px] rounded-tr-[14px] bg-white px-4 pt-4 pb-8 ring-1 ring-black/[0.06] dark:bg-[#141416] dark:ring-0"
        style={{
          transform: "rotateX(11deg) rotateY(-8deg) rotateZ(1.2deg)",
          transformOrigin: "20% 18%",
          transformStyle: "preserve-3d",
        }}
      >
        {/* TOP HEADER WITH CLAUDE BRAND MARK */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-[7px] bg-[#f4f4f6] ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0">
              <svg viewBox="0 0 24 24" fill="none" className="size-3.5" aria-hidden="true">
                <path
                  d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"
                  fill="#D97757"
                />
              </svg>
            </span>
            <span className="text-[12px] font-medium tracking-[-0.015em] text-foreground">
              Agent Memory
            </span>
          </div>

          <span className="rounded-[6px] bg-[#f4f4f6] px-2 py-0.5 text-[10px] font-medium dark:bg-[#23232c]">
            <span className="text-shimmer" style={{ animationDuration: "2.6s" }}>
              Active
            </span>
          </span>
        </div>

        {/* PRECISION 16-SEGMENT NOTCHED TOKEN WINDOW GAUGE */}
        <div className="mt-3.5">
          <div className="mb-1.5 flex items-center justify-between text-[10px] text-muted-foreground tabular-nums">
            <span>Context Window</span>
            <span className="font-medium text-foreground/85">{usedK} / 16k tok</span>
          </div>
          <div className="grid grid-cols-16 gap-[3px] rounded-[7px] bg-[#f4f4f6] p-1 dark:bg-[#101014]">
            {Array.from({ length: 16 }, (_, segIdx) => {
              const activeSeg = segIdx < filledSegments;
              const segColor =
                segIdx < 5
                  ? primaryColor
                  : segIdx < 10
                    ? `${primaryColor}b8`
                    : "#10b981";
              return (
                <motion.span
                  key={segIdx}
                  animate={{
                    opacity: activeSeg ? 1 : 0.2,
                    scaleY: activeSeg ? 1 : 0.72,
                  }}
                  transition={{ duration: 0.26, ease: SILK_EASE }}
                  style={{
                    backgroundColor: activeSeg ? segColor : undefined,
                  }}
                  className={cn(
                    "h-2.5 rounded-[2.5px]",
                    !activeSeg && "bg-foreground/30 dark:bg-white/25"
                  )}
                />
              );
            })}
          </div>
        </div>

        {/* INNER REMEMBERED CONTEXT PILLS WITH OFFICIAL TECH ICONS */}
        <div className="mt-3.5 flex flex-col gap-1.5">
          {MEMORIES.map((item, idx) => {
            const isActive = idx === activeIdx;
            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => handleSelect(idx)}
                onMouseEnter={() => interactive && handleSelect(idx)}
                animate={
                  isActive
                    ? { x: 4, opacity: 1 }
                    : { x: 0, opacity: 0.68 }
                }
                transition={{ type: "spring", stiffness: 400, damping: 28 }}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-[9px] px-2 py-1.5 text-left transition-colors",
                  interactive ? "cursor-pointer" : "cursor-default",
                  isActive
                    ? "bg-[#f4f4f6] dark:bg-[#23232c]"
                    : "bg-[#f8f8fa]/75 dark:bg-[#121217]"
                )}
              >
                <span className="flex min-w-0 items-center gap-2 text-[11px]">
                  <MiniTechIcon tech={item.tech} />
                  <span
                    className={cn(
                      "truncate",
                      isActive ? "font-medium text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {item.text}
                  </span>
                </span>

                <span className="shrink-0 pr-0.5 text-[9.5px] font-medium text-muted-foreground/75">
                  {item.scope}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
