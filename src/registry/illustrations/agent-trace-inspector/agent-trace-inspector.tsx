"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface AgentTraceInspectorProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  interactive?: boolean;
}

interface TraceSpan {
  id: string;
  label: string;
  tool: "claude" | "supabase" | "stripe";
  durationMs: number;
  offsetPct: number;
  widthPct: number;
  tokens: string;
  status: string;
  output: string;
}

const SPANS: TraceSpan[] = [
  {
    id: "intent",
    label: "Parse intent",
    tool: "claude",
    durationMs: 24,
    offsetPct: 0,
    widthPct: 16,
    tokens: "184 tok",
    status: "200 OK",
    output: 'intent: "refund_invoice", confidence: 0.98',
  },
  {
    id: "vector",
    label: "Vector lookup",
    tool: "supabase",
    durationMs: 88,
    offsetPct: 14,
    widthPct: 30,
    tokens: "4 rows",
    status: "12ms db",
    output: 'matched: "inv_9418", policy: "auto_approve"',
  },
  {
    id: "stripe",
    label: "Issue credit",
    tool: "stripe",
    durationMs: 142,
    offsetPct: 40,
    widthPct: 42,
    tokens: "POST /v1",
    status: "201 OK",
    output: 'refund_id: "re_3Qx9a", amount: "$48.00"',
  },
  {
    id: "reply",
    label: "Synthesize",
    tool: "claude",
    durationMs: 64,
    offsetPct: 78,
    widthPct: 22,
    tokens: "92 tok",
    status: "stream",
    output: "Dispatched confirmation receipt to customer.",
  },
];

function TraceToolGlyph({ tool }: { tool: TraceSpan["tool"] }) {
  const uid = useId().replace(/:/g, "");
  return (
    <span className="grid size-5 shrink-0 place-items-center rounded-[5px] bg-[#f4f4f6] ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0">
      {tool === "claude" ? (
        <svg viewBox="0 0 24 24" fill="none" className="size-3" aria-hidden="true">
          <path
            d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"
            fill="#D97757"
          />
        </svg>
      ) : tool === "supabase" ? (
        <svg viewBox="0 0 24 24" className="size-3" fill="none" aria-hidden="true">
          <path
            d="M13.35 21.39c-.52.66-1.58.3-1.6-.55l-.18-8.28h8.34c1.51 0 2.35 1.74 1.41 2.93l-7.97 5.9Z"
            fill="#3ECF8E"
          />
          <path
            d="M13.35 21.39c-.52.66-1.58.3-1.6-.55l-.18-8.28h8.34c1.51 0 2.35 1.74 1.41 2.93l-7.97 5.9Z"
            fill={`url(#${uid}-sb)`}
            fillOpacity="0.22"
          />
          <path
            d="M10.65 2.61c.52-.66 1.58-.3 1.6.55l.1 8.28H4.09c-1.51 0-2.35-1.74-1.41-2.93l7.97-5.9Z"
            fill="#3ECF8E"
          />
          <defs>
            <linearGradient id={`${uid}-sb`} x1="12" y1="12.5" x2="18.5" y2="17" gradientUnits="userSpaceOnUse">
              <stop stopColor="#000000" />
              <stop offset="1" stopColor="#000000" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-2.5 fill-[#635BFF]" aria-hidden="true">
          <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z" />
        </svg>
      )}
    </span>
  );
}

export default function AgentTraceInspector({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  fadeEnabled = true,
  interactive = true,
}: AgentTraceInspectorProps) {
  const uid = useId();
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [selectedId, setSelectedId] = useState<string>("stripe");
  const [shownId, setShownId] = useState<string>("stripe");
  const [fadingOut, setFadingOut] = useState(false);
  const outputRef = useRef<HTMLParagraphElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const shown = SPANS.find((s) => s.id === shownId) ?? SPANS[2];

  const inspectSpan = (nextId: string) => {
    if (!interactive || nextId === selectedId) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);

    setSelectedId(nextId);

    if (fadeEnabled && outputRef.current) {
      triggerPixelDispersion({
        element: outputRef.current,
        label: shown.output,
        direction: "up-right",
        durationScale: 0.72,
        intensity: "normal",
        maxParticles: 560,
      });
      if (soundEnabled) playSound("morph");
    } else if (soundEnabled) {
      playSound("tick");
    }

    setFadingOut(true);
    timerRef.current = window.setTimeout(() => {
      setShownId(nextId);
      setFadingOut(false);
    }, fadeEnabled ? 175 : 120);
  };

  return (
    /* FRAMELESS AGENT TRACE WATERFALL + LIVE #141416 PAYLOAD INSPECTOR */
    <div
      className={cn(
        "relative mx-auto flex w-full max-w-[356px] flex-col px-1 py-1.5 font-sans select-none",
        className
      )}
    >
      {/* WITHOUT-BOX EDITORIAL TRACE HEADER */}
      <div className="mb-2 flex items-center justify-between px-1.5">
        <div className="flex items-center gap-2">
          <span className="size-1.5 rounded-[2px] bg-emerald-500" />
          <span className="text-[11px] font-medium tracking-[-0.012em] text-foreground">
            Agent Trace
          </span>
          <span className="text-[10px] text-muted-foreground/75 tabular-nums">
            run_84f2
          </span>
        </div>
        <span className="text-[10px] font-medium text-muted-foreground tabular-nums">
          318ms total
        </span>
      </div>

      {/* FRAMELESS WATERFALL SPANS OVER OPEN TIME-GRID RULER (ZERO CLUNKY BAR TRACKS) */}
      <div className="relative">
        {/* Subtle vertical time-ruler hairlines aligned to timeline column */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-[44px] left-[132px] grid grid-cols-3"
        >
          <span className="border-l border-dashed border-black/[0.06] dark:border-white/[0.06]" />
          <span className="border-l border-dashed border-black/[0.06] dark:border-white/[0.06]" />
          <span className="border-l border-dashed border-black/[0.06] dark:border-white/[0.06]" />
        </div>

        <div className="relative z-10 flex flex-col gap-0.5">
          {SPANS.map((span) => {
            const isSelected = span.id === selectedId;
            return (
              <button
                key={span.id}
                type="button"
                onClick={() => inspectSpan(span.id)}
                onMouseEnter={() => inspectSpan(span.id)}
                className={cn(
                  "relative grid grid-cols-[120px_minmax(0,1fr)_38px] items-center gap-2 rounded-[8px] px-1.5 py-1.5 text-left transition-colors",
                  interactive ? "cursor-pointer" : "cursor-default"
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId={`${uid}-trace-span`}
                    transition={{ type: "spring", stiffness: 440, damping: 34 }}
                    className="pointer-events-none absolute inset-0 rounded-[8px] bg-black/[0.035] dark:bg-white/[0.05]"
                  />
                )}

                {/* Span name + official tool glyph */}
                <div className="relative z-10 flex min-w-0 items-center gap-2">
                  <TraceToolGlyph tool={span.tool} />
                  <span
                    className={cn(
                      "truncate text-[11px] tracking-[-0.012em] transition-colors",
                      isSelected
                        ? "font-medium text-foreground"
                        : "font-normal text-muted-foreground"
                    )}
                  >
                    {span.label}
                  </span>
                </div>

                {/* Open-grid precision waterfall span segment */}
                <div className="relative z-10 h-3 w-full">
                  <span
                    className="absolute top-1/2 flex h-[4.5px] -translate-y-1/2 items-center rounded-full transition-all duration-200"
                    style={{
                      left: `${span.offsetPct}%`,
                      width: `${span.widthPct}%`,
                      backgroundColor: isSelected ? primaryColor : undefined,
                      opacity: isSelected ? 0.95 : 1,
                    }}
                  >
                    {!isSelected && (
                      <span className="block size-full rounded-full bg-black/[0.16] dark:bg-white/[0.18]" />
                    )}
                    {isSelected && (
                      <span
                        className="absolute -right-[1px] size-[6px] rounded-full bg-white ring-[1.5px] dark:bg-[#141416]"
                        style={{ ["--tw-ring-color" as string]: primaryColor }}
                      />
                    )}
                  </span>
                </div>

                {/* Duration */}
                <span
                  className={cn(
                    "relative z-10 text-right text-[9.5px] tabular-nums transition-colors",
                    isSelected
                      ? "font-medium text-foreground"
                      : "text-muted-foreground/75"
                  )}
                >
                  {span.durationMs}ms
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* FLOATING #141416 PAYLOAD INSPECTOR SHEET */}
      <div className="relative mt-2.5 overflow-hidden rounded-[10px] bg-white py-2.5 pr-3 pl-3.5 shadow-[0_10px_24px_-12px_rgba(15,23,42,0.13),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-none dark:ring-0">
        <span
          aria-hidden="true"
          className="absolute inset-y-2.5 left-1.5 w-[2px] rounded-full"
          style={{ backgroundColor: primaryColor }}
        />
        <div className="flex items-center justify-between gap-2 text-[9.5px] text-muted-foreground tabular-nums">
          <span className="font-medium text-foreground/85">
            {shown.label}
          </span>
          <div className="flex items-center gap-2">
            <span>{shown.tokens}</span>
            <span
              className="rounded-[4px] px-1.5 py-[1px] font-medium"
              style={{
                backgroundColor: `${primaryColor}16`,
                color: primaryColor,
              }}
            >
              {shown.status}
            </span>
          </div>
        </div>

        <motion.p
          ref={outputRef}
          animate={{
            opacity: fadingOut ? 0 : 1,
            filter: fadingOut && !fadeEnabled ? "blur(3px)" : "blur(0px)",
            y: fadingOut ? 2 : 0,
          }}
          transition={{ duration: fadeEnabled ? 0.08 : 0.14 }}
          className="mt-1 truncate text-[11px] leading-[1.45] tracking-[-0.01em] text-muted-foreground"
        >
          {shown.output}
        </motion.p>
      </div>
    </div>
  );
}
