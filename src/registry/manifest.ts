import { isAiRegistryItem, type RegistryFilterState, type RegistryItem } from "./types";

/**
 * Single source of truth for Fade UI's filterable registry catalog
 * (Asset Pillar × Domain Collection × Capability/Tier) + shadcn CLI + MCP prompts.
 */
export const REGISTRY_MANIFEST: RegistryItem[] = [
  {
    slug: "core-stack",
    name: "Core Stack",
    summary:
      "Double-bordered tech stack pedestals with true 3D perspective popup, real elastic bounce return, and minimal micro-pill tooltips.",
    pillar: "components",
    domains: ["hardware", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/core-stack",
    mcpPrompt:
      "Install Fade UI's Core Stack component with 3D perspective popup tiles, elastic bounce return, and minimal micro-pill tooltips.",
    dependencies: ["motion"],
    files: [
      "src/registry/components/core-stack/core-stack.tsx",
    ],
  },
  {
    slug: "confetti-button",
    name: "Confetti Button",
    summary:
      "Tactile keycap detent button with mechanical press travel, spring label morph, and a zero-dependency 60fps physics confetti burst.",
    pillar: "components",
    domains: ["hardware", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/confetti-button",
    mcpPrompt:
      "Install Fade UI's Confetti Button built with keycap detent travel and a physics confetti burst.",
    dependencies: ["motion", "lucide-react"],
    files: [
      "src/registry/components/confetti-button/confetti-button.tsx",
    ],
  },
  {
    slug: "stack-carousel",
    name: "Stack Carousel",
    summary:
      "Swipeable 3D card deck with spring drag-throw physics, bespoke built-in architectural artworks, and a synchronized expandable inspector.",
    pillar: "components",
    domains: ["ios", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/stack-carousel",
    mcpPrompt:
      "Add Fade UI's Stack Carousel with swipeable spring deck physics and synchronized detail panel.",
    dependencies: ["motion", "lucide-react"],
    files: [
      "src/registry/components/stack-carousel/stack-carousel.tsx",
    ],
  },
  {
    slug: "tag-input",
    name: "Tag Input",
    summary:
      "Minimal Fade UI tag composer featuring real-pixel HiDPI canvas dispersion erosion on delete, reverse dust-coalescence materialization on add, quick-add fade chips, and rolling counter.",
    pillar: "components",
    domains: ["hardware", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    cliCommand: "npx shadcn@latest add @fade/tag-input",
    mcpPrompt:
      "Install Fade UI's Tag Input component with real-pixel HiDPI canvas erosion dispersion on delete and reverse dust-coalescence fade on add.",
    dependencies: ["motion", "lucide-react"],
    files: [
      "src/registry/components/tag-input/tag-input.tsx",
    ],
  },
  {
    slug: "event-scheduler",
    name: "Event Scheduler",
    summary:
      "Interactive month, week, and day calendar workspace with gliding view tabs, event modal, profile milestone card, and CSV export.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/event-scheduler",
    mcpPrompt:
      "Add Fade UI's Event Scheduler with month, week, and day views, inline event modal, and CSV export.",
    dependencies: ["framer-motion", "date-fns", "lucide-react"],
    files: [
      "src/registry/components/event-scheduler/event-scheduler.tsx",
      "src/registry/components/event-scheduler/constants.ts",
      "src/registry/components/event-scheduler/use-drag-reschedule.ts",
      "src/registry/components/event-scheduler/day-view.tsx",
      "src/registry/components/event-scheduler/event-modal.tsx",
      "src/registry/components/event-scheduler/month-view.tsx",
      "src/registry/components/event-scheduler/profile-card.tsx",
      "src/registry/components/event-scheduler/scheduler-header.tsx",
      "src/registry/components/event-scheduler/types.ts",
      "src/registry/components/event-scheduler/week-view.tsx",
    ],
  },
  {
    slug: "dynamic-checkout",
    name: "Dynamic Checkout Flow",
    summary:
      "Multi-step morphing checkout flow with directional blur-slide transitions, an interactive 3D flipping payment card, and confirmation state.",
    pillar: "components",
    domains: ["ios", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/dynamic-checkout",
    mcpPrompt:
      "Install Fade UI's Dynamic Checkout Flow with smooth layout morphing and a 3D flipping payment card.",
    dependencies: ["framer-motion", "canvas-confetti", "lucide-react"],
    files: [
      "src/registry/components/dynamic-checkout/dynamic-checkout.tsx",
      "src/registry/components/dynamic-checkout/card-input-utils.ts",
      "src/registry/components/dynamic-checkout/checkout-logo.tsx",
      "src/registry/components/dynamic-checkout/payment-card-3d.tsx",
      "src/registry/components/dynamic-checkout/payment-step.tsx",
      "src/registry/components/dynamic-checkout/review-step.tsx",
      "src/registry/components/dynamic-checkout/shipping-step.tsx",
      "src/registry/components/dynamic-checkout/success-step.tsx",
      "src/registry/components/dynamic-checkout/types.ts",
      "src/registry/components/dynamic-checkout/verify-step.tsx",
    ],
  },
  {
    slug: "smart-code-diff",
    name: "Smart Code Diff",
    summary:
      "Adaptive Light & Dark split/unified code diff inspector with file switcher tabs, one-click copy, and a spring verification terminal drawer.",
    pillar: "components",
    domains: ["agents", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    cliCommand: "npx shadcn@latest add @fade/smart-code-diff",
    mcpPrompt:
      "Add Fade UI's Smart Code Diff viewer with split/unified toggle and spring terminal output drawer.",
    dependencies: ["motion", "lucide-react"],
    files: [
      "src/registry/components/smart-code-diff/smart-code-diff.tsx",
      "src/registry/components/smart-code-diff/constants.ts",
      "src/registry/components/smart-code-diff/parts.tsx",
      "src/registry/components/smart-code-diff/types.ts",
    ],
  },
  {
    slug: "signature-pad",
    name: "Signature Pad",
    summary:
      "HiDPI calligraphic ink canvas with live pixel-dust evaporation clear, liquid morphing seal dock, stroke replay, and PNG export.",
    pillar: "components",
    domains: ["hardware", "ios"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    cliCommand: "npx shadcn@latest add @fade/signature-pad",
    mcpPrompt:
      "Install Fade UI's Signature Pad with calligraphic ink, pixel-dust evaporation clear, morphing dock, and stroke replay.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/signature-pad/signature-pad.tsx",
      "src/registry/components/signature-pad/constants.ts",
      "src/registry/components/signature-pad/types.ts",
    ],
  },
  {
    slug: "apple-notifications",
    name: "Apple Notification Stack",
    summary:
      "iOS frosted glass notification stack with grouped fan-out, elastic swipe-to-archive & swipe-to-clear gestures, and live ping simulation.",
    pillar: "components",
    domains: ["ios", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/apple-notifications",
    mcpPrompt:
      "Install Fade UI's Apple Notification Stack with frosted iOS glass cards, grouped fan-out, and elastic swipe gestures.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/apple-notifications/apple-notifications.tsx",
      "src/registry/components/apple-notifications/constants.ts",
      "src/registry/components/apple-notifications/icons.tsx",
      "src/registry/components/apple-notifications/parts.tsx",
      "src/registry/components/apple-notifications/types.ts",
    ],
  },
  {
    slug: "kanban-board",
    name: "Kanban Board",
    summary:
      "Concentric tactile Kanban columns with spring drag-to-reorder, cross-column task transfer, cover image attachments, and quick inline creation.",
    pillar: "components",
    domains: ["workflows", "agents"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/kanban-board",
    mcpPrompt:
      "Install Fade UI's Kanban Board with spring drag-to-reorder, cross-column drag, cover uploads, and inline creation modal.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/kanban-board/kanban-board.tsx",
      "src/registry/components/kanban-board/add-task-modal.tsx",
      "src/registry/components/kanban-board/constants.ts",
      "src/registry/components/kanban-board/kanban-column.tsx",
      "src/registry/components/kanban-board/task-card.tsx",
      "src/registry/components/kanban-board/toast.tsx",
      "src/registry/components/kanban-board/types.ts",
    ],
  },
  {
    slug: "notch-island",
    name: "Notch Island",
    summary:
      "MacBook-style notch with an elastic hover expand, typewriter bio, live clock with rolling seconds, and morphing live activities.",
    pillar: "components",
    domains: ["ios", "hardware"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/notch-island",
    mcpPrompt:
      "Install Fade UI's Notch Island: a MacBook-style notch with elastic hover expand, profile card, live clock, and live activities.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/components/notch-island/notch-island.tsx",
      "src/registry/components/notch-island/parts.tsx",
    ],
  },
  {
    slug: "macos-dock",
    name: "macOS Dock",
    summary:
      "Frosted glass dock with spring cursor magnification, hover tooltips, running indicators, and dividers.",
    pillar: "components",
    domains: ["ios", "hardware"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/macos-dock",
    mcpPrompt:
      "Install Fade UI's macOS Dock with spring cursor magnification, hover tooltips, and running indicators.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/components/macos-dock/macos-dock.tsx",
    ],
  },
  {
    slug: "ios-siri",
    name: "iOS Siri",
    summary:
      "Apple Intelligence Siri on an iPhone: the Dynamic Island opens into a liquid glass wave, then morphs into an answer, message or weather card.",
    pillar: "components",
    domains: ["ios", "hardware"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ios-siri",
    mcpPrompt:
      "Install Fade UI's iOS Siri: an iPhone with a liquid glass Dynamic Island Siri wave that morphs into an answer card with subtle iOS SFX.",
    dependencies: ["three", "framer-motion", "lucide-react"],
    files: [
      "src/registry/components/ios-siri/ios-siri.tsx",
      "src/registry/components/ios-siri/siri-prompt.tsx",
      "src/registry/components/ios-siri/siri-controls.tsx",
      "src/registry/components/ios-siri/audio.ts",
      "src/registry/components/ios-siri/use-hey-siri.ts",
      "src/registry/components/ios-siri/siriScreenDrawer.ts",
      "src/registry/components/ios-siri/siriIslandShader.ts",
      "src/registry/components/ios-siri/liquidGlassRenderer.ts",
      "src/registry/components/ios-siri/siriAnswerCard.ts",
      "src/registry/components/ios-siri/siriMessageCard.ts",
      "src/registry/components/ios-siri/siriWeatherCard.ts",
    ],
  },
  {
    slug: "dynamic-island",
    name: "Dynamic Island",
    summary:
      "Interactive iOS Dynamic Island simulator with 12 live morphing states including AirDrop, Timer, Music, Call, Record, Find My, and Maps.",
    pillar: "components",
    domains: ["ios", "hardware"],
    tier: "pro",
    hasSound: false,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/dynamic-island",
    mcpPrompt:
      "Install Fade UI's Dynamic Island with 12 morphing iOS live activities (AirDrop, Timer, Music, Call, Record, Find My, Navigation).",
    dependencies: ["framer-motion", "canvas-confetti", "lucide-react"],
    files: [
      "src/registry/components/dynamic-island/dynamic-island.tsx",
      "src/registry/components/dynamic-island/airdrop-mini.tsx",
      "src/registry/components/dynamic-island/airdrop.tsx",
      "src/registry/components/dynamic-island/call.tsx",
      "src/registry/components/dynamic-island/calling.tsx",
      "src/registry/components/dynamic-island/find-my.tsx",
      "src/registry/components/dynamic-island/music.tsx",
      "src/registry/components/dynamic-island/navigation.tsx",
      "src/registry/components/dynamic-island/record.tsx",
      "src/registry/components/dynamic-island/ring-silent.tsx",
      "src/registry/components/dynamic-island/timer.tsx",
    ],
  },
  {
    slug: "gravity-toast-stack",
    name: "Gravity Toast Stack",
    summary:
      "Physics-stacked toast queue that fans out smoothly on hover, supports swipe-to-dismiss, and triggers tactile alerts with micro-acoustics.",
    pillar: "components",
    domains: ["ios", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/gravity-toast-stack",
    mcpPrompt:
      "Install Fade UI's Gravity Toast Stack with hover fan-out, swipe-to-dismiss, and spring stacking depth.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/gravity-toast-stack/gravity-toast-stack.tsx",
    ],
  },
  {
    slug: "file-tree",
    name: "Interactive File Tree",
    summary:
      "Concentric IDE file explorer with recursive spring folders, vertical hierarchy guides, keyboard navigation, path copy, and inline file creation.",
    pillar: "components",
    domains: ["agents", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/file-tree",
    mcpPrompt:
      "Install Fade UI's Interactive File Tree with keyboard arrow navigation, vertical guides, and gliding selection indicator.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/file-tree/file-tree.tsx",
    ],
  },
  {
    slug: "comment-thread",
    name: "Comment Thread",
    summary:
      "Nested collaborative discussion thread with real inline replies, Latest/Top gliding sort, spring heart reactions, link copy, and tactile composer.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/comment-thread",
    mcpPrompt:
      "Install Fade UI's Comment Thread with nested inline replies, gliding sort tabs, spring heart likes, and tactile composer.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/comment-thread/comment-thread.tsx",
      "src/registry/components/comment-thread/constants.ts",
      "src/registry/components/comment-thread/parts.tsx",
      "src/registry/components/comment-thread/types.ts",
    ],
  },
  {
    slug: "pocket-wallet",
    name: "Pocket Wallet",
    summary:
      "Tactile stitched-leather hardware wallet pocket with 3 interactive fanned payment cards that spring-rise on hover and switch live balance on click.",
    pillar: "components",
    domains: ["hardware", "ios"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/pocket-wallet",
    mcpPrompt:
      "Install Fade UI's Pocket Wallet with stitched leather SVG grain, 3 spring-fanned cards, and dynamic balance inspection.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/components/pocket-wallet/pocket-wallet.tsx",
    ],
  },
  {
    slug: "mechanical-keyboard",
    name: "Mechanical Keyboard",
    summary:
      "Lightweight architectural wireframe 65% PBT mechanical keyboard with live OLED keystroke strip, knurled rotary knob, real typing sync, and synthesized thock audio.",
    pillar: "components",
    domains: ["hardware", "ios"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/mechanical-keyboard",
    mcpPrompt:
      "Install Fade UI's Mechanical Keyboard with architectural wireframe chassis, live OLED strip, rotary knob, and Web Audio switch acoustics.",
    dependencies: ["lucide-react"],
    files: [
      "src/registry/components/mechanical-keyboard/mechanical-keyboard.tsx",
      "src/registry/components/mechanical-keyboard/audio.ts",
    ],
  },
  {
    slug: "agent-run-pipeline",
    name: "Root Cause Tree",
    summary:
      "Airy, open-canvas diagnostic workflow that boots from a tactile skeleton into progressive orthogonal circuits, live luminous signal beams, shimmering active titles, ruled-out dashed branches, and a morphing evidence inspector.",
    pillar: "workflows",
    domains: ["workflows", "agents"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/agent-run-pipeline",
    mcpPrompt:
      "Install Fade UI's Root Cause Tree workflow with progressive skeleton-to-tree reveal, 90-degree orthogonal rounded SVG circuits, luminous beams, text shimmer, and morphing evidence card.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/workflows/agent-run-pipeline/agent-run-pipeline.tsx",
      "src/registry/workflows/agent-run-pipeline/constants.ts",
      "src/registry/workflows/agent-run-pipeline/parts.tsx",
      "src/registry/workflows/agent-run-pipeline/types.ts",
    ],
  },
  {
    slug: "agent-branch-timeline",
    name: "Agent Branch Timeline",
    summary:
      "Progressive multi-agent execution timeline with curved SVG sub-agent fork & merge lanes, shimmering skeleton boot, radar node pulses, and a floating checkpoint diff popover.",
    pillar: "workflows",
    domains: ["workflows", "agents"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/agent-branch-timeline",
    mcpPrompt:
      "Install Fade UI's Agent Branch Timeline workflow with curved multi-lane SVG sub-agent branches, skeleton boot, live streaming step reveal, and floating diff inspection card.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/workflows/agent-branch-timeline/agent-branch-timeline.tsx",
      "src/registry/workflows/agent-branch-timeline/constants.ts",
      "src/registry/workflows/agent-branch-timeline/parts.tsx",
      "src/registry/workflows/agent-branch-timeline/types.ts",
    ],
  },
  {
    slug: "agent-waterfall-trace",
    name: "Agent Trace Waterfall",
    summary:
      "6-agent parallel execution waterfall with particle-coalescing span assembly, rounded orthogonal critical-path arrows, and drag-to-shift or dissolve bottleneck physics.",
    pillar: "workflows",
    domains: ["workflows", "agents"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/agent-waterfall-trace",
    mcpPrompt:
      "Install Fade UI's Agent Trace Waterfall with 6 parallel agent swimlanes, particle-coalescing reveal, and interactive drag-to-shift or dissolve critical path recalculation.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/workflows/agent-waterfall-trace/agent-waterfall-trace.tsx",
      "src/registry/workflows/agent-waterfall-trace/constants.ts",
      "src/registry/workflows/agent-waterfall-trace/icons.tsx",
      "src/registry/workflows/agent-waterfall-trace/parts.tsx",
      "src/registry/workflows/agent-waterfall-trace/types.ts",
    ],
  },
  {
    slug: "agent-state-loop",
    name: "Agent State Loop",
    summary:
      "Two-pane autonomous reasoning & self-healing loop with a curved return arc, gliding active focus, shimmering streaming sub-steps, file diff badges, and microscopic failure evaporation.",
    pillar: "workflows",
    domains: ["workflows", "agents"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/agent-state-loop",
    mcpPrompt:
      "Install Fade UI's Agent State Loop workflow with vertical return-arc circuit, gliding active row, shimmering tool inspector, and evaporating failure recovery.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/workflows/agent-state-loop/agent-state-loop.tsx",
      "src/registry/workflows/agent-state-loop/constants.ts",
      "src/registry/workflows/agent-state-loop/icons.tsx",
      "src/registry/workflows/agent-state-loop/parts.tsx",
      "src/registry/workflows/agent-state-loop/types.ts",
    ],
  },
  {
    slug: "agent-context-router",
    name: "Agent Context Router",
    summary:
      "Converging 4-source GitHub, Notion, Linear, and Slack retrieval circuit with spline-eased SVG photon beams, token budget ring, shimmering synthesis stream, and citation-to-source tracing.",
    pillar: "workflows",
    domains: ["workflows", "agents"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/agent-context-router",
    mcpPrompt:
      "Install Fade UI's Agent Context Router workflow with GitHub, Notion, Linear, and Slack brand SVGs, spline-eased SVG photon beams, live token budget ring, and interactive citation tracing.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/workflows/agent-context-router/agent-context-router.tsx",
      "src/registry/workflows/agent-context-router/constants.ts",
      "src/registry/workflows/agent-context-router/icons.tsx",
      "src/registry/workflows/agent-context-router/parts.tsx",
      "src/registry/workflows/agent-context-router/types.ts",
    ],
  },
  {
    slug: "agent-model-arena",
    name: "Multi-Agent Consensus",
    summary:
      "Parallel fan-out & fan-in consensus router comparing Antigravity, Claude, Cursor, and Gemini patches with authentic brand SVGs, particle-coalescing agent cards, spline photon beams, and click-to-compare live diff selection.",
    pillar: "workflows",
    domains: ["workflows", "agents"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/agent-model-arena",
    mcpPrompt:
      "Install Fade UI's Multi-Agent Consensus workflow with Antigravity, Claude, Cursor, and Gemini brand SVGs, spline photon beams, particle coalescence, and live candidate comparison.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/workflows/agent-model-arena/agent-model-arena.tsx",
      "src/registry/workflows/agent-model-arena/constants.ts",
      "src/registry/workflows/agent-model-arena/icons.tsx",
      "src/registry/workflows/agent-model-arena/parts.tsx",
      "src/registry/workflows/agent-model-arena/types.ts",
    ],
  },
  {
    slug: "agent-approval-gate",
    name: "Agent Approval Gate",
    summary:
      "Editorial 4-stage human-in-the-loop execution workflow with rounded orthogonal branching rails, tapered SVG light filaments, mid-flight approval pause, evaporating unchosen-branch mist, and live typewriter command & word-by-word rationale streaming.",
    pillar: "workflows",
    domains: ["workflows", "agents"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/agent-approval-gate",
    mcpPrompt:
      "Install Fade UI's Agent Approval Gate workflow with 4 connected execution stages, orthogonal Approve/Rollback branching rails, tapered SVG filaments, evaporating mist, and word-by-word trace streaming.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/workflows/agent-approval-gate/agent-approval-gate.tsx",
      "src/registry/workflows/agent-approval-gate/constants.ts",
      "src/registry/workflows/agent-approval-gate/icons.tsx",
      "src/registry/workflows/agent-approval-gate/parts.tsx",
      "src/registry/workflows/agent-approval-gate/types.ts",
    ],
  },
  {
    slug: "agent-memory-graph",
    name: "Agent Prompt Workflow",
    summary:
      "Layered dual-sheet AI prompt & 3-step live execution workflow featuring a neutral status drawer, character-by-character prompt typing, interactive inline parameter cycling, particle-pixelated loading shimmer, L-branch execution steps, and word-by-word trace streaming.",
    pillar: "workflows",
    domains: ["workflows", "agents"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/agent-memory-graph",
    mcpPrompt:
      "Install Fade UI's Agent Prompt Workflow with a layered status header, live typewriter prompt, interactive inline parameter cycling, and a 3-step shimmering L-branch execution tree.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/workflows/agent-memory-graph/agent-memory-graph.tsx",
      "src/registry/workflows/agent-memory-graph/constants.ts",
      "src/registry/workflows/agent-memory-graph/parts.tsx",
      "src/registry/workflows/agent-memory-graph/types.ts",
    ],
  },
  {
    slug: "ai-automation-flow",
    name: "AI Automation Flow",
    summary:
      "Spatial 3-stage branching AI automation workflow canvas connecting Trigger (Stripe / GitHub) -> AI Agent Router (Claude 3.7 / GPT-4o with Bayer dither aura & streamed verdict) -> 3 parallel toggleable brand actions (Slack, Gmail, Notion, Linear, Discord) via synchronized tapered CurvatureBeam filaments, live shimmer execution, Fade FX branch muting, and a live streaming payload inspector.",
    pillar: "workflows",
    domains: ["workflows", "agents"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-automation-flow",
    mcpPrompt:
      "Install Fade UI's AI Automation Flow workflow canvas with CurvatureBeam tapered signal filaments, authentic Stripe/Claude/GPT-4o/Slack/Gmail/Notion/GitHub/Linear/Discord marks, calibrated shimmer execution, toggleable branches with Fade FX, and a live streaming payload inspector.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/workflows/ai-automation-flow/ai-automation-flow.tsx",
      "src/registry/workflows/ai-automation-flow/audio.ts",
    ],
  },
  {
    slug: "milestone-task-card",
    name: "Milestone Task Card",
    summary:
      "Double-bezel tactile milestone & sprint checklist card with a live radial completion ring, segmented progress track, stroke-draw checkboxes, 64-grain vapor mist deletion, and recessed collaborator dock.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/milestone-task-card",
    mcpPrompt:
      "Install Fade UI's double-bezel Milestone Task Card with a radial completion ring, segmented progress bar, stroke-draw checkpoints, vapor mist removal, and recessed owner dock.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/milestone-task-card/milestone-task-card.tsx",
      "src/registry/components/milestone-task-card/constants.ts",
      "src/registry/components/milestone-task-card/parts.tsx",
      "src/registry/components/milestone-task-card/types.ts",
    ],
  },
  {
    slug: "editorial-bento-block",
    name: "Product Capabilities Bento",
    summary:
      "Full-width 12-column SaaS feature showcase block with an editorial section header, interactive multi-region latency sparkline, tactile runtime guardrail switches, bundle KPI tiles, and a live framework CLI copy installer.",
    pillar: "blocks",
    domains: ["marketing", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/editorial-bento-block",
    mcpPrompt:
      "Install Fade UI's Product Capabilities Bento page block with full-width 12-column responsive layout, interactive region latency sparkline, hardware guardrail toggles, and framework CLI switcher.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/blocks/editorial-bento-block/editorial-bento-block.tsx",
      "src/registry/blocks/editorial-bento-block/constants.ts",
      "src/registry/blocks/editorial-bento-block/parts.tsx",
      "src/registry/blocks/editorial-bento-block/types.ts",
    ],
  },
  {
    slug: "ai-chatbot-block",
    name: "AI Workspace",
    summary:
      "Full-width two-pane AI workspace block with switchable threads, Space-aware starters, double-boxed token burn & profile footer, multi-model switcher, real file attachments, live Canvas Code/Diff split pane, and in-place regeneration.",
    pillar: "blocks",
    domains: ["agents", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-chatbot-block",
    mcpPrompt:
      "Install Fade UI's AI Workspace block with two-pane thread & space rail, double-boxed token telemetry & profile card, Claude/Antigravity/Gemini/Cursor model selector, live Canvas split Code/Diff editor, and streaming chat composer.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/blocks/ai-chatbot-block/ai-chatbot-block.tsx",
      "src/registry/blocks/ai-chatbot-block/constants.ts",
      "src/registry/blocks/ai-chatbot-block/icons.tsx",
      "src/registry/blocks/ai-chatbot-block/parts.tsx",
      "src/registry/blocks/ai-chatbot-block/types.ts",
    ],
  },
  {
    slug: "ai-chat-ui",
    name: "AI Chat UI",
    summary:
      "Detailed conversational AI chat block with a collapsible Pinned/Today/Yesterday history sidebar, inline chat rename, Hero-to-Dock New Chat morph, soft accent-tinted bubbles, Web/Think/Style/Template composer controls, inline edit & re-run, versioned regenerate (< 1/2 >), checkable action plans, citation drawers, and Markdown export.",
    pillar: "blocks",
    domains: ["agents", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-chat-ui",
    mcpPrompt:
      "Install Fade UI's AI Chat UI block with collapsible pinned/searchable history sidebar, Hero-to-Dock New Chat morph, Web/Think/Tone/Templates composer, inline prompt editing, versioned response regeneration, checkable action plans, and Markdown export.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/blocks/ai-chat-ui/ai-chat-ui.tsx",
      "src/registry/blocks/ai-chat-ui/constants.ts",
      "src/registry/blocks/ai-chat-ui/icons.tsx",
      "src/registry/blocks/ai-chat-ui/parts.tsx",
      "src/registry/blocks/ai-chat-ui/types.ts",
    ],
  },
  {
    slug: "task-manager-block",
    name: "Task Manager Workspace",
    summary:
      "Modular multi-file sprint & task manager block with smooth cross-column drag-and-drop, intra-column reordering, Board & List views, slide-over task inspector drawer, double-bezel create modal, live SVG progress ring, real-pixel Fade dispersion deletion, and instant Undo restore.",
    pillar: "blocks",
    domains: ["workflows", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/task-manager-block",
    mcpPrompt:
      "Install Fade UI's modular Task Manager Workspace block with Board and List views, cross-column drag-and-drop, slide-over inspector drawer, subtask checklists, and Fade pixel-dispersion deletion with Undo.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/blocks/task-manager-block/task-manager-block.tsx",
      "src/registry/blocks/task-manager-block/constants.ts",
      "src/registry/blocks/task-manager-block/create-task-modal.tsx",
      "src/registry/blocks/task-manager-block/task-card.tsx",
      "src/registry/blocks/task-manager-block/task-inspector-drawer.tsx",
      "src/registry/blocks/task-manager-block/task-list-view.tsx",
      "src/registry/blocks/task-manager-block/task-manager-block-types.ts",
      "src/registry/blocks/task-manager-block/types.ts",
    ],
  },
  {
    slug: "analytics-overview-block",
    name: "Live Analytics Overview",
    summary:
      "Modular executive telemetry & analytics workspace featuring environment & timeframe switching with logical shimmer revalidation, 4 interactive KPI cards with cubic-out rolling counters and mini sparklines, a smooth bezier SVG chart with pointer crosshair scrubber and comparison baseline, Channels/Regions breakdown, and an actionable live stream with Fade pixel dispersion.",
    pillar: "blocks",
    domains: ["charts", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/analytics-overview-block",
    mcpPrompt:
      "Install Fade UI's Live Analytics Overview block with multi-environment timeframe shimmer revalidation, rolling KPI strip with mini sparklines, interactive bezier SVG crosshair chart, attribution breakdown, and Fade pixel-dispersing live telemetry stream.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/blocks/analytics-overview-block/analytics-overview-block.tsx",
      "src/registry/blocks/analytics-overview-block/attribution-panel.tsx",
      "src/registry/blocks/analytics-overview-block/constants.ts",
      "src/registry/blocks/analytics-overview-block/kpi-strip.tsx",
      "src/registry/blocks/analytics-overview-block/live-stream-panel.tsx",
      "src/registry/blocks/analytics-overview-block/rolling-number.tsx",
      "src/registry/blocks/analytics-overview-block/telemetry-chart.tsx",
      "src/registry/blocks/analytics-overview-block/types.ts",
    ],
  },
  {
    slug: "onboarding-flow-block",
    name: "Workspace Onboarding Flow",
    summary:
      "Multi-step SaaS onboarding wizard with an animated progress beam rail, directional blur-fade step transitions, real-time Double-Bezel Workspace Preview card, team invite composer with Fade coalescence & Canvas pixel dispersion, and staggered shimmer provisioning.",
    pillar: "blocks",
    domains: ["workflows", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/onboarding-flow-block",
    mcpPrompt:
      "Install Fade UI's Workspace Onboarding Flow block featuring a 4-step wizard with progress beam rail, live double-bezel preview card, Fade pixel-dispersing team invites, and logical shimmer provisioning.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/blocks/onboarding-flow-block/onboarding-flow-block.tsx",
      "src/registry/blocks/onboarding-flow-block/constants.ts",
      "src/registry/blocks/onboarding-flow-block/live-preview-pane.tsx",
      "src/registry/blocks/onboarding-flow-block/onboarding-flow-block-constants.ts",
      "src/registry/blocks/onboarding-flow-block/provision-step.tsx",
      "src/registry/blocks/onboarding-flow-block/step-rail.tsx",
      "src/registry/blocks/onboarding-flow-block/team-step.tsx",
      "src/registry/blocks/onboarding-flow-block/types.ts",
    ],
  },
  {
    slug: "billing-console-block",
    name: "Billing & API Keys Console",
    summary:
      "Executive SaaS billing and developer access console combining a Double-Bezel Active Plan card with rolling seat pricing, borderless notched usage quota tracks with logical shimmer recalculation, an API Keys Vault with Fade pixel dispersion on revoke, and a filterable Invoices ledger with slide-over receipt drawer.",
    pillar: "blocks",
    domains: ["workflows", "charts"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/billing-console-block",
    mcpPrompt:
      "Install Fade UI's Billing & API Keys Console block with double-bezel plan & rolling seat pricing, notched quota meters, Fade pixel-dispersing API key revocation with Undo, and slide-over receipt inspection.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/blocks/billing-console-block/billing-console-block.tsx",
      "src/registry/blocks/billing-console-block/api-keys-panel.tsx",
      "src/registry/blocks/billing-console-block/constants.ts",
      "src/registry/blocks/billing-console-block/invoices-panel.tsx",
      "src/registry/blocks/billing-console-block/plan-usage-strip.tsx",
      "src/registry/blocks/billing-console-block/receipt-drawer.tsx",
      "src/registry/blocks/billing-console-block/rolling-counter.tsx",
      "src/registry/blocks/billing-console-block/types.ts",
    ],
  },
  {
    slug: "inbox-workspace-block",
    name: "Unified Inbox Workspace",
    summary:
      "Two-pane Linear & Superhuman inspired triage inbox featuring segmented Inbox-Zero progress, live search & gliding category filters, colored Git/Deploy/Billing context cards, Double-Bezel thread view with Bayer dither top wave, Fade Canvas pixel dispersion on Archive (E) with Undo, and quick-reply coalescence.",
    pillar: "blocks",
    domains: ["workflows", "agents"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/inbox-workspace-block",
    mcpPrompt:
      "Install Fade UI's Unified Inbox Workspace block with two-pane triage, segmented Inbox-Zero gauge, Double-Bezel conversation pane with Bayer dither aura, Fade pixel dispersion on archive with Undo, and keyboard shortcuts (E/S/R).",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/blocks/inbox-workspace-block/inbox-workspace-block.tsx",
      "src/registry/blocks/inbox-workspace-block/constants.ts",
      "src/registry/blocks/inbox-workspace-block/inbox-list-pane.tsx",
      "src/registry/blocks/inbox-workspace-block/parts.tsx",
      "src/registry/blocks/inbox-workspace-block/thread-detail-pane-types.ts",
      "src/registry/blocks/inbox-workspace-block/thread-detail-pane.tsx",
      "src/registry/blocks/inbox-workspace-block/types.ts",
    ],
  },
  {
    slug: "calendar-schedule-block",
    name: "Calendar Schedule Workspace",
    summary:
      "Full-bleed workspace calendar uniting a recessed mini-month rail, 1-click unscheduled task slotting, track visibility filters, and double-boxed 16-segment focus-balance gauge with floating Week/Day/Agenda views, live time needle, spring-morphing Split Event Inspector, Bayer 4x4 silky dither top aura, and Fade Canvas pixel dispersion on cancel with Undo.",
    pillar: "blocks",
    domains: ["workflows", "agents"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/calendar-schedule-block",
    mcpPrompt:
      "Install Fade UI's Calendar Schedule Workspace block with recessed mini-month rail, 1-click unscheduled task slotting, Week/Day/Agenda views, spring Split Event Inspector with live rescheduling, Bayer 4x4 top aura, and Fade pixel dispersion on cancel.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/blocks/calendar-schedule-block/calendar-schedule-block.tsx",
      "src/registry/blocks/calendar-schedule-block/calendar-rail.tsx",
      "src/registry/blocks/calendar-schedule-block/constants.ts",
      "src/registry/blocks/calendar-schedule-block/event-inspector-pane.tsx",
      "src/registry/blocks/calendar-schedule-block/parts.tsx",
      "src/registry/blocks/calendar-schedule-block/quick-event-modal.tsx",
      "src/registry/blocks/calendar-schedule-block/schedule-canvas-constants.ts",
      "src/registry/blocks/calendar-schedule-block/schedule-canvas-types.ts",
      "src/registry/blocks/calendar-schedule-block/schedule-canvas.tsx",
      "src/registry/blocks/calendar-schedule-block/types.ts",
    ],
  },
  {
    slug: "ai-prompt-lens",
    name: "AI Prompt Lens",
    summary:
      "Floating AI composer paired with an overlapping model selector featuring official Claude, Gemini, ChatGPT, and Cursor SVGs, 3D hover tilt, ambient auto-cycling, and blur-fade morphing.",
    pillar: "illustrations",
    domains: ["agents", "marketing"],
    illustrationCategory: "ai",
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-prompt-lens",
    mcpPrompt:
      "Install Fade UI's AI Prompt Lens illustration with official Claude, Gemini, ChatGPT, and Cursor SVGs, hover tilt, ambient auto-cycling, and blur-fade composer.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/ai-prompt-lens/ai-prompt-lens.tsx",
      "src/registry/illustrations/ai-prompt-lens/icons.tsx",
    ],
  },
  {
    slug: "inline-mention-card",
    name: "Code Review Thread",
    summary:
      "Double-bezel code review vignette with accented diff metric, reviewer reply, subtle hover tilt, ambient open/resolved cycling, and tactile one-click resolution.",
    pillar: "illustrations",
    domains: ["workflows", "marketing"],
    illustrationCategory: "messaging",
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/inline-mention-card",
    mcpPrompt:
      "Install Fade UI's Code Review Thread illustration with double-bezel tray, diff highlight, hover tilt, and tactile Resolve morph.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/inline-mention-card/inline-mention-card.tsx",
    ],
  },
  {
    slug: "invoice-sheet-stack",
    name: "Payout Settlement Deck",
    summary:
      "Three-card fanned settlement deck that spreads physically on hover, featuring a 5-segment auto-clearing progress meter, tabular payout amount, and instant settle toggle.",
    pillar: "illustrations",
    domains: ["marketing", "charts"],
    illustrationCategory: "billing",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/invoice-sheet-stack",
    mcpPrompt:
      "Install Fade UI's Payout Settlement Deck illustration with fanned hover cards, 5-segment live clearing meter, and instant settlement state.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/invoice-sheet-stack/invoice-sheet-stack.tsx",
    ],
  },
  {
    slug: "kanban-drop-vignette",
    name: "Kanban Drag Snapshot",
    summary:
      "Feathered two-column sprint vignette featuring a physically tilted task card with 3D hover lift, ambient auto-drop loop, and spring snap into a dotted Ready for Review target.",
    pillar: "illustrations",
    domains: ["workflows", "marketing"],
    illustrationCategory: "tasks",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/kanban-drop-vignette",
    mcpPrompt:
      "Install Fade UI's Kanban Drag Snapshot illustration with feathered mini columns, tilted lifted card, 3D hover tilt, and ambient auto-drop spring physics.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/illustrations/kanban-drop-vignette/kanban-drop-vignette.tsx",
    ],
  },
  {
    slug: "voice-waveform-card",
    name: "Voice Synth Card",
    summary:
      "Minimal text-to-speech vignette featuring a progressive spoken-phrase transcript highlight, 28-bar reactive audio waveform with click-to-seek, play/pause detent, and blur-fade speed switcher.",
    pillar: "illustrations",
    domains: ["agents", "marketing"],
    illustrationCategory: "ai",
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/voice-waveform-card",
    mcpPrompt:
      "Install Fade UI's Voice Synth Card illustration with progressive spoken transcript highlight, 28-bar reactive waveform, and tactile speed toggle.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/voice-waveform-card/voice-waveform-card.tsx",
    ],
  },
  {
    slug: "usage-flow-bridge",
    name: "Multi-Provider Flow",
    summary:
      "Three miniature Vercel, Supabase, and Stripe usage cards converging along orthogonal SVG rails with traveling accent filaments into a machined hub and consolidated PDF rollup sheet.",
    pillar: "illustrations",
    domains: ["workflows", "marketing"],
    illustrationCategory: "flows",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/usage-flow-bridge",
    mcpPrompt:
      "Install Fade UI's Multi-Provider Flow illustration with Vercel, Supabase, and Stripe usage cards, converging SVG light filaments, and consolidated rollup card.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/usage-flow-bridge/usage-flow-bridge.tsx",
    ],
  },
  {
    slug: "webhook-retry-card",
    name: "Webhook Delivery Trace",
    summary:
      "Double-bezel webhook retry vignette with official Stripe mark in a soft recessed badge, 3 interactive delivery attempt rows with gliding selection pill, shimmering retry status, and blur-fade trace notes.",
    pillar: "illustrations",
    domains: ["workflows", "marketing"],
    illustrationCategory: "flows",
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/webhook-retry-card",
    mcpPrompt:
      "Install Fade UI's Webhook Delivery Trace illustration with official Stripe icon badge, 3 interactive retry attempt rows, gliding highlight, and blur-fade trace notes.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/webhook-retry-card/webhook-retry-card.tsx",
    ],
  },
  {
    slug: "calendar-invite-card",
    name: "Meeting Invite Card",
    summary:
      "Crisp meeting invitation vignette with soft grayish video badge, shimmering countdown label, attendee avatar stack, and a gliding 3-way RSVP segmented control.",
    pillar: "illustrations",
    domains: ["workflows", "marketing"],
    illustrationCategory: "tasks",
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/calendar-invite-card",
    mcpPrompt:
      "Install Fade UI's Meeting Invite Card illustration with video badge, shimmering countdown, attendee avatars, and gliding Going/Maybe/Decline RSVP control.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/calendar-invite-card/calendar-invite-card.tsx",
    ],
  },
  {
    slug: "search-index-tilt",
    name: "Semantic Search Lens",
    summary:
      "Perspective-tilted search sheet with feathered diagonal fade, shimmering Indexed badge, grayish micro-icon boxes, and inner-only row lerp focusing across semantic results.",
    pillar: "illustrations",
    domains: ["agents", "marketing"],
    illustrationCategory: "ai",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/search-index-tilt",
    mcpPrompt:
      "Install Fade UI's Semantic Search Lens illustration with 3D perspective tilt, diagonal feathered fade, shimmering Indexed tag, and inner-row lerp.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/search-index-tilt/search-index-tilt.tsx",
    ],
  },
  {
    slug: "memory-context-tilt",
    name: "Agent Memory Stack",
    summary:
      "Perspective-tilted agent memory sheet melting smoothly at the bottom edge, featuring a live animated token budget bar, shimmering Active status, and lerping remembered context rows.",
    pillar: "illustrations",
    domains: ["agents", "marketing"],
    illustrationCategory: "ai",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/memory-context-tilt",
    mcpPrompt:
      "Install Fade UI's Agent Memory Stack illustration with 3D perspective tilt, feathered bottom fade, live token budget bar, and lerping memory rows.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/memory-context-tilt/memory-context-tilt.tsx",
    ],
  },
  {
    slug: "token-diff-tooltip",
    name: "Live Spec Tooltip",
    summary:
      "Editorial release-spec vignette featuring borderless glossy gradient text highlights, a floating dark metric tooltip with caret that glides between tokens, shimmering Verified status, and approval footer.",
    pillar: "illustrations",
    domains: ["workflows", "marketing"],
    illustrationCategory: "messaging",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/token-diff-tooltip",
    mcpPrompt:
      "Install Fade UI's Live Spec Tooltip illustration with borderless glossy gradient text highlights, floating metric tooltip, and blur-fade focus transitions.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/token-diff-tooltip/token-diff-tooltip.tsx",
    ],
  },
  {
    slug: "shortcut-command-dock",
    name: "Keycap Command Deck",
    summary:
      "Tactile recessed triple-keycap shortcut well (Cmd, K, Return) with mechanical press travel, floating dark tooltip, official Vercel badge, and a borderless glossy gradient command strip.",
    pillar: "illustrations",
    domains: ["hardware", "workflows"],
    illustrationCategory: "flows",
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/shortcut-command-dock",
    mcpPrompt:
      "Install Fade UI's Keycap Command Deck illustration with sculpted Cmd+K+Enter keycaps, floating tooltip, and glossy gradient command preview.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/shortcut-command-dock/shortcut-command-dock.tsx",
    ],
  },
  {
    slug: "notification-dismiss-card",
    name: "Smart Alert Queue",
    summary:
      "Double-bezel activity queue with official GitHub, Stripe, and Vercel icon badges where dismissing any alert dissolves its real pixels via Fade UI's HiDPI dispersion engine (toggleable between Fade and Smooth).",
    pillar: "illustrations",
    domains: ["workflows", "marketing"],
    illustrationCategory: "messaging",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/notification-dismiss-card",
    mcpPrompt:
      "Install Fade UI's Smart Alert Queue illustration with GitHub, Stripe, and Vercel badges and HiDPI canvas pixel dispersion on dismiss.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/notification-dismiss-card/notification-dismiss-card.tsx",
    ],
  },
  {
    slug: "api-rate-shield",
    name: "Edge Rate Limiter",
    summary:
      "Double-bezel API traffic guard featuring an 18-bar request burst histogram, dashed cap threshold hairline, glossy status pill, and a gliding Normal / Burst / Limit traffic switcher.",
    pillar: "illustrations",
    domains: ["charts", "workflows"],
    illustrationCategory: "flows",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/api-rate-shield",
    mcpPrompt:
      "Install Fade UI's Edge Rate Limiter illustration with an 18-bar interactive request histogram, threshold hairline, and Normal/Burst/Limit switcher.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/api-rate-shield/api-rate-shield.tsx",
    ],
  },
  {
    slug: "mobile-compose-sheet",
    name: "Mobile Draft Sheet",
    summary:
      "Tall portrait iPhone double-bezel vignette melting smoothly at the bottom edge, featuring an iOS status bar, recipient avatar chip, glossy gradient inline highlight, and interactive send detent.",
    pillar: "illustrations",
    domains: ["ios", "marketing"],
    illustrationCategory: "messaging",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/mobile-compose-sheet",
    mcpPrompt:
      "Install Fade UI's Mobile Draft Sheet illustration with a feathered portrait iPhone bezel, glossy inline highlight, and interactive send button.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/mobile-compose-sheet/mobile-compose-sheet.tsx",
    ],
  },
  {
    slug: "timeline-poll-strip",
    name: "Vertical Activity Pulse",
    summary:
      "Frameless open vertical timeline rail with feathered top and bottom fade, gliding elevated milestone pill on hover/click, overlapping avatar stack, and shimmering Live indicator.",
    pillar: "illustrations",
    domains: ["workflows", "marketing"],
    illustrationCategory: "tasks",
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/timeline-poll-strip",
    mcpPrompt:
      "Install Fade UI's Vertical Activity Pulse illustration with a frameless feathered vertical rail, gliding milestone pill, and attendee avatars.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/illustrations/timeline-poll-strip/timeline-poll-strip.tsx",
    ],
  },
  {
    slug: "file-upload-pill",
    name: "Live Upload Card",
    summary:
      "Compact horizontal file upload vignette featuring a sculptural miniature PDF badge, shimmering Uploading state, animated progress bar, and click-to-complete confirmation.",
    pillar: "illustrations",
    domains: ["workflows", "marketing"],
    illustrationCategory: "billing",
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/file-upload-pill",
    mcpPrompt:
      "Install Fade UI's Live Upload Card illustration with sculptural PDF badge, shimmering status, and click-to-complete progress bar.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/file-upload-pill/file-upload-pill.tsx",
    ],
  },
  {
    slug: "passkey-vault-card",
    name: "Biometric Passkey Gate",
    summary:
      "Compact square hardware-security vignette featuring a machined circular Touch ID well, animated SVG verification ring, FIDO2 & AES-256-GCM spec chips, and click-to-authenticate confirmation.",
    pillar: "illustrations",
    domains: ["hardware", "marketing"],
    illustrationCategory: "security",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/passkey-vault-card",
    mcpPrompt:
      "Install Fade UI's Biometric Passkey Gate illustration with machined circular Touch ID sensor, animated verification ring, and FIDO2 security chips.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/passkey-vault-card/passkey-vault-card.tsx",
    ],
  },
  {
    slug: "conversion-lift-card",
    name: "Live Revenue Pulse",
    summary:
      "Architectural MRR growth vignette featuring a glossy gradient delta badge, interactive cubic Bezier area sparkline with hover crosshair points, 30d/90d gliding switcher, and official Stripe sync footer.",
    pillar: "illustrations",
    domains: ["charts", "marketing"],
    illustrationCategory: "growth",
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/conversion-lift-card",
    mcpPrompt:
      "Install Fade UI's Live Revenue Pulse illustration with glossy growth badge, interactive SVG area sparkline, 30d/90d switcher, and Stripe sync footer.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/illustrations/conversion-lift-card/conversion-lift-card.tsx",
    ],
  },
  {
    slug: "role-access-card",
    name: "Team Role Switcher",
    summary:
      "Quiet workspace permissions vignette pairing real member avatars with an interactive inline Admin / Editor / Viewer role pill and live scope description.",
    pillar: "illustrations",
    domains: ["workflows", "marketing"],
    illustrationCategory: "security",
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/role-access-card",
    mcpPrompt:
      "Install Fade UI's Team Role Switcher illustration with member avatars, clickable Admin/Editor/Viewer role pill, and live permission scope copy.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/role-access-card/role-access-card.tsx",
    ],
  },
  {
    slug: "deploy-region-strip",
    name: "Live Edge Regions",
    summary:
      "Low-profile horizontal 3-region double-bezel status strip (IAD1, FRA1, BOM1) with gliding active sheet elevation, live latency readouts, and operational uptime ticks.",
    pillar: "illustrations",
    domains: ["charts", "marketing"],
    illustrationCategory: "growth",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/deploy-region-strip",
    mcpPrompt:
      "Install Fade UI's Live Edge Regions horizontal strip with IAD1, FRA1, and BOM1 latency tiles and gliding active elevation.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/illustrations/deploy-region-strip/deploy-region-strip.tsx",
    ],
  },
  {
    slug: "ai-translate-card",
    name: "Live Gloss Translation",
    summary:
      "Editorial translation vignette pairing muted source copy with a brushed-chromatic metallic rim card, whisper under-glow, gliding ES/JP/FR switcher, and blur-fade text morphing.",
    pillar: "illustrations",
    domains: ["agents", "marketing"],
    illustrationCategory: "ai",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-translate-card",
    mcpPrompt:
      "Install Fade UI's Live Gloss Translation illustration with a brushed-chromatic metallic rim, ES/JP/FR switcher, and blur-fade text transitions.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/illustrations/ai-translate-card/ai-translate-card.tsx",
    ],
  },
  {
    slug: "brand-integrations-card",
    name: "Instant App Connector",
    summary:
      "Clean double-bezel integrations card featuring official Gemini, Supabase, and Stripe icons in soft matte boxes and tactile one-click connect toggles.",
    pillar: "illustrations",
    domains: ["workflows", "marketing"],
    illustrationCategory: "flows",
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/brand-integrations-card",
    mcpPrompt:
      "Install Fade UI's Instant App Connector illustration with double-bezel tray, official Gemini, Supabase, and Stripe SVGs, and interactive connect toggles.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/brand-integrations-card/brand-integrations-card.tsx",
    ],
  },
  {
    slug: "commit-branch-tree",
    name: "Chromatic Commit Tree",
    summary:
      "Minimal dual-rail SVG branch graph (cobalt main and coral feature with a tight S-curve merge), soft haloed commit nodes, active-branch typographic hierarchy, and right-edge feathering.",
    pillar: "illustrations",
    domains: ["workflows", "marketing"],
    illustrationCategory: "flows",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/commit-branch-tree",
    mcpPrompt:
      "Install Fade UI's Chromatic Commit Tree illustration with dual-rail cobalt and coral SVG branches, tight S-curve merge, soft haloed nodes, and interactive branch focus.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/illustrations/commit-branch-tree/commit-branch-tree.tsx",
    ],
  },
  {
    slug: "ai-model-selector",
    name: "Model Selector Rail",
    summary:
      "Frameless floating model trigger pill paired with a bottom-feathered model rail featuring official Claude, Gemini, ChatGPT, and Cursor SVGs, gliding active pill, and real Fade FX dispersion on switch.",
    pillar: "illustrations",
    domains: ["agents", "marketing"],
    illustrationCategory: "ai",
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-model-selector",
    mcpPrompt:
      "Install Fade UI's Model Selector Rail illustration with frameless floating trigger pill, bottom-feathered model list, official Claude/Gemini/ChatGPT/Cursor SVGs, and real Fade FX dispersion.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/ai-model-selector/ai-model-selector.tsx",
    ],
  },
  {
    slug: "agent-node-flow",
    name: "Branching Agent Flow",
    summary:
      "Frameless spatial workflow graph on a radial-faded dot canvas connecting GitHub, Claude Router, Vercel, and Supabase nodes with curved Bézier pipes, traveling light filament, and interactive route switching.",
    pillar: "illustrations",
    domains: ["workflows", "marketing"],
    illustrationCategory: "flows",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/agent-node-flow",
    mcpPrompt:
      "Install Fade UI's Branching Agent Flow illustration with radial-faded dot canvas, curved Bézier pipes, traveling pulse filament, official GitHub/Claude/Vercel/Supabase SVGs, and interactive branch routing.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/illustrations/agent-node-flow/agent-node-flow.tsx",
    ],
  },
  {
    slug: "edge-observatory-map",
    name: "Dotted Edge World Map",
    summary:
      "Frameless flat dotted world map over a subtle coordinate grid with interactive SFO, FRA, BOM, and NRT edge pins, geodesic CurvatureBeam comets, and a live latency readout.",
    pillar: "illustrations",
    domains: ["charts", "marketing"],
    illustrationCategory: "growth",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/edge-observatory-map",
    mcpPrompt:
      "Install Fade UI's Dotted Edge World Map illustration with flat dotted continents, geodesic CurvatureBeam routes, and interactive SFO/FRA/BOM/NRT latency pins.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/illustrations/edge-observatory-map/edge-observatory-map.tsx",
      "src/registry/illustrations/edge-observatory-map/world-dots.ts",
    ],
  },
  {
    slug: "editorial-studio-card",
    name: "Silicon Compute Core",
    summary:
      "Frameless transparent isometric AI silicon chip etching with radiating circuit pathways and an interactive Inference/Cluster/Edge compute switcher.",
    pillar: "illustrations",
    domains: ["agents", "marketing"],
    illustrationCategory: "ai",
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/editorial-studio-card",
    mcpPrompt:
      "Install Fade UI's Silicon Compute Core illustration with transparent isometric cobalt-ink AI chip etching and interactive Inference/Cluster/Edge switcher.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/illustrations/editorial-studio-card/editorial-studio-card.tsx",
    ],
  },
  {
    slug: "agent-trace-inspector",
    name: "Agent Trace Inspector",
    summary:
      "Frameless multi-span agent execution waterfall with official Claude, Supabase, and Stripe tool icons, proportional timing bars, and a floating payload inspector with real Fade FX dispersion.",
    pillar: "illustrations",
    domains: ["agents", "workflows"],
    illustrationCategory: "ai",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/agent-trace-inspector",
    mcpPrompt:
      "Install Fade UI's Agent Trace Inspector illustration with frameless execution waterfall spans, official tool icons, and a floating payload inspector with Fade FX.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/illustrations/agent-trace-inspector/agent-trace-inspector.tsx",
    ],
  },
  {
    slug: "agent-activity-stack",
    name: "Receding Agent Feed",
    summary:
      "Frameless depth-receding stack of live AI agent updates over a radial-faded dot canvas with official Claude, Gemini, and OpenAI badges and interactive spring-depth cycling.",
    pillar: "illustrations",
    domains: ["agents", "marketing"],
    illustrationCategory: "messaging",
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/agent-activity-stack",
    mcpPrompt:
      "Install Fade UI's Receding Agent Feed illustration with 3 layered depth-receding AI agent cards over a radial-faded dot grid and spring click-to-cycle physics.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/agent-activity-stack/agent-activity-stack.tsx",
    ],
  },
  {
    slug: "secret-env-vault",
    name: "Encrypted Secrets Vault",
    summary:
      "Frameless AES-256 environment secrets vault with Production/Preview scope toggle, official Stripe, OpenAI, and Supabase icons, one-click copy, and real Fade FX dispersion when revealing or masking tokens.",
    pillar: "illustrations",
    domains: ["workflows", "marketing"],
    illustrationCategory: "security",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/secret-env-vault",
    mcpPrompt:
      "Install Fade UI's Encrypted Secrets Vault illustration with Production/Preview switcher, official Stripe/OpenAI/Supabase badges, and real Fade FX reveal/mask dispersion.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/secret-env-vault/secret-env-vault.tsx",
    ],
  },
  {
    slug: "ecosystem-flower-grid",
    name: "Ecosystem Stagger Matrix",
    summary:
      "Tight 4-5-4 interlocking staggered brand matrix with larger double-bezel tiles, side-feathered edge fade, official stack SVGs, and subtle hover micro-lift.",
    pillar: "illustrations",
    domains: ["workflows", "marketing"],
    illustrationCategory: "flows",
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ecosystem-flower-grid",
    mcpPrompt:
      "Install Fade UI's Ecosystem Stagger Matrix illustration with interlocking 4-5-4 brick-offset brand tiles, side-feathered fade, and hover micro-lift.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/illustrations/ecosystem-flower-grid/ecosystem-flower-grid.tsx",
    ],
  },
  {
    slug: "macbook-deploy-peek",
    name: "Desktop Frame Peek",
    summary:
      "Minimal cropped desktop window illustration with machined bezel, 2-axis bottom and right feather fade, interactive Overview/Deploys/Edge sidebar tabs, and animated metric bars.",
    pillar: "illustrations",
    domains: ["charts", "marketing"],
    illustrationCategory: "growth",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/macbook-deploy-peek",
    mcpPrompt:
      "Install Fade UI's Desktop Frame Peek illustration with cropped minimal device frame, 2-axis feather fade, and interactive Overview/Deploys/Edge metrics.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/illustrations/macbook-deploy-peek/macbook-deploy-peek.tsx",
    ],
  },
  {
    slug: "cli-terminal-peek",
    name: "Terminal Release Peek",
    summary:
      "Cropped minimal CLI window corner peek with 2-axis bottom and right feather fade, npx/pnpm/bun switcher with real Fade FX dispersion, and shimmer install completion readout.",
    pillar: "illustrations",
    domains: ["workflows", "marketing"],
    illustrationCategory: "flows",
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/cli-terminal-peek",
    mcpPrompt:
      "Install Fade UI's Terminal Release Peek illustration with 2-axis feathered window frame, npx/pnpm/bun switcher with Fade FX dispersion, and shimmer install feedback.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/cli-terminal-peek/cli-terminal-peek.tsx",
    ],
  },
  {
    slug: "mobile-checkout-peek",
    name: "Mobile Checkout Peek",
    summary:
      "Simplified portrait iPhone top-half device peek with bottom-only feather fade, dead-center Dynamic Island, official Stripe badge, and one-tap Pay to Confirmed morph.",
    pillar: "illustrations",
    domains: ["marketing", "charts"],
    illustrationCategory: "billing",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/mobile-checkout-peek",
    mcpPrompt:
      "Install Fade UI's Mobile Checkout Peek illustration with simplified portrait iPhone frame, bottom feather fade, official Stripe mark, and interactive payment confirmation.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/mobile-checkout-peek/mobile-checkout-peek.tsx",
    ],
  },
  {
    slug: "perspective-analytics-deck",
    name: "Perspective Copilot Sheet",
    summary:
      "Into-the-screen perspective-tilted AI Copilot thread with complete bottom feather dissolve, official Claude badge, interactive Refactor/Audit/Explain prompts, and shimmer status.",
    pillar: "illustrations",
    domains: ["agents", "marketing"],
    illustrationCategory: "ai",
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/perspective-analytics-deck",
    mcpPrompt:
      "Install Fade UI's Perspective Copilot Sheet illustration with into-the-screen perspective tilt, bottom feather dissolve, and interactive Refactor/Audit/Explain AI chat prompts.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/illustrations/perspective-analytics-deck/perspective-analytics-deck.tsx",
    ],
  },
  {
    slug: "hold-confirm-button",
    name: "Kinetic Hold-to-Delete",
    summary:
      "Destructive hold-to-confirm workbench powered by a real-time WebGL GLSL thermal ionization shader, accelerating Swiss-watch Web Audio ratchet clicks, spring-damper recoil, tension vibration, and HiDPI Fade pixel disintegration with coalescing Restore.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/hold-confirm-button",
    mcpPrompt:
      "Install Fade UI's Kinetic Hold-to-Delete component with real-time WebGL GLSL vapor frontier shader, accelerating ratchet Web Audio, spring recoil, and HiDPI Fade pixel dispersion with Restore.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/hold-confirm-button/hold-confirm-button.tsx",
      "src/registry/components/hold-confirm-button/vapor-shader.ts",
      "src/registry/components/hold-confirm-button/audio.ts",
    ],
  },
  {
    slug: "usage-tier-slider",
    name: "Magnetic Detent Pricing Slider",
    summary:
      "Machined hardware pricing fader with 36 Gaussian-wave optical micrometer ticks, magnetic gravity-well snap detents, pitch-ramped rotary Web Audio clicks, mechanical rolling odometer price digits, and live capability unlocks.",
    pillar: "components",
    domains: ["charts", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/usage-tier-slider",
    mcpPrompt:
      "Install Fade UI's Magnetic Detent Pricing Slider with 36-tick optical Gaussian wave track, magnetic snap physics, rolling odometer digits, rotary Web Audio ticks, and Annual/Monthly toggle.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/components/usage-tier-slider/usage-tier-slider.tsx",
      "src/registry/components/usage-tier-slider/audio.ts",
    ],
  },
  {
    slug: "tear-confirm-ticket",
    name: "Perforated Tear Pass",
    summary:
      "WebGL GLSL 3D curving cardstock boarding pass with real-time cylindrical paper bending, dynamic crease lighting & cast shadows, view-angle holographic security foil, fibrous deckle tear seam, Web Audio paper-rip synth, and HiDPI Fade pixel dispersion.",
    pillar: "components",
    domains: ["hardware", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/tear-confirm-ticket",
    mcpPrompt:
      "Install Fade UI's WebGL GLSL 3D Perforated Tear Pass with real cylindrical paper bending, studio crease lighting, holographic security foil, Web Audio cardstock fiber rip synthesis, and Fade pixel dispersion.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/tear-confirm-ticket/tear-confirm-ticket.tsx",
      "src/registry/components/tear-confirm-ticket/tear-shader.ts",
      "src/registry/components/tear-confirm-ticket/audio.ts",
    ],
  },
  {
    slug: "voice-note-recorder",
    name: "Studio Voice Note Recorder",
    summary:
      "Double-bezel 3-state morphing voice recorder and AI transcript dock featuring a scrolling 48-bar acoustic waveform (live browser Mic FFT + instant Studio demo), live dB peak meter, word-by-word blur-fade transcription, drag-to-scrub playback with synced word highlighting, speed toggle, one-click copy, and Fade FX pixel-dispersion delete.",
    pillar: "components",
    domains: ["agents", "hardware"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/voice-note-recorder",
    mcpPrompt:
      "Install Fade UI's Studio Voice Note Recorder with 3-state spring morphing, live 48-bar waveform (real Mic FFT + Studio demo), blur-fade word streaming transcript, scrubbable playback with synced word highlighting, and Fade pixel-dispersion delete.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/voice-note-recorder/voice-note-recorder.tsx",
      "src/registry/components/voice-note-recorder/audio.ts",
    ],
  },
  {
    slug: "file-upload-dropzone",
    name: "Kinetic Folder Dropzone",
    summary:
      "Unboxed 3D hinged frosted folder pocket and liquid-sweep upload queue — hovering or dragging opens the acrylic front flap in perspective, fans tucked sheets inside, catches dropped files with spring compression, fills transfer cards with a live liquid frontier & rolling odometer digits, draws completion checks, and dissolves removed files with Fade FX pixel dispersion.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/file-upload-dropzone",
    mcpPrompt:
      "Install Fade UI's Kinetic Folder Dropzone with a 3D hinged frosted folder pocket, fanning internal file sheets, catch bounce animation, full-card liquid transfer fill with rolling odometer digits, and Fade pixel-dispersion delete.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/file-upload-dropzone/file-upload-dropzone.tsx",
      "src/registry/components/file-upload-dropzone/audio.ts",
    ],
  },
  {
    slug: "ai-prompt-composer",
    name: "AI Prompt Composer",
    summary:
      "Minimal 2-layer Soft-Dock AI composer with squarish tilted uploaded assets peeking out of the top bezel, official Claude 3.7 / ChatGPT 4o / Gemini 2.5 / Grok 3 switcher, gliding Web Search / Think / Fast rail with pixel-dither pulse wave, and an unboxed frameless answer surface with calibrated shimmer and animated Wikipedia, YouTube & GitHub source logos.",
    pillar: "ai",
    domains: ["agents", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-prompt-composer",
    mcpPrompt:
      "Install Fade UI's 2-layer AI Prompt Composer with top-peeking tilted squarish attachment cards, official Claude/ChatGPT/Gemini/Grok switcher, gliding Web Search/Think/Fast dither bar, and unboxed frameless answer streaming with animated Wikipedia/YouTube/GitHub source logos.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/ai/ai-prompt-composer/ai-prompt-composer.tsx",
      "src/registry/ai/ai-prompt-composer/audio.ts",
    ],
  },
  {
    slug: "ai-citation",
    name: "AI Citation",
    summary:
      "Frameless editorial AI citation surface with bidirectional sentence-to-source highlighting, floating double-bezel Wikipedia / YouTube / GitHub / MIT Press quote inspection cards, live Named vs Compact [1] switcher, expandable source rail, and Fade FX pixel dispersion on source dismiss.",
    pillar: "ai",
    domains: ["agents", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-citation",
    mcpPrompt:
      "Install Fade UI's AI Citation component with frameless editorial prose, bidirectional claim highlighting, floating Wikipedia/YouTube/GitHub/MIT Press quote verification cards, Named vs Compact [1] toggle, and Fade pixel dispersion.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/ai/ai-citation/ai-citation.tsx",
      "src/registry/ai/ai-citation/audio.ts",
    ],
  },
  {
    slug: "ai-thinking-stream",
    name: "AI Thinking Stream",
    summary:
      "Collapsible 2-layer chain-of-thought reasoning stream with a live 60fps stopwatch, 3x3 Pixel Dither pulse and calibrated Light/Dark shimmer, 1.1px Bayer DitherTopAura wave on Quick / Balanced / Deep switches, expandable step notes, Fade FX pixel-dispersion dismiss, and a frameless settled conclusion.",
    pillar: "ai",
    domains: ["agents", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-thinking-stream",
    mcpPrompt:
      "Install Fade UI's AI Thinking Stream with live reasoning steps, 60fps stopwatch, 3x3 pixel dither shimmer, Bayer 4x4 DitherTopAura on Quick/Balanced/Deep depth switches, expandable step details, and Fade pixel dispersion.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/ai/ai-thinking-stream/ai-thinking-stream.tsx",
      "src/registry/ai/ai-thinking-stream/audio.ts",
    ],
  },
  {
    slug: "ai-command-search",
    name: "AI Command Search",
    summary:
      "Hybrid 2-layer instant documentation search and Ask AI command bar featuring Tab mode switching with 1.1px Bayer DitherTopAura, live substring match highlighting, keyboard navigation, blur-fade grounded AI answers with copyable snippets, and Fade FX pixel-dispersion clear.",
    pillar: "ai",
    domains: ["agents", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-command-search",
    mcpPrompt:
      "Install Fade UI's AI Command Search bar combining instant keyboard-navigable doc search with seamless Tab-switched Ask AI answers, Bayer 4x4 DitherTopAura, and Fade pixel dispersion.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/ai/ai-command-search/ai-command-search.tsx",
      "src/registry/ai/ai-command-search/audio.ts",
    ],
  },
  {
    slug: "ai-inline-rewrite",
    name: "AI Inline Rewrite",
    summary:
      "Frameless editorial selection-to-rewrite surface with a floating 2-layer Shorter / Clearer / Warmer / Formal & Custom toolbar, 1.1px Bayer DitherTopAura, live inline strikethrough-to-stream word diff preview, Enter/Esc Accept or Discard controls, Undo history, and Fade FX pixel dispersion.",
    pillar: "ai",
    domains: ["agents", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-inline-rewrite",
    mcpPrompt:
      "Install Fade UI's AI Inline Rewrite with click-to-select editorial prose, floating 2-layer tone & custom prompt toolbar, Bayer 4x4 DitherTopAura, live inline word diff preview, keyboard Accept/Discard, and Fade pixel dispersion.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/ai/ai-inline-rewrite/ai-inline-rewrite.tsx",
      "src/registry/ai/ai-inline-rewrite/audio.ts",
    ],
  },
  {
    slug: "ai-tool-call",
    name: "AI Tool Call",
    summary:
      "Frameless inline AI agent tool-execution transcript with official Claude intent header, collapsible read-tool inspection rows (fetch_registry & check_tokens), a live write-gate diff strip with 1.1px Bayer DitherTopAura, Approve / Skip controls with Fade FX pixel dispersion, and a streamed assistant wrap-up reply.",
    pillar: "ai",
    domains: ["agents", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-tool-call",
    mcpPrompt:
      "Install Fade UI's frameless AI Tool Call transcript with collapsible agent read tools, inline code-diff write approval gate, Bayer 4x4 DitherTopAura, Fade pixel dispersion on skip, and streamed completion reply.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/ai/ai-tool-call/ai-tool-call.tsx",
      "src/registry/ai/ai-tool-call/audio.ts",
    ],
  },
  {
    slug: "ai-voice-orb",
    name: "AI Voice Orb",
    summary:
      "Frameless sculptural obsidian-prism WebGL GLSL voice sphere with smooth analytic optical crescents, analog film grain, feathered gradient edges, live Microphone FFT + Studio Demo reactivity across Idle / Listening / Thinking / Speaking states, rich highlighted command captions, and Fade FX pixel-dispersion clear.",
    pillar: "ai",
    domains: ["agents", "hardware"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-voice-orb",
    mcpPrompt:
      "Install Fade UI's AI Voice Orb featuring a zero-dependency obsidian-prism WebGL GLSL sphere shader with analog film grain, real Mic FFT + Studio Demo reactivity, Idle/Listening/Thinking/Speaking transitions, rich highlighted command captions, and Fade pixel dispersion.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/ai/ai-voice-orb/ai-voice-orb.tsx",
      "src/registry/ai/ai-voice-orb/orb-shader.ts",
      "src/registry/ai/ai-voice-orb/audio.ts",
    ],
  },
  {
    slug: "ai-context-window",
    name: "AI Context Window",
    summary:
      "Frameless live LLM context-window inspector with a multi-segment animated SVG optical ring, interactive category spectrum bar, model limit switcher (128k / 200k / 1M), one-click Auto-Compact with 1.1px Bayer micro-pixel ripple, quick file attachment, and Fade FX pixel-dispersion pruning.",
    pillar: "ai",
    domains: ["agents", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-context-window",
    mcpPrompt:
      "Install Fade UI's AI Context Window inspector with an animated multi-segment SVG token ring, bidirectional category spectrum bar, 128k/200k/1M switcher, Bayer dither Auto-Compact, and Fade FX row pruning.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/ai/ai-context-window/ai-context-window.tsx",
      "src/registry/ai/ai-context-window/audio.ts",
    ],
  },
  {
    slug: "ai-artifact-workbench",
    name: "AI Artifact Workbench",
    summary:
      "Two-layer Soft-Dock double-bezel AI artifact studio pairing live version iteration (v1 / v2 / v3), interactive Preview & syntax-highlighted diff Code switching, 1.1px Bayer micro-pixel refinement ripples, an inline follow-up prompt tray, and Fade FX reset dispersion.",
    pillar: "ai",
    domains: ["agents", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-artifact-workbench",
    mcpPrompt:
      "Install Fade UI's double-box AI Artifact Workbench with live v1/v2/v3 version evolution, interactive Preview and diff Code tabs, Bayer dither refinement wave, inline follow-up prompt tray, and Fade FX dispersion.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/ai/ai-artifact-workbench/ai-artifact-workbench.tsx",
      "src/registry/ai/ai-artifact-workbench/audio.ts",
    ],
  },
  {
    slug: "ai-prompt-enhancer",
    name: "AI Prompt Enhancer",
    summary:
      "Two-layer Soft-Dock double-box prompt optimizer that transforms rough prompts via 1.1px Bayer micro-pixel ripples and kinetic word-by-word streaming into structured role, surface & output chips with a live Clarity Score gauge, toggleable constraint modifiers, Original/Enhanced diff toggle, and Fade FX revert.",
    pillar: "ai",
    domains: ["agents", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-prompt-enhancer",
    mcpPrompt:
      "Install Fade UI's AI Prompt Enhancer in a two-layer Soft-Dock double-box with kinetic word-stream prompt optimization, live Clarity Score gauge, toggleable constraint pills, Original/Enhanced diff switch, Bayer dither aura, and Fade FX revert.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/ai/ai-prompt-enhancer/ai-prompt-enhancer.tsx",
      "src/registry/ai/ai-prompt-enhancer/audio.ts",
    ],
  },
  {
    slug: "ai-deep-research",
    name: "AI Deep Research",
    summary:
      "Animated multi-source AI research & synthesis component with live crawling source badges, collapsible 3-stage reasoning stepper, Bayer dither launch sweep, staggered brief reveal, interactive inline citations, and pixel-dispersion clear.",
    pillar: "ai",
    domains: ["agents", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-deep-research",
    mcpPrompt:
      "Install Fade UI's AI Deep Research component with live multi-source crawl badges, collapsible reasoning stepper, Bayer dither sweep, interactive inline citations, and Fade FX pixel-dispersion clear.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/ai/ai-deep-research/ai-deep-research.tsx",
      "src/registry/ai/ai-deep-research/constants.ts",
      "src/registry/ai/ai-deep-research/types.ts",
    ],
  },
  {
    slug: "ai-source-grounding",
    name: "AI Source Grounding",
    summary:
      "Editorial AI answer card with active-sentence spotlight dimming, inline web and video citation badges, floating dark source excerpt popover with 1-of-N pagination, live model switching, and one-click Knowledge Base save.",
    pillar: "ai",
    domains: ["agents", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-source-grounding",
    mcpPrompt:
      "Install Fade UI's AI Source Grounding component with active-sentence spotlight dimming, inline media citation chips, floating paginated source excerpt popover, GPT/Claude/Gemini switcher, and Add to Knowledge Base action.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/ai/ai-source-grounding/ai-source-grounding.tsx",
      "src/registry/ai/ai-source-grounding/constants.ts",
      "src/registry/ai/ai-source-grounding/types.ts",
    ],
  },
  {
    slug: "isometric-bar-chart",
    name: "Isometric 3D Column Chart",
    summary:
      "Sculptural minimal 3D isometric column chart with spring-extruded prisms, hover elevation and spotlight dimming, 3D/2D projection toggle, dashed prior-period wireframe comparison, and tactile micro-acoustics.",
    pillar: "charts",
    domains: ["charts", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/isometric-bar-chart",
    mcpPrompt:
      "Install Fade UI's Isometric 3D Column Chart with spring-extruded 3D prisms, hover elevation, 3D/2D projection toggle, comparison wireframe overlay, and rolling KPI readout.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/charts/isometric-bar-chart/isometric-bar-chart.tsx",
      "src/registry/charts/isometric-bar-chart/constants.ts",
      "src/registry/charts/isometric-bar-chart/types.ts",
    ],
  },
  {
    slug: "liquid-spline-chart",
    name: "Liquid Spline Chart",
    summary:
      "Minimal scrubbable smooth-curve area chart with fluid Catmull-Rom path morphing, magnetic crosshair scrubbing, click-and-drag range delta measurement, optional baseline overlay, and tactile ticks.",
    pillar: "charts",
    domains: ["charts", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/liquid-spline-chart",
    mcpPrompt:
      "Install Fade UI's Liquid Spline Chart with smooth curve morphing, magnetic pointer scrubbing, click-and-drag range delta selection, and dashed baseline comparison.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/charts/liquid-spline-chart/liquid-spline-chart.tsx",
      "src/registry/charts/liquid-spline-chart/constants.ts",
      "src/registry/charts/liquid-spline-chart/types.ts",
    ],
  },
  {
    slug: "orbital-ring-chart",
    name: "Orbital Ring Breakdown",
    summary:
      "Sculptural double-bezel radial donut and concentric progress ring chart with spring radial arc pull-out on hover, inner dial indicator, live center KPI readout, and synchronized breakdown rows.",
    pillar: "charts",
    domains: ["charts", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/orbital-ring-chart",
    mcpPrompt:
      "Install Fade UI's Orbital Ring Breakdown chart with detachable radial donut arcs, Donut/Rings mode toggle, center rolling KPI core, and synchronized hover legend.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/charts/orbital-ring-chart/orbital-ring-chart.tsx",
      "src/registry/charts/orbital-ring-chart/constants.ts",
      "src/registry/charts/orbital-ring-chart/types.ts",
    ],
  },
  {
    slug: "magnetic-heatmap-chart",
    name: "Magnetic Heatmap Matrix",
    summary:
      "Minimal 7x12 activity and intensity matrix inside a double-bezel soft-dock tray with magnetic neighbor proximity lift, row/column crosshair spotlighting, clickable intensity isolation swatches, and tactile ticks.",
    pillar: "charts",
    domains: ["charts", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/magnetic-heatmap-chart",
    mcpPrompt:
      "Install Fade UI's Magnetic Heatmap Matrix with magnetic proximity cell lift, row and column crosshair axis spotlighting, clickable intensity isolation legend, and Deployments/Traffic/Deep Work datasets.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/charts/magnetic-heatmap-chart/magnetic-heatmap-chart.tsx",
      "src/registry/charts/magnetic-heatmap-chart/constants.ts",
      "src/registry/charts/magnetic-heatmap-chart/types.ts",
    ],
  },
  {
    slug: "terrain-surface-chart",
    name: "3D Terrain Surface Chart",
    summary:
      "Interactive 3D elevation mesh chart with drag-to-orbit camera physics, real-time topography morphing across datasets, directional facet shading, Mesh/Wireframe mode toggle, hover vertical pin drop, and feathered rolling odometer.",
    pillar: "charts",
    domains: ["charts", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/terrain-surface-chart",
    mcpPrompt:
      "Install Fade UI's 3D Terrain Surface Chart with drag-to-orbit camera inertia, real-time 3D mesh elevation morphing, directional lighting, Mesh/Wireframe toggle, and rolling odometer KPI.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/charts/terrain-surface-chart/terrain-surface-chart.tsx",
      "src/registry/charts/terrain-surface-chart/constants.ts",
      "src/registry/charts/terrain-surface-chart/types.ts",
    ],
  },
  {
    slug: "kinetic-radar-chart",
    name: "Kinetic Radar Compass",
    summary:
      "Sculptural 6-axis hexagonal radar chart inside a double-bezel soft-dock tray with smooth dual-polygon morphing, magnetic vertex halo inspection, feathered rolling score odometer, and synchronized metric tiles.",
    pillar: "charts",
    domains: ["charts", "agents"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/kinetic-radar-chart",
    mcpPrompt:
      "Install Fade UI's Kinetic Radar Compass chart with smooth 6-axis polygon morphing, dashed benchmark comparison, magnetic vertex halos, feathered rolling score odometer, and synchronized metric cards.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/charts/kinetic-radar-chart/kinetic-radar-chart.tsx",
      "src/registry/charts/kinetic-radar-chart/constants.ts",
      "src/registry/charts/kinetic-radar-chart/types.ts",
    ],
  },
  {
    slug: "ribbon-stream-chart",
    name: "3D Ribbon Stream Chart",
    summary:
      "Multi-plane 3D perspective area ribbon chart inside a double-bezel soft-dock tray with cross-plane diagonal laser scrubbing, click-to-isolate layer focus, smooth 3D-to-2D projection morphing, and mist-fade rolling KPI digits.",
    pillar: "charts",
    domains: ["charts", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ribbon-stream-chart",
    mcpPrompt:
      "Install Fade UI's 3D Ribbon Stream Chart with 3 layered Z-depth area ribbons, cross-plane diagonal laser scrubbing, click-to-isolate layers, smooth 3D/2D morph toggle, and feathered rolling odometer.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/charts/ribbon-stream-chart/ribbon-stream-chart.tsx",
      "src/registry/charts/ribbon-stream-chart/constants.ts",
      "src/registry/charts/ribbon-stream-chart/types.ts",
    ],
  },
  {
    slug: "scatter-constellation-chart",
    name: "3D Scatter Constellation",
    summary:
      "Interactive 3D orbitable bubble and cluster scatter space inside a double-bezel soft-dock tray with specular matte-glass spheres, orthogonal X/Y/Z axis drop-lines, click-to-pin focus, cluster isolation, and Iso/Front/Top camera morphing.",
    pillar: "charts",
    domains: ["charts", "agents"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/scatter-constellation-chart",
    mcpPrompt:
      "Install Fade UI's 3D Scatter Constellation chart with drag-to-orbit 3D camera, specular spheres, orthogonal axis drop-lines, click-to-pin inspection, and cluster filter pills.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/charts/scatter-constellation-chart/scatter-constellation-chart.tsx",
      "src/registry/charts/scatter-constellation-chart/constants.ts",
      "src/registry/charts/scatter-constellation-chart/types.ts",
    ],
  },
  {
    slug: "precision-stock-chart",
    name: "Precision Stock Chart",
    summary:
      "Institutional-grade interactive stock chart inside a double-bezel soft-dock tray with OHLC candlesticks, split-progress area mode, MA20 moving average spline, integrated volume histogram, dual X/Y crosshair pills, and mist-fade rolling price odometer.",
    pillar: "charts",
    domains: ["charts", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/precision-stock-chart",
    mcpPrompt:
      "Install Fade UI's Precision Stock Chart with AAPL/NVDA/FADE tickers, OHLC candlesticks and Area mode toggle, MA20 curve, integrated volume bars, live OHLCV telemetry strip, and magnetic dual-axis crosshair pills.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/charts/precision-stock-chart/precision-stock-chart.tsx",
      "src/registry/charts/precision-stock-chart/constants.ts",
      "src/registry/charts/precision-stock-chart/types.ts",
    ],
  },
  {
    slug: "orderbook-depth-chart",
    name: "Live Orderbook Depth Chart",
    summary:
      "Full-bleed exchange-grade orderbook depth terminal with mirrored Bid/Ask stepped walls, symmetric equidistant crosshair scrubbing, 3D depth wall extrusion toggle, live liquidity ticking, imbalance bar, and synchronized orderbook ladder.",
    pillar: "charts",
    domains: ["charts", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/orderbook-depth-chart",
    mcpPrompt:
      "Install Fade UI's full-bleed Live Orderbook Depth Chart with BTC/ETH/SOL pairs, mirrored Bid/Ask stepped walls, symmetric equidistant crosshairs, 3D wall toggle, live liquidity ticks, and synchronized orderbook ladder.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/charts/orderbook-depth-chart/orderbook-depth-chart.tsx",
      "src/registry/charts/orderbook-depth-chart/constants.ts",
      "src/registry/charts/orderbook-depth-chart/types.ts",
    ],
  },
  {
    slug: "market-treemap-chart",
    name: "Live Market Treemap Heatmap",
    summary:
      "Full-bleed squarified market cap treemap terminal with Equities, Crypto, and AI & Cloud universes, 3D extruded performance slabs, one-click sector zoom, live ticking tiles, market breadth bar, and Top Gainer/Loser inspector.",
    pillar: "charts",
    domains: ["charts", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/market-treemap-chart",
    mcpPrompt:
      "Install Fade UI's full-bleed Live Market Treemap Heatmap with Equities/Crypto/AI universes, squarified layout, 3D extruded slabs toggle, click-to-zoom sectors, live ticking tiles, and Top Gainer/Loser telemetry strip.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/charts/market-treemap-chart/market-treemap-chart.tsx",
      "src/registry/charts/market-treemap-chart/constants.ts",
      "src/registry/charts/market-treemap-chart/types.ts",
    ],
  },
  {
    slug: "api-latency-waterfall",
    name: "API Latency Percentile Chart",
    summary:
      "Developer-grade API latency distribution histogram and cumulative percentile curve (p50, p95, p99) inside a soft-dock tray with 3D extruded frequency bars, live traffic ticks, SLA threshold markers, and smooth crosshair scrubbing.",
    pillar: "charts",
    domains: ["charts", "agents"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/api-latency-waterfall",
    mcpPrompt:
      "Install Fade UI's API Latency Percentile Chart with 3D/2D latency distribution histogram, overlaid cumulative p50/p95/p99 spline curve, live request ticking, and interactive bucket scrubbing.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/charts/api-latency-waterfall/api-latency-waterfall.tsx",
      "src/registry/charts/api-latency-waterfall/constants.ts",
      "src/registry/charts/api-latency-waterfall/types.ts",
    ],
  },
  {
    slug: "ai-code-reviewer",
    name: "AI Code Reviewer",
    summary:
      "Full-bleed 3-pane AI code review IDE block with branch switcher, collapsible reasoning & tool-call trace, syntax-colored inline diffs, live Claude follow-up prompt box, changed-files inspector, and integrated terminal output.",
    pillar: "blocks",
    domains: ["agents", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-code-reviewer",
    mcpPrompt:
      "Install Fade UI's full-bleed AI Code Reviewer IDE block with 3-pane responsive layout, branch switcher, collapsible reasoning trace, inline code diffs, embedded prompt composer, changed-files list, and integrated terminal.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/blocks/ai-code-reviewer/ai-code-reviewer.tsx",
      "src/registry/blocks/ai-code-reviewer/constants.ts",
      "src/registry/blocks/ai-code-reviewer/types.ts",
    ],
  },
  {
    slug: "ai-usage-dashboard-block",
    name: "AI Usage & FinOps Dashboard",
    summary:
      "Full-bleed AI gateway analytics and FinOps dashboard block with slim workspace rail, 4 live KPI tiles, interactive Tokens/Spend spline and volume scrubber, multi-model efficiency breakdown (Claude, Gemini, GPT-5), budget cap slider, and Fade pixel-dissolving live inference stream.",
    pillar: "blocks",
    domains: ["agents", "charts", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-usage-dashboard-block",
    mcpPrompt:
      "Install Fade UI's full-bleed AI Usage & FinOps Dashboard block with Claude/Gemini/GPT-5 model filtering, 24H/7D/30D telemetry spline scrubber, prompt cache savings KPIs, budget cap controls, and Fade pixel-dissolving live inference logs.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/blocks/ai-usage-dashboard-block/ai-usage-dashboard-block.tsx",
      "src/registry/blocks/ai-usage-dashboard-block/constants.ts",
      "src/registry/blocks/ai-usage-dashboard-block/model-icons.tsx",
      "src/registry/blocks/ai-usage-dashboard-block/types.ts",
    ],
  },
  {
    slug: "revenue-mrr-dashboard-block",
    name: "Revenue & MRR Dashboard",
    summary:
      "Full-bleed SaaS revenue dashboard with MRR, ARR, retention and churn KPIs, an interactive MRR spline and movements chart, plan mix filtering, live subscription activity that moves MRR, and a payouts view.",
    pillar: "blocks",
    domains: ["charts", "workflows", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/revenue-mrr-dashboard-block",
    mcpPrompt:
      "Install Fade UI's Revenue & MRR Dashboard block with MRR and movements charts, plan mix filtering, live subscription activity, retention by plan, and a payouts view.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/blocks/revenue-mrr-dashboard-block/revenue-mrr-dashboard-block.tsx",
      "src/registry/blocks/revenue-mrr-dashboard-block/charts.tsx",
      "src/registry/blocks/revenue-mrr-dashboard-block/parts.tsx",
      "src/registry/blocks/revenue-mrr-dashboard-block/constants.ts",
      "src/registry/blocks/revenue-mrr-dashboard-block/types.ts",
    ],
  },
  {
    slug: "cloud-edge-dashboard-block",
    name: "Cloud & Edge Ops Dashboard",
    summary:
      "Full-bleed Cloud Deployments & Edge Ops dashboard block with Anycast region filtering (iad1, fra1, bom1, sin1), interactive p50/p95 latency and traffic spline chart, double-boxed bandwidth gauge, one-click Preview-to-Production promotion, and Fade pixel-dissolving deployment rollouts.",
    pillar: "blocks",
    domains: ["agents", "charts", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/cloud-edge-dashboard-block",
    mcpPrompt:
      "Install Fade UI's full-bleed Cloud & Edge Ops Dashboard block with Anycast PoP latency breakdown, Production/Preview filtering, interactive p50/p95 telemetry chart, and live Fade pixel-dissolving deployments.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/blocks/cloud-edge-dashboard-block/cloud-edge-dashboard-block.tsx",
      "src/registry/blocks/cloud-edge-dashboard-block/charts.tsx",
      "src/registry/blocks/cloud-edge-dashboard-block/icons.tsx",
      "src/registry/blocks/cloud-edge-dashboard-block/parts.tsx",
      "src/registry/blocks/cloud-edge-dashboard-block/constants.ts",
      "src/registry/blocks/cloud-edge-dashboard-block/types.ts",
    ],
  },
  {
    slug: "crypto-portfolio-dashboard-block",
    name: "Crypto & Treasury Dashboard",
    summary:
      "Full-bleed multi-chain crypto treasury dashboard with top spot ticker ribbon, Net Worth P&L curve with BTC benchmark toggle, 3D isometric asset weight prisms, Treasury Holdings with official token logos and sparklines, top-and-bottom feathered on-chain ledger, and an interactive Quick Rebalance swapper.",
    pillar: "blocks",
    domains: ["charts", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/crypto-portfolio-dashboard-block",
    mcpPrompt:
      "Install Fade UI's full-bleed Crypto & Treasury Dashboard block with Ethereum/Solana/Arbitrum chain filters, BTC benchmark performance spline, 3D allocation prisms, interactive token swapper, and Fade pixel-dispersing ledger.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/blocks/crypto-portfolio-dashboard-block/crypto-portfolio-dashboard-block.tsx",
      "src/registry/blocks/crypto-portfolio-dashboard-block/charts.tsx",
      "src/registry/blocks/crypto-portfolio-dashboard-block/tokens.tsx",
      "src/registry/blocks/crypto-portfolio-dashboard-block/constants.ts",
      "src/registry/blocks/crypto-portfolio-dashboard-block/types.ts",
    ],
  },
  {
    slug: "precision-data-table",
    name: "Precision Data Table",
    summary:
      "Borderless SaaS billing & workspace ledger table with tri-state row selection, custom SVG brand marks, mist-faded scroll, inline status popovers, expandable billing drawer, and Fade dispersion physics.",
    pillar: "components",
    domains: ["charts", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/precision-data-table",
    mcpPrompt:
      "Install Fade UI's Precision Data Table with status filter tabs, custom SVG brand marks, column visibility toggle, tri-state multi-select bulk dock, expandable invoice drawer, CSV export, and Fade dispersion physics.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/precision-data-table/precision-data-table.tsx",
      "src/registry/components/precision-data-table/company-icons.tsx",
      "src/registry/components/precision-data-table/constants.ts",
      "src/registry/components/precision-data-table/types.ts",
    ],
  },
  {
    slug: "live-orders-invoices-block",
    name: "Live Orders & Invoices Block",
    summary:
      "Full-bleed live orders and invoices block with operator profile sidebar, clearing pool telemetry, SVG payment rail emblems (Visa, Mastercard, Amex, Apple Pay, Wire), mist-faded scrollable ledger, itemized receipt drawers, bulk soft-dock actions, and Fade dispersion physics.",
    pillar: "blocks",
    domains: ["charts", "workflows", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/live-orders-invoices-block",
    mcpPrompt:
      "Install Fade UI's full-bleed Live Orders & Invoices block with operator profile sidebar, clearing pool telemetry, interactive payment rail filters, itemized invoice drawer, bulk settlement dock, and live order streaming.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/blocks/live-orders-invoices-block/live-orders-invoices-block.tsx",
      "src/registry/blocks/live-orders-invoices-block/icons.tsx",
      "src/registry/blocks/live-orders-invoices-block/constants.ts",
      "src/registry/blocks/live-orders-invoices-block/types.ts",
    ],
  },
  {
    slug: "employee-management-block",
    name: "Employee Management System",
    summary:
      "Full-bleed workforce & HR management block with official Fade brand mark, founder profile sidebar, headcount split telemetry, department and work-mode filtering, interactive status popovers, expandable equity & compensation drawers, PTO approval queue, payroll run summary, and Fade offboarding dispersion.",
    pillar: "blocks",
    domains: ["charts", "workflows", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/employee-management-block",
    mcpPrompt:
      "Install Fade UI's full-bleed Employee Management System block with team directory, department headcount telemetry, work-mode filters, expandable compensation and equity drawers, PTO approval queue, payroll run breakdown, and Fade offboarding dispersion.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/blocks/employee-management-block/employee-management-block.tsx",
      "src/registry/blocks/employee-management-block/constants.ts",
      "src/registry/blocks/employee-management-block/types.ts",
    ],
  },
  {
    slug: "pricing-comparison-matrix",
    name: "Pricing & Comparison Matrix",
    summary:
      "Borderless SaaS pricing & capability comparison matrix with Annual/Monthly billing switch, dynamic seat multiplier odometer, multi-currency toggle, Highlight Differences filter, expandable spec rows, column spotlighting, and removable promo pill dispersion.",
    pillar: "components",
    domains: ["marketing", "charts", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/pricing-comparison-matrix",
    mcpPrompt:
      "Install Fade UI's Pricing & Comparison Matrix with Monthly/Annual billing toggle, dynamic seat multiplier, USD/EUR/INR currency switcher, category filtering, Highlight Differences toggle, and Fade pixel-dispersing promo badge.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/pricing-comparison-matrix/pricing-comparison-matrix.tsx",
      "src/registry/components/pricing-comparison-matrix/constants.ts",
      "src/registry/components/pricing-comparison-matrix/types.ts",
    ],
  },
  {
    slug: "api-keys-rbac-table",
    name: "API Keys & RBAC Table",
    summary:
      "Borderless developer security table for API tokens and team RBAC permissions featuring inline secret reveal/masking, one-click copy, environment filtering, custom role dropdowns, toggleable token scopes, passkey MFA toggle, and Fade dispersion on key revocation.",
    pillar: "components",
    domains: ["workflows", "agents", "charts"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/api-keys-rbac-table",
    mcpPrompt:
      "Install Fade UI's API Keys & RBAC Table with secret masking/reveal, one-click copy, environment tabs, RBAC role popovers, expandable token scope toggles, and Fade pixel dispersion on key revocation.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/api-keys-rbac-table/api-keys-rbac-table.tsx",
      "src/registry/components/api-keys-rbac-table/constants.ts",
      "src/registry/components/api-keys-rbac-table/types.ts",
    ],
  },
  {
    slug: "team-chat-block",
    name: "Team Chat Workspace",
    summary:
      "Multi-pane workspace messenger with group creation, personal DMs, Activity mentions feed, native file upload with image previews, interactive voice note player, live Huddle timer, light-gray navigation states, Fade Blue sent bubbles, and pixel-dispersion delete.",
    pillar: "blocks",
    domains: ["workflows", "agents", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/team-chat-block",
    mcpPrompt:
      "Install Fade UI's Team Chat Workspace block with group/DM creation, real file upload, live huddle timer, and Fade Blue outgoing bubbles.",
    dependencies: ["motion", "lucide-react"],
    files: [
      "src/registry/blocks/team-chat-block/team-chat-block.tsx",
      "src/registry/blocks/team-chat-block/constants.ts",
      "src/registry/blocks/team-chat-block/types.ts",
    ],
  },
  {
    slug: "minimal-chat-block",
    name: "Direct Messenger Workspace",
    summary:
      "Minimalist 2-pane floating soft-dock messenger in a calm monochrome slate/grayish theme with group & DM creation, stacked group avatars, multi-row floating composer with real file upload, slide-over inspector drawer, and pixel-dispersion delete.",
    pillar: "blocks",
    domains: ["workflows", "agents"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/minimal-chat-block",
    mcpPrompt:
      "Install Fade UI's compact 3-pane Direct Messenger Workspace block with real file uploads and live voice playback.",
    dependencies: ["motion", "lucide-react"],
    files: [
      "src/registry/blocks/minimal-chat-block/minimal-chat-block.tsx",
      "src/registry/blocks/minimal-chat-block/constants.ts",
      "src/registry/blocks/minimal-chat-block/types.ts",
    ],
  },
  {
    slug: "ai-mailbox-block",
    name: "AI Mailbox Workspace",
    summary:
      "Minimalist 3-pane AI mailbox with borderless 3-tone dark depth, smart triage views, collapsible AI Brief with checkable action items, tone-assisted inline replies, real file attachments, snooze/label popovers, keyboard shortcuts, and pixel-dispersion archive.",
    pillar: "blocks",
    domains: ["workflows", "agents"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ai-mailbox-block",
    mcpPrompt:
      "Install Fade UI's 3-pane AI Mailbox Workspace block with AI Brief summaries, checkable action items, tone rewrites, and pixel-dispersion archive.",
    dependencies: ["motion", "lucide-react"],
    files: [
      "src/registry/blocks/ai-mailbox-block/ai-mailbox-block.tsx",
      "src/registry/blocks/ai-mailbox-block/mail-sidebar.tsx",
      "src/registry/blocks/ai-mailbox-block/mail-thread-list.tsx",
      "src/registry/blocks/ai-mailbox-block/mail-reader.tsx",
      "src/registry/blocks/ai-mailbox-block/compose-modal.tsx",
      "src/registry/blocks/ai-mailbox-block/icons.tsx",
      "src/registry/blocks/ai-mailbox-block/constants.ts",
      "src/registry/blocks/ai-mailbox-block/types.ts",
    ],
  },
  {
    slug: "command-mail-block",
    name: "Split-Inbox Command Mail",
    summary:
      "Ultra-clean 2-pane split-inbox email client with VIP/Team/Updates/Done top tabs, ⌘K command palette, Today/Earlier feed grouping, compact 1-line AI summary strip, slim single-line reply/forward bar, and pixel-dispersion triage.",
    pillar: "blocks",
    domains: ["workflows", "agents"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/command-mail-block",
    mcpPrompt:
      "Install Fade UI's Split-Inbox Command Mail block with VIP/Team/Updates splits, ⌘K command palette, AI summary strip, and slim inline reply bar.",
    dependencies: ["motion", "lucide-react"],
    files: [
      "src/registry/blocks/command-mail-block/command-mail-block.tsx",
      "src/registry/blocks/command-mail-block/command-palette.tsx",
      "src/registry/blocks/command-mail-block/icons.tsx",
      "src/registry/blocks/command-mail-block/constants.ts",
      "src/registry/blocks/command-mail-block/types.ts",
    ],
  },
  {
    slug: "crumple-delete-button",
    name: "Paper Crumple Trash",
    summary:
      "Physics-driven 3-second hold-to-delete asset workbench: live HiDPI affine-textured canvas crumples the photo into a 3D-shaded paper ball while the fill bar completes, morphing the delete button directly into a hinged dustbin that catches the bouncing ball and slams shut.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/crumple-delete-button",
    mcpPrompt:
      "Install Fade UI's Paper Crumple Trash component with parametric faceted paper crumple physics, parabolic toss, hinged dustbin lid impact & slam bounce, procedural paper-crinkle Web Audio, and Restore.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/crumple-delete-button/crumple-delete-button.tsx",
      "src/registry/components/crumple-delete-button/paper-physics.ts",
      "src/registry/components/crumple-delete-button/dustbin-svg.tsx",
      "src/registry/components/crumple-delete-button/audio.ts",
    ],
  },
  {
    slug: "cloth-deploy-switch",
    name: "Verlet Pull-to-Purge",
    summary:
      "Tactile cache-purge hardware card driven by an untangleable 2D Verlet woven cloth cord and machined Vernier gauge: pulling across 3 mechanical detents dissolves each cache chip one-by-one via HiDPI Fade pixel dispersion, with reverse crystallization on early release or restore.",
    pillar: "components",
    domains: ["workflows", "hardware"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/cloth-deploy-switch",
    mcpPrompt:
      "Install Fade UI's Verlet Pull-to-Deploy component with real 2D Verlet woven ribbon physics, 3 mechanical detents, whip-back recoil, latch reel-in retraction, and procedural Web Audio.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/cloth-deploy-switch/cloth-deploy-switch.tsx",
      "src/registry/components/cloth-deploy-switch/verlet-cloth.ts",
      "src/registry/components/cloth-deploy-switch/audio.ts",
    ],
  },
  {
    slug: "paper-shredder-card",
    name: "Paper Shredder",
    summary:
      "Tactile Braun-inspired desktop paper shredder with drag-to-feed archival document sheet, 11 independent 2D Verlet curling paper strips with cursor wind deflection, mid-air Fade UI vapor dissolution, motorized Web Audio, and coalescing Restore.",
    pillar: "components",
    domains: ["workflows", "hardware"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/paper-shredder-card",
    mcpPrompt:
      "Install Fade UI's Paper Shredder Revoke component with 14-strip real-pixel slicing, independent ribbon-curl gravity physics, mid-air Fade vapor dissolution, motorized Web Audio, and coalescing Restore.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/paper-shredder-card/paper-shredder-card.tsx",
      "src/registry/components/paper-shredder-card/shredder-physics.ts",
      "src/registry/components/paper-shredder-card/audio.ts",
    ],
  },
  {
    slug: "silk-select",
    name: "Silk-Drape Model Picker",
    summary:
      "Minimal borderless frosted-glass AI model selector backed by a WebGL smooth-normal 17×23 3D Verlet soft-silk simulation (704 GPU-shaded triangles): unfolds with a fluid travelling veil curve, satin Fresnel fold sheen, soft Gaussian cursor dimple & pinch-tug drape, and official vector model marks.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/silk-select",
    mcpPrompt:
      "Install Fade UI's Silk-Drape Model Picker with a minimal borderless dock-glass trigger, WebGL smooth-normal 17x23 3D Verlet soft-silk cloth physics, satin Fresnel fold lighting, Gaussian cursor dimple & pinch-tug drape, official AI model icons, and procedural silk Web Audio.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/silk-select/silk-select.tsx",
      "src/registry/components/silk-select/cloth-sheet.ts",
      "src/registry/components/silk-select/webgl-cloth.ts",
      "src/registry/components/silk-select/models.tsx",
      "src/registry/components/silk-select/audio.ts",
    ],
  },
  {
    slug: "elastic-tabs",
    name: "Elastic Stretch Tabs",
    summary:
      "Minimal borderless frosted dock-glass segmented control driven by dual-edge elastomer spring physics: clicking or dragging stretches the active pill across tabs with real volume-preserving concave hourglass waist necking, boundary rubber-band over-stretch, elastic landing squash, and Web Audio snap acoustics.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/elastic-tabs",
    mcpPrompt:
      "Install Fade UI's Elastic Stretch Tabs segmented control with dual-edge elastomer spring physics, volume-preserving hourglass waist necking, direct drag-to-stretch & boundary over-stretch recoil, minimal frosted dock-glass styling, and procedural Web Audio.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/elastic-tabs/elastic-tabs.tsx",
      "src/registry/components/elastic-tabs/elastic-physics.ts",
      "src/registry/components/elastic-tabs/audio.ts",
    ],
  },
  {
    slug: "siri-orb",
    name: "Siri Orb",
    summary:
      "Standalone Apple Intelligence Siri Liquid Glass Orb extracted directly from iOS Siri: exact Snell's Law liquid glass refraction, 4-layer volumetric spindle wave with Intelligence Blue to Solar Flare chromatic morphing, spring pill-to-orb transition, and subtle iOS wake audio.",
    pillar: "components",
    domains: ["ios", "hardware"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/siri-orb",
    mcpPrompt:
      "Install Fade UI's standalone Siri Orb: the exact Snell's Law Liquid Glass + 4-layer volumetric spindle wave WebGL engine from iOS Siri with tap-to-morph pill/orb physics and subtle iOS SFX.",
    dependencies: ["three"],
    files: [
      "src/registry/components/siri-orb/siri-orb.tsx",
      "src/registry/components/ios-siri/siriIslandShader.ts",
      "src/registry/components/ios-siri/audio.ts",
    ],
  },
  {
    slug: "silk-navbar",
    name: "Silk-Drape Navbar",
    summary:
      "Minimal borderless frosted dock-glass navigation bar with a hover-triggered WebGL 17×23 3D Verlet soft-silk mega-dropdown: features a 2-column layout with crisp navigation links and full-bleed editorial photography that ripples, drapes, and catches satin sheen in real 3D.",
    pillar: "components",
    domains: ["marketing", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/silk-navbar",
    mcpPrompt:
      "Install Fade UI's Silk-Drape Navbar with hover-triggered WebGL smooth-normal 3D silk cloth mega-dropdown, 2-column links + full-bleed editorial image cards, lateral breeze transitions between tabs, cursor 3D dimple & pinch-tug physics, and procedural silk Web Audio.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/silk-navbar/silk-navbar.tsx",
      "src/registry/components/silk-navbar/silk-navbar-data.ts",
      "src/registry/components/silk-navbar/cloth-sheet.ts",
      "src/registry/components/silk-navbar/webgl-cloth.ts",
      "src/registry/components/silk-navbar/audio.ts",
    ],
  },
  {
    slug: "liquid-switch",
    name: "Crystal Glass Switch",
    summary:
      "iOS-inspired circular optical glass toggle switch powered by a WebGL Snell's Law refraction shader: pressing or sliding transforms the circular pearl knob into a clear refractive crystal glass lens with prismatic edge sheen and layered glass click SFX.",
    pillar: "components",
    domains: ["workflows", "ios"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/liquid-switch",
    mcpPrompt:
      "Install Fade UI's Crystal Glass Switch: WebGL circular refractive glass toggle knob with Snell's Law lens distortion on press/glide, recessed track glyphs, and layered crystal-glass Web Audio SFX.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/components/liquid-switch/liquid-switch.tsx",
      "src/registry/components/liquid-switch/liquid-switch-shader.ts",
      "src/registry/components/liquid-switch/audio.ts",
    ],
  },
  {
    slug: "floating-action-bar",
    name: "Morphing Action Bar",
    summary:
      "Double-boxed architectural file workspace paired with a machined floating selection dock featuring a vertical rolling fade odometer counter, zero-modal inline morphing for Move & Tag pickers, Shift-click range selection, and HiDPI Fade pixel dispersion on bulk delete.",
    pillar: "components",
    domains: ["workflows", "ios"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/floating-action-bar",
    mcpPrompt:
      "Install Fade UI's Morphing Action Bar: Double-boxed SaaS file sheet paired with a sharp floating bulk-selection dock with vertical rolling count odometer, inline Move/Tag picker morphing, Shift+Click range selection, and Fade pixel dispersion on delete.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/floating-action-bar/floating-action-bar.tsx",
    ],
  },
  {
    slug: "date-range-picker",
    name: "iOS Date Range Picker",
    summary:
      "Borderless, shadowless Apple frosted glass calendar range selector with quick preset pills (7D, 14D, 30D, Month), rolling blur-fade month transitions, continuous soft-glass range bridging, live hover span preview, and subtle Web Audio ticks.",
    pillar: "components",
    domains: ["ios", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/date-range-picker",
    mcpPrompt:
      "Install Fade UI's iOS Date Range Picker: borderless Apple frosted glass calendar with segmented preset pills, directional rolling month header, continuous soft-glass range strip, and tactile apply feedback.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/date-range-picker/date-range-picker.tsx",
    ],
  },
  {
    slug: "otp-verification-input",
    name: "Rolling OTP Input",
    summary:
      "Borderless Apple frosted glass 6-digit verification passcode card with sculpted glass digit wells, vertical rolling fade digit entry, clipboard paste support, shimmering verification pass, spring checkmark morph on success, and damped shake with Fade pixel dispersion on error.",
    pillar: "components",
    domains: ["ios", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/otp-verification-input",
    mcpPrompt:
      "Install Fade UI's Rolling OTP Input: borderless iOS frosted glass 6-digit passcode card with vertical rolling fade digits, full keyboard/paste support, shimmer verification, success check morph, and damped shake + Fade dispersion clear on error.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/otp-verification-input/otp-verification-input.tsx",
    ],
  },
  {
    slug: "command-palette",
    name: "Precision Command Palette",
    summary:
      "Double-boxed architectural ⌘K command menu with a shared-layout gliding active row highlight synchronized across mouse hover and arrow keys, directional inline drill-down sub-pages (Appearance, Workspace, Export), live filtering, and Fade pixel dispersion when clearing recent history.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/command-palette",
    mcpPrompt:
      "Install Fade UI's Precision Command Palette: double-boxed SaaS ⌘K search menu with gliding active highlight, directional inline drill-down sub-pages, keyboard navigation, and Fade pixel dispersion for clearing recents.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/command-palette/command-palette.tsx",
    ],
  },
  {
    slug: "range-filter-slider",
    name: "Histogram Range Filter",
    summary:
      "Double-boxed architectural dual-thumb price & range filter pairing a high-density HiDPI micro-particle matrix histogram (Value Mint -> Core Sky -> Studio Amber) with silky stardust dissolve/coalesce physics, vertical rolling fade min–max readouts, and machined thumbs.",
    pillar: "components",
    domains: ["workflows", "charts"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/range-filter-slider",
    mcpPrompt:
      "Install Fade UI's Histogram Range Filter: double-boxed dual-thumb slider with high-density multi-tier micro-particle matrix dissolve/coalesce histogram, rolling fade readouts, and machined thumbs.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/range-filter-slider/range-filter-slider.tsx",
    ],
  },
  {
    slug: "cylindrical-typography",
    name: "3D Cylinder Headline",
    summary:
      "3D perspective cylindrical word-drum headline pairing a crisp static prefix with a revolving cylindrical drum of depth-blurred words, vertical drag/wheel inertia, step-loop & deceleration spin modes, and procedural 5kHz mechanical micro-ticker audio.",
    pillar: "components",
    domains: ["marketing", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/cylindrical-typography",
    mcpPrompt:
      "Install Fade UI's 3D Cylinder Headline: interactive 3D revolving cylindrical word drum with optical depth blur, drag & wheel momentum, step-loop and spin-to-target deceleration modes, and procedural Web Audio ticker clicks.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/cylindrical-typography/cylindrical-typography.tsx",
    ],
  },
  {
    slug: "statement-drum",
    name: "3D Statement Roller",
    summary:
      "Full-width 3D cylindrical statement roller projecting stacked product statements along an optical depth curve with smooth edge opacity dissolve, drag/wheel spin physics, Spin-to-Target / Step / Drift modes, and mechanical ticker Web Audio.",
    pillar: "components",
    domains: ["marketing", "ios"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/statement-drum",
    mcpPrompt:
      "Install Fade UI's 3D Statement Roller: interactive 3D cylindrical statement wheel with depth-of-field blur, edge opacity dissolve, drag inertia, Spin Target / Step / Drift modes, and tactile micro-ticker sound.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/statement-drum/statement-drum.tsx",
    ],
  },
  {
    slug: "curved-panorama",
    name: "3D Curved Carousel",
    summary:
      "Three.js WebGL 360-degree cylindrical card carousel with GPU vertex-warped curved image plates, SDF antialiased rounded corners, horizontal drag momentum, and Step Arc / Continuous playback modes.",
    pillar: "components",
    domains: ["marketing", "ios"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/curved-panorama",
    mcpPrompt:
      "Install Fade UI's 3D Curved Carousel: Three.js GLSL cylindrical vertex-warped card carousel with SDF rounded corners, drag inertia, and Step Arc / Continuous modes.",
    dependencies: ["three", "framer-motion"],
    files: [
      "src/registry/components/curved-panorama/curved-panorama.tsx",
    ],
  },
  {
    slug: "ocean-swell",
    name: "Liquid Crossfade Gallery",
    summary:
      "Minimal image showcase powered by a Three.js GLSL sine-wave liquid refraction crossfade shader, delivering smooth wave-distorted transitions between frames on auto-cycle or click.",
    pillar: "components",
    domains: ["marketing", "ios"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ocean-swell",
    mcpPrompt:
      "Install Fade UI's Liquid Crossfade Gallery: minimal Three.js GLSL sine-wave liquid displacement crossfade image plate with click-to-swell transitions.",
    dependencies: ["three", "framer-motion"],
    files: [
      "src/registry/components/ocean-swell/ocean-swell.tsx",
    ],
  },
  {
    slug: "claude-chat-teaser",
    name: "Liquid Ink AI Chat",
    summary:
      "Minimal editorial AI conversation stage featuring character-by-character prompt typing with mechanical key clicks, a serene breathing & rotating terracotta starburst mark, and liquid-ink word-drift streaming serif responses.",
    pillar: "ai",
    domains: ["agents", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/claude-chat-teaser",
    mcpPrompt:
      "Install Fade UI's Liquid Ink AI Chat: minimal conversational AI preview with typewriter prompt, breathing starburst indicator, and blur-drift serif word streaming.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/ai/claude-chat-teaser/claude-chat-teaser.tsx",
    ],
  },
  {
    slug: "particle-matrix-chart",
    name: "Particle Matrix Chart",
    summary:
      "Frameless HiDPI dot-matrix financial & distribution chart rendered with ~13,800 pixel-snapped colorful micro-particles across 12 monthly columns: morph between Average, Ranked, and Distribution views with swirl-dissolve waves, toggle true in-canvas 3D isometric prisms, and glide through feather-light hover distortion.",
    pillar: "charts",
    domains: ["charts", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/particle-matrix-chart",
    mcpPrompt:
      "Install Fade UI's Particle Matrix Chart: frameless HiDPI pixel-snapped colorful micro-particle chart with Average, Ranked, and Distribution swirl-coalesce transitions, in-canvas 3D isometric prisms, and feather-light hover distortion.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/charts/particle-matrix-chart/particle-matrix-chart.tsx",
    ],
  },
  {
    slug: "particle-wave-chart",
    name: "3D Particle Pie Chart",
    summary:
      "Frameless true 3D extruded particle pie & donut chart rendered from thousands of razor-sharp circular micro-dots across illuminated top caps and shaded 3D curved slice walls: drag to rotate in 3D, hover or click slices to explode radially, morph slowly between Pie, Donut, and Exploded views, or toggle 2D/3D.",
    pillar: "charts",
    domains: ["charts", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/particle-wave-chart",
    mcpPrompt:
      "Install Fade UI's 3D Particle Pie Chart: frameless extruded 3D circular micro-dot pie and donut chart with drag-to-spin 3D orbit, radial slice explosion, slow silky Pie/Donut/Exploded morphing, and wide soft hover distortion.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/charts/particle-wave-chart/particle-wave-chart.tsx",
    ],
  },
  {
    slug: "multi-select-combobox",
    name: "Multi-Select Combobox",
    summary:
      "Clean minimal Shadcn-styled searchable multi-select dropdown with blur-fade chip entry, keyboard arrow & Backspace support, feathered scroll list with gliding active highlight, and real HiDPI Fade pixel dispersion whenever chips are dismissed or cleared.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/multi-select-combobox",
    mcpPrompt:
      "Install Fade UI's Multi-Select Combobox: clean minimal Shadcn searchable token dropdown with gliding highlight, keyboard support, blur-fade chips, and HiDPI Fade pixel dispersion on remove.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/multi-select-combobox/multi-select-combobox.tsx",
    ],
  },
  {
    slug: "action-popover-menu",
    name: "Morphing Action Menu",
    summary:
      "Minimal Shadcn-styled dropdown menu featuring a gliding shared-layout hover pill, zero-modal inline morphing sub-menus (Move to, Share), keyboard shortcut hints, and an inline destructive Delete confirmation that dissolves via HiDPI Fade pixel dispersion with instant Undo.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/action-popover-menu",
    mcpPrompt:
      "Install Fade UI's Morphing Action Menu: minimal Shadcn dropdown menu with gliding active highlight, inline morphing Move/Share sub-menus, and inline Delete confirmation with HiDPI Fade pixel dispersion.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/action-popover-menu/action-popover-menu.tsx",
    ],
  },
  {
    slug: "precision-accordion",
    name: "Fade Accordion",
    summary:
      "Clean minimal Shadcn disclosure accordion pairing smooth zero-jerk CSS grid interpolation and a rotating +/− micro-icon with phrase-staggered blur-fade coalescence on open and subtle HiDPI Fade pixel dispersion on close.",
    pillar: "components",
    domains: ["marketing", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/precision-accordion",
    mcpPrompt:
      "Install Fade UI's Fade Accordion: minimal Shadcn disclosure list with zero-jerk CSS grid reveal, rotating +/- icon, phrase blur-fade coalescence, and subtle Fade pixel dispersion on close.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/components/precision-accordion/precision-accordion.tsx",
    ],
  },
  {
    slug: "fade-dialog",
    name: "Fade Dialog",
    summary:
      "Clean minimal Shadcn modal dialog with double-bezel restraint, blur-fade entrance coalescence, cover tone swatches, gliding Private/Shared visibility switcher, Esc support, and HiDPI Fade pixel dispersion on dismiss.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/fade-dialog",
    mcpPrompt:
      "Install Fade UI's Fade Dialog: minimal Shadcn collection modal with smooth blur-fade entrance, color swatches, segmented visibility control, and HiDPI Fade pixel dispersion on close.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/fade-dialog/fade-dialog.tsx",
    ],
  },
  {
    slug: "inline-editable-field",
    name: "Inline Editable Card",
    summary:
      "Notion & Linear inspired click-to-edit document card with zero layout shift between resting typography and active minimal Shadcn inputs, Enter save / Esc cancel, live blur-fade Saved pill, and Fade pixel dispersion when clearing notes.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/inline-editable-field",
    mcpPrompt:
      "Install Fade UI's Inline Editable Card: zero-layout-shift click-to-edit title, subtitle, and notes with Enter/Esc keyboard workflow, blur-fade Saved badge, and Fade dispersion clear.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/inline-editable-field/inline-editable-field.tsx",
    ],
  },
  {
    slug: "slide-over-sheet",
    name: "Slide-Over Sheet Drawer",
    summary:
      "Full-bleed borderless Apple frosted glass slide-over drawer with pure GPU-accelerated glide, floating item tiles, live quantity steppers, vertical rolling fade subtotal readout, Esc/backdrop dismiss, and HiDPI Fade pixel dispersion on item removal.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/slide-over-sheet",
    mcpPrompt:
      "Install Fade UI's Slide-Over Sheet Drawer: full-bleed Apple frosted glass cart/inspector drawer with pure GPU glide, rolling fade subtotal, and HiDPI Fade pixel dispersion on item removal.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/slide-over-sheet/slide-over-sheet.tsx",
    ],
  },
  {
    slug: "hover-profile-card",
    name: "Hover Profile Card",
    summary:
      "Clean minimal Shadcn hover preview card triggered from inline mention pills with smooth blur-fade coalescence, subtle double-bezel depth, location & works telemetry, and an interactive Follow/Following toggle.",
    pillar: "components",
    domains: ["marketing", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/hover-profile-card",
    mcpPrompt:
      "Install Fade UI's Hover Profile Card: minimal Shadcn hover preview card with blur-fade transitions, inline trigger pills, and tactile Follow toggle.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/hover-profile-card/hover-profile-card.tsx",
    ],
  },
  {
    slug: "radio-choice-cards",
    name: "Radio Choice Cards",
    summary:
      "Minimal Shadcn selectable radio card group featuring a gliding shared-layout active card surface, spring-animated radio indicator dot, ETA tags, and a live vertical rolling fade order total readout.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/radio-choice-cards",
    mcpPrompt:
      "Install Fade UI's Radio Choice Cards: clean minimal Shadcn radio group with gliding active card elevation, spring radio dot, and rolling fade order total.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/radio-choice-cards/radio-choice-cards.tsx",
    ],
  },
  {
    slug: "precision-pagination",
    name: "Precision Pagination",
    summary:
      "Minimal Shadcn pagination bar paired with a live catalog sheet featuring a gliding active page pill, directional blur-fade page transitions, and a vertical rolling fade page counter.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/precision-pagination",
    mcpPrompt:
      "Install Fade UI's Precision Pagination: minimal Shadcn pagination strip with gliding active pill, directional blur-fade page content swap, and rolling page odometer.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/precision-pagination/precision-pagination.tsx",
    ],
  },
  {
    slug: "filter-bar",
    name: "Precision Filter Bar",
    summary:
      "Double-Boxed Architectural SaaS search and composable filter bar with an anchored category & status popover, gliding hover selection, HiDPI Fade pixel dispersion when dismissing filter chips, and in-place blur-fade catalog filtering.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/filter-bar",
    mcpPrompt:
      "Install Fade UI's Precision Filter Bar: Double-Boxed SaaS search + composable filter popover with gliding highlight, Fade pixel dispersion chips, and blur-fade live filtering.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/filter-bar/filter-bar.tsx",
    ],
  },
  {
    slug: "contextual-tooltip",
    name: "Gliding Tooltip Group",
    summary:
      "Borderless Apple frosted glass toolbar with a single persistent shared-geometry tooltip that glides smoothly across icons with spring x-tracking, blur-fade shortcut crossfades, Top/Bottom placement toggle, and live reactive typography preview.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/contextual-tooltip",
    mcpPrompt:
      "Install Fade UI's Gliding Tooltip Group: Apple frosted glass toolbar with zero-flicker spring-tracking tooltip, blur-fade shortcut labels, and Top/Bottom placement control.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/contextual-tooltip/contextual-tooltip.tsx",
    ],
  },
  {
    slug: "confirmation-popover",
    name: "Inline Confirm Popover",
    summary:
      "Double-Boxed Architectural SaaS workspace list with lightweight anchored Delete & Archive confirm popovers, directional carets, Esc/click-outside dismiss, HiDPI Fade pixel dispersion on confirmation, and a clean inline Undo tray.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/confirmation-popover",
    mcpPrompt:
      "Install Fade UI's Inline Confirm Popover: lightweight anchored confirmation popover for destructive and archive actions with Fade pixel dispersion and instant inline Undo.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/confirmation-popover/confirmation-popover.tsx",
    ],
  },
  {
    slug: "ios-wheel-picker",
    name: "3D Curved Wheel Picker",
    summary:
      "Frameless Apple-inspired 3D curved cylindrical Date & Time wheel picker with full month drums, soft pill center selection lens, true inertial pointer drag, mouse-wheel flicking, tap-to-center roll, auto-clamped month lengths, and authentic mechanical Web Audio detent clicks.",
    pillar: "components",
    domains: ["hardware", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/ios-wheel-picker",
    mcpPrompt:
      "Install Fade UI's 3D Curved Wheel Picker: frameless Apple-style cylindrical 3D date and time drum picker with inertial physics, wheel scroll, and mechanical detent ticks.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/components/ios-wheel-picker/ios-wheel-picker.tsx",
    ],
  },
  {
    slug: "particle-button",
    name: "Metallic Micro-Dot Button",
    summary:
      "Machined metallic CTA and utility buttons in Graphite, Brushed Titanium, and Anodized finishes filled with center-glowing luminous white circular micro-dots that feather softly toward the corners, ripple under your pointer, and smoothly morph geometry on click.",
    pillar: "components",
    domains: ["marketing", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/particle-button",
    mcpPrompt:
      "Install Fade UI's Metallic Micro-Dot Button: machined Graphite, Titanium, and Anodized metallic buttons with center-faded luminous white micro-dots and smooth layout-morphing click states.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/particle-button/particle-button.tsx",
    ],
  },
  {
    slug: "morphing-surface",
    name: "Smooth Morphing Metallic Dock",
    summary:
      "Brushed metallic shared-geometry action dock with center-faded luminous white micro-dots where Share, Feedback, and Invite buttons seamlessly morph into complete interactive cards, fold into confirmation pills, and glide smoothly back without layout cuts.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/morphing-surface",
    mcpPrompt:
      "Install Fade UI's Smooth Morphing Metallic Dock: machined metallic Share, Feedback, and Invite triggers that seamlessly morph via shared spring geometry into interactive sheets and confirmation pills.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/morphing-surface/morphing-surface.tsx",
    ],
  },
  {
    slug: "metaball-navbar",
    name: "Liquid Detach Navbar",
    summary:
      "Frameless navigation bar driven by a real-time WebGL GLSL polynomial smooth-minimum (smin) SDF metaball shader — hovering or clicking any route physically pinches that pill off the fused ink bar with an organic liquid neck, smooth color bleed, crisp 4K SDF edges, and droplet Web Audio.",
    pillar: "components",
    domains: ["marketing", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/metaball-navbar",
    mcpPrompt:
      "Install Fade UI's Liquid Detach Navbar: WebGL GLSL smin SDF metaball navigation bar where hovered and active pills physically detach and re-fuse with color-bleeding liquid bridges.",
    dependencies: ["framer-motion"],
    files: [
      "src/registry/components/metaball-navbar/metaball-navbar.tsx",
      "src/registry/components/metaball-navbar/metaball-shader.ts",
    ],
  },
  {
    slug: "jelly-dropdown",
    name: "Liquid Jelly Drip Dropdown",
    summary:
      "WebGL GLSL vertical polynomial smin metaball dropdown where clicking the status pill stretches a glossy concave liquid neck downward, bleeds status color across the bridge, snaps into a crisp 4K menu card, and smoothly melts back up on selection.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/jelly-dropdown",
    mcpPrompt:
      "Install Fade UI's Liquid Jelly Drip Dropdown: WebGL GLSL vertical metaball dropdown with concave liquid drip bridge, color bleed, gliding row highlight, and droplet Web Audio.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/jelly-dropdown/jelly-dropdown.tsx",
    ],
  },
  {
    slug: "roller-select",
    name: "3D Curved Roller Select",
    summary:
      "Borderless Apple frosted glass select trigger that smoothly expands inline into a compact 3D curved cylindrical wheel drum with inertial drag, normalized mouse-wheel scrolling, tap-to-confirm, and authentic 5kHz mechanical Apple detent clicks.",
    pillar: "components",
    domains: ["hardware", "workflows"],
    tier: "pro",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/roller-select",
    mcpPrompt:
      "Install Fade UI's 3D Curved Roller Select: Apple frosted glass inline select dropdown that expands into a 3D cylindrical drum with inertial scroll and 5kHz mechanical ticks.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/roller-select/roller-select.tsx",
    ],
  },
  {
    slug: "morph-submenu",
    name: "Morphing Sub-Menu Dropdown",
    summary:
      "Borderless Apple frosted glass contextual dropdown with smooth in-place height-morphing sub-panels (Rename, Export, Appearance), directional blur-fade view swaps, gliding row highlights, and HiDPI Fade pixel dispersion on destructive removal.",
    pillar: "components",
    domains: ["workflows", "marketing"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/morph-submenu",
    mcpPrompt:
      "Install Fade UI's Morphing Sub-Menu Dropdown: borderless Apple glass dropdown with in-place morphing sub-menus, directional blur-fade swaps, and Fade dispersion delete.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/morph-submenu/morph-submenu.tsx",
    ],
  },
  {
    slug: "x-profile-card",
    name: "X Profile Share Card",
    summary:
      "Compact X-style shareable social profile card featuring a scenic parallax banner, cutout avatar ring, authentic scalloped blue verified badge, damped 3D spring tilt with optical glare sheen, live rolling follower odometer on Follow toggle, and 1-click copyable x.com URL.",
    pillar: "components",
    domains: ["marketing", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/x-profile-card",
    mcpPrompt:
      "Install Fade UI's X Profile Share Card: compact shareable X profile card with 3D parallax banner tilt, scalloped verified badge, rolling follower counter, and 1-click copy profile link.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/x-profile-card/x-profile-card.tsx",
    ],
  },
  {
    slug: "x-tweet-card",
    name: "X Tweet Embed Card",
    summary:
      "Shadowless minimalist X tweet card featuring authentic scalloped verified badge, crisp editorial typography, live rolling fade Repost/Quote/Like counters, spring heart micro-dot burst, bookmark toggle, 1-click copy link, and smooth inline quick reply.",
    pillar: "components",
    domains: ["marketing", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/x-tweet-card",
    mcpPrompt:
      "Install Fade UI's X Tweet Embed Card: clean shadowless X post card with rolling odometer metrics, micro-dot heart burst, repost flip, and inline reply drawer.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/x-tweet-card/x-tweet-card.tsx",
    ],
  },
  {
    slug: "social-proof-wall",
    name: "Founder Social Proof Wall",
    summary:
      "Shadowless X-style founder and designer endorsement grid featuring optical spotlight focus (hovering any quote smoothly blur-fades neighbors), gliding role filter tabs, in-place blur-fade transitions, and live rolling Like counters.",
    pillar: "components",
    domains: ["marketing", "workflows"],
    tier: "free",
    hasSound: true,
    hasPhysics: true,
    isNew: true,
    cliCommand: "npx shadcn@latest add @fade/social-proof-wall",
    mcpPrompt:
      "Install Fade UI's Founder Social Proof Wall: shadowless X-style testimonial grid with optical blur-fade focus spotlight, role filter tabs, and rolling like odometers.",
    dependencies: ["framer-motion", "lucide-react"],
    files: [
      "src/registry/components/social-proof-wall/social-proof-wall.tsx",
    ],
  },
];

export function filterRegistry(
  items: RegistryItem[],
  filters: RegistryFilterState
): RegistryItem[] {
  const q = (filters.query ?? "").trim().toLowerCase();

  return items.filter((item) => {
    if (filters.pillar === "ai") {
      if (!isAiRegistryItem(item)) return false;
    } else if (filters.pillar !== "all" && item.pillar !== filters.pillar) {
      return false;
    }
    if (filters.domain !== "all" && !item.domains.includes(filters.domain)) return false;
    if (filters.tier !== "all" && item.tier !== filters.tier) return false;
    if (filters.onlySound && !item.hasSound) return false;
    if (filters.onlyPhysics && !item.hasPhysics) return false;

    if (q) {
      const hay = `${item.name} ${item.summary} ${item.slug} ${item.pillar} ${item.domains.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}
