"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { CurvatureBeam } from "@/components/ui/CurvatureBeam";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface AgentNodeFlowProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

type RouteTarget = "vercel" | "supabase";

function NodeBrandIcon({ id }: { id: "github" | "claude" | "vercel" | "supabase" }) {
  const uid = useId().replace(/:/g, "");

  return (
    <span className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-[#f4f4f6] ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0">
      {id === "github" ? (
        <svg viewBox="0 0 24 24" className="size-3.5 fill-foreground" aria-hidden="true">
          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.69 1.24 3.34.95.1-.74.4-1.24.73-1.53-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.98 10.98 0 015.76 0c2.19-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.68.8.56A11.51 11.51 0 0023.5 12C23.5 5.65 18.35.5 12 .5z" />
        </svg>
      ) : id === "claude" ? (
        <svg viewBox="0 0 24 24" fill="none" className="size-3.5" aria-hidden="true">
          <path
            d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"
            fill="#D97757"
          />
        </svg>
      ) : id === "vercel" ? (
        <svg viewBox="0 0 24 24" className="size-3 fill-foreground" aria-hidden="true">
          <path d="M12 3.2L22 20.5H2L12 3.2Z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" aria-hidden="true">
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
      )}
    </span>
  );
}

export default function AgentNodeFlow({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: AgentNodeFlowProps) {
  const uid = useId().replace(/:/g, "");
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [route, setRoute] = useState<RouteTarget>("vercel");

  const selectRoute = (next: RouteTarget) => {
    if (!interactive || next === route) return;
    setRoute(next);
    if (soundEnabled) playSound("tick");
  };

  const toggleRoute = () => {
    if (!interactive) return;
    setRoute((r) => (r === "vercel" ? "supabase" : "vercel"));
    if (soundEnabled) playSound("tick");
  };

  // Clean horizontal-to-curved routing geometry with exact flush port docking (1px overlap prevents subpixel gaps)
  const inputPath = "M 0 100 L 19 100";
  const trunkPath = "M 105 100 L 137 100";
  const topBranchPath = "M 207 100 C 234 100, 232 48, 259 48";
  const bottomBranchPath = "M 207 100 C 234 100, 232 152, 259 152";
  const topExitPath = "M 365 48 L 388 48";
  const bottomExitPath = "M 365 152 L 388 152";

  const activeBranchPath = route === "vercel" ? topBranchPath : bottomBranchPath;

  return (
    /* FRAMELESS SPATIAL WORKFLOW GRAPH WITH CURVATURE-AWARE TAPERED COMET BEAMS */
    <div
      className={cn(
        "relative mx-auto h-[200px] w-[388px] max-w-full font-sans select-none",
        className
      )}
    >
      {/* RADIAL-FADED ARCHITECTURAL DOT GRID (ZERO OUTER BOX) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 text-black/[0.1] dark:text-white/[0.1]"
        style={{
          backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1px)",
          backgroundSize: "14px 14px",
          maskImage:
            "radial-gradient(ellipse 76% 74% at 50% 50%, #000 32%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 76% 74% at 50% 50%, #000 32%, transparent 100%)",
        }}
      />

      {/* SVG WORKFLOW PIPES + CURVATURE-AWARE TAPERED COMET BEAMS */}
      <svg
        viewBox="0 0 388 200"
        className="pointer-events-none absolute inset-0 h-full w-full"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-fade-x`} x1="0" y1="0" x2="388" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="white" stopOpacity="0" />
            <stop offset="8%" stopColor="white" stopOpacity="1" />
            <stop offset="92%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id={`${uid}-edge-mask`}>
            <rect x="0" y="0" width="388" height="200" fill={`url(#${uid}-fade-x)`} />
          </mask>
        </defs>

        <g mask={`url(#${uid}-edge-mask)`}>
          {/* Trailing edge stubs */}
          <path d={inputPath} className="stroke-black/[0.13] dark:stroke-white/[0.13]" strokeWidth={1.25} />
          <path d={topExitPath} className="stroke-black/[0.13] dark:stroke-white/[0.13]" strokeWidth={1.25} />
          <path d={bottomExitPath} className="stroke-black/[0.13] dark:stroke-white/[0.13]" strokeWidth={1.25} />

          {/* Main trunk rail */}
          <path
            d={trunkPath}
            className="stroke-black/[0.16] dark:stroke-white/[0.16]"
            strokeWidth={1.35}
          />

          {/* Top branch rail (solid when active, subtle dashed when standby) */}
          <path
            d={topBranchPath}
            stroke={route === "vercel" ? primaryColor : undefined}
            strokeOpacity={route === "vercel" ? 0.36 : undefined}
            strokeDasharray={route === "vercel" ? undefined : "3 3"}
            className={cn(
              "transition-all duration-200",
              route !== "vercel" && "stroke-black/[0.13] dark:stroke-white/[0.13]"
            )}
            strokeWidth={1.35}
          />

          {/* Bottom branch rail (solid when active, subtle dashed when standby) */}
          <path
            d={bottomBranchPath}
            stroke={route === "supabase" ? primaryColor : undefined}
            strokeOpacity={route === "supabase" ? 0.36 : undefined}
            strokeDasharray={route === "supabase" ? undefined : "3 3"}
            className={cn(
              "transition-all duration-200",
              route !== "supabase" && "stroke-black/[0.13] dark:stroke-white/[0.13]"
            )}
            strokeWidth={1.35}
          />

          {/* Curvature-aware razor-sharp tapered comet beams (same engine as Fade UI Workflows) */}
          <CurvatureBeam
            d={trunkPath}
            color={primaryColor}
            duration={0.62}
            delay={0}
            repeatDelay={1.68}
            tailLength={22}
            emphasized
          />
          <CurvatureBeam
            key={route}
            d={activeBranchPath}
            color={primaryColor}
            duration={1.15}
            delay={0.56}
            repeatDelay={1.15}
            curveSlowdown={18}
            tailLength={36}
            emphasized
          />

          {/* Clean micro port docking sockets */}
          <circle cx="106" cy="100" r="2.1" className="fill-white stroke-black/20 dark:fill-[#141416] dark:stroke-white/25" strokeWidth="1" />
          <circle cx="136" cy="100" r="2.1" className="fill-white stroke-black/20 dark:fill-[#141416] dark:stroke-white/25" strokeWidth="1" />
          <circle cx="208" cy="100" r="2.2" fill={primaryColor} />
          <circle
            cx="258"
            cy="48"
            r="2.1"
            fill={route === "vercel" ? primaryColor : undefined}
            className={route !== "vercel" ? "fill-white stroke-black/20 dark:fill-[#141416] dark:stroke-white/25" : undefined}
            strokeWidth={route === "vercel" ? 0 : 1}
          />
          <circle
            cx="258"
            cy="152"
            r="2.1"
            fill={route === "supabase" ? primaryColor : undefined}
            className={route !== "supabase" ? "fill-white stroke-black/20 dark:fill-[#141416] dark:stroke-white/25" : undefined}
            strokeWidth={route === "supabase" ? 0 : 1}
          />
        </g>
      </svg>

      {/* NODE 1 (LEFT): GITHUB TRIGGER PILL */}
      <div className="absolute top-1/2 left-[18px] z-10 flex w-[88px] -translate-y-1/2 items-center gap-2 rounded-[11px] bg-white py-1.5 pr-2 pl-1.5 shadow-[0_8px_20px_-10px_rgba(15,23,42,0.14),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-none dark:ring-0">
        <NodeBrandIcon id="github" />
        <div className="min-w-0 leading-tight">
          <div className="truncate text-[10.5px] font-medium text-foreground">Push</div>
          <div className="truncate text-[9px] text-muted-foreground">main</div>
        </div>
      </div>

      {/* NODE 2 (CENTER): CLICKABLE AI ROUTER HUB */}
      <motion.button
        type="button"
        onClick={toggleRoute}
        whileTap={interactive ? { scale: 0.96 } : undefined}
        className={cn(
          "absolute top-1/2 left-[136px] z-10 flex w-[72px] -translate-y-1/2 flex-col items-center gap-1 rounded-[12px] bg-white px-2 py-2 text-center shadow-[0_12px_26px_-12px_rgba(15,23,42,0.18),0_1px_3px_rgba(15,23,42,0.05)] ring-1 ring-black/[0.07] dark:bg-[#141416] dark:shadow-none dark:ring-0",
          interactive ? "cursor-pointer" : "cursor-default"
        )}
      >
        <NodeBrandIcon id="claude" />
        <div className="leading-tight">
          <div className="text-[10px] font-medium text-foreground">Router</div>
        </div>
      </motion.button>

      {/* NODE 3A (TOP RIGHT): VERCEL DEPLOY BRANCH */}
      <motion.button
        type="button"
        onClick={() => selectRoute("vercel")}
        animate={{ opacity: route === "vercel" ? 1 : 0.56 }}
        transition={{ duration: 0.2 }}
        className={cn(
          "absolute top-[48px] left-[258px] z-10 flex w-[108px] -translate-y-1/2 items-center justify-between gap-1.5 rounded-[10px] bg-white py-1.5 pr-2.5 pl-1.5 text-left shadow-[0_8px_20px_-10px_rgba(15,23,42,0.14),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-none dark:ring-0",
          interactive ? "cursor-pointer" : "cursor-default"
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <NodeBrandIcon id="vercel" />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[10.5px] font-medium text-foreground">Deploy</div>
            <div className="truncate text-[9px] text-muted-foreground">Vercel</div>
          </div>
        </div>
        <span
          className={cn(
            "size-1.5 shrink-0 rounded-full transition-colors",
            route === "vercel" ? "bg-emerald-500" : "bg-black/15 dark:bg-white/15"
          )}
        />
      </motion.button>

      {/* NODE 3B (BOTTOM RIGHT): SUPABASE SYNC BRANCH */}
      <motion.button
        type="button"
        onClick={() => selectRoute("supabase")}
        animate={{ opacity: route === "supabase" ? 1 : 0.56 }}
        transition={{ duration: 0.2 }}
        className={cn(
          "absolute top-[152px] left-[258px] z-10 flex w-[108px] -translate-y-1/2 items-center justify-between gap-1.5 rounded-[10px] bg-white py-1.5 pr-2.5 pl-1.5 text-left shadow-[0_8px_20px_-10px_rgba(15,23,42,0.14),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-none dark:ring-0",
          interactive ? "cursor-pointer" : "cursor-default"
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <NodeBrandIcon id="supabase" />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[10.5px] font-medium text-foreground">Migrate</div>
            <div className="truncate text-[9px] text-muted-foreground">Supabase</div>
          </div>
        </div>
        <span
          className={cn(
            "size-1.5 shrink-0 rounded-full transition-colors",
            route === "supabase" ? "bg-emerald-500" : "bg-black/15 dark:bg-white/15"
          )}
        />
      </motion.button>
    </div>
  );
}
