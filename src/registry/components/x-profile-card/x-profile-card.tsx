"use client";

import React, { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { Check } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface XProfileCardProps {
  name?: string;
  handle?: string;
  avatar?: string;
  banner?: string;
  following?: number;
  followers?: number;
  verified?: boolean;
  profileUrl?: string;
  showFollowButton?: boolean;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

function RollingStat({ value }: { value: number }) {
  const str = String(Math.max(0, Math.round(value)));
  return (
    <span className="inline-flex items-baseline tabular-nums">
      {str.split("").map((ch, idx) => {
        const d = Number(ch);
        return (
          <span
            key={`s-${str.length - idx}`}
            className="relative inline-block h-[1.2em] w-[0.6em] overflow-hidden align-top"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
            }}
          >
            <motion.span
              aria-hidden="true"
              animate={{ y: `${-d * 10}%` }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              className="flex flex-col items-center leading-[1.2em]"
            >
              {DIGITS.map((n) => (
                <span key={n} className="block h-[1.2em]">
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

function XVerifiedBadge({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 22 22"
      aria-label="Verified account"
      className={cn("size-[17px] shrink-0", className)}
    >
      <path
        d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816z"
        fill="#1d9bf0"
      />
      <path
        d="M9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z"
        fill="#ffffff"
      />
    </svg>
  );
}

function XBrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("size-[14px] shrink-0 fill-current", className)}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function XProfileCard({
  name = "VIKAS YADAV",
  handle = "VikasYadav1518",
  avatar = "/images/x-profile/avatar.webp",
  banner = "/images/x-profile/banner.webp",
  following = 83,
  followers = 89,
  verified = true,
  profileUrl,
  showFollowButton = true,
  soundEnabled = true,
  compact = false,
  className,
}: XProfileCardProps) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  const [isFollowing, setIsFollowing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Subtle physical card 3D tilt + optical sheen
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rawPx = useMotionValue(0);
  const rawPy = useMotionValue(0);
  const rawGlareX = useMotionValue(50);
  const rawGlareY = useMotionValue(25);
  const rawGlareOpacity = useMotionValue(0);

  const springCfg = { stiffness: 210, damping: 24, mass: 0.7 };
  const rotateX = useSpring(rawRx, springCfg);
  const rotateY = useSpring(rawRy, springCfg);
  const bannerX = useSpring(rawPx, springCfg);
  const bannerY = useSpring(rawPy, springCfg);
  const glareOpacity = useSpring(rawGlareOpacity, {
    stiffness: 180,
    damping: 26,
  });

  const glareBg = useMotionTemplate`radial-gradient(240px circle at ${rawGlareX}% ${rawGlareY}%, rgba(255,255,255,0.22), transparent 72%)`;

  const displayUrl = (profileUrl ?? `x.com/${handle}`).replace(
    /^https?:\/\//,
    ""
  );
  const liveFollowers = followers + (isFollowing ? 1 : 0);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compact || prefersReduced || !cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - r.left) / Math.max(1, r.width);
    const ny = (e.clientY - r.top) / Math.max(1, r.height);
    rawRy.set((nx - 0.5) * 9);
    rawRx.set((0.5 - ny) * 8);
    rawPx.set((0.5 - nx) * 7);
    rawPy.set((0.5 - ny) * 5);
    rawGlareX.set(nx * 100);
    rawGlareY.set(ny * 100);
    rawGlareOpacity.set(1);
  };

  const handlePointerLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
    rawPx.set(0);
    rawPy.set(0);
    rawGlareOpacity.set(0);
  };

  const handleToggleFollow = () => {
    if (compact) return;
    setIsFollowing((prev) => !prev);
    if (soundEnabled) playSound("tick");
  };

  const handleCopyUrl = () => {
    if (compact) return;
    if (soundEnabled) playSound("copy");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(`https://${displayUrl}`).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className={cn(
        "flex w-full items-center justify-center font-sans select-none",
        compact ? "py-1" : "py-4",
        className
      )}
      style={{ perspective: "900px" }}
    >
      <motion.article
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          prefersReduced || compact
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
                willChange: "transform",
              }
        }
        className={cn(
          "relative w-full overflow-hidden rounded-[22px] bg-white ring-1 ring-black/[0.06] dark:bg-[#16161d] dark:ring-0",
          compact ? "max-w-[272px]" : "max-w-[306px]"
        )}
      >
        {/* Top Scenic Banner with Subtle Parallax */}
        <div
          className={cn(
            "relative w-full overflow-hidden bg-[#7ea4c4] dark:bg-[#1e2530]",
            compact ? "h-[96px]" : "h-[112px]"
          )}
        >
          <motion.img
            src={banner}
            alt={`${name} banner`}
            draggable={false}
            style={
              prefersReduced || compact
                ? undefined
                : { x: bannerX, y: bannerY, scale: 1.08 }
            }
            className="size-full object-cover object-[center_64%]"
          />

          {/* Subtle Optical Specular Sheen on Hover */}
          {!compact && !prefersReduced && (
            <motion.div
              aria-hidden="true"
              style={{ background: glareBg, opacity: glareOpacity }}
              className="pointer-events-none absolute inset-0"
            />
          )}
        </div>

        {/* Card Body */}
        <div className={cn("relative", compact ? "px-4 pb-4" : "px-[18px] pb-[18px]")}>
          {/* Overlapping Circular Avatar + Compact Follow Pill */}
          <div className="flex items-end justify-between">
            <div
              className={cn(
                "relative z-10 overflow-hidden rounded-full bg-[#1a2026] ring-[3.5px] ring-white dark:ring-[#16161d]",
                compact ? "-mt-[32px] size-[62px]" : "-mt-[38px] size-[74px]"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={avatar}
                alt={name}
                draggable={false}
                className="size-full object-cover"
              />
            </div>

            {showFollowButton && !compact && (
              <button
                type="button"
                onClick={handleToggleFollow}
                className={cn(
                  "mb-0.5 inline-flex h-[30px] cursor-pointer items-center justify-center rounded-full px-3.5 text-[12px] font-semibold tracking-[-0.01em] transition-all active:scale-[0.96]",
                  isFollowing
                    ? "bg-[#eff3f4] text-[#0f1419] hover:bg-[#e3e9ec] dark:bg-[#242432] dark:text-zinc-100 dark:hover:bg-[#2d2d3d]"
                    : "bg-[#0f1419] text-white hover:bg-[#272c30] dark:bg-white dark:text-[#0f1419] dark:hover:bg-zinc-200"
                )}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={isFollowing ? "following" : "follow"}
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, y: 3, filter: "blur(2px)" }
                    }
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, y: -3, filter: "blur(2px)" }
                    }
                    transition={{ duration: 0.14, ease: SILK_EASE }}
                  >
                    {isFollowing ? "Following" : "Follow"}
                  </motion.span>
                </AnimatePresence>
              </button>
            )}
          </div>

          {/* Identity Block */}
          <div className="mt-2.5">
            <div className="flex items-center gap-1">
              <h3 className="truncate text-[16px] font-semibold tracking-[-0.02em] text-[#0f1419] dark:text-white">
                {name}
              </h3>
              {verified && <XVerifiedBadge />}
            </div>

            <div className="mt-0.5 text-[13px] font-normal text-[#536471] dark:text-zinc-400">
              @{handle}
            </div>
          </div>

          {/* Following / Followers Readout with Live Rolling Follower Count */}
          <div className="mt-2.5 flex items-center gap-3.5 text-[13px]">
            <div className="flex items-baseline gap-1">
              <span className="font-semibold tabular-nums text-[#0f1419] dark:text-white">
                {following}
              </span>
              <span className="text-[#536471] dark:text-zinc-400">
                Following
              </span>
            </div>

            <div className="flex items-baseline gap-1">
              <span className="font-semibold text-[#0f1419] dark:text-white">
                <RollingStat value={liveFollowers} />
              </span>
              <span className="text-[#536471] dark:text-zinc-400">
                Followers
              </span>
            </div>
          </div>

          {/* Bottom X Profile Link Row (Click to Copy with Blur-Fade Feedback) */}
          <div className="mt-3.5 pt-0.5">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="group inline-flex cursor-pointer items-center gap-2 rounded-[8px] py-0.5 text-[13px] text-[#536471] transition-colors hover:text-[#0f1419] dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <XBrandMark className="text-[#0f1419] dark:text-white" />
              <AnimatePresence mode="wait" initial={false}>
                {copied ? (
                  <motion.span
                    key="copied"
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, filter: "blur(2px)" }
                    }
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14, ease: SILK_EASE }}
                    className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400"
                  >
                    <Check className="size-3.5" strokeWidth={2.4} />
                    <span>Copied profile link</span>
                  </motion.span>
                ) : (
                  <motion.span
                    key="url"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14 }}
                    className="tracking-[-0.006em]"
                  >
                    {displayUrl}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export default XProfileCard;
