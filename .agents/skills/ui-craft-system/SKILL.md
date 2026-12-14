---
name: ui-craft-system
description: Permanent design-engineering rules, clean-room originality & IP policy, optical medium-weight typography scale, 3-tone dark elevation, double-bezel soft dock trays, fading-first motion & vapor dissolve physics, and Web Audio micro-acoustics for Fade UI (fadeui.com).
---

# Fade UI — Design Engineering System Skill

Every single component, landing section, workflow, chart, illustration, and screen in this repository MUST obey these rules without exception.

## 0. Clean-Room Originality & Legal IP Policy (NON-NEGOTIABLE)
- **100% Original Code & Visual Design**: NEVER copy, paste, or port CSS gradients, JSX markup, SVG artwork, copywriting, or JS physics engines from Tailark, Affect UI, FabricKit, `designs.here`, or any paid/third-party UI kit.
- **Commercial Sellability**: Every component sold in `src/registry/*` must be authored cleanly from scratch using only permissive open-source primitives (`React`, `Tailwind CSS`, `Motion`, `Lucide`, `Inter` OFL, `Geist Mono` MIT).
- **Inspiration = Principles, Never Clones**: Learn universal design-engineering principles (medium-weight typography, crisp whitespace, 3-tone dark depth, orthogonal filtering) while inventing our own distinctive physical signature (Keycap Detent controls, optical hairlines, interactive live workbenches, tactile micro-acoustics).
- **User-Shared Reference Screenshots = Idea & Craft Inspiration ONLY (NEVER Exact Copy)**: Whenever the user sends reference screenshots (Dribbble, Mobbin, SaaS apps, competitor libraries), extract ONLY high-level structural ideas, spacing rhythm, micro-interaction mechanics (e.g., recessed drag placeholders, subtle status accent ticks, clean column pacing), and visual hierarchy. ALWAYS synthesize an original Fade UI composition with our own layout proportions, original domain copy, Fade UI surface tokens, and fading-first motion DNA — NEVER clone exact layouts, color schemes, brand names, or copy from screenshots.

## 1. Typography Rules
- **Font Family (STRICT SINGLE-FONT POLICY)**:
  - Global Sans (`--font-sans` & `--font-mono`): **`Inter` (`400, 500, 600`)** with Apple SF Pro fallback everywhere across the entire site.
  - **NEVER** load or render monospace fonts (`Geist Mono`, `Courier`, `ui-monospace`) anywhere in the UI — counts, badges, shortcuts, and labels all use the global `Inter` font with `tabular-nums`.
- **Weight Discipline**:
  - **NEVER** use `font-bold` (700) or `font-extrabold` (800) on marketing headlines or UI cards.
  - Headlines (`h1`, `h2`, `h3`) use **`font-medium` (500)** with tight negative tracking (`-0.032em` H1, `-0.026em` H2).
  - Body copy & descriptions use **`font-normal` (400)**.
- **Scale**:
  - **Hero H1**: `text-balance text-[40px] leading-[1.05] font-medium tracking-[-0.034em] sm:text-6xl xl:text-[66px]`
  - **Hero Lead**: `text-balance text-base leading-[1.6] text-muted-foreground sm:text-[17.5px]`
  - **Section H2**: `text-balance text-3xl leading-[1.12] font-medium tracking-[-0.028em] sm:text-4xl lg:text-[44px]`
  - **Body / Meta**: `text-[13.5px]`–`text-sm` (`14px`) with `leading-[1.55]`.
  - **Numbers / Metrics / Clocks**: ALWAYS apply `tabular-nums`.

## 2. Surface & Elevation Architecture
- **Light Mode**: `#f6f6f8` architectural paper canvas, `#ffffff` cards with `rgba(20,20,22,0.08)` hairline + whisper shadow, `#ededf1` recessed wells.
- **Dark Mode (Borderless 3-Tone Depth Stack — ZERO Visible Box Borders)**:
  - NEVER put visible `dark:border-white/*` or `dark:ring-white/*` outlines around cards, inputs, chips, popovers, or containers — always use `dark:border-transparent dark:ring-0 dark:shadow-none` and separate layers purely via 3-tone matte luminance:
  - Level 0 Recessed Rail / Outer Well: `#0f0f12`
  - Level 1 Base Canvas: `#141416`
  - Level 2 Card / Composer / Active Tile: `#1c1c22`
  - Level 3 Elevated Hover / Nested Pill: `#23232c`
- **Live Semantic Accent Inheritance**: Every sellable component MUST inherit `var(--accent)`, `var(--accent-soft)`, `var(--foreground)`, and `var(--surface)` so live accent switching works everywhere.

## 3. Original Signature Craft Primitives
- **Double-Bezel Soft Dock Trays**: Outer recessed dock (`bg-[#f4f4f6] p-[4px] ring-1 ring-black/[0.05] dark:bg-[#0e0e11]`) wrapping crisp floating pure-white inner sheets (`rounded-[11px]`–`12px` with tight close contact shadow — zero wide hazy blur).
- **Keycap Detent Buttons (`.tactile-btn`)**: Sculpted top keylight + crisp bottom detent ledge + real `translateY(1.5px)` mechanical travel on `:active` — 100% original Fade UI craft.
- **Frosted Overlays (`.frosted-bar`)**: Clean `blur(28px) saturate(180%)` vibrancy strictly on floating navbars, command bars, and iOS overlays.

## 4. Fading-First Motion & Micro-Acoustics Rules (CORE BRAND DNA)
- **Fading Is Our Signature**: Every entrance, exit, state swap, scroll boundary, text stream, and deletion across **Fade UI** MUST embrace silky fading motion — zero harsh cuts, zero abrupt pops:
  - **Blur-Fade Entrances & Morphs**: Pair `opacity: 0 → 1`, subtle `y: 3–4px → 0`, and `filter: blur(2px) → blur(0px)` (`SILK_EASE = [0.25, 0.8, 0.25, 1]`) on text morphs, word-by-word streams, tooltips, and cards.
  - **Real-Pixel HiDPI Canvas Dispersion & Coalescence (`src/lib/fade-dispersion.ts`)**: When removing tags, task cards, list rows, subtasks, chips, or threads, dissolve their exact visual pixels via `triggerPixelDispersion` (3x DPR sharp micro-shards, crisp detachment edge decaying exponentially into fading vapor) and use `triggerPixelCoalescence` for subtle reverse materialization when adding/restoring key items.
  - **Feathered Scroll & Canvas Masks**: Always apply soft linear `maskImage` fade edges on scrollable feeds, columns, drawers, and horizontal strips so content melts cleanly instead of sharp-clipping.
  - **Transient Mode Aura & Shimmer**: Subtle brushed-metallic traveling border gradients and soft inner edge glows triggered on mode/style changes MUST auto-fade back to calm minimalism after ~2–2.5 seconds (never loud permanent rainbow neon). Combine with metallic text shimmer on active processing states and `motion/react` springs from `src/lib/tokens.ts`.
- Respect `prefers-reduced-motion` everywhere and never cause layout width jitter on tab/pill transitions.
- Wire subtle Web Audio (`playSound`) through `src/lib/sound.ts` so every interaction respects the global SFX toggle and mobile AudioContext unlock.

## 5. Anti-Slop Checklist
- NO purple neon gradient blobs or rainbow glowing borders.
- NO cheap `hover:scale-105` card jumps.
- **STRICT ICON POLICY — NEVER USE `Sparkles` / SPARKLE ICONS**: Permanently banned across the entire repository (`Sparkles`, `Wand2`, `Stars`, four-point AI star clichés, and `✨` emoji). Always use purposeful, domain-accurate Lucide icons (`Cpu`, `Activity`, `Layers`, `Play`, `Terminal`, `SlidersHorizontal`, etc.) with `strokeWidth={1.75}`.
- NO emoji labels (`✨ New`, `🚀 Fast`) in UI chrome — use crisp SVG or Lucide icons (`strokeWidth={1.75}`).
- NO dead static PNGs where a real interactive React/SVG micro-UI belongs.
