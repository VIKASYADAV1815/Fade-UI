import type { RegistryFilterState, RegistryItem } from "./types";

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
];

export function filterRegistry(
  items: RegistryItem[],
  filters: RegistryFilterState
): RegistryItem[] {
  const q = (filters.query ?? "").trim().toLowerCase();

  return items.filter((item) => {
    if (filters.pillar !== "all" && item.pillar !== filters.pillar) return false;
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
