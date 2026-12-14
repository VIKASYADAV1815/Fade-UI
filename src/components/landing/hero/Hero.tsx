"use client";

import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowUpRight, Check, Code2, Copy, Gauge, Layers, Terminal } from "lucide-react";
import { HeroSteppedTrail } from "@/components/landing/hero/HeroSteppedTrail";
import { useStudio } from "@/components/providers/StudioProvider";
import { TactileButton } from "@/components/ui/TactileButton";
import { playSound } from "@/lib/sound";
import { EASE_OUT_EXPO, SPRING_SNAPPY } from "@/lib/tokens";
import { REGISTRY_MANIFEST } from "@/registry/manifest";

type PkgManager = "npx" | "pnpm" | "bun";

interface CliParts {
  runner: string;
  args: string;
  pkg: string;
}

const CLI_BY_PM: Record<PkgManager, CliParts> = {
  npx: {
    runner: "npx",
    args: "shadcn@latest add",
    pkg: "@fade/core-stack",
  },
  pnpm: {
    runner: "pnpm dlx",
    args: "shadcn@latest add",
    pkg: "@fade/core-stack",
  },
  bun: {
    runner: "bunx --bun",
    args: "shadcn@latest add",
    pkg: "@fade/core-stack",
  },
};

/* ============================================================================
   AUTHENTIC OFFICIAL BRAND SVGs (Cursor · Claude · Antigravity · Gemini)
   ============================================================================ */
function ClaudeIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"
        fill="#D97757"
      />
    </svg>
  );
}

function GeminiIcon({ className = "size-4" }: { className?: string }) {
  const uid = useId();
  const g0 = `${uid}-g0`;
  const g1 = `${uid}-g1`;
  const g2 = `${uid}-g2`;
  const d =
    "M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z";
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d={d} fill="#3186FF" />
      <path d={d} fill={`url(#${g0})`} />
      <path d={d} fill={`url(#${g1})`} />
      <path d={d} fill={`url(#${g2})`} />
      <defs>
        <linearGradient id={g0} gradientUnits="userSpaceOnUse" x1="7" x2="11" y1="15.5" y2="12">
          <stop stopColor="#08B962" />
          <stop offset="1" stopColor="#08B962" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={g1} gradientUnits="userSpaceOnUse" x1="8" x2="11.5" y1="5.5" y2="11">
          <stop stopColor="#F94543" />
          <stop offset="1" stopColor="#F94543" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={g2} gradientUnits="userSpaceOnUse" x1="3.5" x2="17.5" y1="13.5" y2="12">
          <stop stopColor="#FABC12" />
          <stop offset="0.46" stopColor="#FABC12" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function CursorIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      fillRule="evenodd"
      className={`${className} text-foreground`}
      aria-hidden="true"
    >
      <path d="M22.106 5.68L12.5.135a.998.998 0 00-.998 0L1.893 5.68a.84.84 0 00-.419.726v11.186c0 .3.16.577.42.727l9.607 5.547a.999.999 0 00.998 0l9.608-5.547a.84.84 0 00.42-.727V6.407a.84.84 0 00-.42-.726zm-.603 1.176L12.228 22.92c-.063.108-.228.064-.228-.061V12.34a.59.59 0 00-.295-.51l-9.11-5.26c-.107-.062-.063-.228.062-.228h18.55c.264 0 .428.286.296.514z" />
    </svg>
  );
}

function AntigravityIcon({ className = "size-4" }: { className?: string }) {
  const uid = useId();
  const maskId = `${uid}-m`;
  const f1 = `${uid}-f1`;
  const f2 = `${uid}-f2`;
  const f3 = `${uid}-f3`;
  const f4 = `${uid}-f4`;
  const f5 = `${uid}-f5`;
  const f6 = `${uid}-f6`;

  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="1" width="24" height="23">
        <path
          d="M21.751 22.607c1.34 1.005 3.35.335 1.508-1.508C17.73 15.74 18.904 1 12.037 1 5.17 1 6.342 15.74.815 21.1c-2.01 2.009.167 2.511 1.507 1.506 5.192-3.517 4.857-9.714 9.715-9.714 4.857 0 4.522 6.197 9.714 9.715z"
          fill="#ffffff"
        />
      </mask>
      <g mask={`url(#${maskId})`}>
        <rect x="0" y="0" width="24" height="24" fill="#3186FF" />
        <g filter={`url(#${f1})`}>
          <ellipse cx="2.5" cy="9.5" rx="9" ry="7.5" fill="#00B95C" />
        </g>
        <g filter={`url(#${f2})`}>
          <ellipse cx="8" cy="2.2" rx="7.5" ry="5.5" fill="#FBBC04" />
        </g>
        <g filter={`url(#${f3})`}>
          <ellipse cx="18.5" cy="5.5" rx="7.5" ry="6.5" fill="#FC413D" />
        </g>
        <g filter={`url(#${f4})`}>
          <ellipse cx="10.5" cy="20" rx="11" ry="8" fill="#3186FF" />
        </g>
        <g filter={`url(#${f5})`}>
          <ellipse cx="18.5" cy="20.5" rx="7.5" ry="6.5" fill="#3186FF" />
        </g>
        <g filter={`url(#${f6})`}>
          <ellipse cx="21" cy="14" rx="4.5" ry="3.5" fill="#749BFF" />
        </g>
      </g>
      <defs>
        <filter id={f1} x="-14" y="-6" width="33" height="31" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="3.4" />
        </filter>
        <filter id={f2} x="-7" y="-11" width="30" height="27" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="3.1" />
        </filter>
        <filter id={f3} x="3" y="-9" width="31" height="29" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="3.4" />
        </filter>
        <filter id={f4} x="-8" y="4" width="37" height="32" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <filter id={f5} x="3" y="6" width="31" height="29" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <filter id={f6} x="10" y="4" width="22" height="20" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
      </defs>
    </svg>
  );
}

/* ============================================================================
   BESPOKE SCULPTED SUPPORTER LOGOS (60frames · Cite · Merit · SnapIcons)
   ============================================================================ */
function SixtyFramesMark({ className = "size-[21px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="5" width="12.5" height="14" rx="3.5" fill="currentColor" opacity="0.22" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.5 4.25C8.429 4.25 6.75 5.929 6.75 8V16C6.75 18.071 8.429 19.75 10.5 19.75H18.25C20.321 19.75 22 18.071 22 16V8C22 5.929 20.321 4.25 18.25 4.25H10.5ZM12.5 9.15L17.45 12L12.5 14.85V9.15Z"
        fill="currentColor"
      />
    </svg>
  );
}

function CiteMark({ className = "size-[21px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M10.2 5.2H6.4C4.522 5.2 3 6.722 3 8.6V12.6C3 14.146 4.254 15.4 5.8 15.4H7.15L5.4 18.8H8.35L10.45 14.65C10.75 14.06 10.9 13.41 10.9 12.74V5.9C10.9 5.513 10.587 5.2 10.2 5.2Z"
        fill="currentColor"
      />
      <path
        d="M20.3 5.2H16.5C14.622 5.2 13.1 6.722 13.1 8.6V12.6C13.1 14.146 14.354 15.4 15.9 15.4H17.25L15.5 18.8H18.45L20.55 14.65C20.85 14.06 21 13.41 21 12.74V5.9C21 5.513 20.687 5.2 20.3 5.2Z"
        fill="currentColor"
        opacity="0.42"
      />
    </svg>
  );
}

function MeritMark({ className = "size-[21px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M3.5 19V6.8C3.5 5.65 4.86 5.04 5.72 5.81L12 11.42L18.28 5.81C19.14 5.04 20.5 5.65 20.5 6.8V19H17.15V11.25L12 15.82L6.85 11.25V19H3.5Z"
        fill="currentColor"
      />
      <rect x="10.4" y="16.2" width="3.2" height="2.8" rx="0.9" fill="currentColor" opacity="0.4" />
    </svg>
  );
}

function SnapIconsMark({ className = "size-[21px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="3" width="8" height="8" rx="2.6" fill="currentColor" />
      <rect x="13" y="3" width="8" height="8" rx="4" fill="currentColor" opacity="0.38" />
      <rect x="3" y="13" width="8" height="8" rx="2.6" fill="currentColor" opacity="0.65" />
      <rect
        x="17"
        y="12.2"
        width="6.8"
        height="6.8"
        rx="1.8"
        transform="rotate(45 17 12.2)"
        fill="currentColor"
      />
    </svg>
  );
}

const SUPPORTERS = [
  {
    name: "60frames",
    mark: <SixtyFramesMark />,
    wordmark: (
      <span className="text-[15px] tracking-[-0.03em]">
        <span className="font-semibold tabular-nums">60</span>
        <span className="font-normal">frames</span>
      </span>
    ),
  },
  {
    name: "Cite",
    mark: <CiteMark />,
    wordmark: <span className="text-[15.5px] font-semibold tracking-[-0.035em]">Cite</span>,
  },
  {
    name: "Merit",
    mark: <MeritMark />,
    wordmark: <span className="text-[15px] font-medium tracking-[-0.025em]">Merit</span>,
  },
  {
    name: "SnapIcons",
    mark: <SnapIconsMark />,
    wordmark: <span className="text-[14.5px] font-medium tracking-[-0.024em]">SnapIcons</span>,
  },
] as const;

/* ============================================================================
   STACKED AGENT ICON GROUP (Cursor · Claude · Antigravity · Gemini)
   ============================================================================ */
type AgentKey = "cursor" | "claude" | "antigravity" | "gemini";

const AGENT_META: Record<AgentKey, { label: string; icon: (cls: string) => ReactNode }> = {
  cursor: { label: "Cursor", icon: (cls) => <CursorIcon className={cls} /> },
  claude: { label: "Claude", icon: (cls) => <ClaudeIcon className={cls} /> },
  antigravity: { label: "Antigravity", icon: (cls) => <AntigravityIcon className={cls} /> },
  gemini: { label: "Gemini", icon: (cls) => <GeminiIcon className={cls} /> },
};

function AgentIconStack({
  items,
  size = "md",
}: {
  items: AgentKey[];
  size?: "sm" | "md";
}) {
  const cardSize = size === "sm" ? "size-[26px] rounded-[7.5px]" : "size-[28px] rounded-[8px]";
  const iconSize = size === "sm" ? "size-[15px]" : "size-[16px]";

  return (
    <span className="group/stack inline-flex shrink-0 items-center -space-x-1.5 transition-[gap,margin] duration-200 hover:space-x-1">
      {items.map((key, idx) => {
        const agent = AGENT_META[key];
        return (
          <span
            key={key}
            title={agent.label}
            style={{ zIndex: items.length - idx }}
            className={`group/chip relative grid place-items-center bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.06),0_3px_8px_-3px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)] ring-1 ring-black/[0.08] transition-all duration-200 ease-out hover:z-20 hover:-translate-y-0.5 hover:ring-black/[0.14] dark:bg-[#1e1e23] dark:shadow-[0_2px_8px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.08)] dark:ring-white/[0.1] dark:hover:ring-white/[0.18] ${cardSize}`}
          >
            {agent.icon(iconSize)}
            <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[6px] bg-foreground px-1.5 py-0.5 text-[9.5px] font-medium text-background opacity-0 shadow-sm transition-all duration-150 group-hover/chip:-top-7.5 group-hover/chip:opacity-100">
              {agent.label}
            </span>
          </span>
        );
      })}
    </span>
  );
}

function ThinGridRule() {
  return (
    <div
      aria-hidden="true"
      className="h-px w-full bg-black/[0.045] dark:bg-white/[0.06]"
    />
  );
}

/* ============================================================================
   100VH HERO — Elevated Left Plane + Draggable Dotted Right Showcase
   ============================================================================ */
export function Hero() {
  const { setSpotlightOpen } = useStudio();
  const [pm, setPm] = useState<PkgManager>("npx");
  const [copied, setCopied] = useState(false);

  const cli = CLI_BY_PM[pm];
  const fullCmd = `${cli.runner} ${cli.args} ${cli.pkg}`;

  const metrics = [
    {
      value: REGISTRY_MANIFEST.length > 0 ? `${REGISTRY_MANIFEST.length}` : "5",
      label: REGISTRY_MANIFEST.length > 0 ? "Registry items" : "Asset pillars",
      icon: Layers,
      accent: "#2563eb",
    },
    {
      value: "120fps",
      label: "Spring physics",
      icon: Gauge,
      accent: "#10b981",
    },
    {
      value: "100%",
      label: "Owned TSX code",
      icon: Code2,
      accent: "#7c3aed",
    },
    {
      value: "CLI + MCP",
      label: "Direct install",
      icon: Terminal,
      accent: "#d97706",
    },
  ] as const;

  const copyCli = () => {
    void navigator.clipboard?.writeText(fullCmd);
    playSound("copy");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      id="hero"
      className="relative flex min-h-[calc(100svh-56px)] w-full flex-col justify-between overflow-x-clip border-b border-black/[0.05] bg-background lg:bg-[#f7f7f9]/70 dark:border-white/[0.06] dark:lg:bg-[#070709]"
    >
      <div className="grid w-full flex-1 grid-cols-1 lg:grid-cols-[555px_minmax(0,1fr)] xl:grid-cols-[595px_minmax(0,1fr)] 2xl:grid-cols-[640px_minmax(0,1fr)]">
        {/* LEFT COLUMN — Subtle Right-Side Curve on Desktop Division */}
        <div className="relative z-20 flex flex-col overflow-hidden bg-background lg:rounded-r-[20px] lg:border-r lg:border-black/[0.065] lg:shadow-[18px_0_44px_-14px_rgba(15,23,42,0.09),3px_0_10px_-3px_rgba(15,23,42,0.045)] dark:lg:border-white/[0.075] dark:lg:shadow-[22px_0_52px_-12px_rgba(0,0,0,0.75)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-6 z-10 hidden w-px bg-black/[0.045] sm:block dark:bg-white/[0.06]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-[24px_1fr]">
            <div className="hidden h-7 sm:block" />
            <div className="h-3 sm:h-7" />
          </div>
          <ThinGridRule />

          {/* Row 1: Announcement Cell */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-stretch sm:grid-cols-[24px_minmax(0,1fr)_auto]"
          >
            <div className="hidden sm:block" />
            <div className="flex min-w-0 items-center border-r border-black/[0.045] px-4 py-2.5 sm:px-6 dark:border-white/[0.06]">
              <button
                type="button"
                onClick={() => {
                  playSound("morph");
                  setSpotlightOpen(true);
                }}
                className="group inline-flex min-w-0 cursor-pointer items-center gap-2 text-left text-[11.5px] text-muted-foreground transition-colors hover:text-foreground sm:gap-2.5"
              >
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#2563eb]/10 px-2 py-[2px] text-[9.5px] font-semibold text-[#2563eb] ring-1 ring-[#2563eb]/20">
                  <span className="size-1.5 rounded-full bg-[#2563eb]" />
                  New
                </span>
                <span className="truncate">Shadcn Registry &amp; MCP ready</span>
                <span className="hidden sm:inline-flex">
                  <AgentIconStack items={["cursor", "claude", "antigravity"]} size="md" />
                </span>
                <ArrowUpRight className="size-3 shrink-0 opacity-60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound("tick");
                setSpotlightOpen(true);
              }}
              className="group flex shrink-0 cursor-pointer items-center gap-1.5 px-3.5 py-2.5 text-[11px] font-medium text-faint-foreground transition-colors hover:text-foreground sm:px-5"
            >
              <span className="rounded-[5px] bg-tile px-1.5 py-[1px] text-[10px] font-medium text-muted-foreground ring-1 ring-black/[0.05] transition-colors group-hover:text-foreground dark:ring-white/[0.08]">
                ⌘K
              </span>
              <span className="hidden sm:inline">Search</span>
            </button>
          </motion.div>
          <ThinGridRule />

          {/* Row 2: Headline & Subtitle */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.05, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-1 sm:grid-cols-[24px_1fr]"
          >
            <div className="hidden sm:block" />
            <div className="relative overflow-hidden px-4 py-7 sm:px-6 sm:py-11">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 right-0 h-[180px] w-[220px] sm:h-[210px] sm:w-[300px]"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1.5px 1.5px, rgba(37, 99, 235, 0.24) 1.15px, transparent 0)",
                  backgroundSize: "7px 7px",
                  maskImage:
                    "radial-gradient(ellipse 85% 85% at 100% 0%, black 0%, rgba(0,0,0,0.45) 45%, transparent 78%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 85% 85% at 100% 0%, black 0%, rgba(0,0,0,0.45) 45%, transparent 78%)",
                }}
              />

              <h1 className="relative z-10 max-w-[540px] text-balance text-[30px] font-medium leading-[1.08] tracking-[-0.034em] text-foreground sm:text-[44px] sm:leading-[1.06] xl:text-[48px]">
                Craft fluid interfaces{" "}
                <span className="text-muted-foreground/85">that fade with precision.</span>
              </h1>

              <p className="relative z-10 mt-3.5 max-w-[490px] text-balance text-[13px] font-normal leading-[1.62] text-muted-foreground sm:mt-4 sm:text-[14.5px] sm:leading-[1.64]">
                Apple-grade React components, branching AI workflows, and living product blocks —
                engineered with silky blur-fades, vapor dissolve, and micro-acoustics. Copy source
                straight in with shadcn CLI or MCP.
              </p>
            </div>
          </motion.div>
          <ThinGridRule />

          {/* Row 3: CTA Row */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-1 sm:grid-cols-[24px_auto_auto_minmax(0,1fr)]"
          >
            <div className="hidden sm:block" />
            <div className="grid grid-cols-2 gap-2.5 px-4 py-4 sm:hidden">
              <TactileButton withArrow href="/library" className="w-full justify-center">
                Explore Library
              </TactileButton>
              <TactileButton
                variant="secondary"
                withArrow
                href="/components"
                className="w-full justify-center"
              >
                Components
              </TactileButton>
            </div>

            <div className="hidden items-center justify-center border-r border-black/[0.045] px-5 py-4.5 sm:flex dark:border-white/[0.06]">
              <TactileButton withArrow href="/library">
                Explore Library
              </TactileButton>
            </div>

            <div className="hidden items-center justify-center border-r border-black/[0.045] px-5 py-4.5 sm:flex dark:border-white/[0.06]">
              <TactileButton variant="secondary" withArrow href="/components">
                Browse Components
              </TactileButton>
            </div>

            <div className="hidden flex-col justify-center px-5 py-3.5 sm:flex">
              <span className="text-[13px] font-medium leading-tight tracking-[-0.018em] text-foreground">
                Own the source
              </span>
              <span className="mt-0.5 text-[11.5px] font-normal leading-tight text-muted-foreground">
                React 19 · Tailwind v4 · MIT
              </span>
            </div>
          </motion.div>
          <ThinGridRule />

          {/* Row 4: Soft Dock CLI Composer */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.14, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-1 sm:grid-cols-[24px_1fr_auto_1fr]"
          >
            <div className="hidden sm:block" />
            <div className="hidden sm:block" />
            <div className="px-4 py-4 sm:border-x sm:border-black/[0.045] sm:px-6 sm:py-4.5 dark:sm:border-white/[0.06]">
              <div className="relative mx-auto w-full max-w-[418px] sm:mx-0 sm:w-[418px]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 -bottom-1.5 h-5 rounded-[16px] bg-black/[0.04] blur-[6px] dark:bg-black/60"
                />

                <div className="relative rounded-[18px] bg-[#f4f4f6] p-[4px] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_24px_-12px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-[0_16px_32px_-12px_rgba(0,0,0,0.75)] dark:ring-white/[0.07]">
                  <div
                    onClick={copyCli}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        copyCli();
                      }
                    }}
                    className="group flex cursor-pointer items-center justify-between gap-2 rounded-[14px] bg-surface px-3 py-2 shadow-[0_2px_6px_rgba(0,0,0,0.03),0_6px_16px_-8px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.05] transition-all duration-150 hover:ring-black/[0.09] active:scale-[0.996] dark:bg-[#1c1c1f] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] dark:ring-white/[0.08]"
                  >
                    <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-normal sm:gap-2 sm:text-[12px]">
                      <span className="select-none font-medium text-[#2563eb]">$</span>
                      <span className="truncate tracking-[-0.008em]">
                        <span className="text-muted-foreground">{cli.runner} </span>
                        <span className="text-foreground">{cli.args} </span>
                        <span className="text-[#2563eb] dark:text-[#60a5fa]">
                          {cli.pkg}
                        </span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        copyCli();
                      }}
                      className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#f4f4f6] px-2.5 text-[11px] font-medium text-foreground ring-1 ring-black/[0.06] transition-all hover:bg-[#ebebf0] active:scale-95 dark:bg-white/[0.08] dark:ring-white/[0.08] dark:hover:bg-white/[0.12]"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {copied ? (
                          <motion.span
                            key="copied"
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            transition={{ duration: 0.14 }}
                            className="inline-flex items-center gap-1 text-[#10b981]"
                          >
                            <Check className="size-3.5" strokeWidth={2.2} />
                            <span>Copied</span>
                          </motion.span>
                        ) : (
                          <motion.span
                            key="copy"
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            transition={{ duration: 0.14 }}
                            className="inline-flex items-center gap-1.5 text-muted-foreground group-hover:text-foreground"
                          >
                            <Copy className="size-3" strokeWidth={1.8} />
                            <span>Copy</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-1.5">
                    <LayoutGroup id="hero-pm-switch">
                      <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.035] p-0.5 dark:bg-white/[0.04]">
                        {(["npx", "pnpm", "bun"] as const).map((key) => {
                          const active = pm === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => {
                                setPm(key);
                                playSound("tick");
                              }}
                              className={`relative cursor-pointer rounded-[6px] px-2 py-[2px] text-[10.5px] font-medium transition-colors ${
                                active
                                  ? "text-foreground"
                                  : "text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="hero-pm-pill"
                                  transition={SPRING_SNAPPY}
                                  className="pointer-events-none absolute inset-0 rounded-[6px] bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.05] dark:bg-[#2a2a2e] dark:ring-white/[0.08]"
                                />
                              )}
                              <span className="relative z-10">{key}</span>
                            </button>
                          );
                        })}
                      </div>
                    </LayoutGroup>

                    <div className="inline-flex items-center gap-1.5 pr-0.5 text-[10.5px] text-faint-foreground sm:gap-2">
                      <span className="hidden sm:inline">Works with</span>
                      <AgentIconStack
                        items={["cursor", "claude", "antigravity", "gemini"]}
                        size="sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="hidden sm:block" />
          </motion.div>
          <ThinGridRule />

          {/* Row 5: Organized 4-Column Architectural Metrics */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-1 sm:grid-cols-[24px_repeat(4,minmax(0,1fr))]"
          >
            <div className="hidden sm:block" />
            <div className="grid grid-cols-2 sm:hidden">
              {metrics.map((metric, i) => {
                const Icon = metric.icon;
                return (
                  <div
                    key={metric.label}
                    className={`group/m flex flex-col items-start justify-center px-4 py-3.5 transition-colors hover:bg-black/[0.014] dark:hover:bg-white/[0.018] ${
                      i % 2 === 0 ? "border-r border-black/[0.045] dark:border-white/[0.06]" : ""
                    } ${i < 2 ? "border-b border-black/[0.045] dark:border-white/[0.06]" : ""}`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        style={{ color: metric.accent, backgroundColor: `${metric.accent}14` }}
                        className="grid size-4.5 shrink-0 place-items-center rounded-[5px]"
                      >
                        <Icon className="size-2.5" strokeWidth={2.1} />
                      </span>
                      <span className="text-[14.5px] font-medium leading-none tracking-[-0.025em] text-foreground tabular-nums">
                        {metric.value}
                      </span>
                    </div>
                    <span className="mt-1.5 text-[10.5px] leading-tight text-muted-foreground">
                      {metric.label}
                    </span>
                  </div>
                );
              })}
            </div>
            {metrics.map((metric, i) => {
              const Icon = metric.icon;
              return (
                <div
                  key={metric.label}
                  className={`group/m hidden flex-col items-start justify-center px-4 py-3.5 transition-colors hover:bg-black/[0.014] sm:flex dark:hover:bg-white/[0.018] ${
                    i < 3 ? "border-r border-black/[0.045] dark:border-white/[0.06]" : ""
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      style={{ color: metric.accent, backgroundColor: `${metric.accent}14` }}
                      className="grid size-4.5 shrink-0 place-items-center rounded-[5px] transition-transform duration-200 group-hover/m:scale-105"
                    >
                      <Icon className="size-2.5" strokeWidth={2.1} />
                    </span>
                    <span className="text-[15px] font-medium leading-none tracking-[-0.026em] text-foreground tabular-nums">
                      {metric.value}
                    </span>
                  </div>
                  <span className="mt-1.5 text-[10.5px] leading-tight text-muted-foreground">
                    {metric.label}
                  </span>
                </div>
              );
            })}
          </motion.div>
          <ThinGridRule />

          {/* Row 6: Separated, Organized Supported By Columns */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.24, ease: EASE_OUT_EXPO }}
            className="grid flex-1 grid-cols-1 sm:grid-cols-[24px_1fr]"
          >
            <div className="hidden sm:block" />
            <div className="flex flex-col">
              <div className="border-b border-black/[0.045] px-4 py-2.5 text-center text-[12.5px] font-medium tracking-[-0.015em] text-muted-foreground sm:px-5 sm:text-[13px] dark:border-white/[0.06]">
                Supported by
              </div>

              <div className="grid flex-1 grid-cols-2 sm:grid-cols-4">
                {SUPPORTERS.map((partner, idx) => (
                  <div
                    key={partner.name}
                    className={`group/sup flex items-center justify-center gap-2 px-3 py-3.5 text-foreground/60 transition-colors duration-200 hover:bg-black/[0.012] hover:text-foreground sm:py-4 dark:hover:bg-white/[0.016] ${
                      idx % 2 === 0
                        ? "border-r border-black/[0.045] dark:border-white/[0.06]"
                        : ""
                    } ${
                      idx < 2
                        ? "border-b border-black/[0.045] sm:border-b-0 dark:border-white/[0.06]"
                        : ""
                    } ${
                      idx < 3
                        ? "sm:border-r sm:border-black/[0.045] dark:sm:border-white/[0.06]"
                        : ""
                    }`}
                  >
                    <span className="shrink-0 opacity-85 transition-opacity duration-200 group-hover/sup:opacity-100">
                      {partner.mark}
                    </span>
                    {partner.wordmark}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* RIGHT COLUMN — Compact Upward Auto-Scrolling Real-Component Bento Wall */}
        <HeroSteppedTrail />
      </div>
    </section>
  );
}
