"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Copy,
  Globe2,
  Layers,
  ShieldCheck,
  Terminal,
  Users,
} from "lucide-react";
import { DitherTopAura } from "@/components/ui/DitherTopAura";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import {
  DEPLOYMENT_PROFILES,
  getMonogram,
  OWNER_AVATAR,
  OWNER_NAME,
  REGIONS,
  SILK_EASE,
  slugifyWorkspace,
  STACK_CHOICES,
} from "./constants";
import type {
  DeploymentProfileId,
  RegionId,
  SurfacePreset,
  TeamInvite,
} from "./types";

interface LivePreviewPaneProps {
  workspaceName: string;
  regionId: RegionId;
  profileId: DeploymentProfileId;
  surfacePreset: SurfacePreset;
  accentHex: string;
  auraStamp: number;
  selectedStackIds: string[];
  team: TeamInvite[];
  readinessPct: number;
  isProvisioned: boolean;
  soundEnabled: boolean;
  interactive: boolean;
}

const READINESS_SEGMENTS = 24;

export function LivePreviewPane({
  workspaceName,
  regionId,
  profileId,
  surfacePreset,
  accentHex,
  auraStamp,
  selectedStackIds,
  team,
  readinessPct,
  isProvisioned,
  soundEnabled,
  interactive,
}: LivePreviewPaneProps) {
  const [copiedCli, setCopiedCli] = useState(false);

  const region = REGIONS.find((r) => r.id === regionId) ?? REGIONS[0];
  const profile =
    DEPLOYMENT_PROFILES.find((p) => p.id === profileId) ??
    DEPLOYMENT_PROFILES[1];
  const slug = slugifyWorkspace(workspaceName);
  const monogram = getMonogram(workspaceName);
  const stackItems = STACK_CHOICES.filter((s) => selectedStackIds.includes(s.id));
  const previewDark = surfacePreset === "dark";

  const filledSegments = Math.max(
    2,
    Math.min(
      READINESS_SEGMENTS,
      Math.round((readinessPct / 100) * READINESS_SEGMENTS)
    )
  );
  const meterColor = isProvisioned ? "#10b981" : accentHex;
  const cliCommand = `npx shadcn@latest init @fade/${slug} --region ${region.flag}`;

  const handleCopyCli = () => {
    if (!interactive) return;
    if (soundEnabled) playSound("copy");
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(cliCommand).catch(() => {});
    }
    setCopiedCli(true);
    window.setTimeout(() => setCopiedCli(false), 1600);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[14px] bg-[#e5e7ee]/90 p-[3.5px] dark:bg-[#14141a]">
      {/* Floating Inner Live Workspace Shell (Responds live to Light / Matte Dark preset!) */}
      <div
        className={cn(
          "relative flex min-h-0 flex-1 flex-col justify-between overflow-hidden rounded-[11px] p-3 transition-colors duration-300",
          previewDark
            ? "bg-[#16161d] text-[#f3f4f7] shadow-none"
            : "bg-white text-[#141416] shadow-[0_2px_9px_-4px_rgba(15,23,42,0.09),0_1px_2px_rgba(15,23,42,0.04)]"
        )}
      >
        {/* Zero beam initially — blended lighter wash + bouncing dithered micro-pixels ONLY on toggle! */}
        <DitherTopAura
          stamp={auraStamp}
          accentColor={accentHex}
          roundedClassName="rounded-[11px]"
        />

        {/* 1. Mini App Window Chrome Bar */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <span
                className={cn(
                  "size-2 rounded-full",
                  previewDark ? "bg-white/[0.14]" : "bg-black/[0.12]"
                )}
              />
              <span
                className={cn(
                  "size-2 rounded-full",
                  previewDark ? "bg-white/[0.14]" : "bg-black/[0.12]"
                )}
              />
              <span
                className={cn(
                  "size-2 rounded-full",
                  previewDark ? "bg-white/[0.14]" : "bg-black/[0.12]"
                )}
              />
            </div>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1.5px] text-[9.5px] font-medium",
                previewDark
                  ? "bg-white/[0.06] text-white/70"
                  : "bg-black/[0.045] text-black/60"
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  isProvisioned ? "bg-emerald-500" : "bg-amber-500"
                )}
              />
              <span>{isProvisioned ? "Live" : "Preview"}</span>
            </span>
          </div>

          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-[5.5px] px-1.5 py-[2px] text-[9.5px] font-medium tabular-nums",
              previewDark
                ? "bg-[#22222d] text-white/75"
                : "bg-[#f3f4f7] text-black/65"
            )}
          >
            <Globe2 className="size-2.5 opacity-75" strokeWidth={1.8} />
            <span>{region.label}</span>
            <span className="text-emerald-500">{region.latency}</span>
          </span>
        </div>

        {/* 2. Workspace Identity Card */}
        <div
          className={cn(
            "relative z-10 mt-2.5 flex items-center gap-2.5 rounded-[10px] p-2.5 transition-colors",
            previewDark ? "bg-[#1f1f29]" : "bg-[#f6f7fa]"
          )}
        >
          <motion.div
            layout
            style={{
              background: `linear-gradient(145deg, color-mix(in srgb, ${accentHex} 82%, white), ${accentHex})`,
              boxShadow: `0 6px 14px -6px color-mix(in srgb, ${accentHex} 55%, transparent)`,
            }}
            className="grid size-9.5 shrink-0 place-items-center rounded-[9px] text-[12.5px] font-medium tracking-[-0.02em] text-white"
          >
            {monogram}
          </motion.div>

          <div className="min-w-0 flex-1 leading-[1.25]">
            <div className="flex items-center gap-1.5">
              <h4 className="truncate text-[13px] font-medium tracking-[-0.02em]">
                {workspaceName.trim() || "Untitled Workspace"}
              </h4>
            </div>
            <p
              className={cn(
                "mt-0.5 truncate text-[9.5px] tabular-nums",
                previewDark ? "text-white/55" : "text-black/55"
              )}
            >
              fadeui.app/
              <span className={previewDark ? "text-white/85" : "text-black/80"}>
                {slug}
              </span>
            </p>
          </div>

          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-[5.5px] px-1.5 py-[2px] text-[9px] font-medium",
              isProvisioned
                ? "bg-emerald-500/15 text-emerald-500"
                : previewDark
                  ? "bg-white/[0.07] text-white/75"
                  : "bg-white text-black/70 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
            )}
          >
            <ShieldCheck className="size-2.5" strokeWidth={2} />
            <span>{isProvisioned ? "Ready" : profile.badge}</span>
          </span>
        </div>

        {/* 3. Live Deployment Spec Micro-Grid (Fills Visual Architecture Purposefully!) */}
        <div className="relative z-10 mt-2 grid grid-cols-3 gap-1.5 tabular-nums">
          {[
            { label: "Edge PoPs", value: `${profile.pops}`, sub: "Anycast" },
            { label: "Cold Start", value: "0ms", sub: "Pre-warmed" },
            {
              label: "Seat Cap",
              value: `${team.length + 1}/${profile.seatCap}`,
              sub: profile.label.split(" ")[0],
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={cn(
                "rounded-[8.5px] px-2 py-1.5 transition-colors",
                previewDark ? "bg-[#1d1d26]" : "bg-[#f6f7fa]"
              )}
            >
              <span
                className={cn(
                  "block text-[8.5px]",
                  previewDark ? "text-white/50" : "text-black/50"
                )}
              >
                {stat.label}
              </span>
              <span className="mt-0.5 block text-[12.5px] font-medium leading-[1.15] tracking-[-0.02em]">
                {stat.value}
              </span>
              <span
                className={cn(
                  "block text-[8.5px]",
                  previewDark ? "text-white/45" : "text-black/45"
                )}
              >
                {stat.sub}
              </span>
            </div>
          ))}
        </div>

        {/* 4. Precision 24-Segment Readiness Telemetry Meter */}
        <div
          className={cn(
            "relative z-10 mt-2 rounded-[9px] px-2.5 py-2 transition-colors",
            previewDark ? "bg-[#1d1d26]" : "bg-[#f6f7fa]"
          )}
        >
          <div className="mb-1.5 flex items-center justify-between text-[9.5px] tabular-nums">
            <span
              className={cn(
                "font-medium",
                previewDark ? "text-white/65" : "text-black/60"
              )}
            >
              Environment readiness
            </span>
            <span className="font-medium">{readinessPct}%</span>
          </div>

          <div
            className={cn(
              "grid h-[12px] grid-cols-[repeat(24,minmax(0,1fr))] gap-[2px] rounded-[4.5px] p-[2px]",
              previewDark ? "bg-[#111117]" : "bg-[#e7e9ef]"
            )}
          >
            {Array.from({ length: READINESS_SEGMENTS }).map((_, i) => {
              const active = i < filledSegments;
              const isFrontier = i === filledSegments - 1;
              const ratio =
                filledSegments > 1 ? i / (filledSegments - 1) : 1;

              return (
                <motion.span
                  key={i}
                  initial={false}
                  animate={{
                    opacity: active ? 0.4 + ratio * 0.6 : 1,
                    scaleY: active ? 1 : 0.72,
                  }}
                  transition={{
                    duration: 0.22,
                    delay: active ? i * 0.008 : 0,
                    ease: SILK_EASE,
                  }}
                  style={
                    active
                      ? {
                          backgroundColor: isFrontier
                            ? `color-mix(in srgb, ${meterColor} 88%, #071333)`
                            : meterColor,
                          boxShadow: isFrontier
                            ? `0 0 6px color-mix(in srgb, ${meterColor} 60%, transparent)`
                            : undefined,
                        }
                      : undefined
                  }
                  className={cn(
                    "h-full w-full origin-bottom rounded-[1.5px]",
                    !active &&
                      (previewDark ? "bg-white/[0.06]" : "bg-black/[0.06]")
                  )}
                />
              );
            })}
          </div>
        </div>

        {/* 5. Configured Runtime Stack Strip */}
        <div className="relative z-10 mt-2">
          <div className="mb-1 flex items-center justify-between text-[9.5px]">
            <span
              className={cn(
                "inline-flex items-center gap-1 font-medium",
                previewDark ? "text-white/60" : "text-black/55"
              )}
            >
              <Layers className="size-2.5 opacity-75" strokeWidth={1.85} />
              <span>Runtime stack</span>
            </span>
            <span
              className={cn(
                "text-[9px] tabular-nums",
                previewDark ? "text-white/45" : "text-black/45"
              )}
            >
              {stackItems.length} modules
            </span>
          </div>
          <div className="flex min-h-[44px] flex-wrap content-start gap-1">
            <AnimatePresence initial={false}>
              {stackItems.map((item) => (
                <motion.span
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9, filter: "blur(2px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 0.9, filter: "blur(2px)" }}
                  transition={{ duration: 0.18, ease: SILK_EASE }}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-[5.5px] px-1.5 py-[2px] text-[9.5px] font-medium",
                    previewDark
                      ? "bg-[#232330] text-white/85"
                      : "bg-[#f3f4f7] text-black/80"
                  )}
                >
                  <span
                    style={{ backgroundColor: accentHex }}
                    className="size-1 rounded-full"
                  />
                  <span>{item.label}</span>
                </motion.span>
              ))}
            </AnimatePresence>
            {stackItems.length === 0 && (
              <span
                className={cn(
                  "text-[9.5px]",
                  previewDark ? "text-white/45" : "text-black/45"
                )}
              >
                Pick at least one stack module
              </span>
            )}
          </div>
        </div>

        {/* 6. Team Roster Footer Strip */}
        <div
          className={cn(
            "relative z-10 mt-2 flex items-center justify-between rounded-[8.5px] px-2.5 py-1.5 transition-colors",
            previewDark ? "bg-[#1d1d26]" : "bg-[#f6f7fa]"
          )}
        >
          <div
            className={cn(
              "flex items-center gap-1.5 text-[9.5px]",
              previewDark ? "text-white/60" : "text-black/55"
            )}
          >
            <Users className="size-3 opacity-75" strokeWidth={1.8} />
            <span
              className={cn(
                "font-medium tabular-nums",
                previewDark ? "text-white" : "text-black"
              )}
            >
              {team.length + 1}
            </span>
            <span>collaborators invited</span>
          </div>

          <div className="flex items-center -space-x-1.5">
            <img
              src={OWNER_AVATAR}
              alt={OWNER_NAME}
              title={`${OWNER_NAME} (Owner)`}
              className={cn(
                "size-5.5 rounded-full object-cover ring-[1.5px]",
                previewDark ? "ring-[#1d1d26]" : "ring-[#f6f7fa]"
              )}
            />
            <AnimatePresence initial={false}>
              {team.slice(0, 4).map((member) => (
                <motion.span
                  key={member.id}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.18, ease: SILK_EASE }}
                  title={`${member.name} (${member.role})`}
                  style={{
                    backgroundColor: previewDark
                      ? `color-mix(in srgb, ${member.tint} 24%, #1d1d26)`
                      : `color-mix(in srgb, ${member.tint} 16%, #ffffff)`,
                    color: member.tint,
                  }}
                  className={cn(
                    "grid size-5 place-items-center rounded-full text-[8px] font-semibold ring-[1.5px]",
                    previewDark ? "ring-[#1d1d26]" : "ring-[#f6f7fa]"
                  )}
                >
                  {member.initials}
                </motion.span>
              ))}
            </AnimatePresence>
            {team.length > 4 && (
              <span
                className={cn(
                  "grid size-5 place-items-center rounded-full text-[8px] font-medium tabular-nums ring-[1.5px]",
                  previewDark
                    ? "bg-[#2a2a38] text-white ring-[#1d1d26]"
                    : "bg-[#e5e7ee] text-black ring-[#f6f7fa]"
                )}
              >
                +{team.length - 4}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Recessed Outer Bezel Footer Well — Live CLI Snippet + Copy */}
      <div className="flex shrink-0 items-center justify-between gap-2 px-2.5 pt-[6px] pb-[4px]">
        <div className="flex min-w-0 items-center gap-1.5 text-[9.5px] text-muted-foreground">
          <Terminal className="size-3 shrink-0 opacity-70" strokeWidth={1.85} />
          <span className="truncate font-medium text-foreground/80">
            {cliCommand}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopyCli}
          className="inline-flex h-5.5 shrink-0 cursor-pointer items-center gap-1 rounded-[5.5px] bg-white/90 px-2 text-[9.5px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:bg-white dark:bg-[#22222d] dark:shadow-none dark:hover:bg-[#2b2b38]"
        >
          {copiedCli ? (
            <>
              <Check
                className="size-2.5 text-emerald-600 dark:text-emerald-400"
                strokeWidth={2.4}
              />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="size-2.5 opacity-70" strokeWidth={1.85} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
