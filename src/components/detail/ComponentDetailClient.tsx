"use client";

import { useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Cpu,
  Eye,
  FileCode2,
  Laptop,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Sun,
  Tablet,
  Terminal,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  getRegistryDocsMeta,
  renderRegistryPreview,
  SLUG_SIGNATURE_ACCENT,
} from "@/components/detail/RegistrySandbox";
import { FitInteractiveContext } from "@/components/preview/FitPreview";
import { useStudio } from "@/components/providers/StudioProvider";
import { BrandMark } from "@/components/ui/BrandMark";
import { TactileButton } from "@/components/ui/TactileButton";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import { playSound } from "@/lib/sound";
import { EASE_OUT_EXPO, SPRING_SNAPPY } from "@/lib/tokens";
import { REGISTRY_MANIFEST } from "@/registry/manifest";
import { getPillarMeta, type RegistryItem } from "@/registry/types";

type StageTab = "preview" | "code";
type CodeFileTab = "usage" | "source";
type ViewportSize = "full" | "tablet" | "mobile";
type PackageManager = "npx" | "pnpm" | "bun";
type InstallTab = "cli" | "manual" | "mcp";

const ACCENT_SWATCHES = [
  { id: "blue", label: "Cobalt", hex: "#2563eb" },
  { id: "ember", label: "Ember", hex: "#ea580c" },
  { id: "emerald", label: "Signal", hex: "#10b981" },
  { id: "amber", label: "Amber", hex: "#d97706" },
  { id: "iris", label: "Iris", hex: "#6366f1" },
  { id: "graphite", label: "Graphite", hex: "#141416" },
];

/** Fixed-geometry pieces that are scaled down (not reflowed) on the phone frame. */
const SCALE_ON_PHONE = new Set(["mechanical-keyboard", "pocket-wallet"]);

/** Items that actually dissolve, dismiss, or transform elements with Fade FX. */
const FADE_FX_SLUGS = new Set([
  "notification-dismiss-card",
  "token-diff-tooltip",
  "ai-translate-card",
  "ai-model-selector",
  "agent-trace-inspector",
  "secret-env-vault",
  "cli-terminal-peek",
  "hold-confirm-button",
  "mechanical-keyboard",
  "tear-confirm-ticket",
  "voice-note-recorder",
  "file-upload-dropzone",
  "ai-prompt-composer",
  "ai-citation",
  "ai-thinking-stream",
  "ai-command-search",
  "ai-inline-rewrite",
  "ai-tool-call",
  "ai-voice-orb",
  "ai-context-window",
  "ai-artifact-workbench",
  "ai-prompt-enhancer",
  "ai-automation-flow",
  "ai-code-reviewer",
]);

const PROP_COLUMNS =
  "grid-cols-[minmax(0,150px)_minmax(0,200px)_minmax(0,100px)_minmax(0,1fr)]";

const DEVICE_MORPH_SPRING = {
  type: "spring" as const,
  stiffness: 240,
  damping: 29,
  mass: 0.9,
};

const TOC_ITEMS = [
  { id: "preview", label: "Preview" },
  { id: "installation", label: "Installation" },
  { id: "guidelines", label: "Overview & use" },
  { id: "props", label: "Props" },
  { id: "related", label: "Related" },
] as const;

interface EditorialDetailCopy {
  overview: string;
  whenToUse: string[];
  whenNotToUse: string[];
}

/**
 * Register component-specific overview & usage guidelines keyed by `RegistryItem.slug`.
 */
const COMPONENT_EDITORIAL_COPY: Record<string, EditorialDetailCopy> = {
  "core-stack": {
    overview:
      "A row of double-bordered technology pedestals where the outer recessed frame stays anchored while only the inner tile pops forward in 3D perspective on hover and settles back with a calibrated elastic bounce.",
    whenToUse: [
      "Developer tools, SaaS landing pages, and portfolio architecture sections highlighting your core technology stack.",
      "Minimal tech strips where tactile 3D lift, elastic return bounce, and quiet micro-pill labels elevate brand craft.",
      "Light and Dark editorial interfaces wanting zero external icon-library bloat with pure inline vector marks.",
    ],
    whenNotToUse: [
      "Static enterprise compliance footers displaying 20+ partner logos where hover elevation adds clutter.",
      "Touch-only mobile navigation bars where hover-triggered tooltips are not the primary interaction.",
      "High-density data tables or form controls requiring compact single-row inputs.",
    ],
  },
  "confetti-button": {
    overview:
      "A keycap detent action button combining Fade UI's mechanical press ledge with a self-contained 60fps physics confetti burst and fading label confirmation.",
    whenToUse: [
      "Milestone actions like launching a deployment, completing onboarding, or publishing a release.",
      "Primary hero or upgrade CTAs where tactile celebratory feedback reinforces completion.",
      "Interfaces wanting physics celebration without adding third-party canvas dependencies.",
    ],
    whenNotToUse: [
      "Destructive actions like deleting records or revoking keys.",
      "High-frequency toolbar controls clicked repeatedly in rapid succession.",
      "Compact table row actions where floating bursts obscure neighboring cells.",
    ],
  },
  "stack-carousel": {
    overview:
      "An interactive 3D swipeable card deck pairing drag-throw spring physics and custom built-in artwork cards with a synchronized expandable detail inspector.",
    whenToUse: [
      "Product feature tours, studio case-study decks, and visual onboarding galleries.",
      "Editorial landing sections where physical drag gestures communicate craft better than flat grids.",
      "Light and Dark showcases pairing visual artwork on the left with structured metadata on the right.",
    ],
    whenNotToUse: [
      "Comparison tables where users must inspect 4+ items side-by-side simultaneously.",
      "Long text documentation that requires linear vertical scrolling.",
      "Strict form wizards where forward progress requires field validation.",
    ],
  },
  "notch-island": {
    overview:
      "A MacBook-style notch that hangs from the top of its container, expands into a profile card on hover or tap, shows a live clock, and morphs into short live activities.",
    whenToUse: [
      "Portfolios and personal sites that want an OS-style identity card.",
      "Desktop-like web apps surfacing short status updates such as sending, charging, or syncing.",
      "Landing heroes where one memorable interactive detail sets the tone.",
    ],
    whenNotToUse: [
      "Critical errors or messages the user must read and acknowledge.",
      "Pages that already have a fixed header occupying the top center.",
      "Primary navigation that needs to be visible without hovering.",
    ],
  },
  "macos-dock": {
    overview:
      "A frosted glass dock with spring-driven cursor magnification, hover tooltips, running indicators, and dividers. Magnification switches off on small screens and for reduced motion.",
    whenToUse: [
      "Portfolio OS layouts, desktop-like web apps, and launcher bars.",
      "A small set of social or app links that should feel tactile.",
      "Bottom-centered quick actions with recognizable icons.",
    ],
    whenNotToUse: [
      "Navigation with more than about eight destinations.",
      "Text-first menus where icons alone would be ambiguous.",
      "Dense mobile interfaces that already have a bottom tab bar.",
    ],
  },
  "ios-siri": {
    overview:
      "An iPhone running Apple Intelligence Siri: the Dynamic Island opens into a liquid glass wave, the question types out, and the island morphs into an answer, message or weather card. Pure canvas and shaders, no 3D model to download.",
    whenToUse: [
      "Landing pages for AI assistants, voice products and mobile apps.",
      "Feature sections that need a product demo without shipping a video.",
      "Launch pages where an animated device carries the hero.",
    ],
    whenNotToUse: [
      "A real voice interface: this is a scripted animation and does not listen.",
      "Pages with many animated WebGL elements already on screen.",
      "Tight bundles that cannot take three.js as a dependency.",
    ],
  },
  "tag-input": {
    overview:
      "A recessed double-bordered tag composer engineered with spring popLayout chip transitions, Enter/comma commit, Backspace deletion, and a tabular limit indicator.",
    whenToUse: [
      "Filtering dashboards, adding skills or stack keywords, and assigning multi-label metadata.",
      "Compact settings forms where keyboard-first entry speeds up power users.",
      "Interfaces wanting clean tactile chips with zero layout jitter as items wrap across rows.",
    ],
    whenNotToUse: [
      "Selecting a single option from a fixed list — use a segmented control or select instead.",
      "Long freeform paragraphs or multi-sentence notes.",
      "Complex searchable multi-selects with hundreds of remote async records.",
    ],
  },
  "event-scheduler": {
    overview:
      "A self-contained Month & Agenda calendar workspace with date indicators, an inline spring event creation sheet, quick deletion, and one-click CSV export.",
    whenToUse: [
      "Product release calendars, team sprint planners, and booking/scheduling dashboards.",
      "Admin workspaces needing a clean zero-dependency calendar block that adapts to Light and Dark modes.",
      "Interactive SaaS demos showcasing live stateful CRUD interactions right in the browser.",
    ],
    whenNotToUse: [
      "Simple date-of-birth pickers inside a checkout or signup form.",
      "Full Google Calendar clones requiring multi-timezone drag-resizing across 20 simultaneous resources.",
      "Read-only timeline logs where a vertical commit or activity list communicates faster.",
    ],
  },
  "dynamic-checkout": {
    overview:
      "A 4-step morphing checkout flow pairing directional blur-slide transitions, live card formatting, and an interactive 3D flipping metal card triggered automatically on CVV focus.",
    whenToUse: [
      "SaaS upgrade modals, digital license checkouts, and compact single-product payment flows.",
      "Product demos highlighting smooth spring height morphing across multi-step forms.",
      "Modern billing experiences where live visual card feedback increases user confidence.",
    ],
    whenNotToUse: [
      "Complex multi-vendor shopping carts with dozens of line items and shipping calculators.",
      "Regulated flows requiring embedded third-party hosted iframe elements without custom card inputs.",
      "Single-click saved-card purchases where a 3-step wizard adds unnecessary friction.",
    ],
  },
  "smart-code-diff": {
    overview:
      "An adaptive Light & Dark split/unified code diff inspector with file switcher tabs, one-click copy, and a spring-animated verification terminal drawer.",
    whenToUse: [
      "AI coding agent review panels, refactor previews, and developer documentation comparisons.",
      "Changelog and migration guides contrasting before/after snippets cleanly.",
      "Engineering landing pages showcasing code quality or automated optimization workflows.",
    ],
    whenNotToUse: [
      "Single static code snippets that have no before/after comparison.",
      "Full IDE editors requiring multi-file LSP autocomplete and live debugging.",
      "Non-technical consumer dashboards where source diffs create cognitive noise.",
    ],
  },
  "signature-pad": {
    overview:
      "A HiDPI calligraphic signature pad with speed-reactive ink physics, live pixel-dust evaporation on clear, stroke-by-stroke replay, a liquid morphing seal dock, and PNG export.",
    whenToUse: [
      "Contract approvals, transfer authorizations, delivery confirmations, and onboarding agreements.",
      "Mobile and desktop touch/pointer workflows needing crisp pressure-like handwritten ink.",
      "Fintech and legal interfaces requiring verified signature confirmation with downloadable PNG output.",
    ],
    whenNotToUse: [
      "Simple checkbox terms-of-service agreements where typing or clicking is faster.",
      "Freehand illustration canvases needing layers, brush palettes, and vector editing.",
      "Zero-JS static forms without client-side canvas support.",
    ],
  },
  "ai-prompt-lens": {
    overview:
      "A double-bezel AI model pedestal featuring official Claude, Gemini, ChatGPT, and Cursor brand SVGs, ambient auto-cycling focus lift, 3D hover tilt, and a feathered blur-fade streaming preview sheet.",
    whenToUse: [
      "AI feature bento tiles and hero product showcases illustrating multi-model orchestration.",
      "Minimal marketing surfaces needing recognizable brand logos and calm ambient motion.",
    ],
    whenNotToUse: [
      "Full conversational chat interfaces needing thread history, file uploads, and streaming transcripts.",
    ],
  },
  "inline-mention-card": {
    overview:
      "A double-bezel code review vignette pairing an accented diff metric with a reviewer reply, subtle hover tilt, ambient open/resolved cycling, and tactile one-click resolution.",
    whenToUse: [
      "Developer tools, PR review, and team collaboration feature cards.",
      "Bento grids needing crisp interactive feedback without heavy dashboard chrome.",
    ],
    whenNotToUse: [
      "Full threaded discussion panels — use Fade UI's Comment Thread component instead.",
    ],
  },
  "invoice-sheet-stack": {
    overview:
      "A three-card fanned settlement deck that spreads physically on hover, paired with a 5-segment auto-clearing progress meter, tabular payout amount, and instant settle toggle.",
    whenToUse: [
      "Treasury, fintech, and automated payout capability sections.",
      "Product landing pages replacing static PNG mockups with theme-aware interactive React visuals.",
    ],
    whenNotToUse: [
      "Full accounting ledgers requiring multi-row line items, tax tables, and CSV export.",
    ],
  },
  "kanban-drop-vignette": {
    overview:
      "A feathered vertical sprint queue with ambient auto-focus sweep, hover-reactive physical card tilt, gliding left accent bar, and blur-fade priority status pill.",
    whenToUse: [
      "Project management, issue tracker, and workflow automation bento cards.",
      "Hero or feature sections demonstrating triage clarity in a compact, self-contained visual.",
    ],
    whenNotToUse: [
      "Full interactive project boards — use Fade UI's Kanban Board or Task Manager Workspace instead.",
    ],
  },
  "voice-waveform-card": {
    overview:
      "A minimal text-to-speech illustration pairing a progressive spoken-phrase transcript with a 28-bar reactive waveform, click-to-seek bars, and a tactile speed switcher.",
    whenToUse: [
      "AI voice, audio synthesis, podcast, and accessibility feature cards.",
      "Bento grids replacing static audio mockups with lightweight reactive React visuals.",
    ],
    whenNotToUse: [
      "Full media players requiring real Web Audio PCM decoding, volume sliders, and track playlists.",
    ],
  },
  "usage-flow-bridge": {
    overview:
      "Three miniature Vercel, Supabase, and Stripe usage cards converging along orthogonal SVG rails with traveling accent filaments into a machined hub and consolidated PDF rollup sheet.",
    whenToUse: [
      "Billing aggregation, usage-based metering, ETL, and integration showcase sections.",
      "SaaS landing pages illustrating multi-source consolidation without heavy canvas libraries.",
    ],
    whenNotToUse: [
      "Editable node-graph builders needing drag-and-drop wiring and zoomable viewports.",
    ],
  },
  "webhook-retry-card": {
    overview:
      "A double-bezel webhook delivery trace featuring an official Stripe icon badge, 3 interactive retry attempt rows with gliding selection pill, shimmering retry status, and blur-fade trace notes.",
    whenToUse: [
      "Developer API, webhook reliability, and observability feature bento cards.",
      "SaaS landing sections demonstrating automatic retries and exponential backoff cleanly.",
    ],
    whenNotToUse: [
      "Full production webhook log explorers requiring pagination, JSON body search, and manual replay queues.",
    ],
  },
  "calendar-invite-card": {
    overview:
      "A crisp floating meeting invitation vignette with a soft grayish video badge, shimmering countdown label, attendee avatar stack, and a gliding 3-way RSVP segmented detent.",
    whenToUse: [
      "Scheduling, calendar, and team collaboration capability cards.",
      "Product marketing pages illustrating instant RSVP workflows in a clean floating sheet.",
    ],
    whenNotToUse: [
      "Full calendar event editors — use Fade UI's Calendar Schedule Workspace or Event Scheduler instead.",
    ],
  },
  "search-index-tilt": {
    overview:
      "A perspective-tilted semantic search sheet melting smoothly along a diagonal feathered fade, pairing real micro-snippets, grayish icon boxes, and inner-only result row lerping.",
    whenToUse: [
      "AI search, knowledge-base indexing, and RAG retrieval feature bento cards.",
      "Editorial hero slots needing dimensional perspective depth without heavy 3D canvases.",
    ],
    whenNotToUse: [
      "Interactive command palettes — use a flat, un-tilted search dialog for actual user typing.",
    ],
  },
  "memory-context-tilt": {
    overview:
      "A perspective-tilted agent memory card with feathered bottom fade, animated token window meter, shimmering Active badge, and lerping remembered context rows.",
    whenToUse: [
      "AI assistant memory, personalization, and context-window feature sections.",
      "Product marketing pages illustrating persistent workspace preferences cleanly.",
    ],
    whenNotToUse: [
      "Editable user preference forms where flat checkboxes and inputs are needed.",
    ],
  },
  "token-diff-tooltip": {
    overview:
      "An editorial release-spec illustration featuring borderless glossy gradient inline highlights and a floating sculptural dark tooltip that glides smoothly between metrics.",
    whenToUse: [
      "Changelog, performance benchmark, and documentation product cards.",
      "SaaS landing sections highlighting measurable engineering metrics with zero clutter.",
    ],
    whenNotToUse: [
      "Long-form blog prose where floating tooltips would cover adjacent paragraphs.",
    ],
  },
  "shortcut-command-dock": {
    overview:
      "A hardware-inspired triple-keycap shortcut well (Cmd, K, Return) with real mechanical press travel, a floating dark tooltip, and a borderless glossy gradient command strip.",
    whenToUse: [
      "Keyboard-first productivity, IDE, and command-palette feature bento tiles.",
      "Developer tools illustrating speed and keyboard ergonomics cleanly.",
    ],
    whenNotToUse: [
      "Mobile-only consumer apps where hardware keyboard shortcuts do not apply.",
    ],
  },
  "notification-dismiss-card": {
    overview:
      "A double-bezel alert queue featuring official GitHub, Stripe, and Vercel badges where dismissing any alert dissolves its real rendered pixels via Fade UI's HiDPI dispersion engine.",
    whenToUse: [
      "Activity feeds, notifications, and developer changelog bento tiles.",
      "Showcasing Fade UI's signature pixel-dispersion dismissal with an optional Smooth fallback.",
    ],
    whenNotToUse: [
      "System-level toast queues — use Gravity Toast Stack or Apple Notification Stack instead.",
    ],
  },
  "api-rate-shield": {
    overview:
      "A double-bezel edge rate-limiting vignette with an 18-bar interactive request histogram, dashed cap threshold hairline, glossy status badge, and Normal / Burst / Limit mode switcher.",
    whenToUse: [
      "API gateway, edge security, and developer platform capability sections.",
      "SaaS bento grids illustrating throttling and quota protection without heavy chart libraries.",
    ],
    whenNotToUse: [
      "Live observability consoles needing real-time WebSocket time-series streams and zoom.",
    ],
  },
  "mobile-compose-sheet": {
    overview:
      "A tall portrait iPhone double-bezel vignette melting smoothly at the bottom edge, pairing an iOS status bar, recipient avatar chip, glossy inline highlight, and interactive send detent.",
    whenToUse: [
      "Mobile app showcases, messaging bento tiles, and cross-platform feature sections.",
      "Layouts wanting a narrow portrait silhouette to break up wide rectangular card grids.",
    ],
    whenNotToUse: [
      "Full interactive mobile email composers requiring keyboard attachments and rich formatting.",
    ],
  },
  "timeline-poll-strip": {
    overview:
      "A frameless open vertical timeline rail with feathered top and bottom fade, gliding elevated milestone pill on hover/click, overlapping avatar stack, and shimmering Live tag.",
    whenToUse: [
      "Activity feeds, release milestones, and team voting feature cards.",
      "Minimal bento tiles needing an airy, boxless vertical composition.",
    ],
    whenNotToUse: [
      "Dense multi-day Gantt charts or audit logs with dozens of simultaneous entries.",
    ],
  },
  "file-upload-pill": {
    overview:
      "A compact horizontal file upload vignette pairing a sculptural miniature PDF badge, shimmering Uploading indicator, animated progress bar, and click-to-complete confirmation.",
    whenToUse: [
      "Document management, storage, and form-upload feature bento cards.",
      "Compact horizontal visual slots breaking up taller vertical illustration grids.",
    ],
    whenNotToUse: [
      "Production drag-and-drop file dropzones requiring multi-file queues and server presigned URLs.",
    ],
  },
  "passkey-vault-card": {
    overview:
      "A compact square hardware-security illustration featuring a machined circular Touch ID well, animated SVG verification ring, FIDO2 & AES-256-GCM spec chips, and click-to-authenticate feedback.",
    whenToUse: [
      "Security, enterprise compliance, and passkey authentication landing page sections.",
      "Bento grids needing a crisp square circular-centerpiece silhouette.",
    ],
    whenNotToUse: [
      "Real WebAuthn registration dialogs — wire native navigator.credentials.get() flows separately.",
    ],
  },
  "conversion-lift-card": {
    overview:
      "An architectural MRR growth vignette combining a glossy gradient delta badge, interactive cubic Bezier area sparkline with hover crosshair points, 30d/90d switcher, and official Stripe sync footer.",
    whenToUse: [
      "SaaS landing page growth, revenue, and analytics capability cards.",
      "Hero visual slots showcasing live business traction cleanly without heavy chart libraries.",
    ],
    whenNotToUse: [
      "Full multi-series financial dashboards — use Live Analytics Overview block instead.",
    ],
  },
  "role-access-card": {
    overview:
      "A quiet, restrained workspace permissions vignette pairing real member avatars with an interactive Admin / Editor / Viewer role pill and live scope description.",
    whenToUse: [
      "Enterprise RBAC, team management, and workspace security feature cards.",
      "Minimal SaaS sections wanting realistic, non-flashy access control previews.",
    ],
    whenNotToUse: [
      "Full member management tables requiring search, invites, and bulk actions.",
    ],
  },
  "deploy-region-strip": {
    overview:
      "A low-profile horizontal 3-region double-bezel status strip (IAD1, FRA1, BOM1) with gliding active sheet elevation, live latency readouts, and operational uptime ticks.",
    whenToUse: [
      "Global infrastructure, multi-region deployment, and uptime SLA feature sections.",
      "Compact horizontal bento slots breaking up taller vertical cards.",
    ],
    whenNotToUse: [
      "Global status pages listing 30+ POP regions simultaneously.",
    ],
  },
  "ai-translate-card": {
    overview:
      "An editorial localization vignette pairing muted source prose with a brushed-chromatic metallic rim card, whisper under-glow, gliding ES/JP/FR switcher, and blur-fade translation morphing.",
    whenToUse: [
      "AI localization, multilingual support, and global product landing sections.",
      "Minimal bento cards wanting a refined chromatic sheen without loud neon gradients.",
    ],
    whenNotToUse: [
      "Full translation management dashboards requiring glossaries and side-by-side string tables.",
    ],
  },
  "brand-integrations-card": {
    overview:
      "A double-bezel app connector vignette with a delicate multi-hue chromatic bottom whisper glow, official Gemini, Supabase, and Stripe SVGs in grayish micro-boxes, and interactive connect toggles.",
    whenToUse: [
      "Ecosystem, integrations, and plugin marketplace feature cards.",
      "SaaS landing pages illustrating one-click third-party connections cleanly.",
    ],
    whenNotToUse: [
      "Full OAuth credential configuration drawers needing API key inputs and webhook URLs.",
    ],
  },
  "commit-branch-tree": {
    overview:
      "A colorful multi-branch SVG git commit tree (cobalt main, violet feature, emerald hotfix) with a tapered bottom-only branch glow and interactive gliding commit focus.",
    whenToUse: [
      "Developer tools, version control, CI/CD, and release workflow landing sections.",
      "Bento grids bringing Fade UI's signature commit-tree craft in crisp chromatic color.",
    ],
    whenNotToUse: [
      "Full repository history browsers with hundreds of commits and merge diffs.",
    ],
  },
};

function getEditorialCopy(item: RegistryItem): EditorialDetailCopy {
  if (COMPONENT_EDITORIAL_COPY[item.slug]) {
    return COMPONENT_EDITORIAL_COPY[item.slug];
  }

  const pillarLabel = getPillarMeta(item.pillar).label.toLowerCase();
  return {
    overview: `${item.name} is a self-contained ${pillarLabel.replace(/s$/, "")} crafted for React 19 and Tailwind CSS v4. It inherits your semantic Light and Dark surface tokens directly with zero runtime lock-in.`,
    whenToUse: [
      `Surfacing interactive ${pillarLabel} states where calibrated spring physics improve clarity over static markup.`,
      "Product interfaces that want direct TypeScript source ownership inside src/components/ui.",
      item.hasSound
        ? "Interactive controls where opt-in Web Audio ticks reinforce clicks, toggles, and transitions."
        : "Editorial dashboards and app shells requiring crisp optical contrast in both Light and Dark themes.",
    ],
    whenNotToUse: [
      "Zero-JS static emails or purely static pages where client hydration is unavailable.",
      "High-frequency tables rendering hundreds of simultaneous animated instances on low-power devices.",
      "System forms or dialogs strictly constrained to native browser OS primitives.",
    ],
  };
}

/** Unified Tabbed Stage Code Viewer (Usage + Full Source inside the Stage toggle — Zero Duplication) */
function StageCodeViewer({
  files,
  activeId,
  onSelect,
  onCopy,
  copied,
}: {
  files: ReadonlyArray<{ id: CodeFileTab; label: string; code: string }>;
  activeId: CodeFileTab;
  onSelect: (id: CodeFileTab) => void;
  onCopy: (code: string) => void;
  copied: boolean;
}) {
  const activeFile = files.find((f) => f.id === activeId) ?? files[0];
  const lines = activeFile.code.trimEnd().split("\n");

  return (
    <div className="flex h-[450px] flex-col overflow-hidden rounded-[16px] bg-tile text-foreground sm:h-[500px] dark:bg-[#0b0b0d]">
      {/* Subtle Top File-Tab Bar */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-black/[0.05] px-2.5 dark:border-white/[0.05]">
        <div className="flex min-w-0 items-center gap-1 overflow-x-auto no-scrollbar">
          {files.map((file) => {
            const active = file.id === activeFile.id;
            return (
              <button
                key={file.id}
                type="button"
                onClick={() => onSelect(file.id)}
                className={`relative inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[11.5px] font-medium transition-colors ${
                  active
                    ? "bg-surface text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#1b1b20]"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <FileCode2 className="size-3 opacity-70" strokeWidth={1.7} />
                <span className="truncate">{file.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onCopy(activeFile.code)}
          className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]"
        >
          {copied ? (
            <>
              <Check className="size-3 text-[#10b981]" strokeWidth={2.2} />
              <span className="text-[#10b981]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="size-3" strokeWidth={1.75} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Scrollable Code Body */}
      <div className="no-scrollbar flex-1 overflow-auto">
        <pre className="px-4 py-4 text-[12px] leading-[1.72]">
          <code>
            {lines.map((line, i) => (
              <div key={i} className="flex">
                <span className="mr-4 inline-block w-6 shrink-0 select-none text-right text-[11px] text-faint-foreground/70 tabular-nums">
                  {i + 1}
                </span>
                <span className="whitespace-pre text-foreground/90">{line || " "}</span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}

export function ComponentDetailClient({
  item,
  sourceCode,
}: {
  item: RegistryItem;
  sourceCode?: string;
}) {
  const stageId = useId();
  const installId = useId();
  const { theme, mounted, soundEnabled, toggleSound } = useStudio();

  const defaultAccent = SLUG_SIGNATURE_ACCENT[item.slug] ?? "#2563eb";

  // Interactive Stage State
  const [stageTab, setStageTab] = useState<StageTab>("preview");
  const [codeFileTab, setCodeFileTab] = useState<CodeFileTab>("usage");
  const [stageSurface, setStageSurface] = useState<"auto" | "light" | "dark">("auto");
  const [viewport, setViewport] = useState<ViewportSize>("full");
  const [previewScale, setPreviewScale] = useState<number>(1);
  const [fadeEnabled, setFadeEnabled] = useState<boolean>(true);
  const [accentHex, setAccentHex] = useState<string>(defaultAccent);
  const [controlsOpen, setControlsOpen] = useState<boolean>(false);
  const [fullscreen, setFullscreen] = useState<boolean>(false);
  const [hudCollapsed, setHudCollapsed] = useState<boolean>(false);
  const [replayKey, setReplayKey] = useState<number>(0);

  // Docs & Install State
  const [installTab, setInstallTab] = useState<InstallTab>("cli");
  const [pm, setPm] = useState<PackageManager>("npx");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [activeToc, setActiveToc] = useState<string>("preview");

  const baseDocs = getRegistryDocsMeta(item.slug, item.name);
  const docs = useMemo(
    () => (sourceCode ? { ...baseDocs, code: sourceCode } : baseDocs),
    [baseDocs, sourceCode]
  );
  const editorial = useMemo(() => getEditorialCopy(item), [item]);
  const pillarMeta = getPillarMeta(item.pillar);

  const currentIdx = REGISTRY_MANIFEST.findIndex((entry) => entry.slug === item.slug);
  const prevItem = currentIdx > 0 ? REGISTRY_MANIFEST[currentIdx - 1] : null;
  const nextItem =
    currentIdx >= 0 && currentIdx < REGISTRY_MANIFEST.length - 1
      ? REGISTRY_MANIFEST[currentIdx + 1]
      : null;

  // Related items: prioritize same pillar first, then same domains so there are always 2–3 relevant cards
  const relatedItems = useMemo(() => {
    const samePillar = REGISTRY_MANIFEST.filter(
      (entry) => entry.slug !== item.slug && entry.pillar === item.pillar
    );
    const sameDomain = REGISTRY_MANIFEST.filter(
      (entry) =>
        entry.slug !== item.slug &&
        entry.pillar !== item.pillar &&
        entry.domains.some((d) => item.domains.includes(d))
    );
    const fallback = REGISTRY_MANIFEST.filter(
      (entry) =>
        entry.slug !== item.slug &&
        !samePillar.includes(entry) &&
        !sameDomain.includes(entry)
    );
    return [...samePillar, ...sameDomain, ...fallback].slice(0, 3);
  }, [item]);

  const relatedHeading =
    REGISTRY_MANIFEST.filter((e) => e.slug !== item.slug && e.pillar === item.pillar).length > 0
      ? `More ${pillarMeta.label}`
      : `Related to ${item.name}`;

  const pkgTarget = item.cliCommand.split(" ").pop() ?? `@fade/${item.slug}`;
  const cliParts =
    pm === "pnpm"
      ? { runner: "pnpm dlx", args: "shadcn@latest add", pkg: pkgTarget }
      : pm === "bun"
        ? { runner: "bunx --bun", args: "shadcn@latest add", pkg: pkgTarget }
        : { runner: "npx", args: "shadcn@latest add", pkg: pkgTarget };
  const cliByPm = `${cliParts.runner} ${cliParts.args} ${cliParts.pkg}`;

  const depsList = item.dependencies?.length ? item.dependencies : ["motion", "lucide-react"];
  const manualParts =
    pm === "pnpm"
      ? { runner: "pnpm", args: "add", pkg: depsList.join(" ") }
      : pm === "bun"
        ? { runner: "bun", args: "add", pkg: depsList.join(" ") }
        : { runner: "npm", args: "install", pkg: depsList.join(" ") };
  const manualDepsCmd = `${manualParts.runner} ${manualParts.args} ${manualParts.pkg}`;

  // Reset accent & scroll to top on slug change
  useEffect(() => {
    setAccentHex(SLUG_SIGNATURE_ACCENT[item.slug] ?? "#2563eb");
    setActiveToc("preview");
    const scroller = document.getElementById("workspace-scroll-container");
    if (scroller) scroller.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [item.slug]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("tactile-saved-slugs");
      if (!raw) return;
      const list = JSON.parse(raw) as string[];
      setSaved(list.includes(item.slug));
    } catch {
      // Ignore storage errors
    }
  }, [item.slug]);

  useEffect(() => {
    if (!fullscreen) {
      setHudCollapsed(false);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [fullscreen]);

  // Accurate scroll-spy bound to #workspace-scroll-container
  useEffect(() => {
    const scrollRoot = document.getElementById("workspace-scroll-container");
    const ids = TOC_ITEMS.map((t) => t.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveToc(visible[0].target.id);
        }
      },
      {
        root: scrollRoot,
        rootMargin: "-10% 0px -65% 0px",
        threshold: 0.01,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [item.slug]);

  const scrollToSection = (id: string) => {
    setActiveToc(id);
    playSound("tick");
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const openCodeInStage = (file: CodeFileTab) => {
    setCodeFileTab(file);
    setStageTab("code");
    playSound("tick");
    const previewEl = document.getElementById("preview");
    if (previewEl) {
      previewEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const toggleSave = () => {
    playSound("tick");
    setSaved((prev) => {
      const next = !prev;
      try {
        const raw = window.localStorage.getItem("tactile-saved-slugs");
        const list = raw ? (JSON.parse(raw) as string[]) : [];
        const updated = next
          ? Array.from(new Set([...list, item.slug]))
          : list.filter((s) => s !== item.slug);
        window.localStorage.setItem("tactile-saved-slugs", JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const copyText = (key: string, text: string) => {
    void navigator.clipboard?.writeText(text);
    playSound("copy");
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1500);
  };

  // On an actual phone the preview is locked to the phone layout
  const [isPhone, setIsPhone] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => {
      setIsPhone(mq.matches);
      setViewport(mq.matches || item.slug === "dynamic-island" ? "mobile" : "full");
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [item.slug]);

  const resetControls = () => {
    setAccentHex(defaultAccent);
    setViewport(isPhone || item.slug === "dynamic-island" ? "mobile" : "full");
    setPreviewScale(1);
    setFadeEnabled(true);
    setStageSurface("auto");
    setReplayKey((k) => k + 1);
    playSound("morph");
  };

  const resolvedStageDark =
    stageSurface === "dark" || (stageSurface === "auto" && mounted && theme === "dark");

  const viewportLabel =
    viewport === "mobile"
      ? "iPhone · 342px"
      : viewport === "tablet"
        ? "iPad · 720px"
        : "Desktop · 100%";

  /** Persistent Spring-Morphing Device Preview Canvas: Seamless Desktop ↔ iPad Pro ↔ iPhone Hardware Morph */
  const renderPreviewCanvas = (isFullscreenView = false) => {
    const isDeviceFrame = !isFullscreenView && viewport !== "full";
    // Workspace blocks fill the whole screen, like a real app
    const isFullBleed =
      (item.pillar === "blocks" && item.slug !== "editorial-bento-block") ||
      item.slug === "precision-stock-chart" ||
      item.slug === "orderbook-depth-chart" ||
      item.slug === "market-treemap-chart" ||
      item.slug === "slide-over-sheet";
    // The island demo lives in the phone's own Dynamic Island
    const isIslandOnPhone = !isFullscreenView && viewport === "mobile" && item.slug === "dynamic-island";
    const screenThemeClass = resolvedStageDark
      ? "dark bg-[#0b0b0d] text-white"
      : "bg-tile text-[#09090b]";

    const isEdgeToEdgeFullscreen = isFullscreenView;
    const targetMaxWidth: number | string =
      isEdgeToEdgeFullscreen
        ? "100%"
        : viewport === "mobile"
          ? 342
          : viewport === "tablet"
            ? 740
            : 2000;
    const targetOuterRadius =
      isEdgeToEdgeFullscreen
        ? 0
        : viewport === "mobile"
          ? 50
          : viewport === "tablet"
            ? 34
            : 16;
    const targetOuterPadding =
      isEdgeToEdgeFullscreen
        ? 0
        : viewport === "mobile"
          ? 7
          : viewport === "tablet"
            ? 8
            : 0;
    const targetInnerRadius =
      isEdgeToEdgeFullscreen
        ? 0
        : viewport === "mobile"
          ? 43
          : viewport === "tablet"
            ? 26
            : 16;
    const targetScreenHeight: number | string =
      isEdgeToEdgeFullscreen
        ? "100dvh"
        : viewport === "mobile"
          ? 658
          : viewport === "tablet"
            ? 642
            : "auto";

    return (
      <motion.div
        animate={{
          paddingTop: isDeviceFrame ? 28 : 0,
          paddingBottom: isDeviceFrame ? (isFullscreenView ? 72 : 28) : 0,
          paddingLeft: isDeviceFrame && !isPhone ? 12 : 0,
          paddingRight: isDeviceFrame && !isPhone ? 12 : 0,
        }}
        transition={DEVICE_MORPH_SPRING}
        className={`relative flex w-full items-center justify-center transition-colors duration-300 ${
          isEdgeToEdgeFullscreen ? "h-full rounded-none" : "rounded-[16px]"
        } ${
          isDeviceFrame
            ? isFullscreenView
              ? "min-h-full bg-transparent"
              : "bg-black/[0.018] dark:bg-white/[0.015]"
            : "bg-transparent"
        }`}
      >
        {/* Stage Controls Popover — Double-Bezel Matte Fade UI Inspector */}
        <AnimatePresence>
          {controlsOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
              className={`absolute right-3.5 top-3.5 z-30 w-[252px] rounded-[15px] p-[4px] ${
                resolvedStageDark
                  ? "bg-[#0e0e11]/95 shadow-[0_20px_44px_-14px_rgba(0,0,0,0.85)]"
                  : "bg-[#f4f4f6]/95 shadow-[0_16px_38px_-14px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.06]"
              }`}
            >
              <div
                className={`rounded-[11.5px] p-3.5 ${
                  resolvedStageDark
                    ? "bg-[#141416] text-white"
                    : "bg-white text-[#09090b] ring-1 ring-black/[0.045]"
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[11.5px] font-medium tracking-[-0.012em]">
                    Stage settings
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="Reset controls"
                      onClick={resetControls}
                      className={`grid size-5.5 cursor-pointer place-items-center rounded-[6px] opacity-60 transition-all hover:opacity-100 ${
                        resolvedStageDark ? "hover:bg-[#23232c]" : "hover:bg-black/[0.05]"
                      }`}
                    >
                      <RotateCcw className="size-3" />
                    </button>
                    <button
                      type="button"
                      aria-label="Close controls"
                      onClick={() => setControlsOpen(false)}
                      className={`grid size-5.5 cursor-pointer place-items-center rounded-[6px] opacity-60 transition-all hover:opacity-100 ${
                        resolvedStageDark ? "hover:bg-[#23232c]" : "hover:bg-black/[0.05]"
                      }`}
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3 text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="opacity-60">Accent</span>
                    <div className="flex items-center gap-1.5">
                      {ACCENT_SWATCHES.map((s) => {
                        const active = accentHex === s.hex;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            title={s.label}
                            onClick={() => {
                              setAccentHex(s.hex);
                              playSound("tick");
                            }}
                            style={{ backgroundColor: s.hex }}
                            className={`size-3.5 cursor-pointer rounded-full transition-all ${
                              active
                                ? "scale-110 ring-2 ring-current/45 ring-offset-1 ring-offset-transparent"
                                : "opacity-65 hover:opacity-100"
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="opacity-60">Scale</span>
                    <div
                      className={`inline-flex items-center gap-0.5 rounded-[7px] p-0.5 ${
                        resolvedStageDark ? "bg-[#0f0f12]" : "bg-[#f4f4f6]"
                      }`}
                    >
                      {[0.9, 1, 1.1].map((sc) => {
                        const active = previewScale === sc;
                        return (
                          <button
                            key={sc}
                            type="button"
                            onClick={() => {
                              setPreviewScale(sc);
                              playSound("tick");
                            }}
                            className={`cursor-pointer rounded-[5px] px-2 py-0.5 text-[10px] font-medium tabular-nums transition-colors ${
                              active
                                ? resolvedStageDark
                                  ? "bg-[#23232c] text-white"
                                  : "bg-white text-black shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
                                : "opacity-55 hover:opacity-100"
                            }`}
                          >
                            {Math.round(sc * 100)}%
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {FADE_FX_SLUGS.has(item.slug) && (
                    <div
                      className={`flex items-center justify-between gap-2 border-t pt-2.5 ${
                        resolvedStageDark ? "border-white/[0.06]" : "border-black/[0.06]"
                      }`}
                    >
                      <span className="opacity-60">Fade FX</span>
                      <div
                        className={`inline-flex items-center gap-0.5 rounded-[7px] p-0.5 ${
                          resolvedStageDark ? "bg-[#0f0f12]" : "bg-[#f4f4f6]"
                        }`}
                      >
                        {(
                          [
                            { id: true, label: "On" },
                            { id: false, label: "Off" },
                          ] as const
                        ).map((opt) => {
                          const active = fadeEnabled === opt.id;
                          return (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() => {
                                setFadeEnabled(opt.id);
                                playSound("tick");
                              }}
                              className={`cursor-pointer rounded-[5px] px-2.5 py-0.5 text-[10px] font-medium transition-colors ${
                                active
                                  ? resolvedStageDark
                                    ? "bg-[#23232c] text-white"
                                    : "bg-white text-black shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
                                  : "opacity-55 hover:opacity-100"
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div
                    className={`flex items-center justify-between gap-2 ${
                      FADE_FX_SLUGS.has(item.slug)
                        ? ""
                        : `border-t pt-2.5 ${
                            resolvedStageDark ? "border-white/[0.06]" : "border-black/[0.06]"
                          }`
                    }`}
                  >
                    <span className="opacity-60">Audio SFX</span>
                    <div
                      className={`inline-flex items-center gap-0.5 rounded-[7px] p-0.5 ${
                        resolvedStageDark ? "bg-[#0f0f12]" : "bg-[#f4f4f6]"
                      }`}
                    >
                      {(
                        [
                          { id: true, label: "On" },
                          { id: false, label: "Off" },
                        ] as const
                      ).map((opt) => {
                        const active = soundEnabled === opt.id;
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() => {
                              if (active) return;
                              toggleSound();
                            }}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-2.5 py-0.5 text-[10px] font-medium transition-colors ${
                              active
                                ? resolvedStageDark
                                  ? "bg-[#23232c] text-white"
                                  : "bg-white text-black shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
                                : "opacity-55 hover:opacity-100"
                            }`}
                          >
                            {opt.id && active && (
                              <Volume2 className="size-2.5 text-[#2563eb]" />
                            )}
                            {!opt.id && active && (
                              <VolumeX className="size-2.5 opacity-70" />
                            )}
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SINGLE PERSISTENT MORPHING HARDWARE CHASSIS */}
        <motion.div
          animate={{
            maxWidth: targetMaxWidth,
            borderRadius: targetOuterRadius,
            padding: isPhone ? 4 : targetOuterPadding,
          }}
          transition={DEVICE_MORPH_SPRING}
          className={`relative w-full transition-colors duration-300 ${
            isEdgeToEdgeFullscreen ? "h-full" : ""
          } ${
            isDeviceFrame
              ? "border border-black/[0.13] bg-background dark:border-white/[0.15]"
              : "border border-transparent bg-transparent"
          }`}
        >
          {/* iPhone Hardware Side Buttons (Smoothly Fade In/Out) */}
          <AnimatePresence>
            {viewport === "mobile" && (
              <motion.div
                key="mobile-buttons"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                aria-hidden="true"
                className="pointer-events-none"
              >
                <span className="absolute -left-[3px] top-[106px] h-6 w-[2.5px] rounded-l-full border-y border-l border-black/[0.14] bg-background dark:border-white/[0.16]" />
                <span className="absolute -left-[3px] top-[148px] h-11 w-[2.5px] rounded-l-full border-y border-l border-black/[0.14] bg-background dark:border-white/[0.16]" />
                <span className="absolute -left-[3px] top-[204px] h-11 w-[2.5px] rounded-l-full border-y border-l border-black/[0.14] bg-background dark:border-white/[0.16]" />
                <span className="absolute -right-[3px] top-[168px] h-15 w-[2.5px] rounded-r-full border-y border-r border-black/[0.14] bg-background dark:border-white/[0.16]" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* iPad Pro Hardware Top & Left Buttons (Smoothly Fade In/Out) */}
          <AnimatePresence>
            {viewport === "tablet" && (
              <motion.div
                key="tablet-buttons"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                aria-hidden="true"
                className="pointer-events-none"
              >
                <span className="absolute -top-[3px] right-[88px] h-[2.5px] w-9 rounded-t-full border-x border-t border-black/[0.14] bg-background dark:border-white/[0.16]" />
                <span className="absolute -top-[3px] right-[44px] h-[2.5px] w-9 rounded-t-full border-x border-t border-black/[0.14] bg-background dark:border-white/[0.16]" />
                <span className="absolute -left-[3px] top-[52px] h-10 w-[2.5px] rounded-l-full border-y border-l border-black/[0.14] bg-background dark:border-white/[0.16]" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* SINGLE PERSISTENT INNER SCREEN */}
          <motion.div
            animate={{
              height: targetScreenHeight,
              borderRadius: targetInnerRadius,
            }}
            transition={DEVICE_MORPH_SPRING}
            className={`relative flex w-full flex-col overflow-hidden transition-colors duration-200 ${
              isDeviceFrame
                ? "device-screen border border-black/[0.08] dark:border-white/[0.09]"
                : "min-h-[420px] border border-transparent"
            } ${screenThemeClass}`}
          >
            {/* Animated Top Status Bar (Morphs Cleanly In/Out for iPhone & iPad) */}
            <AnimatePresence initial={false}>
              {viewport === "mobile" && (
                <motion.div
                  key="mobile-status"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 48 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={DEVICE_MORPH_SPRING}
                  className={`pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between overflow-hidden px-6 pt-2 ${
                    isIslandOnPhone ? "z-0" : "device-status-fade z-20"
                  }`}
                >
                  <span className="text-[11px] font-semibold tracking-[-0.01em] opacity-75 tabular-nums">
                    9:41
                  </span>

                  {!isIslandOnPhone && (
                    <span
                      aria-hidden="true"
                      className="absolute left-1/2 top-3 flex h-[20px] w-[82px] -translate-x-1/2 items-center justify-end rounded-full bg-black/[0.09] px-2 dark:bg-white/[0.1]"
                    >
                      <span className="size-1.5 rounded-full bg-black/[0.22] dark:bg-white/[0.26]" />
                    </span>
                  )}

                  <div className="flex items-center gap-1.5 opacity-65" aria-hidden="true">
                    <span className="flex items-end gap-[1.5px]">
                      <span className="h-[4px] w-[2px] rounded-full bg-current" />
                      <span className="h-[6px] w-[2px] rounded-full bg-current" />
                      <span className="h-[8px] w-[2px] rounded-full bg-current" />
                      <span className="h-[10px] w-[2px] rounded-full bg-current opacity-40" />
                    </span>
                    <span className="flex h-[9px] w-[17px] items-center rounded-[2.5px] border border-current/70 p-[1px]">
                      <span className="h-full w-[78%] rounded-[1px] bg-current" />
                    </span>
                  </div>
                </motion.div>
              )}

              {viewport === "tablet" && (
                <motion.div
                  key="tablet-status"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 36 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={DEVICE_MORPH_SPRING}
                  className="device-status-fade pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between overflow-hidden px-5 text-[10.5px]"
                >
                  <div className="flex items-center gap-2 font-medium opacity-65 tabular-nums">
                    <span>9:41</span>
                    <span className="opacity-45">·</span>
                    <span className="font-normal">iPadOS</span>
                  </div>

                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 size-[6.5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/[0.14] ring-[2px] ring-black/[0.04] dark:bg-white/[0.18] dark:ring-white/[0.05]"
                  />

                  <div className="flex items-center gap-2 opacity-60">
                    <span className="text-[10px] tabular-nums">100%</span>
                    <span
                      aria-hidden="true"
                      className="flex h-[9px] w-[17px] items-center rounded-[2.5px] border border-current/70 p-[1px]"
                    >
                      <span className="h-full w-full rounded-[1px] bg-current" />
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Persistent Live Component Stage (Never Remounts on Device Switch!) */}
            <div
              className={`relative ${item.slug === "notch-island" ? "z-30" : "z-10"} flex min-h-0 flex-1 justify-center transition-[padding] duration-300 ${
                isEdgeToEdgeFullscreen && isFullBleed
                  ? "h-full items-stretch overflow-hidden p-0"
                  : isIslandOnPhone || item.slug === "notch-island"
                    ? "items-stretch overflow-hidden p-0"
                    : isFullBleed
                      ? `overflow-y-auto [align-items:safe_center] ${viewport === "mobile" ? "pt-12" : viewport === "tablet" ? "pt-9" : "p-0"}`
                      : viewport === "mobile"
                        ? "overflow-auto px-3 pb-5 pt-14 [align-items:safe_center]"
                        : viewport === "tablet"
                          ? "overflow-auto px-6 pb-6 pt-11 [align-items:safe_center]"
                          : isFullscreenView
                            ? "overflow-auto p-6 pb-20 [align-items:safe_center] sm:p-10 sm:pb-20"
                            : "overflow-x-auto p-3 [align-items:safe_center] sm:p-10"
              }`}
            >
              <div
                key={`${replayKey}-${stageSurface}`}
                style={{ transform: `scale(${previewScale})` }}
                className={`flex w-full min-w-0 origin-center justify-center transition-transform duration-200 ${
                  isIslandOnPhone ||
                  item.slug === "notch-island" ||
                  item.slug === "slide-over-sheet" ||
                  (isEdgeToEdgeFullscreen && isFullBleed)
                    ? "h-full items-stretch"
                    : "items-center"
                }`}
              >
                <FitInteractiveContext.Provider value>
                  {renderRegistryPreview(item.slug, {
                    accentHex,
                    soundEnabled,
                    fadeEnabled,
                    compact: viewport === "mobile" && SCALE_ON_PHONE.has(item.slug),
                    onDevice: isIslandOnPhone,
                    fullscreen: isEdgeToEdgeFullscreen,
                  })}
                </FitInteractiveContext.Provider>
              </div>
            </div>

            {/* Animated Bottom Home Indicator Pill */}
            <AnimatePresence initial={false}>
              {isDeviceFrame && (
                <motion.div
                  key="device-home-bar"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: viewport === "mobile" ? 28 : 24 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={DEVICE_MORPH_SPRING}
                  className="flex shrink-0 items-center justify-center overflow-hidden pb-1"
                >
                  <motion.span
                    aria-hidden="true"
                    animate={{ width: viewport === "mobile" ? 108 : 144 }}
                    transition={DEVICE_MORPH_SPRING}
                    className="h-[4px] rounded-full bg-current opacity-20"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </motion.div>
    );
  };

  return (
    <>
      <WorkspaceShell
        activePillar={item.pillar}
        activeSlug={item.slug}
        breadcrumbs={[
          { label: "fade ui", href: "/" },
          { label: "Library", href: "/library" },
          { label: pillarMeta.label, href: pillarMeta.href },
          { label: item.name },
        ]}
      >
        {/* WORKSPACE BODY: Wide Tight-Edge Column + Compact Sticky Right Git-Commit Rail */}
        <div className="flex w-full flex-1 gap-6 px-2.5 pb-16 pt-5 sm:px-5 lg:gap-7">
          {/* MAIN CONTENT COLUMN (Expanded Width, Tighter Side Gaps) */}
          <main className="min-w-0 flex-1">
            {/* HEADER BLOCK */}
            <div className="flex flex-col justify-between gap-4 px-1 pb-5 sm:flex-row sm:items-end">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                  <Link
                    href={pillarMeta.href}
                    onClick={() => playSound("tick")}
                    className="font-medium text-muted-foreground no-underline transition-colors hover:text-foreground"
                  >
                    {pillarMeta.label}
                  </Link>
                  <span className="opacity-35">·</span>
                  <span className={item.tier === "pro" ? "badge-pro" : "badge-free"}>
                    {item.tier === "pro" ? "Pro" : "Free"}
                  </span>
                  {item.hasSound && (
                    <>
                      <span className="opacity-35">·</span>
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <Volume2 className="size-3 opacity-75" strokeWidth={1.7} />
                        <span>Audio SFX</span>
                      </span>
                    </>
                  )}
                </div>

                <h1 className="mt-2 text-[21px] font-medium leading-[1.2] tracking-[-0.032em] text-foreground sm:text-[24px]">
                  {item.name}
                </h1>
                <p className="mt-1.5 max-w-[640px] text-[13.5px] leading-[1.6] text-muted-foreground">
                  {item.summary}
                </p>
              </div>

              {/* Clean Compact Header Actions */}
              <div className="flex shrink-0 items-center gap-1.5 self-start sm:self-end">
                <button
                  type="button"
                  onClick={() => copyText("header-cli", cliByPm)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] bg-tile px-3 text-[11.5px] font-medium text-foreground transition-opacity hover:opacity-85 dark:bg-[#0b0b0d]"
                >
                  <Terminal className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                  <span className="max-w-[160px] truncate">{pkgTarget}</span>
                  {copiedKey === "header-cli" ? (
                    <Check className="size-3 text-[#10b981]" strokeWidth={2.3} />
                  ) : (
                    <Copy className="size-3 text-muted-foreground" strokeWidth={1.75} />
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleSave}
                  aria-label={saved ? "Remove bookmark" : "Bookmark component"}
                  className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[11.5px] font-medium transition-colors ${
                    saved
                      ? "bg-foreground text-background"
                      : "bg-tile text-muted-foreground hover:text-foreground dark:bg-[#0b0b0d]"
                  }`}
                >
                  <Bookmark
                    className={`size-3.5 ${saved ? "fill-current" : ""}`}
                    strokeWidth={1.7}
                  />
                  <span className="hidden sm:inline">{saved ? "Saved" : "Save"}</span>
                </button>
              </div>
            </div>

            {/* ============================================================
                SECTION 1: BORDERLESS EXPANSIVE PREVIEW CANVAS + QUIET TOOLBAR
               ============================================================ */}
            <section id="preview" className="scroll-mt-20">
              {/* Quiet Single-Row Stage Controls */}
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
                {/* Left: Preview | Code */}
                <LayoutGroup id={`${stageId}-tabs`}>
                  <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-white/[0.05]">
                    {(
                      [
                        { id: "preview", label: "Preview", icon: Eye },
                        { id: "code", label: "Code", icon: Code2 },
                      ] as const
                    ).map((t) => {
                      const Icon = t.icon;
                      const active = stageTab === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setStageTab(t.id);
                            playSound("tick");
                          }}
                          className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-[6.5px] px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                            active
                              ? "text-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId={`${stageId}-pill`}
                              transition={SPRING_SNAPPY}
                              className="pointer-events-none absolute inset-0 rounded-[6.5px] bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#1e1e23]"
                            />
                          )}
                          <Icon className="relative z-10 size-3.5" strokeWidth={1.7} />
                          <span className="relative z-10">{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </LayoutGroup>

                {/* Center: Full-Canvas Device Switcher (With Gliding Spring Pill) */}
                {stageTab === "preview" && (
                  <LayoutGroup id={`${stageId}-viewport`}>
                    <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-white/[0.05]">
                      {(
                        [
                          { id: "full", icon: Laptop, label: "Desktop (100%)" },
                          { id: "tablet", icon: Tablet, label: "iPad (740px)" },
                          { id: "mobile", icon: Smartphone, label: "iPhone (342px)" },
                        ] as const
                      ).map((vp) => {
                        const Icon = vp.icon;
                        const active = viewport === vp.id;
                        return (
                          <button
                            key={vp.id}
                            type="button"
                            title={vp.label}
                            aria-label={vp.label}
                            disabled={isPhone && vp.id !== "mobile"}
                            onClick={() => {
                              setViewport(vp.id);
                              playSound("tick");
                            }}
                            className={`relative grid size-6.5 cursor-pointer place-items-center rounded-[6px] transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
                              active
                                ? "text-foreground"
                                : "text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId={`${stageId}-vp-pill`}
                                transition={SPRING_SNAPPY}
                                className="pointer-events-none absolute inset-0 rounded-[6px] bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#1e1e23]"
                              />
                            )}
                            <Icon className="relative z-10 size-3.5" strokeWidth={1.7} />
                          </button>
                        );
                      })}
                    </div>
                  </LayoutGroup>
                )}

                {/* Right: Stage Theme | Replay | Controls | Fullscreen */}
                <div className="flex items-center gap-1">
                  {stageTab === "preview" && (
                    <>
                      <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-white/[0.05]">
                        <button
                          type="button"
                          title="Light canvas"
                          aria-label="Light canvas"
                          onClick={() => {
                            setStageSurface("light");
                            playSound("tick");
                          }}
                          className={`grid size-6 cursor-pointer place-items-center rounded-[6px] transition-colors ${
                            !resolvedStageDark
                              ? "bg-surface text-foreground shadow-xs dark:bg-[#1e1e23]"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <Sun className="size-3" strokeWidth={1.8} />
                        </button>
                        <button
                          type="button"
                          title="Dark canvas"
                          aria-label="Dark canvas"
                          onClick={() => {
                            setStageSurface("dark");
                            playSound("tick");
                          }}
                          className={`grid size-6 cursor-pointer place-items-center rounded-[6px] transition-colors ${
                            resolvedStageDark
                              ? "bg-surface text-foreground shadow-xs dark:bg-[#1e1e23]"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <Moon className="size-3" strokeWidth={1.8} />
                        </button>
                      </div>

                      <button
                        type="button"
                        title="Replay animation"
                        aria-label="Replay animation"
                        onClick={() => {
                          setReplayKey((k) => k + 1);
                          playSound("morph");
                        }}
                        className="grid size-7 cursor-pointer place-items-center rounded-[7px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.07]"
                      >
                        <RotateCcw className="size-3.5" strokeWidth={1.7} />
                      </button>

                      <button
                        type="button"
                        title="Stage controls"
                        aria-label="Stage controls"
                        onClick={() => {
                          setControlsOpen((o) => !o);
                          playSound("tick");
                        }}
                        className={`grid size-7 cursor-pointer place-items-center rounded-[7px] transition-colors ${
                          controlsOpen
                            ? "bg-surface text-foreground shadow-xs dark:bg-[#1e1e23]"
                            : "text-muted-foreground hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.07]"
                        }`}
                      >
                        <SlidersHorizontal className="size-3.5" strokeWidth={1.7} />
                      </button>

                      <button
                        type="button"
                        title="Fullscreen preview"
                        aria-label="Fullscreen preview"
                        onClick={() => {
                          setFullscreen(true);
                          playSound("morph");
                        }}
                        className="grid size-7 cursor-pointer place-items-center rounded-[7px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground dark:hover:bg-white/[0.07]"
                      >
                        <Maximize2 className="size-3.5" strokeWidth={1.7} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* BORDERLESS FULL-BLEED CANVAS (Zero Outer Box / Zero Border) */}
              <AnimatePresence mode="wait" initial={false}>
                {stageTab === "preview" ? (
                  <motion.div
                    key="preview"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                  >
                    {renderPreviewCanvas(false)}
                  </motion.div>
                ) : (
                  <motion.div
                    key="code"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                  >
                    <StageCodeViewer
                      files={[
                        { id: "usage", label: "Example.tsx", code: docs.usageCode },
                        {
                          id: "source",
                          label: item.files[0] ?? `src/components/ui/${item.slug}.tsx`,
                          code: docs.code,
                        },
                      ]}
                      activeId={codeFileTab}
                      onSelect={(next) => {
                        setCodeFileTab(next);
                        playSound("tick");
                      }}
                      copied={copiedKey === `stage-${codeFileTab}`}
                      onCopy={(snippet) => copyText(`stage-${codeFileTab}`, snippet)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </section>

            {/* ============================================================
                SECTION 2: HERO-STYLE SOFT DOCK CLI INSTALLATION COMPOSER
               ============================================================ */}
            <section
              id="installation"
              className="mt-8 scroll-mt-20 border-t border-black/[0.06] px-1 pt-7 dark:border-white/[0.06]"
            >
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-[15px] font-medium tracking-[-0.024em] text-foreground">
                    Installation
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-muted-foreground">
                    Add straight to your repository via CLI, manual install, or MCP.
                  </p>
                </div>

                {/* Single Quiet Method Switcher */}
                <LayoutGroup id={`${installId}-tabs`}>
                  <div className="inline-flex items-center gap-0.5 rounded-[9px] bg-black/[0.04] p-0.5 dark:bg-white/[0.05]">
                    {(
                      [
                        { id: "cli", label: "CLI", icon: Terminal },
                        { id: "manual", label: "Manual", icon: FileCode2 },
                        { id: "mcp", label: "MCP", icon: Cpu },
                      ] as const
                    ).map((tab) => {
                      const Icon = tab.icon;
                      const active = installTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            setInstallTab(tab.id);
                            playSound("tick");
                          }}
                          className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            active
                              ? "text-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId={`${installId}-pill`}
                              transition={SPRING_SNAPPY}
                              className="pointer-events-none absolute inset-0 rounded-[7px] bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#1e1e23]"
                            />
                          )}
                          <Icon className="relative z-10 size-3" strokeWidth={1.7} />
                          <span className="relative z-10">{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </LayoutGroup>
              </div>

              {/* Compact Hero-Width Soft Dock + Right Companion File & Deps Card */}
              <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-stretch">
                {/* LEFT: Compact Required-Width Soft Dock CLI Composer */}
                <div className="relative w-full lg:w-[500px] lg:shrink-0">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-5 -bottom-1.5 h-5 rounded-[18px] bg-black/[0.035] blur-[8px] dark:bg-black/55"
                  />

                  <div className="relative flex h-full flex-col justify-between rounded-[18px] bg-[#f4f4f6] p-[4px] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_24px_-14px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.05] dark:bg-[#0e0e10] dark:shadow-[0_16px_32px_-12px_rgba(0,0,0,0.7)] dark:ring-white/[0.06]">
                    {/* Top Inner Elevated Command Pill (Exact Hero Composer Language) */}
                    <div
                      onClick={() =>
                        copyText(
                          `install-${installTab}`,
                          installTab === "cli"
                            ? cliByPm
                            : installTab === "manual"
                              ? manualDepsCmd
                              : item.mcpPrompt
                        )
                      }
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          copyText(
                            `install-${installTab}`,
                            installTab === "cli"
                              ? cliByPm
                              : installTab === "manual"
                                ? manualDepsCmd
                                : item.mcpPrompt
                          );
                        }
                      }}
                      className="group flex cursor-pointer items-center justify-between gap-2.5 rounded-[14px] bg-surface px-3.5 py-2.5 shadow-[0_2px_6px_rgba(0,0,0,0.025),0_6px_16px_-8px_rgba(0,0,0,0.07)] ring-1 ring-black/[0.045] transition-all duration-150 hover:ring-black/[0.08] active:scale-[0.996] dark:bg-[#1a1a1f] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.055)] dark:ring-white/[0.075]"
                    >
                      <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto text-[12px]">
                        {installTab === "cli" && (
                          <>
                            <span className="select-none font-medium text-[#2563eb]">$</span>
                            <span className="whitespace-nowrap tracking-[-0.008em]">
                              <span className="text-muted-foreground">{cliParts.runner} </span>
                              <span className="text-foreground">{cliParts.args} </span>
                              <span className="font-medium text-[#2563eb] dark:text-[#60a5fa]">
                                {cliParts.pkg}
                              </span>
                            </span>
                          </>
                        )}

                        {installTab === "manual" && (
                          <>
                            <span className="select-none font-medium text-[#2563eb]">$</span>
                            <span className="whitespace-nowrap tracking-[-0.008em]">
                              <span className="text-muted-foreground">{manualParts.runner} </span>
                              <span className="text-foreground">{manualParts.args} </span>
                              <span className="font-medium text-[#2563eb] dark:text-[#60a5fa]">
                                {manualParts.pkg}
                              </span>
                            </span>
                          </>
                        )}

                        {installTab === "mcp" && (
                          <div className="flex min-w-0 items-center gap-2">
                            <Cpu
                              className="size-3.5 shrink-0 text-[#2563eb] dark:text-[#60a5fa]"
                              strokeWidth={1.8}
                            />
                            <span className="line-clamp-2 text-[12px] leading-[1.48] text-foreground/90">
                              {item.mcpPrompt}
                            </span>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          copyText(
                            `install-${installTab}`,
                            installTab === "cli"
                              ? cliByPm
                              : installTab === "manual"
                                ? manualDepsCmd
                                : item.mcpPrompt
                          );
                        }}
                        className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#f4f4f6] px-2.5 text-[11px] font-medium text-foreground ring-1 ring-black/[0.05] transition-all hover:bg-[#ebebf0] active:scale-95 dark:bg-white/[0.08] dark:ring-white/[0.08] dark:hover:bg-white/[0.12]"
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {copiedKey === `install-${installTab}` ? (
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

                    {/* Bottom Docked Tray Strip: Gliding PM Switcher + Quiet Note */}
                    <div className="flex items-center justify-between gap-2 px-2 py-1.5">
                      {installTab !== "mcp" ? (
                        <LayoutGroup id={`${installId}-pm`}>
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
                                      layoutId={`${installId}-pm-pill`}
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
                      ) : (
                        <span className="px-0.5 text-[10.5px] text-muted-foreground">
                          Cursor · Claude Code · Antigravity
                        </span>
                      )}

                      {installTab === "mcp" ? (
                        <Link
                          href="/docs/installation#mcp-setup"
                          className="inline-flex items-center gap-1 pr-0.5 text-[10.5px] font-medium text-muted-foreground no-underline transition-colors hover:text-foreground"
                        >
                          <span>MCP setup</span>
                          <ArrowUpRight className="size-3" strokeWidth={1.75} />
                        </Link>
                      ) : (
                        <span className="pr-0.5 text-[10.5px] text-faint-foreground">
                          {installTab === "cli" ? "Zero runtime lock-in" : "Peer packages"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* RIGHT: Borderless Matte Companion Panel (Target Path, Peer Deps & Stage Code Jumps) */}
                <div className="single-tile flex min-w-0 flex-1 flex-col justify-between gap-2.5 px-4 py-3 text-[11.5px]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="shrink-0 text-muted-foreground">Writes to</span>
                    <span className="truncate font-medium text-foreground">components/fade-ui/{item.slug}/</span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="shrink-0 text-muted-foreground">Dependencies</span>
                    <div className="flex flex-wrap items-center justify-end gap-1">
                      {depsList.map((dep) => (
                        <span
                          key={dep}
                          className="rounded-[5.5px] bg-surface px-1.5 py-0.5 text-[10.5px] font-medium text-foreground/85 dark:bg-[#19191e]"
                        >
                          {dep}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-black/[0.05] pt-2 dark:border-white/[0.05]">
                    <button
                      type="button"
                      onClick={() => openCodeInStage("usage")}
                      className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <span>Usage example</span>
                      <ArrowUpRight className="size-3" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openCodeInStage("source")}
                      className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <span>View source</span>
                      <ArrowUpRight className="size-3" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* ============================================================
                SECTION 3: COMPONENT OVERVIEW & WHERE TO USE (Borderless Matte Surface)
               ============================================================ */}
            <section
              id="guidelines"
              className="mt-9 scroll-mt-20 border-t border-black/[0.06] px-1 pt-7 dark:border-white/[0.06]"
            >
              <h2 className="text-[15px] font-medium tracking-[-0.024em] text-foreground">
                Overview &amp; where to use
              </h2>
              <p className="mt-2 max-w-[700px] text-[13px] leading-[1.68] text-muted-foreground">
                {editorial.overview}
              </p>

              <div className="mt-4 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                <div className="single-tile p-5">
                  <div className="flex items-center gap-2">
                    <span className="grid size-4.5 place-items-center rounded-full bg-[#10b981]/[0.12] text-[#10b981]">
                      <Check className="size-2.5" strokeWidth={2.5} />
                    </span>
                    <h3 className="text-[13px] font-medium tracking-[-0.01em] text-foreground">
                      Best used for
                    </h3>
                  </div>
                  <ul className="mt-3.5 space-y-2.5 text-[12.5px] leading-[1.6] text-muted-foreground">
                    {editorial.whenToUse.map((line, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="mt-[8px] size-1 shrink-0 rounded-full bg-foreground/40" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="single-tile p-5">
                  <div className="flex items-center gap-2">
                    <span className="grid size-4.5 place-items-center rounded-full bg-black/[0.06] text-muted-foreground dark:bg-white/[0.08]">
                      <Minus className="size-2.5" strokeWidth={2.4} />
                    </span>
                    <h3 className="text-[13px] font-medium tracking-[-0.01em] text-foreground">
                      Avoid using when
                    </h3>
                  </div>
                  <ul className="mt-3.5 space-y-2.5 text-[12.5px] leading-[1.6] text-muted-foreground">
                    {editorial.whenNotToUse.map((line, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="mt-[8px] size-1 shrink-0 rounded-full bg-black/25 dark:bg-white/25" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* ============================================================
                SECTION 4: CRAFTED PROPS REFERENCE TABLE
               ============================================================ */}
            <section
              id="props"
              className="mt-9 scroll-mt-20 border-t border-black/[0.06] px-1 pt-7 dark:border-white/[0.06]"
            >
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-medium tracking-[-0.024em] text-foreground">
                    API &amp; Props
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-muted-foreground">
                    Typed React props accepted by {item.name}.
                  </p>
                </div>
                <span className="rounded-[6px] border border-black/[0.06] bg-tile/55 px-2 py-0.5 text-[11px] text-muted-foreground tabular-nums dark:border-white/[0.06] dark:bg-[#0b0b0d]">
                  {docs.props.length} props
                </span>
              </div>

              {/* Closed table with a tinted header; each prop stacks on narrow screens */}
              <div className="@container mt-3.5">
                <div className="border border-black/[0.1] dark:border-white/[0.1]">
                  <div
                    aria-hidden="true"
                    className={`hidden bg-[#2563eb]/[0.07] text-[11px] font-semibold text-[#1d4ed8] @min-[640px]:grid dark:bg-[#2563eb]/[0.16] dark:text-[#93c5fd] ${PROP_COLUMNS}`}
                  >
                    {["Prop", "Type", "Default", "Description"].map((h) => (
                      <span key={h} className="px-3.5 py-2.5">
                        {h}
                      </span>
                    ))}
                  </div>

                  <dl className="divide-y divide-black/[0.08] border-black/[0.08] @min-[640px]:border-t dark:divide-white/[0.08] dark:border-white/[0.08]">
                    {docs.props.map((prop) => (
                      <div
                        key={prop.name}
                        className={`flex flex-wrap text-[12px] @min-[640px]:grid @min-[640px]:divide-x @min-[640px]:divide-black/[0.08] dark:@min-[640px]:divide-white/[0.08] ${PROP_COLUMNS}`}
                      >
                        <dt className="w-full break-words bg-[#2563eb]/[0.07] px-3.5 py-2 font-semibold text-foreground @min-[640px]:w-auto @min-[640px]:bg-transparent @min-[640px]:py-3 dark:bg-[#2563eb]/[0.16] dark:@min-[640px]:bg-transparent">
                          {prop.name}
                        </dt>
                        <dd className="w-full break-words px-3.5 pt-2.5 font-mono text-[11px] leading-[1.6] text-foreground/80 @min-[640px]:w-auto @min-[640px]:py-3">
                          <span className="font-sans text-muted-foreground @min-[640px]:hidden">Type: </span>
                          {prop.type}
                        </dd>
                        <dd className="w-full break-words px-3.5 pt-1 font-mono text-[11px] text-foreground/70 @min-[640px]:w-auto @min-[640px]:py-3">
                          <span className="font-sans text-muted-foreground @min-[640px]:hidden">Default: </span>
                          {prop.defaultValue === "undefined" ? "—" : prop.defaultValue}
                        </dd>
                        <dd className="w-full px-3.5 pb-3 pt-1.5 leading-[1.58] text-muted-foreground @min-[640px]:w-auto @min-[640px]:py-3">
                          {prop.description}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </section>

            {/* ============================================================
                SECTION 6: RELATED ITEMS (Same Pillar / Same Domain Borderless Cards)
               ============================================================ */}
            {relatedItems.length > 0 && (
              <section
                id="related"
                className="mt-9 scroll-mt-20 border-t border-black/[0.06] pt-7 dark:border-white/[0.06]"
              >
                <div className="mb-3 flex items-end justify-between gap-2 px-1">
                  <div>
                    <h2 className="text-[15px] font-medium tracking-[-0.024em] text-foreground">
                      {relatedHeading}
                    </h2>
                    <p className="mt-0.5 text-[12.5px] text-muted-foreground">
                      Continue exploring related primitives from the registry.
                    </p>
                  </div>

                  <Link
                    href={pillarMeta.href}
                    onClick={() => playSound("tick")}
                    className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-medium text-muted-foreground no-underline transition-colors hover:text-foreground"
                  >
                    <span>All {pillarMeta.label}</span>
                    <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-1 md:grid-cols-2 lg:grid-cols-3">
                  {relatedItems.map((rel) => {
                    const relPillar = getPillarMeta(rel.pillar);
                    return (
                      <article
                        key={rel.slug}
                        className="single-tile group relative flex min-h-[252px] flex-col justify-between p-3.5"
                      >
                        {/* Top Safe Zone: Meta Left + Free/Pro Top-Right */}
                        <div className="flex h-5 shrink-0 items-center justify-between gap-2 opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                          <span className="truncate text-[10.5px] font-medium text-muted-foreground">
                            {relPillar.label} ·{" "}
                            <span className="capitalize">{rel.domains[0]}</span>
                          </span>
                          <span
                            className={
                              rel.tier === "pro" ? "badge-pro shrink-0" : "badge-free shrink-0"
                            }
                          >
                            {rel.tier === "pro" ? "Pro" : "Free"}
                          </span>
                        </div>

                        {/* Live Preview */}
                        <div className="relative z-10 flex w-full flex-1 items-center justify-center py-3">
                          {renderRegistryPreview(rel.slug, { compact: true })}
                        </div>

                        {/* Light Frosted Bottom Strip */}
                        <div className="-mx-3.5 -mb-3.5 flex min-h-[46px] shrink-0 translate-y-1 items-end justify-between gap-2.5 bg-tile/90 px-3.5 pb-3 pt-2.5 opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100 dark:bg-[#0b0b0d]/90">
                          <div className="min-w-0">
                            <h3 className="truncate text-[12.5px] font-medium leading-tight tracking-[-0.015em] text-foreground">
                              {rel.name}
                            </h3>
                            <p className="mt-0.5 line-clamp-1 text-[10.5px] leading-tight text-muted-foreground">
                              {rel.summary}
                            </p>
                          </div>

                          <Link
                            href={`/components/${rel.slug}`}
                            onClick={() => playSound("tap")}
                            className="inline-flex shrink-0 items-center gap-1 py-0.5 text-[11px] font-medium text-muted-foreground no-underline transition-colors hover:text-foreground"
                          >
                            <span>View</span>
                            <ArrowUpRight className="size-3" strokeWidth={1.75} />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {/* PREV / NEXT NAVIGATION */}
            <div className="mt-8 grid grid-cols-1 gap-1.5 border-t border-black/[0.06] pt-6 sm:grid-cols-2 dark:border-white/[0.06]">
              {prevItem ? (
                <Link
                  href={`/components/${prevItem.slug}`}
                  onClick={() => playSound("tick")}
                  className="group single-tile flex flex-col justify-between px-4 py-3.5 no-underline"
                >
                  <span className="inline-flex items-center gap-1 text-[10.5px] text-muted-foreground">
                    <ArrowLeft className="size-3 transition-transform group-hover:-translate-x-0.5" />
                    <span>Previous</span>
                  </span>
                  <span className="mt-1 text-[13px] font-medium text-foreground">
                    {prevItem.name}
                  </span>
                </Link>
              ) : (
                <div />
              )}

              {nextItem && (
                <Link
                  href={`/components/${nextItem.slug}`}
                  onClick={() => playSound("tick")}
                  className="group single-tile flex flex-col items-end justify-between px-4 py-3.5 text-right no-underline"
                >
                  <span className="inline-flex items-center gap-1 text-[10.5px] text-muted-foreground">
                    <span>Next</span>
                    <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                  <span className="mt-1 text-[13px] font-medium text-foreground">
                    {nextItem.name}
                  </span>
                </Link>
              )}
            </div>
          </main>

          {/* STICKY RIGHT RAIL: Git-Commit "On this page" Rail + Compact Specs + Mini Pro Pricing Card */}
          <aside className="hidden w-[196px] shrink-0 xl:block">
            <div className="sticky top-6 space-y-5">
              {/* Git-Commit Style On This Page TOC */}
              <div>
                <div className="mb-1.5 flex items-center justify-between px-1 text-[11px] font-medium text-foreground">
                  <span>On this page</span>
                  <span className="text-[10px] text-faint-foreground">toc</span>
                </div>

                <ul className="flex flex-col">
                  {TOC_ITEMS.map((entry, idx) => {
                    const active = activeToc === entry.id;
                    const isFirst = idx === 0;
                    const isLast = idx === TOC_ITEMS.length - 1;
                    return (
                      <li key={entry.id}>
                        <button
                          type="button"
                          onClick={() => scrollToSection(entry.id)}
                          className={`group relative flex h-[28px] w-full cursor-pointer items-center rounded-[7px] pr-2 pl-7 text-left text-[11.5px] transition-colors ${
                            active
                              ? "font-medium text-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 28"
                            className="pointer-events-none absolute inset-y-0 left-0 h-full w-6 overflow-visible"
                            fill="none"
                          >
                            {!isFirst && (
                              <line
                                x1="11"
                                y1="0"
                                x2="11"
                                y2="11"
                                className="stroke-black/[0.15] dark:stroke-white/[0.15]"
                                strokeWidth="1.25"
                              />
                            )}
                            {!isLast && (
                              <line
                                x1="11"
                                y1="17"
                                x2="11"
                                y2="28"
                                className="stroke-black/[0.15] dark:stroke-white/[0.15]"
                                strokeWidth="1.25"
                              />
                            )}
                            {active && (
                              <motion.circle
                                initial={{ scale: 0.6, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={SPRING_SNAPPY}
                                cx="11"
                                cy="14"
                                r="5.2"
                                className="fill-foreground/[0.12]"
                              />
                            )}
                            <circle
                              cx="11"
                              cy="14"
                              r={active ? "2.8" : "2.25"}
                              className={
                                active
                                  ? "fill-foreground stroke-foreground"
                                  : "fill-background stroke-black/30 transition-colors group-hover:stroke-foreground/70 dark:fill-[#141416] dark:stroke-white/30"
                              }
                              strokeWidth="1.4"
                            />
                          </svg>

                          <span className="truncate">{entry.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Compact Specification Card */}
              <div className="single-tile p-3.5 text-[11px]">
                <div className="font-medium text-foreground">Specification</div>
                <dl className="mt-2.5 space-y-2 text-muted-foreground">
                  <div className="flex items-center justify-between gap-2">
                    <dt>Collection</dt>
                    <dd className="text-foreground">{pillarMeta.label}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt>Tier</dt>
                    <dd className="capitalize text-foreground">{item.tier}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt>Files</dt>
                    <dd className="text-foreground tabular-nums">{item.files.length}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt>Audio SFX</dt>
                    <dd className="text-foreground">
                      {item.hasSound ? "Included" : "Optional"}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Compact Mini Base Pricing Card */}
              <div className="rounded-[15px] border border-black/[0.08] bg-tile/80 p-[3.5px] dark:border-white/[0.065] dark:bg-[#0e0e10]">
                <div className="rounded-[11.5px] border border-black/[0.045] bg-surface p-3.5 dark:border-white/[0.05] dark:bg-[#09090b]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-medium text-foreground">Pro Registry</span>
                    <span className="badge-pro">Pro</span>
                  </div>

                  <div className="mt-2.5 flex items-baseline gap-1.5">
                    <span className="text-[22px] font-medium leading-none tracking-[-0.03em] text-foreground tabular-nums">
                      $149
                    </span>
                    <span className="text-[10.5px] text-muted-foreground">one-time</span>
                  </div>

                  <p className="mt-2 text-[11px] leading-[1.52] text-muted-foreground">
                    Unlock every component, workflow, block, template, and MCP server access for
                    life.
                  </p>

                  <div className="mt-3.5">
                    <TactileButton
                      size="sm"
                      withArrow
                      href="/#pricing"
                      className="w-full"
                    >
                      Get Pro access
                    </TactileButton>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </WorkspaceShell>

      {/* TRUE 100vw × 100dvh EDGE-TO-EDGE FULLSCREEN STAGE OVERLAY */}
      <AnimatePresence>
        {fullscreen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.975, filter: "blur(5px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed inset-0 z-50 flex h-[100dvh] w-[100vw] flex-col overflow-hidden transition-colors duration-300 ease-out ${
              resolvedStageDark
                ? "dark bg-[#0b0b0d] text-white"
                : "bg-tile text-[#09090b]"
            }`}
          >
            {/* Full 100vw x 100dvh Edge-to-Edge Live Preview Canvas */}
            <div className="relative flex h-full w-full flex-1 items-center justify-center overflow-auto">
              {renderPreviewCanvas(true)}
            </div>

            {/* Collapsible Floating Studio HUD Dock (Liquid Spring Morph, Never Eats Top Space!) */}
            <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
              <motion.div
                layout
                transition={{ type: "spring", stiffness: 390, damping: 33, mass: 0.78 }}
                className={`pointer-events-auto flex items-center overflow-hidden backdrop-blur-2xl transition-colors duration-300 ${
                  hudCollapsed
                    ? "ml-auto gap-1 rounded-[11px] p-1"
                    : "flex-wrap gap-1.5 rounded-[14px] p-1.5"
                } ${
                  resolvedStageDark
                    ? "bg-[#141416]/90 text-white shadow-[0_18px_44px_-14px_rgba(0,0,0,0.88)]"
                    : "bg-white/90 text-[#09090b] shadow-[0_14px_38px_-14px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.08]"
                }`}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {hudCollapsed ? (
                    <motion.div
                      key="hud-collapsed"
                      layout
                      initial={{ opacity: 0, filter: "blur(3px)" }}
                      animate={{ opacity: 1, filter: "blur(0px)" }}
                      exit={{ opacity: 0, filter: "blur(3px)" }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="flex items-center gap-1"
                    >
                      <button
                        type="button"
                        title="Show studio controls"
                        onClick={() => {
                          setHudCollapsed(false);
                          playSound("tick");
                        }}
                        className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] px-2 text-[11px] font-medium transition-colors ${
                          resolvedStageDark ? "hover:bg-[#23232c]" : "hover:bg-black/[0.05]"
                        }`}
                      >
                        <ChevronUp className="size-3.5" />
                        <span>Controls</span>
                      </button>
                      <button
                        type="button"
                        title="Exit fullscreen (Esc)"
                        onClick={() => {
                          setFullscreen(false);
                          playSound("tick");
                        }}
                        className={`grid size-7 cursor-pointer place-items-center rounded-[8px] transition-colors ${
                          resolvedStageDark ? "hover:bg-[#23232c]" : "hover:bg-black/[0.05]"
                        }`}
                      >
                        <Minimize2 className="size-3.5" />
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="hud-expanded"
                      layout
                      initial={{ opacity: 0, filter: "blur(3px)" }}
                      animate={{ opacity: 1, filter: "blur(0px)" }}
                      exit={{ opacity: 0, filter: "blur(3px)" }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      {/* Component Identity */}
                      <div className="hidden items-center gap-2 pl-2 pr-1.5 text-[11.5px] sm:flex">
                        <BrandMark size="sm" className="size-[15px]" />
                        <span className="max-w-[160px] truncate font-medium">
                          {item.name}
                        </span>
                      </div>

                      <span
                        className={`hidden h-4 w-px sm:block ${
                          resolvedStageDark ? "bg-white/[0.1]" : "bg-black/[0.08]"
                        }`}
                      />

                      {/* Stage Theme, Replay, Controls */}
                      <button
                        type="button"
                        title={resolvedStageDark ? "Switch stage to Light" : "Switch stage to Dark"}
                        onClick={() => {
                          setStageSurface(resolvedStageDark ? "light" : "dark");
                          playSound("tick");
                        }}
                        className={`grid size-7 cursor-pointer place-items-center rounded-[8px] opacity-75 transition-all hover:opacity-100 ${
                          resolvedStageDark ? "hover:bg-[#23232c]" : "hover:bg-black/[0.05]"
                        }`}
                      >
                        {resolvedStageDark ? (
                          <Sun className="size-3.5" strokeWidth={1.75} />
                        ) : (
                          <Moon className="size-3.5" strokeWidth={1.75} />
                        )}
                      </button>

                      <button
                        type="button"
                        title="Replay animation"
                        onClick={() => {
                          setReplayKey((k) => k + 1);
                          playSound("tick");
                        }}
                        className={`grid size-7 cursor-pointer place-items-center rounded-[8px] opacity-75 transition-all hover:opacity-100 ${
                          resolvedStageDark ? "hover:bg-[#23232c]" : "hover:bg-black/[0.05]"
                        }`}
                      >
                        <RotateCcw className="size-3.5" strokeWidth={1.75} />
                      </button>

                      <button
                        type="button"
                        title="Stage settings"
                        onClick={() => {
                          setControlsOpen((o) => !o);
                          playSound("tick");
                        }}
                        className={`grid size-7 cursor-pointer place-items-center rounded-[8px] transition-all ${
                          controlsOpen
                            ? resolvedStageDark
                              ? "bg-[#23232c] text-white opacity-100"
                              : "bg-black/[0.08] text-black opacity-100"
                            : resolvedStageDark
                              ? "opacity-75 hover:bg-[#23232c] hover:opacity-100"
                              : "opacity-75 hover:bg-black/[0.05] hover:opacity-100"
                        }`}
                      >
                        <SlidersHorizontal className="size-3.5" strokeWidth={1.75} />
                      </button>

                      <span
                        className={`h-4 w-px ${
                          resolvedStageDark ? "bg-white/[0.1]" : "bg-black/[0.08]"
                        }`}
                      />

                      {/* Minimize HUD Bar */}
                      <button
                        type="button"
                        title="Hide toolbar"
                        onClick={() => {
                          setHudCollapsed(true);
                          setControlsOpen(false);
                          playSound("tick");
                        }}
                        className={`grid size-7 cursor-pointer place-items-center rounded-[8px] opacity-70 transition-all hover:opacity-100 ${
                          resolvedStageDark ? "hover:bg-[#23232c]" : "hover:bg-black/[0.05]"
                        }`}
                      >
                        <ChevronDown className="size-3.5" strokeWidth={1.8} />
                      </button>

                      {/* Exit Fullscreen Button */}
                      <button
                        type="button"
                        title="Exit fullscreen (Esc)"
                        onClick={() => {
                          setFullscreen(false);
                          playSound("tick");
                        }}
                        className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[11px] font-medium transition-colors ${
                          resolvedStageDark
                            ? "bg-[#23232c] text-white hover:bg-[#2d2d38]"
                            : "bg-[#f0f0f3] text-[#09090b] hover:bg-[#e5e5ea]"
                        }`}
                      >
                        <Minimize2 className="size-3" strokeWidth={1.85} />
                        <span>Exit</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
