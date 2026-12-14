"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  Check,
  Copy,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  Terminal,
  Volume2,
  VolumeX,
} from "lucide-react";
import { FingertipBezelParticles } from "@/components/landing/footer/FingertipBezelParticles";
import { useStudio } from "@/components/providers/StudioProvider";
import { BrandLogo, BrandMark } from "@/components/ui/BrandMark";
import { TESTIMONIALS, type Testimonial } from "@/components/landing/footer/testimonials";
import { playSound } from "@/lib/sound";
import { SPRING_SNAPPY } from "@/lib/tokens";

/** An X-style post card with the verified tick */
function PostCard({ post }: { post: Testimonial }) {
  return (
    <a
      href={post.href}
      target="_blank"
      rel="noreferrer"
      className="block rounded-[14px] border border-black/[0.08] bg-surface p-3.5 text-left no-underline transition-colors hover:border-black/[0.16] dark:border-white/[0.09] dark:bg-[#16161b]"
    >
      <span className="flex items-center gap-2.5">
        <img
          src={post.avatar}
          alt={post.name}
          loading="lazy"
          className="size-9 shrink-0 rounded-full object-cover"
        />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="flex items-center gap-1 text-[12px] font-semibold text-foreground">
            <span className="truncate">{post.name}</span>
            {post.verified && (
              <BadgeCheck
                aria-label="Verified"
                className="size-3.5 shrink-0 fill-[#1d9bf0] text-white dark:text-[#16161b]"
              />
            )}
          </span>
          <span className="block truncate text-[10.5px] text-muted-foreground">{post.handle}</span>
        </span>
        <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 fill-foreground" aria-label="X">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </span>
      <span className="mt-2.5 block text-[12px] leading-[1.55] text-foreground/90">{post.text}</span>
      {post.role && (
        <span className="mt-2 block text-[10px] text-muted-foreground">{post.role}</span>
      )}
    </a>
  );
}

/* ============================================================================
   CENTER ARCHITECTURAL WIREFRAME PHONE (Tall, Zero Shadow, Animated Library)
   ============================================================================ */
function MinimalWireframePhone({
  onOpenSearch,
  phoneRef,
}: {
  onOpenSearch: () => void;
  phoneRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      className="relative z-20 flex flex-col items-center"
    >
      <motion.div
        ref={phoneRef}
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-[300px] rounded-[48px] border border-black/[0.12] bg-background p-[7px] sm:w-[318px] dark:border-white/[0.14]"
      >
        {/* Left Hardware Buttons */}
        <span
          aria-hidden="true"
          className="absolute -left-[3px] top-[106px] h-6 w-[2.5px] rounded-l-full border-y border-l border-black/[0.13] bg-background dark:border-white/[0.15]"
        />
        <span
          aria-hidden="true"
          className="absolute -left-[3px] top-[148px] h-11 w-[2.5px] rounded-l-full border-y border-l border-black/[0.13] bg-background dark:border-white/[0.15]"
        />
        <span
          aria-hidden="true"
          className="absolute -left-[3px] top-[204px] h-11 w-[2.5px] rounded-l-full border-y border-l border-black/[0.13] bg-background dark:border-white/[0.15]"
        />
        {/* Right Power Button */}
        <span
          aria-hidden="true"
          className="absolute -right-[3px] top-[164px] h-14 w-[2.5px] rounded-r-full border-y border-r border-black/[0.13] bg-background dark:border-white/[0.15]"
        />

        {/* Inner Bezel — Clean Flat Frame */}
        <div className="relative flex min-h-[568px] flex-col rounded-[41px] border border-black/[0.08] bg-background px-5 pb-6 pt-4 sm:min-h-[584px] dark:border-white/[0.09]">
          {/* Dynamic Island */}
          <div
            aria-hidden="true"
            className="mx-auto h-[18px] w-[76px] rounded-full bg-black/[0.05] dark:bg-white/[0.08]"
          />

          {/* In-Screen Minimal Top Bar */}
          <div className="mt-4 flex items-center justify-between rounded-[9px] bg-black/[0.038] px-3 py-2 dark:bg-white/[0.05]">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium tracking-[-0.028em] text-foreground">
              <BrandMark size="sm" className="size-[14px]" />
              <span>
                Fade <span className="font-normal opacity-55">UI</span>
              </span>
            </span>

            <div className="flex items-center gap-2">
              <Link
                href="/library"
                onClick={() => playSound("tap")}
                className="rounded-[6px] bg-black/[0.055] px-2.5 py-[3px] text-[10.5px] font-medium text-foreground no-underline transition-colors hover:bg-black/[0.095] dark:bg-white/[0.09] dark:hover:bg-white/[0.14]"
              >
                Explore
              </Link>
              <button
                type="button"
                aria-label="Open quick search"
                onClick={() => {
                  playSound("morph");
                  onOpenSearch();
                }}
                className="grid size-6 cursor-pointer place-items-center text-foreground/75 transition-colors hover:text-foreground"
              >
                <Menu className="size-3.5" strokeWidth={1.6} />
              </button>
            </div>
          </div>

          {/* Testimonials, styled as posts */}
          <div className="flex flex-1 flex-col justify-between gap-4 pt-6">
            <div>
              <h2 className="text-balance text-[20px] font-medium leading-[1.15] tracking-[-0.028em] text-foreground">
                What people say{" "}
                <span className="text-muted-foreground">about Fade UI.</span>
              </h2>

              <div className="mt-4 flex max-h-[340px] flex-col gap-2 overflow-y-auto [scrollbar-width:none]">
                {TESTIMONIALS.map((post) => (
                  <PostCard key={post.handle} post={post} />
                ))}

                <a
                  href="https://x.com/intent/post?text=Trying%20%40VikasYadav1518%27s%20Fade%20UI"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-[14px] border border-dashed border-black/[0.12] px-3.5 py-4 text-center text-[11.5px] text-muted-foreground no-underline transition-colors hover:text-foreground dark:border-white/[0.14]"
                >
                  Using Fade UI? Post about it and we may feature you here.
                </a>
              </div>
            </div>

            {/* Quiet Minimal Bottom Links */}
            <div className="flex items-center justify-between border-t border-black/[0.055] pt-3.5 text-[11.5px] dark:border-white/[0.07]">
              <Link
                href="/library"
                onClick={() => playSound("tap")}
                className="inline-flex items-center gap-1 font-medium text-foreground no-underline transition-colors hover:text-[#2563eb]"
              >
                <span>Open Library</span>
                <ArrowUpRight className="size-3.5" strokeWidth={1.7} />
              </Link>

              <button
                type="button"
                onClick={() => {
                  playSound("morph");
                  onOpenSearch();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
              >
                <Search className="size-3" strokeWidth={1.7} />
                <span>⌘K</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

const LIBRARY_LINKS = [
  { label: "All Library", href: "/library" },
  { label: "Components", href: "/components" },
  { label: "Workflows", href: "/workflows" },
  { label: "Blocks", href: "/blocks" },
  { label: "Illustrations", href: "/illustrations" },
  { label: "Templates", href: "/templates" },
];

const COMPONENT_LINKS = [
  { label: "Dynamic Island", href: "/components/dynamic-island" },
  { label: "Workflow Canvas", href: "/components/action-workflow-canvas" },
  { label: "Dither Trend Chart", href: "/components/dither-trend-chart" },
  { label: "Tool Approval Card", href: "/components/tool-approval-card" },
  { label: "Scan Tick Meter", href: "/components/scan-tick-meter" },
];

const DEVELOPER_LINKS = [
  { label: "Introduction", href: "/docs/introduction" },
  { label: "Installation", href: "/docs/installation" },
  { label: "MCP Agent Server", href: "/#developer-experience" },
  { label: "Licensing & FAQ", href: "/#pricing" },
];

export function FooterSection() {
  const { theme, mounted, toggleTheme, soundEnabled, toggleSound, setSpotlightOpen } =
    useStudio();

  const preFooterStageRef = useRef<HTMLDivElement | null>(null);
  const phoneBezelRef = useRef<HTMLDivElement | null>(null);
  const leftHandBoxRef = useRef<HTMLDivElement | null>(null);
  const rightHandBoxRef = useRef<HTMLDivElement | null>(null);

  return (
    <footer className="w-full border-t border-black/[0.045] bg-background dark:border-white/[0.06]">
      {/* ====================================================================
          PRE-FOOTER STAGE:
          True Alpha-Transparent Cobalt Particle Hands Framing Center iPhone +
          Live 120fps Crystal Fingertip-to-Bezel Magnetic Particle Stream
         ==================================================================== */}
      <div
        ref={preFooterStageRef}
        className="relative flex min-h-[660px] w-full items-center justify-center overflow-hidden border-b border-black/[0.045] py-20 sm:min-h-[740px] sm:py-24 dark:border-white/[0.06]"
      >
        {/* Whisper-Subtle Dark-Mode Ambient Depth Behind Centerpiece */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[300px] w-[620px] -translate-x-1/2 -translate-y-1/2 opacity-0 dark:opacity-100"
          style={{
            background:
              "radial-gradient(ellipse 64% 52% at 50% 50%, rgba(110, 152, 248, 0.045) 0%, rgba(96, 134, 236, 0.015) 48%, transparent 72%)",
          }}
        />

        {/* LEFT PARTICLE HAND (True Transparent PNG — Exact Symmetrical Distance From Left Bezel) */}
        <div
          ref={leftHandBoxRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 right-[calc(50%+186px)] z-10 hidden items-center justify-end overflow-hidden md:flex"
        >
          <img
            src="/images/hand-left-particles.png"
            alt=""
            loading="lazy"
            className="block max-h-[340px] w-full max-w-[640px] select-none object-contain object-right dark:hidden"
          />
          <img
            src="/images/hand-left-particles-dark.png"
            alt=""
            loading="lazy"
            className="hidden max-h-[340px] w-full max-w-[640px] select-none object-contain object-right drop-shadow-[0_0_12px_rgba(124,164,252,0.18)] dark:block"
          />
        </div>

        {/* RIGHT PARTICLE HAND (True Transparent PNG — Exact Symmetrical Distance From Right Bezel) */}
        <div
          ref={rightHandBoxRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-[calc(50%+186px)] right-0 z-10 hidden items-center justify-start overflow-hidden md:flex"
        >
          <img
            src="/images/hand-right-particles.png"
            alt=""
            loading="lazy"
            className="block max-h-[340px] w-full max-w-[640px] select-none object-contain object-left dark:hidden"
          />
          <img
            src="/images/hand-right-particles-dark.png"
            alt=""
            loading="lazy"
            className="hidden max-h-[340px] w-full max-w-[640px] select-none object-contain object-left drop-shadow-[0_0_12px_rgba(124,164,252,0.18)] dark:block"
          />
        </div>

        {/* Center Clean Wireframe Phone — Glows Only Where Shards Strike Its Bezels */}
        <MinimalWireframePhone
          phoneRef={phoneBezelRef}
          onOpenSearch={() => setSpotlightOpen(true)}
        />

        {/* Live 120fps Crystal Particles Streaming From Both Fingertips & Sticking To iPhone Bezels */}
        <FingertipBezelParticles
          stageRef={preFooterStageRef}
          phoneRef={phoneBezelRef}
          leftHandRef={leftHandBoxRef}
          rightHandRef={rightHandBoxRef}
        />

        {/* Architectural Isometric Pedestal Base Under Phone (Luminous Bezel Rim) */}
        <svg
          viewBox="0 0 1280 180"
          fill="none"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[155px] w-full text-[#2563eb] drop-shadow-[0_0_6px_rgba(37,99,235,0.18)] sm:h-[175px] dark:text-[#8cb2ff] dark:drop-shadow-[0_0_10px_rgba(124,168,255,0.42)]"
        >
          <path
            d="M 40 122 L 435 70 L 495 104 L 100 158 Z"
            fill="currentColor"
            fillOpacity="0.025"
          />
          <path
            d="M 40 122 L 435 70 L 495 104 L 495 180 M 40 122 L 40 180 M 495 104 L 40 166"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="1.05"
          />
          <path
            d="M 556 0 L 556 180 M 724 0 L 724 180"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="1.05"
          />
          <path
            d="M 592 180 L 632 104 L 696 180"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="1.05"
          />
          <path
            d="M 785 102 L 1220 44 L 1278 76 L 845 136 Z"
            fill="currentColor"
            fillOpacity="0.025"
          />
          <path
            d="M 785 102 L 1220 44 L 1220 180 M 785 102 L 785 180 M 785 102 L 845 136 L 845 180 M 845 136 L 1280 78"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="1.05"
          />
        </svg>
      </div>

      {/* ====================================================================
          EDITORIAL BOTTOM FOOTER WITH COBALT ENGRAVED ARTWORK
         ==================================================================== */}
      <div className="relative isolate overflow-hidden bg-background">
        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 pb-10 pt-16 sm:px-6 sm:pb-14 sm:pt-20 lg:px-8">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
            {/* Left Brand Identity + Minimal Controls + Copyright */}
            <div className="flex flex-col justify-between md:col-span-5">
              <div>
                <Link
                  href="/"
                  onClick={() => playSound("tick")}
                  className="inline-flex items-center text-foreground no-underline"
                >
                  <BrandLogo size="lg" />
                </Link>

                <p className="mt-3.5 max-w-[300px] text-[13px] leading-[1.65] text-muted-foreground">
                  An independent React UI library focused on crisp surfaces, silky fading motion,
                  copy-paste TypeScript, and zero runtime lock-in.
                </p>

                <div className="mt-6 inline-flex w-fit items-center gap-1 rounded-[10px] border border-black/[0.06] bg-tile/70 p-1 dark:border-white/[0.07] dark:bg-white/[0.04]">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] bg-surface px-2.5 py-1 text-[11px] font-medium text-foreground shadow-xs dark:bg-surface-elevated"
                  >
                    {mounted && theme === "dark" ? (
                      <>
                        <Moon className="size-3 text-muted-foreground" />
                        <span>Dark</span>
                      </>
                    ) : (
                      <>
                        <Sun className="size-3 text-muted-foreground" />
                        <span>Light</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={toggleSound}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {mounted && !soundEnabled ? (
                      <>
                        <VolumeX className="size-3 opacity-60" />
                        <span>SFX Off</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="size-3 text-[#2563eb]" />
                        <span>SFX On</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-10 text-[11.5px] font-normal text-muted-foreground">
                Fade UI © 2026 — Crafted by Vikas Yadav.
              </div>
            </div>

            {/* Right 3 Clean Editorial Columns */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7 md:justify-items-end">
              <div>
                <h3 className="text-[12px] font-medium text-foreground">
                  Library
                </h3>
                <ul className="mt-3.5 flex flex-col gap-2.5">
                  {LIBRARY_LINKS.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={() => playSound("tick")}
                        className="text-[12.5px] text-muted-foreground no-underline transition-colors hover:text-foreground"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-[12px] font-medium text-foreground">
                  Components
                </h3>
                <ul className="mt-3.5 flex flex-col gap-2.5">
                  {COMPONENT_LINKS.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={() => playSound("tick")}
                        className="text-[12.5px] text-muted-foreground no-underline transition-colors hover:text-foreground"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-[12px] font-medium text-foreground">
                  Developers
                </h3>
                <ul className="mt-3.5 flex flex-col gap-2.5">
                  {DEVELOPER_LINKS.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={() => playSound("tick")}
                        className="text-[12.5px] text-muted-foreground no-underline transition-colors hover:text-foreground"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Full-bleed Cobalt Engraved Footer Artwork */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative -mt-12 w-full select-none sm:-mt-24 md:-mt-32 lg:-mt-40"
        >
          <img
            src="/images/footer-artwork.png"
            alt=""
            loading="lazy"
            className="block h-[220px] w-full object-cover object-bottom mix-blend-multiply sm:h-[300px] md:h-[360px] lg:h-[430px] dark:opacity-80 dark:invert dark:hue-rotate-180 dark:mix-blend-screen"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) 18%, black 38%, black 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) 18%, black 38%, black 100%)",
            }}
          />

          {/* Monumental Blended Fading Wordmark Flush Along Exact Bottom Edge */}
          <div className="pointer-events-none absolute inset-x-0 -bottom-1 z-20 flex justify-center overflow-hidden select-none sm:-bottom-1.5">
            <span
              className="text-[40px] font-medium leading-[0.8] tracking-[-0.04em] text-[#173a96]/82 drop-shadow-[0_1px_14px_rgba(248,248,248,0.9)] sm:text-[54px] md:text-[68px] lg:text-[84px] dark:text-[#e6efff]/86 dark:drop-shadow-[0_2px_22px_rgba(6,8,14,0.92)]"
              style={{
                maskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 46%, rgba(0,0,0,0.44) 82%, rgba(0,0,0,0.14) 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 46%, rgba(0,0,0,0.44) 82%, rgba(0,0,0,0.14) 100%)",
              }}
            >
              Fade<span className="ml-[0.05em] font-normal opacity-80">UI</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}