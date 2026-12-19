"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, MapPin, Plus } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface HoverMemberProfile {
  id: string;
  name: string;
  handle: string;
  role: string;
  location: string;
  bio: string;
  projects: number;
  followers: string;
  avatar?: string;
  initials: string;
  tone: string;
  website: string;
  verified?: boolean;
}

export interface HoverProfileCardProps {
  profiles?: HoverMemberProfile[];
  /** Initially revealed profile ID so the hover card is inspectable on load */
  defaultOpenId?: string | null;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_PROFILES: HoverMemberProfile[] = [
  {
    id: "vikas",
    name: "Vikas",
    handle: "@vikass",
    role: "Founder · Fade UI",
    location: "India",
    bio: "Building tactile interfaces, WebGL shaders, and minimal design systems crafted for real shipping.",
    projects: 48,
    followers: "18.4k",
    avatar: "https://www.vikass.me/images/vikas-portrait.webp",
    initials: "VY",
    tone: "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900",
    website: "vikass.me",
    verified: true,
  },
  {
    id: "maya",
    name: "Maya Lin",
    handle: "@mayalin",
    role: "Design Director",
    location: "Tokyo",
    bio: "Exploring quiet editorial grids, optical type scales, and tactile motion for everyday tools.",
    projects: 34,
    followers: "14.2k",
    initials: "ML",
    tone: "bg-sky-500 text-white",
    website: "mayalin.design",
    verified: true,
  },
  {
    id: "claire",
    name: "Claire Moreau",
    handle: "@clairem",
    role: "Art Direction",
    location: "Paris",
    bio: "Minimal studio photography, physical packaging systems, and warm neutral palettes.",
    projects: 41,
    followers: "21.6k",
    initials: "CM",
    tone: "bg-emerald-600 text-white",
    website: "claire.studio",
  },
];

function VerifiedGlyph() {
  return (
    <svg
      viewBox="0 0 22 22"
      className="size-[15px] shrink-0 text-[#1d9bf0]"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z" />
    </svg>
  );
}

function XGlyph() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-3"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12.6 1.5h2.25L9.93 7.12 15.72 14.5h-4.53L7.64 9.86 3.58 14.5H1.32l5.26-6.01L1.03 1.5h4.65l3.2 4.24L12.6 1.5zm-.79 11.68h1.25L4.97 2.75H3.63l8.18 10.43z" />
    </svg>
  );
}

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export function HoverProfileCard({
  profiles = DEFAULT_PROFILES,
  defaultOpenId = "vikas",
  soundEnabled = true,
  compact = false,
  className,
}: HoverProfileCardProps) {
  const prefersReduced = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(defaultOpenId);
  const [following, setFollowing] = useState<Record<string, boolean>>({
    vikas: true,
  });

  const closeTimerRef = useRef<number | null>(null);

  const openProfile = (id: string) => {
    if (compact) return;
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (openId !== id && soundEnabled) playSound("tick");
    setOpenId(id);
  };

  const scheduleClose = () => {
    if (compact) return;
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setOpenId(null), 240);
  };

  const activeIdx = profiles.findIndex((p) => p.id === openId);
  const activeProfile = activeIdx >= 0 ? profiles[activeIdx] : null;
  // Subtle horizontal glide under whichever pill is hovered (-18px, 0, +18px)
  const glideX =
    activeIdx >= 0 && profiles.length > 1
      ? (activeIdx - (profiles.length - 1) / 2) * 18
      : 0;

  return (
    <div
      className={cn(
        "relative mx-auto flex w-full flex-col items-center font-sans select-none",
        compact ? "max-w-[356px]" : "min-h-[278px] max-w-[440px]",
        className
      )}
    >
      {/* Borderless iOS Frosted Glass Mention Triggers */}
      <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full bg-[rgba(226,228,234,0.68)] p-1 backdrop-blur-[64px] backdrop-saturate-[1.6] dark:bg-[#181822]">
        {profiles.map((p) => {
          const isOpen = openId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onMouseEnter={() => openProfile(p.id)}
              onMouseLeave={scheduleClose}
              onFocus={() => openProfile(p.id)}
              onClick={() => openProfile(p.id)}
              className={cn(
                "relative inline-flex h-8 items-center gap-2 rounded-full pl-1.5 pr-3 text-[12px] font-medium transition-colors",
                !compact && "cursor-pointer",
                isOpen
                  ? "text-zinc-950 dark:text-white"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              )}
            >
              {isOpen && (
                <motion.span
                  layoutId="ios-hover-trigger-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-white dark:bg-[#292938]"
                />
              )}
              <span
                className={cn(
                  "relative z-10 grid size-5 shrink-0 place-items-center overflow-hidden rounded-full text-[9px] font-semibold",
                  !p.avatar && p.tone
                )}
              >
                {p.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.avatar}
                    alt={p.name}
                    draggable={false}
                    className="size-full object-cover"
                  />
                ) : (
                  p.initials
                )}
              </span>
              <span className="relative z-10">{p.name}</span>
            </button>
          );
        })}
      </div>

      {/* Persistent Gliding Borderless iOS Frosted Glass Preview Card */}
      <div
        onMouseEnter={() => {
          if (closeTimerRef.current) {
            window.clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
          }
        }}
        onMouseLeave={scheduleClose}
        className="mt-3.5 w-full max-w-[348px]"
      >
        <AnimatePresence initial={false}>
          {activeProfile && (
            <motion.div
              key="ios-profile-shell"
              initial={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 8, scale: 0.96, filter: "blur(5px)" }
              }
              animate={{
                opacity: 1,
                y: 0,
                x: prefersReduced ? 0 : glideX,
                scale: 1,
                filter: "blur(0px)",
              }}
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 6, scale: 0.96, filter: "blur(4px)" }
              }
              transition={{
                x: { type: "spring", stiffness: 280, damping: 28 },
                duration: 0.22,
                ease: SILK_EASE,
              }}
              className="overflow-hidden rounded-[24px] bg-[rgba(226,228,234,0.74)] p-4 backdrop-blur-[76px] backdrop-saturate-[1.65] dark:bg-[#17171f]"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={activeProfile.id}
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, filter: "blur(3px)" }
                  }
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, filter: "blur(3px)" }
                  }
                  transition={{ duration: 0.16, ease: SILK_EASE }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "grid size-11 shrink-0 place-items-center overflow-hidden rounded-[14px] text-[13px] font-semibold",
                          !activeProfile.avatar && activeProfile.tone
                        )}
                      >
                        {activeProfile.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={activeProfile.avatar}
                            alt={activeProfile.name}
                            draggable={false}
                            className="size-full object-cover"
                          />
                        ) : (
                          activeProfile.initials
                        )}
                      </span>
                      <div>
                        <div className="flex items-center gap-1 text-[14px] font-semibold tracking-[-0.016em] text-zinc-900 dark:text-zinc-100">
                          <span>{activeProfile.name}</span>
                          {activeProfile.verified && <VerifiedGlyph />}
                        </div>
                        <div className="text-[11.5px] font-normal text-zinc-500 dark:text-zinc-400">
                          {activeProfile.role} · {activeProfile.handle}
                        </div>
                      </div>
                    </div>

                    {!compact && (
                      <button
                        type="button"
                        onClick={() => {
                          setFollowing((prev) => ({
                            ...prev,
                            [activeProfile.id]: !prev[activeProfile.id],
                          }));
                          if (soundEnabled) playSound("copy");
                        }}
                        className={cn(
                          "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-3 text-[11px] font-medium transition-all active:scale-[0.97]",
                          following[activeProfile.id]
                            ? "bg-white/85 text-zinc-800 hover:bg-white dark:bg-[#262635] dark:text-zinc-100"
                            : "bg-[#16161c] text-white hover:opacity-90 dark:bg-white dark:text-[#111114]"
                        )}
                      >
                        {following[activeProfile.id] ? (
                          <>
                            <Check className="size-3" strokeWidth={2.4} />
                            <span>Following</span>
                          </>
                        ) : (
                          <>
                            <Plus className="size-3" strokeWidth={2.4} />
                            <span>Follow</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <p className="mt-3 text-[12px] leading-[1.6] font-normal text-zinc-600 dark:text-zinc-300">
                    {activeProfile.bio}
                  </p>

                  {/* Soft Frosted Bottom Telemetry Pill */}
                  <div className="mt-3.5 flex items-center justify-between rounded-[14px] bg-white/62 px-3 py-2 text-[11px] text-zinc-500 dark:bg-[#20202c] dark:text-zinc-400">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3" />
                        <span>{activeProfile.location}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-zinc-700 dark:text-zinc-300">
                        <XGlyph />
                        <span>{activeProfile.website}</span>
                        <ArrowUpRight className="size-2.5 opacity-60" />
                      </span>
                    </div>

                    <span className="tabular-nums">
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {activeProfile.followers}
                      </span>
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default HoverProfileCard;
