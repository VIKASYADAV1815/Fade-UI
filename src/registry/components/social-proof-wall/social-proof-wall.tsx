"use client";

import React, { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export type EndorsementCategory = "All" | "Founders" | "Designers" | "Engineers";

export interface SocialEndorsement {
  id: string;
  name: string;
  handle: string;
  role: Exclude<EndorsementCategory, "All">;
  avatar?: string;
  initials: string;
  avatarTone: string;
  quote: string;
  date: string;
  likes: number;
  verified?: boolean;
}

export interface SocialProofWallProps {
  items?: SocialEndorsement[];
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_ENDORSEMENTS: SocialEndorsement[] = [
  {
    id: "sp-1",
    name: "Vikas Yadav",
    handle: "VikasYadav1518",
    role: "Designers",
    avatar: "/images/x-profile/avatar.webp",
    initials: "VY",
    avatarTone: "bg-[#1a2026] text-white",
    quote:
      "Every spring curve and surface transition feels considered. Zero extra wrappers, drops right into production.",
    date: "Dec 18",
    likes: 184,
    verified: true,
  },
  {
    id: "sp-2",
    name: "Rohan Kapoor",
    handle: "rohankapoor",
    role: "Founders",
    initials: "RK",
    avatarTone: "bg-sky-500/15 text-sky-700 dark:bg-sky-400/18 dark:text-sky-300",
    quote:
      "Replaced four bulky UI dependencies with these primitives. Our onboarding conversion ticked up the same week.",
    date: "Dec 14",
    likes: 96,
    verified: true,
  },
  {
    id: "sp-3",
    name: "Clara Lindholm",
    handle: "claralind",
    role: "Designers",
    initials: "CL",
    avatarTone:
      "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-400/18 dark:text-emerald-300",
    quote:
      "Finally a component kit that respects restraint — clean Inter weights, shadowless glass, and honest motion.",
    date: "Dec 11",
    likes: 142,
    verified: true,
  },
  {
    id: "sp-4",
    name: "Kenji Sato",
    handle: "kenjisato_dev",
    role: "Engineers",
    initials: "KS",
    avatarTone:
      "bg-amber-500/15 text-amber-700 dark:bg-amber-400/18 dark:text-amber-300",
    quote:
      "Self-contained TypeScript files with zero runtime bloat. Copied the wheel picker and shipped in ten minutes.",
    date: "Dec 06",
    likes: 73,
    verified: true,
  },
  {
    id: "sp-5",
    name: "Maya Chen",
    handle: "mayachen_ui",
    role: "Founders",
    initials: "MC",
    avatarTone:
      "bg-rose-500/15 text-rose-700 dark:bg-rose-400/18 dark:text-rose-300",
    quote:
      "Customers kept asking who built our billing drawer and notifications stack. Worth every minute of polish.",
    date: "Nov 29",
    likes: 118,
    verified: true,
  },
  {
    id: "sp-6",
    name: "Daniel Park",
    handle: "dpark_eng",
    role: "Engineers",
    initials: "DP",
    avatarTone:
      "bg-zinc-500/15 text-zinc-700 dark:bg-zinc-400/18 dark:text-zinc-300",
    quote:
      "60fps GPU transforms and real WebGL shaders without dragging in a 400KB bundle. Rare level of craft.",
    date: "Nov 21",
    likes: 64,
    verified: true,
  },
];

const CATEGORIES: EndorsementCategory[] = [
  "All",
  "Founders",
  "Designers",
  "Engineers",
];
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

function RollingNum({ value }: { value: number }) {
  const str = String(Math.max(0, Math.round(value)));
  return (
    <span className="inline-flex items-baseline tabular-nums">
      {str.split("").map((ch, idx) => {
        const d = Number(ch);
        return (
          <span
            key={`n-${str.length - idx}`}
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

function VerifiedBadge() {
  return (
    <svg
      viewBox="0 0 22 22"
      aria-label="Verified"
      className="size-[13.5px] shrink-0"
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

function XMiniMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-3 shrink-0 fill-current"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function SocialProofWall({
  items = DEFAULT_ENDORSEMENTS,
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  className,
}: SocialProofWallProps) {
  const prefersReduced = useReducedMotion();
  const [category, setCategory] = useState<EndorsementCategory>("All");
  const [likedIds, setLikedIds] = useState<Set<string>>(() => new Set());

  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());

  const filtered = useMemo(() => {
    const base =
      category === "All"
        ? items
        : items.filter((item) => item.role === category);
    return compact ? base.slice(0, 2) : base.slice(0, 4);
  }, [category, compact, items]);

  const handleCategoryChange = (nextCat: EndorsementCategory) => {
    if (nextCat === category || compact) return;

    // Trigger HiDPI Fade pixel dispersion on outgoing cards before swapping in new category
    if (fadeEnabled && !prefersReduced) {
      const nextIds = new Set(
        (nextCat === "All"
          ? items
          : items.filter((i) => i.role === nextCat)
        )
          .slice(0, 4)
          .map((i) => i.id)
      );

      let burstIdx = 0;
      filtered.forEach((item) => {
        if (!nextIds.has(item.id)) {
          const el = cardRefs.current.get(item.id);
          if (el) {
            const delay = burstIdx * 28;
            burstIdx++;
            window.setTimeout(() => {
              triggerPixelDispersion({
                element: el,
                label: item.name,
                subtitle: `@${item.handle}`,
                direction: "up",
                intensity: "subtle",
                durationScale: 0.72,
                maxParticles: 420,
              });
            }, delay);
          }
        }
      });
    }

    if (soundEnabled) playSound("morph");
    setCategory(nextCat);
  };

  const toggleLike = (id: string) => {
    if (compact) return;
    if (soundEnabled) playSound("tick");
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div
      className={cn(
        "w-full bg-transparent font-sans select-none",
        compact ? "max-w-[360px]" : "max-w-[650px]",
        className
      )}
    >
      {/* Top Fixed Filter Bar (Never shifts vertically when switching tabs) */}
      {!compact && (
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center rounded-[10px] bg-black/[0.045] p-[3px] dark:bg-[#171820]">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={cn(
                    "relative cursor-pointer rounded-[7px] px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                    active
                      ? "text-zinc-950 dark:text-white"
                      : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="social-proof-tab"
                      transition={{
                        type: "spring",
                        stiffness: 460,
                        damping: 36,
                      }}
                      className="absolute inset-0 rounded-[7px] bg-white dark:bg-[#252634]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>

          <span className="text-[11.5px] tabular-nums text-zinc-400 dark:text-zinc-500">
            <RollingNum value={filtered.length} /> verified notes
          </span>
        </div>
      )}

      {/* Fixed-Height Top-Aligned Grid (Zero vertical layout jump + Zero card hover animation) */}
      <div className={cn(!compact && "min-h-[346px]")}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={category}
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, filter: "blur(4px)" }
            }
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, transition: { duration: 0.06 } }}
            transition={{ duration: 0.28, ease: SILK_EASE }}
            className={cn(
              "grid content-start gap-2.5",
              compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
            )}
          >
            {filtered.map((item, idx) => {
              const isLiked = likedIds.has(item.id);
              const liveLikes = item.likes + (isLiked ? 1 : 0);

              return (
                <motion.article
                  key={item.id}
                  ref={(el) => {
                    if (el) cardRefs.current.set(item.id, el);
                    else cardRefs.current.delete(item.id);
                  }}
                  initial={
                    prefersReduced
                      ? { opacity: 1 }
                      : { opacity: 0, filter: "blur(3px)" }
                  }
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  transition={{
                    duration: 0.28,
                    delay: prefersReduced ? 0 : idx * 0.04,
                    ease: SILK_EASE,
                  }}
                  className="flex flex-col justify-between rounded-[15px] bg-white p-3.5 ring-1 ring-black/[0.07] dark:bg-[#15161c] dark:ring-0"
                >
                  <div>
                    {/* Author Header */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div
                          className={cn(
                            "grid size-8.5 shrink-0 place-items-center overflow-hidden rounded-full text-[11px] font-semibold",
                            item.avatarTone
                          )}
                        >
                          {item.avatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.avatar}
                              alt={item.name}
                              draggable={false}
                              className="size-full object-cover"
                            />
                          ) : (
                            item.initials
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="truncate text-[13px] font-semibold tracking-[-0.015em] text-zinc-950 dark:text-white">
                              {item.name}
                            </span>
                            {item.verified && <VerifiedBadge />}
                          </div>
                          <div className="truncate text-[11.5px] leading-tight text-zinc-500 dark:text-zinc-400">
                            @{item.handle}
                          </div>
                        </div>
                      </div>

                      <span className="text-zinc-400 dark:text-zinc-500">
                        <XMiniMark />
                      </span>
                    </div>

                    {/* Quote Copy */}
                    <p className="mt-2.5 text-[13px] leading-[1.52] tracking-[-0.008em] text-zinc-800 dark:text-zinc-200">
                      {item.quote}
                    </p>
                  </div>

                  {/* Compact Footer */}
                  <div className="mt-3 flex items-center justify-between border-t border-black/[0.05] pt-2 text-[11.5px] dark:border-[#232530]">
                    <span className="text-zinc-400 dark:text-zinc-500">
                      {item.date} · {item.role.slice(0, -1)}
                    </span>

                    <button
                      type="button"
                      aria-label={`Like ${item.name}'s post`}
                      aria-pressed={isLiked}
                      onClick={() => toggleLike(item.id)}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1 rounded-full px-1.5 py-0.5 transition-colors",
                        isLiked
                          ? "text-rose-500"
                          : "text-zinc-400 hover:text-rose-500 dark:text-zinc-500 dark:hover:text-rose-400"
                      )}
                    >
                      <motion.span
                        animate={
                          isLiked && !prefersReduced
                            ? { scale: [1, 1.3, 0.92, 1] }
                            : { scale: 1 }
                        }
                        transition={{ duration: 0.28, ease: SILK_EASE }}
                      >
                        <Heart
                          className={cn("size-3.5", isLiked && "fill-current")}
                          strokeWidth={1.8}
                        />
                      </motion.span>
                      <span className="font-medium">
                        <RollingNum value={liveLikes} />
                      </span>
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default SocialProofWall;
