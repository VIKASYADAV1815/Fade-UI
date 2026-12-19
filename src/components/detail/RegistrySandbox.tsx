"use client";

import { useState, type ReactNode } from "react";
import { Blocks, Cpu, GitBranch, Layers, LayoutTemplate } from "lucide-react";
import {
  AgentActivityStack,
  AgentApprovalGate,
  AgentBranchTimeline,
  AgentContextRouter,
  AgentMemoryGraph,
  AgentModelArena,
  AgentNodeFlow,
  AgentRunPipeline,
  AgentStateLoop,
  AgentTraceInspector,
  AgentWaterfallTrace,
  AiArtifactWorkbench,
  AiAutomationFlow,
  AiChatbotBlock,
  AiChatUi,
  AiCitation,
  AiCommandSearch,
  AiContextWindow,
  AiInlineRewrite,
  AiModelSelector,
  AiPromptComposer,
  AiPromptEnhancer,
  AiPromptLens,
  AiThinkingStream,
  AiToolCall,
  AiTranslateCard,
  AiVoiceOrb,
  AnalyticsOverviewBlock,
  ApiRateShield,
  AppleNotificationStack,
  BillingConsoleBlock,
  BrandIntegrationsCard,
  CalendarInviteCard,
  CalendarScheduleBlock,
  CliTerminalPeek,
  CommentThread,
  CommitBranchTree,
  ConfettiButton,
  ConversionLiftCard,
  CoreStack,
  DeployRegionStrip,
  DynamicCheckout,
  DynamicIsland,
  EcosystemFlowerGrid,
  EdgeObservatoryMap,
  EditorialBentoBlock,
  EditorialStudioCard,
  EventScheduler,
  FileUploadDropzone,
  FileUploadPill,
  GravityToastStack,
  HoldConfirmButton,
  InboxWorkspaceBlock,
  InlineMentionCard,
  InteractiveFileTree,
  InvoiceSheetStack,
  KanbanBoard,
  KanbanDropVignette,
  MacbookDeployPeek,
  MacosDock,
  NotchIsland,
  type NotchIslandActivity,
  MechanicalKeyboard,
  MemoryContextTilt,
  MilestoneTaskCard,
  MobileCheckoutPeek,
  MobileComposeSheet,
  NotificationDismissCard,
  OnboardingFlowBlock,
  PasskeyVaultCard,
  PerspectiveAnalyticsDeck,
  PocketWallet,
  RoleAccessCard,
  SearchIndexTilt,
  SecretEnvVault,
  ShortcutCommandDock,
  SignaturePad,
  SmartCodeDiff,
  StackCarousel,
  TagInput,
  TaskManagerBlock,
  TearConfirmTicket,
  TimelinePollStrip,
  TokenDiffTooltip,
  UsageFlowBridge,
  UsageTierSlider,
  VoiceNoteRecorder,
  VoiceWaveformCard,
  WebhookRetryCard,
  AiCodeReviewer,
  AiDeepResearch,
  AiSourceGrounding,
  IsometricBarChart,
  LiquidSplineChart,
  OrbitalRingChart,
  MagneticHeatmapChart,
  TerrainSurfaceChart,
  KineticRadarChart,
  RibbonStreamChart,
  ScatterConstellationChart,
  PrecisionStockChart,
  OrderbookDepthChart,
  MarketTreemapChart,
  ApiLatencyWaterfall,
  AiUsageDashboardBlock,
  RevenueMrrDashboardBlock,
  CloudEdgeDashboardBlock,
  CryptoPortfolioDashboardBlock,
  LiveOrdersInvoicesBlock,
  EmployeeManagementBlock,
  PrecisionDataTable,
  PricingComparisonMatrix,
  ApiKeysRbacTable,
  TeamChatBlock,
  MinimalChatBlock,
  AiMailboxBlock,
  CommandMailBlock,
  CrumpleDeleteButton,
  ClothDeploySwitch,
  PaperShredderCard,
  SilkSelect,
  ElasticTabs,
  SilkNavbar,
  LiquidSwitch,
  FloatingActionBar,
  DateRangePicker,
  OtpVerificationInput,
  CommandPalette,
  RangeFilterSlider,
  CylindricalTypography,
  StatementDrum,
  ClaudeChatTeaser,
  ParticleMatrixChart,
  ParticleWaveChart,
  MultiSelectCombobox,
  ActionPopoverMenu,
  PrecisionAccordion,
  FadeDialog,
  InlineEditableField,
  SlideOverSheet,
  HoverProfileCard,
  RadioChoiceCards,
  PrecisionPagination,
  FilterBar,
  ContextualTooltip,
  ConfirmationPopover,
  IosWheelPicker,
  ParticleButton,
  MorphingSurface,
  MetaballNavbar,
  JellyDropdown,
  RollerSelect,
  MorphSubmenu,
  XProfileCard,
  XTweetCard,
  SocialProofWall,
} from "@/registry";
import dynamic from "next/dynamic";
import { FitPreview } from "@/components/preview/FitPreview";

export interface PropDocRow {
  name: string;
  type: string;
  defaultValue: string;
  description: string;
}

export interface RegistryDocsMeta {
  code: string;
  usageCode: string;
  props: PropDocRow[];
}

export interface RegistryPreviewOptions {
  compact?: boolean;
  interactive?: boolean;
  accentHex?: string;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  /** Rendered as the whole screen of a phone frame */
  onDevice?: boolean;
  /** Rendered edge-to-edge inside 100vw x 100dvh fullscreen preview */
  fullscreen?: boolean;
}

export const SLUG_SIGNATURE_ACCENT: Record<string, string> = {
  "core-stack": "#2563eb",
  "confetti-button": "#2563eb",
  "stack-carousel": "#ea580c",
  "tag-input": "#2563eb",
  "event-scheduler": "#2563eb",
  "dynamic-checkout": "#10b981",
  "smart-code-diff": "#10b981",
  "signature-pad": "#141416",
  "apple-notifications": "#2563eb",
  "kanban-board": "#2563eb",
  "dynamic-island": "#141416",
  "notch-island": "#141416",
  "macos-dock": "#2563eb",
  "gravity-toast-stack": "#10b981",
  "file-tree": "#2563eb",
  "comment-thread": "#2563eb",
  "pocket-wallet": "#10b981",
  "mechanical-keyboard": "#2563eb",
  "agent-run-pipeline": "#2563eb",
  "agent-branch-timeline": "#2563eb",
  "agent-waterfall-trace": "#2563eb",
  "agent-state-loop": "#2563eb",
  "agent-context-router": "#2563eb",
  "agent-model-arena": "#3186FF",
  "agent-approval-gate": "#2563eb",
  "agent-memory-graph": "#2563eb",
  "milestone-task-card": "#22b85b",
  "editorial-bento-block": "#2563eb",
  "ai-chatbot-block": "#2563eb",
  "ai-chat-ui": "#2563eb",
  "task-manager-block": "#2563eb",
  "analytics-overview-block": "#2563eb",
  "onboarding-flow-block": "#2563eb",
  "billing-console-block": "#2563eb",
  "inbox-workspace-block": "#2563eb",
  "calendar-schedule-block": "#2563eb",
  "ai-prompt-lens": "#2563eb",
  "inline-mention-card": "#2563eb",
  "invoice-sheet-stack": "#2563eb",
  "kanban-drop-vignette": "#2563eb",
  "voice-waveform-card": "#2563eb",
  "usage-flow-bridge": "#2563eb",
  "webhook-retry-card": "#2563eb",
  "calendar-invite-card": "#2563eb",
  "search-index-tilt": "#2563eb",
  "memory-context-tilt": "#2563eb",
  "token-diff-tooltip": "#2563eb",
  "shortcut-command-dock": "#2563eb",
  "notification-dismiss-card": "#2563eb",
  "api-rate-shield": "#2563eb",
  "mobile-compose-sheet": "#2563eb",
  "timeline-poll-strip": "#2563eb",
  "file-upload-pill": "#2563eb",
  "passkey-vault-card": "#2563eb",
  "conversion-lift-card": "#2563eb",
  "role-access-card": "#2563eb",
  "deploy-region-strip": "#2563eb",
  "ai-translate-card": "#2563eb",
  "brand-integrations-card": "#2563eb",
  "commit-branch-tree": "#2563eb",
  "ai-model-selector": "#2563eb",
  "agent-node-flow": "#2563eb",
  "edge-observatory-map": "#2563eb",
  "editorial-studio-card": "#2563eb",
  "agent-trace-inspector": "#2563eb",
  "agent-activity-stack": "#2563eb",
  "secret-env-vault": "#2563eb",
  "ecosystem-flower-grid": "#2563eb",
  "macbook-deploy-peek": "#2563eb",
  "cli-terminal-peek": "#2563eb",
  "mobile-checkout-peek": "#2563eb",
  "perspective-analytics-deck": "#2563eb",
  "hold-confirm-button": "#e11d48",
  "crumple-delete-button": "#e11d48",
  "cloth-deploy-switch": "#2563eb",
  "paper-shredder-card": "#e11d48",
  "silk-select": "#2563eb",
  "elastic-tabs": "#2563eb",
  "siri-orb": "#2563eb",
  "silk-navbar": "#2563eb",
  "liquid-switch": "#22c55e",
  "floating-action-bar": "#2563eb",
  "date-range-picker": "#2563eb",
  "otp-verification-input": "#10b981",
  "command-palette": "#2563eb",
  "range-filter-slider": "#141416",
  "cylindrical-typography": "#141416",
  "statement-drum": "#141416",
  "curved-panorama": "#141416",
  "ocean-swell": "#141416",
  "claude-chat-teaser": "#d97757",
  "particle-matrix-chart": "#10b981",
  "particle-wave-chart": "#2563eb",
  "multi-select-combobox": "#2563eb",
  "action-popover-menu": "#141416",
  "precision-accordion": "#141416",
  "fade-dialog": "#2563eb",
  "inline-editable-field": "#10b981",
  "slide-over-sheet": "#141416",
  "hover-profile-card": "#2563eb",
  "radio-choice-cards": "#141416",
  "precision-pagination": "#141416",
  "filter-bar": "#141416",
  "contextual-tooltip": "#2563eb",
  "confirmation-popover": "#e11d48",
  "ios-wheel-picker": "#141416",
  "particle-button": "#141416",
  "morphing-surface": "#141416",
  "metaball-navbar": "#1773fc",
  "jelly-dropdown": "#1778fc",
  "roller-select": "#141416",
  "morph-submenu": "#141416",
  "x-profile-card": "#1d9bf0",
  "x-tweet-card": "#1d9bf0",
  "social-proof-wall": "#1d9bf0",
  "usage-tier-slider": "#2563eb",
  "tear-confirm-ticket": "#2563eb",
  "voice-note-recorder": "#2563eb",
  "file-upload-dropzone": "#2563eb",
  "ai-prompt-composer": "#2563eb",
  "ai-citation": "#2563eb",
  "ai-thinking-stream": "#2563eb",
  "ai-command-search": "#2563eb",
  "ai-inline-rewrite": "#2563eb",
  "ai-tool-call": "#2563eb",
  "ai-voice-orb": "#2563eb",
  "ai-context-window": "#2563eb",
  "ai-artifact-workbench": "#2563eb",
  "ai-prompt-enhancer": "#2563eb",
  "ai-automation-flow": "#2563eb",
  "ai-code-reviewer": "#2563eb",
};

function NotchIslandDemo({ soundEnabled, className }: { soundEnabled?: boolean; className: string }) {
  return (
    <div className={`relative w-full ${className}`}>
      <NotchIsland avatar="/images/fade-logo.svg" soundEnabled={soundEnabled} />
    </div>
  );
}

const DOCK_DEMO_ITEMS = [
  { id: "settings", label: "System Settings", icon: "/images/dock/system.png" },
  { id: "linkedin", label: "LinkedIn", icon: "/images/dock/linkedin.png" },
  { id: "instagram", label: "Instagram", icon: "/images/dock/insta.png" },
  { id: "github", label: "GitHub", icon: "/images/dock/github.png" },
  { id: "x", label: "X", icon: "/images/dock/x.svg" },
  { id: "support", label: "Support", icon: "/images/dock/tea.png", dividerBefore: true },
];

function MacosDockDemo({ soundEnabled }: { soundEnabled?: boolean }) {
  return (
    <div className="flex w-full justify-center px-2 pb-3 pt-16">
      <MacosDock items={DOCK_DEMO_ITEMS} soundEnabled={soundEnabled} />
    </div>
  );
}

// three.js stays out of every other page's bundle
const IosSiri = dynamic(() => import("@/registry/components/ios-siri/ios-siri"), {
  ssr: false,
  loading: () => <div className="h-[600px] w-[280px]" />,
});

const SiriOrb = dynamic(() => import("@/registry/components/siri-orb/siri-orb"), {
  ssr: false,
  loading: () => <div className="h-[180px] w-[240px]" />,
});

const CurvedPanorama = dynamic(
  () => import("@/registry/components/curved-panorama/curved-panorama"),
  {
    ssr: false,
    loading: () => <div className="h-[360px] w-full" />,
  }
);

const OceanSwell = dynamic(
  () => import("@/registry/components/ocean-swell/ocean-swell"),
  {
    ssr: false,
    loading: () => <div className="h-[410px] w-full max-w-[560px]" />,
  }
);

export const REGISTRY_PREVIEW_MAP: Record<
  string,
  (options?: RegistryPreviewOptions) => ReactNode
> = {
  "core-stack": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={580} naturalHeight={190} maxScale={0.86}>
        <CoreStack className="!py-4" accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
      </FitPreview>
    ) : (
      <CoreStack accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
    ),
  "confetti-button": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={290} naturalHeight={96} maxScale={1}>
        <ConfettiButton accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
      </FitPreview>
    ) : (
      <ConfettiButton accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
    ),
  "stack-carousel": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={680} naturalHeight={460} maxScale={0.78}>
        <StackCarousel
          className="!min-h-0 !p-4"
          accent={opts?.accentHex}
          soundEnabled={opts?.soundEnabled}
        />
      </FitPreview>
    ) : (
      <StackCarousel accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
    ),
  "notch-island": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={460} naturalHeight={310} maxScale={0.9}>
        <div className="w-[450px]">
          <NotchIslandDemo className="h-[280px]" soundEnabled={opts?.soundEnabled} />
        </div>
      </FitPreview>
    ) : (
      <NotchIslandDemo className="min-h-[340px] flex-1" soundEnabled={opts?.soundEnabled} />
    ),
  "macos-dock": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={460} naturalHeight={250} maxScale={0.9}>
        <div className="w-[450px]">
          <MacosDockDemo soundEnabled={opts?.soundEnabled} />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[640px]">
        <MacosDockDemo soundEnabled={opts?.soundEnabled} />
      </div>
    ),
  "ios-siri": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={360} naturalHeight={650} maxScale={0.5}>
        <IosSiri wallpaper="/images/siri-wallpaper.webp" showQuestion={false} soundEnabled={false} />
      </FitPreview>
    ) : (
      <div className="w-full">
        <IosSiri
          controls
          wallpaper="/images/siri-wallpaper.webp"
          width={264}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "revenue-mrr-dashboard-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={980} naturalHeight={620} maxScale={0.4}>
        <div className="w-[960px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <RevenueMrrDashboardBlock
            accent={opts?.accentHex}
            soundEnabled={false}
            interactive={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <RevenueMrrDashboardBlock
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : "min-h-[620px]"}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "tag-input": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={460} naturalHeight={125} maxScale={0.9}>
        <TagInput accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
      </FitPreview>
    ) : (
      <TagInput accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
    ),
  "event-scheduler": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={740} naturalHeight={475} maxScale={0.7}>
        <div className="w-[720px]">
          <EventScheduler accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[740px]">
        <EventScheduler accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
      </div>
    ),
  "dynamic-checkout": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={390} naturalHeight={445} maxScale={0.7}>
        <div className="w-[380px]">
          <DynamicCheckout accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
        </div>
      </FitPreview>
    ) : (
      <DynamicCheckout accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
    ),
  "smart-code-diff": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={840} naturalHeight={560} maxScale={0.62}>
        <div className="w-[820px]">
          <SmartCodeDiff
            accent={opts?.accentHex}
            soundEnabled={opts?.soundEnabled}
            className="h-[550px]"
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[900px]">
        <SmartCodeDiff accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
      </div>
    ),
  "signature-pad": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={440} naturalHeight={240} maxScale={0.86}>
        <div className="w-[420px]">
          <SignaturePad accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[440px]">
        <SignaturePad accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
      </div>
    ),
  "apple-notifications": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={400} naturalHeight={440} maxScale={0.7}>
        <div className="w-[390px]">
          <AppleNotificationStack
            accent={opts?.accentHex}
            soundEnabled={opts?.soundEnabled}
          />
        </div>
      </FitPreview>
    ) : (
      <AppleNotificationStack
        accent={opts?.accentHex}
        soundEnabled={opts?.soundEnabled}
      />
    ),
  "kanban-board": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={800} naturalHeight={400} maxScale={0.64}>
        <div className="w-[790px]">
          <KanbanBoard
            accent={opts?.accentHex}
            soundEnabled={opts?.soundEnabled}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[820px]">
        <KanbanBoard
          accent={opts?.accentHex}
          soundEnabled={opts?.soundEnabled}
        />
      </div>
    ),
  "dynamic-island": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={700} naturalHeight={360} maxScale={0.68}>
        <div className="w-[680px]">
          <DynamicIsland defaultState="music" soundEnabled={opts?.soundEnabled} />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.onDevice ? "h-full w-full" : "w-full max-w-[700px]"}>
        <DynamicIsland
          defaultState="idle"
          soundEnabled={opts?.soundEnabled}
          placement={opts?.onDevice ? "device" : "inline"}
        />
      </div>
    ),
  "gravity-toast-stack": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={390} naturalHeight={255} maxScale={0.82}>
        <div className="w-[380px]">
          <GravityToastStack
            accent={opts?.accentHex}
            soundEnabled={opts?.soundEnabled}
          />
        </div>
      </FitPreview>
    ) : (
      <GravityToastStack
        accent={opts?.accentHex}
        soundEnabled={opts?.soundEnabled}
      />
    ),
  "file-tree": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={290} naturalHeight={320} maxScale={0.84}>
        <div className="w-[274px]">
          <InteractiveFileTree
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <InteractiveFileTree
        accent={opts?.accentHex}
        soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        interactive={opts?.interactive ?? true}
      />
    ),
  "comment-thread": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={390} naturalHeight={350} maxScale={0.78}>
        <div className="w-[378px]">
          <CommentThread
            accent={opts?.accentHex}
            soundEnabled={opts?.soundEnabled}
          />
        </div>
      </FitPreview>
    ) : (
      <CommentThread
        accent={opts?.accentHex}
        soundEnabled={opts?.soundEnabled}
      />
    ),
  "pocket-wallet": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={400} naturalHeight={450} maxScale={0.64}>
        <div className="w-[390px]">
          <PocketWallet soundEnabled={opts?.soundEnabled} />
        </div>
      </FitPreview>
    ) : (
      <PocketWallet soundEnabled={opts?.soundEnabled} />
    ),
  "mechanical-keyboard": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={620} naturalHeight={235} maxScale={0.76}>
        <div className="w-[610px]">
          <MechanicalKeyboard
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[620px]">
        <MechanicalKeyboard
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "agent-run-pipeline": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={670} naturalHeight={515} maxScale={0.56}>
        <div className="w-[660px]">
          <AgentRunPipeline
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[660px]">
        <AgentRunPipeline
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "agent-branch-timeline": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={500} naturalHeight={420} maxScale={0.68}>
        <div className="w-[492px]">
          <AgentBranchTimeline
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[492px]">
        <AgentBranchTimeline
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "agent-waterfall-trace": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={700} naturalHeight={390} maxScale={0.6}>
        <div className="w-[688px]">
          <AgentWaterfallTrace
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[688px]">
        <AgentWaterfallTrace
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "agent-state-loop": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={700} naturalHeight={340} maxScale={0.62}>
        <div className="w-[688px]">
          <AgentStateLoop
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[688px]">
        <AgentStateLoop
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "agent-context-router": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={706} naturalHeight={355} maxScale={0.6}>
        <div className="w-[696px]">
          <AgentContextRouter
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[696px]">
        <AgentContextRouter
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "agent-model-arena": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={676} naturalHeight={365} maxScale={0.62}>
        <div className="w-[660px]">
          <AgentModelArena
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[660px]">
        <AgentModelArena
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "agent-approval-gate": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={706} naturalHeight={448} maxScale={0.56}>
        <div className="w-[696px]">
          <AgentApprovalGate
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[696px]">
        <AgentApprovalGate
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "agent-memory-graph": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={552} naturalHeight={395} maxScale={0.68}>
        <div className="w-[540px]">
          <AgentMemoryGraph
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[540px]">
        <AgentMemoryGraph
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "milestone-task-card": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={422} naturalHeight={395} maxScale={0.68}>
        <div className="w-[408px]">
          <MilestoneTaskCard
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[408px]">
        <MilestoneTaskCard
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "editorial-bento-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={940} naturalHeight={645} maxScale={0.44}>
        <div className="w-[920px]">
          <EditorialBentoBlock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "w-full max-w-[1200px]" : "w-full max-w-[920px]"}>
        <EditorialBentoBlock
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "ai-chatbot-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={880} naturalHeight={580} maxScale={0.46}>
        <div className="w-[860px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <AiChatbotBlock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <AiChatbotBlock
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : undefined}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "ai-chat-ui": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={840} naturalHeight={580} maxScale={0.46}>
        <div className="w-[820px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <AiChatUi
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <AiChatUi
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : undefined}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "task-manager-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={920} naturalHeight={580} maxScale={0.43}>
        <div className="w-[900px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <TaskManagerBlock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <TaskManagerBlock
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : undefined}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "analytics-overview-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={920} naturalHeight={580} maxScale={0.43}>
        <div className="w-[900px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <AnalyticsOverviewBlock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <AnalyticsOverviewBlock
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : undefined}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "onboarding-flow-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={920} naturalHeight={580} maxScale={0.43}>
        <div className="w-[900px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <OnboardingFlowBlock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <OnboardingFlowBlock
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : undefined}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "billing-console-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={920} naturalHeight={580} maxScale={0.43}>
        <div className="w-[900px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <BillingConsoleBlock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <BillingConsoleBlock
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : undefined}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "inbox-workspace-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={920} naturalHeight={580} maxScale={0.43}>
        <div className="w-[900px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <InboxWorkspaceBlock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <InboxWorkspaceBlock
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : undefined}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "calendar-schedule-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={920} naturalHeight={580} maxScale={0.43}>
        <div className="w-[900px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <CalendarScheduleBlock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <CalendarScheduleBlock
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : undefined}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "ai-prompt-lens": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={370} naturalHeight={255} maxScale={0.86}>
        <div className="w-[356px]">
          <AiPromptLens
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[356px]">
        <AiPromptLens
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "inline-mention-card": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={358} naturalHeight={225} maxScale={0.86}>
        <div className="w-[344px]">
          <InlineMentionCard
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[344px]">
        <InlineMentionCard
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "invoice-sheet-stack": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={340} naturalHeight={210} maxScale={0.86}>
        <div className="w-[322px]">
          <InvoiceSheetStack
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[322px]">
        <InvoiceSheetStack
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "kanban-drop-vignette": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={390} naturalHeight={250} maxScale={0.84}>
        <div className="w-[376px]">
          <KanbanDropVignette
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[376px]">
        <KanbanDropVignette
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "voice-waveform-card": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={362} naturalHeight={208} maxScale={0.86}>
        <div className="w-[348px]">
          <VoiceWaveformCard
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[348px]">
        <VoiceWaveformCard
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "usage-flow-bridge": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={374} naturalHeight={285} maxScale={0.8}>
        <div className="w-[360px]">
          <UsageFlowBridge
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[360px]">
        <UsageFlowBridge
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "webhook-retry-card": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={370} naturalHeight={240} maxScale={0.84}>
        <div className="w-[356px]">
          <WebhookRetryCard
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[356px]">
        <WebhookRetryCard
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "calendar-invite-card": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={358} naturalHeight={212} maxScale={0.86}>
        <div className="w-[344px]">
          <CalendarInviteCard
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[344px]">
        <CalendarInviteCard
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "search-index-tilt": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={392} naturalHeight={275} maxScale={0.82}>
        <div className="w-[376px]">
          <SearchIndexTilt
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[376px]">
        <SearchIndexTilt
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "memory-context-tilt": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={372} naturalHeight={268} maxScale={0.82}>
        <div className="w-[356px]">
          <MemoryContextTilt
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[356px]">
        <MemoryContextTilt
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "token-diff-tooltip": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={380} naturalHeight={240} maxScale={0.84}>
        <div className="w-[366px]">
          <TokenDiffTooltip
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[366px]">
        <TokenDiffTooltip
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "shortcut-command-dock": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={362} naturalHeight={215} maxScale={0.86}>
        <div className="w-[348px]">
          <ShortcutCommandDock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[348px]">
        <ShortcutCommandDock
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "notification-dismiss-card": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={370} naturalHeight={240} maxScale={0.84}>
        <div className="w-[356px]">
          <NotificationDismissCard
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[356px]">
        <NotificationDismissCard
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "api-rate-shield": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={370} naturalHeight={225} maxScale={0.84}>
        <div className="w-[356px]">
          <ApiRateShield
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[356px]">
        <ApiRateShield
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "mobile-compose-sheet": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={268} naturalHeight={290} maxScale={0.84}>
        <div className="w-[248px]">
          <MobileComposeSheet
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[248px]">
        <MobileComposeSheet
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "timeline-poll-strip": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={308} naturalHeight={210} maxScale={0.88}>
        <div className="w-[292px]">
          <TimelinePollStrip
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[292px]">
        <TimelinePollStrip
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "file-upload-pill": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={352} naturalHeight={132} maxScale={0.9}>
        <div className="w-[336px]">
          <FileUploadPill
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[336px]">
        <FileUploadPill
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "passkey-vault-card": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={308} naturalHeight={255} maxScale={0.86}>
        <div className="w-[292px]">
          <PasskeyVaultCard
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[292px]">
        <PasskeyVaultCard
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "conversion-lift-card": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={366} naturalHeight={225} maxScale={0.84}>
        <div className="w-[352px]">
          <ConversionLiftCard
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[352px]">
        <ConversionLiftCard
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "role-access-card": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={358} naturalHeight={172} maxScale={0.88}>
        <div className="w-[344px]">
          <RoleAccessCard
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[344px]">
        <RoleAccessCard
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "deploy-region-strip": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={384} naturalHeight={110} maxScale={0.88}>
        <div className="w-[368px]">
          <DeployRegionStrip
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[368px]">
        <DeployRegionStrip
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "ai-translate-card": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={370} naturalHeight={224} maxScale={0.86}>
        <div className="w-[356px]">
          <AiTranslateCard
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[356px]">
        <AiTranslateCard
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "brand-integrations-card": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={348} naturalHeight={240} maxScale={0.84}>
        <div className="w-[332px]">
          <BrandIntegrationsCard
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[332px]">
        <BrandIntegrationsCard
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "commit-branch-tree": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={370} naturalHeight={276} maxScale={0.8}>
        <div className="w-[356px]">
          <CommitBranchTree
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[356px]">
        <CommitBranchTree
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "ai-model-selector": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={342} naturalHeight={250} maxScale={0.84}>
        <div className="w-[328px]">
          <AiModelSelector
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[328px]">
        <AiModelSelector
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "agent-node-flow": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={400} naturalHeight={208} maxScale={0.84}>
        <div className="w-[388px]">
          <AgentNodeFlow
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[388px]">
        <AgentNodeFlow
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "edge-observatory-map": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={396} naturalHeight={238} maxScale={0.84}>
        <div className="w-[384px]">
          <EdgeObservatoryMap
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[384px]">
        <EdgeObservatoryMap
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "editorial-studio-card": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={396} naturalHeight={224} maxScale={0.84}>
        <div className="w-[384px]">
          <EditorialStudioCard
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[384px]">
        <EditorialStudioCard
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "agent-trace-inspector": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={370} naturalHeight={240} maxScale={0.84}>
        <div className="w-[356px]">
          <AgentTraceInspector
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[356px]">
        <AgentTraceInspector
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "agent-activity-stack": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={364} naturalHeight={234} maxScale={0.85}>
        <div className="w-[352px]">
          <AgentActivityStack
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[352px]">
        <AgentActivityStack
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "secret-env-vault": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={370} naturalHeight={244} maxScale={0.84}>
        <div className="w-[356px]">
          <SecretEnvVault
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[356px]">
        <SecretEnvVault
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "ecosystem-flower-grid": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={360} naturalHeight={224} maxScale={0.86}>
        <div className="w-[348px]">
          <EcosystemFlowerGrid
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[348px]">
        <EcosystemFlowerGrid
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "macbook-deploy-peek": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={376} naturalHeight={216} maxScale={0.86}>
        <div className="w-[364px]">
          <MacbookDeployPeek
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[364px]">
        <MacbookDeployPeek
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "cli-terminal-peek": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={376} naturalHeight={208} maxScale={0.86}>
        <div className="w-[364px]">
          <CliTerminalPeek
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[364px]">
        <CliTerminalPeek
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "mobile-checkout-peek": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={268} naturalHeight={240} maxScale={0.86}>
        <div className="w-[248px]">
          <MobileCheckoutPeek
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[248px]">
        <MobileCheckoutPeek
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "perspective-analytics-deck": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={384} naturalHeight={242} maxScale={0.85}>
        <div className="w-[372px]">
          <PerspectiveAnalyticsDeck
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[372px]">
        <PerspectiveAnalyticsDeck
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "hold-confirm-button": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={360} naturalHeight={172} maxScale={0.84}>
        <div className="w-[344px]">
          <HoldConfirmButton
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[344px]">
        <HoldConfirmButton
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "usage-tier-slider": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={424} naturalHeight={238} maxScale={0.78}>
        <div className="w-[412px]">
          <UsageTierSlider
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[412px]">
        <UsageTierSlider
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "tear-confirm-ticket": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={540} naturalHeight={268} maxScale={0.7}>
        <div className="w-[540px]">
          <TearConfirmTicket
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[540px]">
        <TearConfirmTicket
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "voice-note-recorder": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={412} naturalHeight={104} maxScale={0.82}>
        <div className="w-[404px]">
          <VoiceNoteRecorder
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[404px]">
        <VoiceNoteRecorder
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "file-upload-dropzone": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={290} naturalHeight={230} maxScale={0.84}>
        <div className="w-[280px]">
          <FileUploadDropzone
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[460px]">
        <FileUploadDropzone
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "ai-prompt-composer": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={540} naturalHeight={202} maxScale={0.68}>
        <div className="w-[520px]">
          <AiPromptComposer
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[560px]">
        <AiPromptComposer
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "ai-citation": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={500} naturalHeight={184} maxScale={0.72}>
        <div className="w-[488px]">
          <AiCitation
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[560px]">
        <AiCitation
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "ai-thinking-stream": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={480} naturalHeight={178} maxScale={0.74}>
        <div className="w-[464px]">
          <AiThinkingStream
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[540px]">
        <AiThinkingStream
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "ai-command-search": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={500} naturalHeight={196} maxScale={0.7}>
        <div className="w-[488px]">
          <AiCommandSearch
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[540px]">
        <AiCommandSearch
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "ai-inline-rewrite": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={490} naturalHeight={170} maxScale={0.74}>
        <div className="w-[476px]">
          <AiInlineRewrite
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[560px]">
        <AiInlineRewrite
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "ai-tool-call": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={510} naturalHeight={208} maxScale={0.7}>
        <div className="w-[496px]">
          <AiToolCall
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[560px]">
        <AiToolCall
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "ai-voice-orb": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={260} naturalHeight={184} maxScale={0.86}>
        <div className="w-[248px]">
          <AiVoiceOrb
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[520px]">
        <AiVoiceOrb
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "ai-context-window": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={360} naturalHeight={132} maxScale={0.86}>
        <div className="w-[340px]">
          <AiContextWindow
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[492px]">
        <AiContextWindow
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "ai-artifact-workbench": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={410} naturalHeight={236} maxScale={0.82}>
        <div className="w-[396px]">
          <AiArtifactWorkbench
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[548px]">
        <AiArtifactWorkbench
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "ai-prompt-enhancer": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={396} naturalHeight={180} maxScale={0.84}>
        <div className="w-[380px]">
          <AiPromptEnhancer
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[528px]">
        <AiPromptEnhancer
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "ai-automation-flow": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={730} naturalHeight={396} maxScale={0.58}>
        <div className="w-[720px]">
          <AiAutomationFlow
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[720px]">
        <AiAutomationFlow
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "ai-code-reviewer": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={840} naturalHeight={560} maxScale={0.46}>
        <div className="w-[820px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <AiCodeReviewer
            accent={opts?.accentHex}
            soundEnabled={false}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <AiCodeReviewer
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : "min-h-[580px]"}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "ai-deep-research": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={560} naturalHeight={420} maxScale={0.62}>
        <div className="w-[540px]">
          <AiDeepResearch
            accent={opts?.accentHex}
            soundEnabled={false}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex w-full justify-center">
        <AiDeepResearch
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "ai-source-grounding": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={600} naturalHeight={440} maxScale={0.58}>
        <div className="w-[580px]">
          <AiSourceGrounding
            accent={opts?.accentHex}
            soundEnabled={false}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex w-full justify-center">
        <AiSourceGrounding
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "isometric-bar-chart": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={600} naturalHeight={420} maxScale={0.58}>
        <div className="w-[580px]">
          <IsometricBarChart
            accent={opts?.accentHex}
            soundEnabled={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex w-full justify-center">
        <IsometricBarChart
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "liquid-spline-chart": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={600} naturalHeight={390} maxScale={0.58}>
        <div className="w-[580px]">
          <LiquidSplineChart
            accent={opts?.accentHex}
            soundEnabled={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex w-full justify-center">
        <LiquidSplineChart
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "orbital-ring-chart": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={620} naturalHeight={340} maxScale={0.56}>
        <div className="w-[608px]">
          <OrbitalRingChart
            accent={opts?.accentHex}
            soundEnabled={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex w-full justify-center">
        <OrbitalRingChart
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "magnetic-heatmap-chart": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={620} naturalHeight={420} maxScale={0.56}>
        <div className="w-[608px]">
          <MagneticHeatmapChart
            accent={opts?.accentHex}
            soundEnabled={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex w-full justify-center">
        <MagneticHeatmapChart
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "terrain-surface-chart": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={636} naturalHeight={420} maxScale={0.55}>
        <div className="w-[624px]">
          <TerrainSurfaceChart
            accent={opts?.accentHex}
            soundEnabled={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex w-full justify-center">
        <TerrainSurfaceChart
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "kinetic-radar-chart": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={484} naturalHeight={440} maxScale={0.56}>
        <div className="w-[468px]">
          <KineticRadarChart
            accent={opts?.accentHex}
            soundEnabled={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex w-full justify-center">
        <KineticRadarChart
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "ribbon-stream-chart": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={656} naturalHeight={390} maxScale={0.54}>
        <div className="w-[644px]">
          <RibbonStreamChart
            accent={opts?.accentHex}
            soundEnabled={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex w-full justify-center">
        <RibbonStreamChart
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "scatter-constellation-chart": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={656} naturalHeight={420} maxScale={0.54}>
        <div className="w-[644px]">
          <ScatterConstellationChart
            accent={opts?.accentHex}
            soundEnabled={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex w-full justify-center">
        <ScatterConstellationChart
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "precision-stock-chart": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={840} naturalHeight={540} maxScale={0.46}>
        <div className="w-[820px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <PrecisionStockChart
            accent={opts?.accentHex}
            soundEnabled={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <PrecisionStockChart
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : "min-h-[580px]"}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "orderbook-depth-chart": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={840} naturalHeight={540} maxScale={0.46}>
        <div className="w-[820px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <OrderbookDepthChart
            accent={opts?.accentHex}
            soundEnabled={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <OrderbookDepthChart
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : "min-h-[580px]"}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "market-treemap-chart": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={840} naturalHeight={540} maxScale={0.46}>
        <div className="w-[820px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <MarketTreemapChart soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <MarketTreemapChart
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : "min-h-[580px]"}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "api-latency-waterfall": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={560} naturalHeight={440} maxScale={0.56}>
        <ApiLatencyWaterfall soundEnabled={false} compact />
      </FitPreview>
    ) : (
      <div className="flex w-full items-center justify-center p-2">
        <ApiLatencyWaterfall
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "ai-usage-dashboard-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={980} naturalHeight={620} maxScale={0.4}>
        <div className="w-[960px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <AiUsageDashboardBlock
            accent={opts?.accentHex}
            soundEnabled={false}
            interactive={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <AiUsageDashboardBlock
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : "min-h-[620px]"}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "cloud-edge-dashboard-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={980} naturalHeight={620} maxScale={0.4}>
        <div className="w-[960px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <CloudEdgeDashboardBlock
            accent={opts?.accentHex}
            soundEnabled={false}
            interactive={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <CloudEdgeDashboardBlock
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : "min-h-[620px]"}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "crypto-portfolio-dashboard-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={980} naturalHeight={620} maxScale={0.4}>
        <div className="w-[960px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <CryptoPortfolioDashboardBlock
            accent={opts?.accentHex}
            soundEnabled={false}
            interactive={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <CryptoPortfolioDashboardBlock
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : "min-h-[560px]"}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "precision-data-table": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={940} naturalHeight={540} maxScale={0.5}>
        <div className="w-[920px]">
          <PrecisionDataTable
            accent={opts?.accentHex}
            soundEnabled={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex w-full max-w-[920px] items-center justify-center p-2">
        <PrecisionDataTable
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "live-orders-invoices-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={980} naturalHeight={620} maxScale={0.4}>
        <div className="w-[960px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <LiveOrdersInvoicesBlock
            accent={opts?.accentHex}
            soundEnabled={false}
            interactive={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <LiveOrdersInvoicesBlock
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : "h-[calc(100dvh-110px)] min-h-[600px]"}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "employee-management-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={980} naturalHeight={620} maxScale={0.4}>
        <div className="w-[960px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <EmployeeManagementBlock
            accent={opts?.accentHex}
            soundEnabled={false}
            interactive={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className={opts?.fullscreen ? "h-full w-full" : "w-full"}>
        <EmployeeManagementBlock
          className={opts?.fullscreen ? "h-[100dvh] min-h-[100dvh]" : "h-[calc(100dvh-110px)] min-h-[600px]"}
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "pricing-comparison-matrix": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={940} naturalHeight={560} maxScale={0.48}>
        <div className="w-[920px]">
          <PricingComparisonMatrix
            accent={opts?.accentHex}
            soundEnabled={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex w-full max-w-[920px] items-center justify-center p-2">
        <PricingComparisonMatrix
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "api-keys-rbac-table": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={940} naturalHeight={520} maxScale={0.5}>
        <div className="w-[920px]">
          <ApiKeysRbacTable
            accent={opts?.accentHex}
            soundEnabled={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex w-full max-w-[920px] items-center justify-center p-2">
        <ApiKeysRbacTable
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "team-chat-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={980} naturalHeight={620} maxScale={0.4}>
        <div className="w-[960px] h-[600px]">
          <TeamChatBlock
            className="h-full min-h-full"
            accent={opts?.accentHex}
            soundEnabled={false}
            interactive={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <TeamChatBlock
        className={
          opts?.fullscreen
            ? "h-[100dvh] min-h-[100dvh]"
            : "h-[calc(100dvh-110px)] min-h-[600px]"
        }
        accent={opts?.accentHex}
        soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        interactive={opts?.interactive !== false}
      />
    ),
  "minimal-chat-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={960} naturalHeight={600} maxScale={0.4}>
        <div className="w-[940px] h-[580px]">
          <MinimalChatBlock
            className="h-full min-h-full"
            accent={opts?.accentHex}
            soundEnabled={false}
            interactive={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <MinimalChatBlock
        className={
          opts?.fullscreen
            ? "h-[100dvh] min-h-[100dvh]"
            : "h-[calc(100dvh-110px)] min-h-[600px]"
        }
        accent={opts?.accentHex}
        soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        interactive={opts?.interactive !== false}
      />
    ),
  "ai-mailbox-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={1020} naturalHeight={620} maxScale={0.4}>
        <div className="w-[1000px] h-[600px]">
          <AiMailboxBlock
            className="h-full min-h-full"
            accent={opts?.accentHex}
            soundEnabled={false}
            interactive={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <AiMailboxBlock
        className={
          opts?.fullscreen
            ? "h-[100dvh] min-h-[100dvh]"
            : "h-[calc(100dvh-110px)] min-h-[620px]"
        }
        accent={opts?.accentHex}
        soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        interactive={opts?.interactive !== false}
      />
    ),
  "command-mail-block": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={1000} naturalHeight={600} maxScale={0.4}>
        <div className="w-[980px] h-[580px]">
          <CommandMailBlock
            className="h-full min-h-full"
            accent={opts?.accentHex}
            soundEnabled={false}
            interactive={false}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <CommandMailBlock
        className={
          opts?.fullscreen
            ? "h-[100dvh] min-h-[100dvh]"
            : "h-[calc(100dvh-110px)] min-h-[620px]"
        }
        accent={opts?.accentHex}
        soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        interactive={opts?.interactive !== false}
      />
    ),
  "crumple-delete-button": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={300} naturalHeight={268} maxScale={0.76}>
        <div className="w-[280px]">
          <CrumpleDeleteButton
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[340px]">
        <CrumpleDeleteButton
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "cloth-deploy-switch": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={320} naturalHeight={330} maxScale={0.68}>
        <div className="w-[304px]">
          <ClothDeploySwitch
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[320px]">
        <ClothDeploySwitch
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "paper-shredder-card": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={340} naturalHeight={330} maxScale={0.68}>
        <div className="w-[330px]">
          <PaperShredderCard
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            fadeEnabled={opts?.fadeEnabled ?? true}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full max-w-[340px]">
        <PaperShredderCard
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "silk-select": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={280} naturalHeight={180} maxScale={0.85}>
        <div className="flex w-[260px] justify-center py-6">
          <SilkSelect
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[430px] w-full items-start justify-center pt-5">
        <SilkSelect
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          defaultOpen
        />
      </div>
    ),
  "elastic-tabs": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={390} naturalHeight={110} maxScale={0.78}>
        <div className="flex items-center justify-center py-6">
          <ElasticTabs
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[220px] w-full flex-col items-center justify-center gap-3.5 px-4">
        <ElasticTabs
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
        <span className="text-[11px] font-normal text-zinc-400 dark:text-zinc-500">
          Click any tab or drag the active pill to stretch
        </span>
      </div>
    ),
  "siri-orb": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={190} naturalHeight={150} maxScale={0.86}>
        <div className="flex items-center justify-center p-2">
          <SiriOrb
            size={156}
            defaultMode="listening"
            interactive={false}
            soundEnabled={false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[260px] w-full items-center justify-center py-4">
        <SiriOrb
          size={184}
          defaultMode="listening"
          showControls
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "silk-navbar": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={480} naturalHeight={140} maxScale={0.68}>
        <div className="flex items-center justify-center py-6">
          <SilkNavbar
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            compact
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[370px] w-full items-start justify-center pt-5">
        <SilkNavbar
          defaultOpenSection="footwear"
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "liquid-switch": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={160} naturalHeight={96} maxScale={0.95}>
        <div className="flex items-center justify-center py-4">
          <LiquidSwitch
            size="lg"
            defaultChecked
            accent={opts?.accentHex ?? "#22c55e"}
            soundEnabled={false}
          />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[240px] w-full flex-col items-center justify-center gap-4 px-4">
        <LiquidSwitch
          size="lg"
          defaultChecked
          accent={opts?.accentHex ?? "#22c55e"}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
        <span className="text-[11px] font-normal text-zinc-400 dark:text-zinc-500">
          Press &amp; glide to inspect crystal glass refraction
        </span>
      </div>
    ),
  "floating-action-bar": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={400} naturalHeight={270} maxScale={0.72}>
        <div className="w-[388px]">
          <FloatingActionBar soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[395px] w-full items-center justify-center px-3 py-2">
        <FloatingActionBar
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "date-range-picker": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={340} naturalHeight={365} maxScale={0.62}>
        <div className="w-[332px]">
          <DateRangePicker soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[460px] w-full items-center justify-center px-3 py-3">
        <DateRangePicker
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "otp-verification-input": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={342} naturalHeight={175} maxScale={0.82}>
        <div className="w-[330px]">
          <OtpVerificationInput soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[260px] w-full items-center justify-center px-3 py-3">
        <OtpVerificationInput
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "command-palette": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={402} naturalHeight={290} maxScale={0.68}>
        <div className="w-[388px]">
          <CommandPalette soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[430px] w-full items-center justify-center px-3 py-3">
        <CommandPalette
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "range-filter-slider": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={380} naturalHeight={225} maxScale={0.76}>
        <div className="w-[366px]">
          <RangeFilterSlider soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[300px] w-full items-center justify-center px-3 py-3">
        <RangeFilterSlider
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "cylindrical-typography": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={380} naturalHeight={200} maxScale={0.82}>
        <div className="w-[372px]">
          <CylindricalTypography soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[360px] w-full items-center justify-center px-3 py-2">
        <CylindricalTypography
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "statement-drum": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={380} naturalHeight={210} maxScale={0.82}>
        <div className="w-[372px]">
          <StatementDrum soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[380px] w-full items-center justify-center px-3 py-2">
        <StatementDrum
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "curved-panorama": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={420} naturalHeight={220} maxScale={0.76}>
        <div className="w-[410px]">
          <CurvedPanorama soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[420px] w-full items-center justify-center px-2 py-2">
        <CurvedPanorama
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "ocean-swell": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={340} naturalHeight={265} maxScale={0.76}>
        <div className="w-[330px]">
          <OceanSwell soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[470px] w-full items-center justify-center px-3 py-2">
        <OceanSwell
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "claude-chat-teaser": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={396} naturalHeight={236} maxScale={0.76}>
        <div className="w-[384px]">
          <ClaudeChatTeaser soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[380px] w-full items-center justify-center px-3 py-2">
        <ClaudeChatTeaser
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "particle-matrix-chart": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={412} naturalHeight={255} maxScale={0.72}>
        <div className="w-[400px]">
          <ParticleMatrixChart soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[450px] w-full items-center justify-center px-3 py-3">
        <ParticleMatrixChart
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "particle-wave-chart": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={412} naturalHeight={255} maxScale={0.72}>
        <div className="w-[400px]">
          <ParticleWaveChart soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[450px] w-full items-center justify-center px-3 py-3">
        <ParticleWaveChart
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "multi-select-combobox": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={360} naturalHeight={250} maxScale={0.76}>
        <div className="w-[348px]">
          <MultiSelectCombobox soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[340px] w-full items-start justify-center px-3 pt-6">
        <MultiSelectCombobox
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "action-popover-menu": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={276} naturalHeight={276} maxScale={0.76}>
        <div className="w-[260px]">
          <ActionPopoverMenu soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[340px] w-full items-start justify-center px-3 pt-6">
        <ActionPopoverMenu
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "precision-accordion": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={380} naturalHeight={225} maxScale={0.78}>
        <div className="w-[366px]">
          <PrecisionAccordion soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[340px] w-full items-center justify-center px-3 py-4">
        <PrecisionAccordion
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "fade-dialog": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={374} naturalHeight={270} maxScale={0.74}>
        <div className="w-[360px]">
          <FadeDialog soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[360px] w-full items-center justify-center px-3 py-3">
        <FadeDialog
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "inline-editable-field": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={380} naturalHeight={230} maxScale={0.78}>
        <div className="w-[366px]">
          <InlineEditableField soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[300px] w-full items-center justify-center px-3 py-3">
        <InlineEditableField
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "slide-over-sheet": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={400} naturalHeight={278} maxScale={0.72}>
        <div className="w-[390px]">
          <SlideOverSheet soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="w-full">
        <SlideOverSheet
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "hover-profile-card": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={368} naturalHeight={240} maxScale={0.78}>
        <div className="w-[356px]">
          <HoverProfileCard soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[300px] w-full items-center justify-center px-3 py-3">
        <HoverProfileCard
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "radio-choice-cards": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={370} naturalHeight={225} maxScale={0.78}>
        <div className="w-[356px]">
          <RadioChoiceCards soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[300px] w-full items-center justify-center px-3 py-3">
        <RadioChoiceCards
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "precision-pagination": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={370} naturalHeight={240} maxScale={0.76}>
        <div className="w-[356px]">
          <PrecisionPagination soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[300px] w-full items-center justify-center px-3 py-3">
        <PrecisionPagination
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "filter-bar": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={372} naturalHeight={270} maxScale={0.72}>
        <div className="w-[360px]">
          <FilterBar soundEnabled={false} fadeEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[360px] w-full items-center justify-center px-3 py-4">
        <FilterBar
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "contextual-tooltip": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={352} naturalHeight={230} maxScale={0.78}>
        <div className="w-[340px]">
          <ContextualTooltip soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[300px] w-full items-center justify-center px-3 py-4">
        <ContextualTooltip
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "confirmation-popover": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={364} naturalHeight={260} maxScale={0.74}>
        <div className="w-[350px]">
          <ConfirmationPopover soundEnabled={false} fadeEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[340px] w-full items-center justify-center px-3 py-4">
        <ConfirmationPopover
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "ios-wheel-picker": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={330} naturalHeight={235} maxScale={0.82}>
        <div className="w-[320px]">
          <IosWheelPicker soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[320px] w-full items-center justify-center px-3 py-4">
        <IosWheelPicker
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "particle-button": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={260} naturalHeight={110} maxScale={0.92}>
        <ParticleButton soundEnabled={false} compact />
      </FitPreview>
    ) : (
      <div className="flex min-h-[280px] w-full items-center justify-center px-3 py-4">
        <ParticleButton
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "morphing-surface": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={310} naturalHeight={120} maxScale={0.86}>
        <MorphingSurface soundEnabled={false} compact />
      </FitPreview>
    ) : (
      <div className="flex min-h-[320px] w-full items-center justify-center px-3 py-4">
        <MorphingSurface
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "metaball-navbar": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={400} naturalHeight={84} maxScale={0.82}>
        <div className="w-[390px]">
          <MetaballNavbar soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[260px] w-full items-center justify-center px-3 py-4">
        <MetaballNavbar
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "jelly-dropdown": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={300} naturalHeight={284} maxScale={0.74}>
        <div className="w-[290px]">
          <JellyDropdown soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[320px] w-full items-center justify-center px-3 py-4">
        <JellyDropdown
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "roller-select": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={304} naturalHeight={244} maxScale={0.78}>
        <div className="w-[292px]">
          <RollerSelect soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[300px] w-full items-center justify-center px-3 py-4">
        <RollerSelect
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "morph-submenu": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={340} naturalHeight={262} maxScale={0.74}>
        <div className="w-[330px]">
          <MorphSubmenu soundEnabled={false} fadeEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[340px] w-full items-center justify-center px-3 py-4">
        <MorphSubmenu
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
  "x-profile-card": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={286} naturalHeight={268} maxScale={0.78}>
        <div className="w-[272px]">
          <XProfileCard soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[320px] w-full items-center justify-center px-3 py-4">
        <XProfileCard
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "x-tweet-card": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={364} naturalHeight={225} maxScale={0.76}>
        <div className="w-[350px]">
          <XTweetCard soundEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[300px] w-full items-center justify-center px-3 py-4">
        <XTweetCard
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        />
      </div>
    ),
  "social-proof-wall": (opts) =>
    opts?.compact ? (
      <FitPreview naturalWidth={374} naturalHeight={290} maxScale={0.7}>
        <div className="w-[360px]">
          <SocialProofWall soundEnabled={false} fadeEnabled={false} compact />
        </div>
      </FitPreview>
    ) : (
      <div className="flex min-h-[410px] w-full items-start justify-center px-3 py-6">
        <SocialProofWall
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          fadeEnabled={opts?.fadeEnabled ?? true}
        />
      </div>
    ),
};

export const REGISTRY_DOCS_MAP: Record<string, RegistryDocsMeta> = {
  "core-stack": {
    code: `"use client";

import { motion } from "motion/react";
import { DEFAULT_CORE_STACK, type CoreStackProps } from "@/components/fade-ui/core-stack/core-stack";

const POPUP_3D_SPRING = { type: "spring" as const, stiffness: 340, damping: 20, mass: 0.85 };
const BOUNCE_RETURN_SPRING = { type: "spring" as const, stiffness: 430, damping: 11, mass: 0.9 };

export function CoreStack({ items = DEFAULT_CORE_STACK, showHeader = true }: CoreStackProps) {
  return (
    <div className="flex flex-col items-center py-10" style={{ perspective: "900px" }}>
      {showHeader && (
        <div className="mb-10 text-center">
          <span className="text-[11px] font-medium text-muted-foreground">Core stack</span>
          <h2 className="mt-1.5 text-[26px] font-medium tracking-[-0.032em]">
            Built on modern <span className="text-muted-foreground">primitives.</span>
          </h2>
        </div>
      )}
      <div className="flex flex-wrap justify-center gap-4">
        {items.map((tech) => (
          <motion.div key={tech.key} initial="rest" whileHover="hover" className="relative flex flex-col items-center" style={{ perspective: "900px" }}>
            <div className="size-16 rounded-[16px] border border-black/[0.085] bg-[#e9ebef]/90 p-[4px] dark:border-white/[0.085] dark:bg-[#0c0c0f]">
              <motion.div
                variants={{
                  rest: { y: 0, z: 0, rotateX: 0, scale: 1, transition: BOUNCE_RETURN_SPRING },
                  hover: { y: -13, z: 34, rotateX: -16, scale: 1.06, transition: POPUP_3D_SPRING },
                }}
                style={{ transformStyle: "preserve-3d" }}
                className="flex size-full items-center justify-center rounded-[12px] border border-black/[0.08] bg-surface dark:border-white/[0.11] dark:bg-[#1c1c21]"
              >
                {tech.name}
              </motion.div>
            </div>
            <motion.div
              variants={{ rest: { opacity: 0, y: -4 }, hover: { opacity: 1, y: 0 } }}
              className="pointer-events-none absolute top-[calc(100%+10px)] rounded-full bg-foreground px-2.5 py-1 text-[11px] font-medium text-background"
            >
              {tech.name} {tech.version}
            </motion.div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}`,
    usageCode: `import { CoreStack } from "@/components/fade-ui/core-stack/core-stack";

export function StackSection() {
  return (
    <CoreStack
      eyebrow="Core stack"
      heading="Built on modern"
      headingMuted="primitives."
      soundEnabled
    />
  );
}`,
    props: [
      { name: "items", type: "CoreStackItem[]", defaultValue: "DEFAULT_CORE_STACK", description: "Technologies displayed in the 3D double-bordered pedestals." },
      { name: "eyebrow", type: "string", defaultValue: '"Core stack"', description: "Minimal metadata label above the section heading." },
      { name: "heading", type: "string", defaultValue: '"Built on modern"', description: "Primary medium-weight heading text." },
      { name: "showHeader", type: "boolean", defaultValue: "true", description: "Show or hide the header block for compact embeds." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Triggers tactile micro-tick audio on hover." },
      { name: "compact", type: "boolean", defaultValue: "false", description: "Scales down pedestal dimensions for tight cards." },
    ],
  },
  "confetti-button": {
    code: `"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";

export function ConfettiButton({ label = "Launch Project", successLabel = "Launched" }) {
  const [triggered, setTriggered] = useState(false);

  return (
    <button
      type="button"
      onClick={() => {
        if (triggered) return;
        setTriggered(true);
        setTimeout(() => setTriggered(false), 1700);
      }}
      className="tactile-btn tactile-btn-primary h-[42px] px-5 text-[13px]"
    >
      <AnimatePresence mode="wait" initial={false}>
        {triggered ? (
          <motion.span key="done" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="inline-flex items-center gap-2">
            <Check className="size-3.5" />
            <span>{successLabel}</span>
          </motion.span>
        ) : (
          <motion.span key="idle" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="inline-flex items-center gap-2">
            <span>{label}</span>
            <ArrowRight className="size-3.5" />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}`,
    usageCode: `import { ConfettiButton } from "@/components/fade-ui/confetti-button/confetti-button";

export function LaunchCta() {
  return (
    <ConfettiButton
      label="Launch Project"
      successLabel="Launched"
      onTrigger={() => console.log("Launched")}
    />
  );
}`,
    props: [
      { name: "label", type: "string", defaultValue: '"Launch Project"', description: "Resting button text before click." },
      { name: "successLabel", type: "string", defaultValue: '"Launched"', description: "Confirmation text shown during burst cooldown." },
      { name: "variant", type: '"primary" | "secondary"', defaultValue: '"primary"', description: "Keycap surface variant." },
      { name: "accent", type: "string", defaultValue: "undefined", description: "Optional custom hex color for button & burst." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile confirmation SFX on trigger." },
      { name: "onTrigger", type: "() => void", defaultValue: "undefined", description: "Callback fired when the button is triggered." },
    ],
  },
  "stack-carousel": {
    code: `"use client";

import { StackCarousel } from "@/components/fade-ui/stack-carousel/stack-carousel";

// Full swipeable 3D card stack with spring drag-throw physics,
// bespoke architectural SVG cards, and synchronized expandable inspector.
export { StackCarousel };`,
    usageCode: `import { StackCarousel } from "@/components/fade-ui/stack-carousel/stack-carousel";

export function ShowcaseDeck() {
  return <StackCarousel soundEnabled />;
}`,
    props: [
      { name: "items", type: "StackCarouselCardData[]", defaultValue: "DEFAULT_CAROUSEL_CARDS", description: "Custom array of cards with artwork, title, metric, and location." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays subtle morph audio when swiping or cycling cards." },
      { name: "compact", type: "boolean", defaultValue: "false", description: "Renders deck-only compact preview for tight bento tiles." },
      { name: "className", type: "string", defaultValue: '""', description: "Optional wrapper classes." },
    ],
  },
  "notch-island": {
    code: `"use client";

import { NotchIsland } from "@/components/fade-ui/notch-island/notch-island";

// MacBook-style notch: elastic hover expand, live clock, morphing live activities.
export { NotchIsland };`,
    usageCode: `import { NotchIsland } from "@/components/fade-ui/notch-island/notch-island";

export function Hero() {
  return (
    <div className="relative h-screen">
      <NotchIsland
        name="Ada Lovelace"
        role="Engineer · London"
        avatar="/me.jpg"
        marquee="Portfolio · Ada Lovelace"
        timeZone="Europe/London"
        timeZoneLabel="GMT"
        actions={[{ label: "GitHub", href: "https://github.com/ada" }]}
      />
    </div>
  );
}`,
    props: [
      { name: "name / role / bio", type: "string", defaultValue: "sample profile", description: "Profile content shown in the expanded notch." },
      { name: "avatar", type: "string", defaultValue: "sample portrait", description: "Image URL for the avatar." },
      { name: "status", type: "string", defaultValue: '"Live"', description: "Shimmering status label." },
      { name: "marquee", type: "string", defaultValue: '"Fade UI · Components, workflows & blocks"', description: "Text scrolling in the closed notch." },
      { name: "timeZone / timeZoneLabel", type: "string", defaultValue: '"Asia/Kolkata" / "IST"', description: "IANA time zone for the live clock and its label." },
      { name: "actions", type: "NotchIslandAction[]", defaultValue: "Workflows, Library, Blocks", description: "Buttons in the expanded notch: label, icon, href, onClick, primary." },
      { name: "activity", type: "NotchIslandActivity | null", defaultValue: "null", description: "Morphs the notch into a live activity; set to null to dismiss." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays subtle Web Audio feedback." },
      { name: "className", type: "string", defaultValue: "undefined", description: "Classes for the positioning layer, e.g. \"fixed z-50\"." },
    ],
  },
  "macos-dock": {
    code: `"use client";

import { MacosDock } from "@/components/fade-ui/macos-dock/macos-dock";

// Frosted glass dock with spring cursor magnification and hover tooltips.
export { MacosDock };`,
    usageCode: `import { MacosDock } from "@/components/fade-ui/macos-dock/macos-dock";

export function AppDock() {
  return (
    <div className="fixed inset-x-0 bottom-3 flex justify-center">
      <MacosDock
        items={[
          { id: "github", label: "GitHub", icon: "/icons/github.png", href: "https://github.com", active: true },
          { id: "mail", label: "Mail", icon: "/icons/mail.png", onClick: () => console.log("mail") },
        ]}
      />
    </div>
  );
}`,
    props: [
      { name: "items", type: "MacosDockItem[]", defaultValue: "sample apps", description: "Dock entries: id, label, icon (URL or node), href, onClick, active, dividerBefore." },
      { name: "size", type: "number", defaultValue: "52", description: "Resting icon size in pixels." },
      { name: "magnification", type: "boolean", defaultValue: "true", description: "Icons grow and lift as the cursor approaches." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a subtle tick on hover and a soft tap on click." },
      { name: "className", type: "string", defaultValue: "undefined", description: "Optional classes for the dock shell." },
    ],
  },
  "ios-siri": {
    code: `"use client";

import { IosSiri } from "@/components/fade-ui/ios-siri/ios-siri";

// iPhone frame with an Apple Intelligence Siri animation on a canvas.
export { IosSiri };`,
    usageCode: `import { IosSiri } from "@/components/fade-ui/ios-siri/ios-siri";

export function Demo() {
  return (
    <IosSiri
      mode="answer"
      question="what can you build with Fade UI?"
      answer={"# Fade UI\\n\\nComponents, workflows and blocks you own."}
    />
  );
}`,
    props: [
      { name: "controls", type: "boolean", defaultValue: "false", description: "Shows a settings panel with the card type, text and a Hey Siri microphone switch." },
      { name: "onAsk", type: "(question, mode) => string | void | Promise<string | void>", defaultValue: "undefined", description: "Called when a question is asked. Return text to show it as the answer, e.g. from your own AI API." },
      { name: "mode", type: '"answer" | "messages" | "weather"', defaultValue: '"answer"', description: "Which card the Dynamic Island morphs into." },
      { name: "question", type: "string", defaultValue: "per mode", description: "Text typed after Hey Siri." },
      { name: "answer", type: "string", defaultValue: "Fade UI intro", description: "Answer card text. Supports # headings and **bold**." },
      { name: "wallpaper", type: "string", defaultValue: "sample wallpaper", description: "Image URL for the phone wallpaper." },
      { name: "speed", type: "number", defaultValue: "1", description: "Playback speed of the 10 second loop." },
      { name: "width", type: "number", defaultValue: "280", description: "Device width in pixels." },
      { name: "showQuestion", type: "boolean", defaultValue: "true", description: "Shows the typed question above the phone." },
      { name: "className", type: "string", defaultValue: "undefined", description: "Optional classes for the root." },
    ],
  },
  "revenue-mrr-dashboard-block": {
    code: `"use client";

import RevenueMrrDashboardBlock from "@/components/fade-ui/revenue-mrr-dashboard-block/revenue-mrr-dashboard-block";

// Full-bleed revenue dashboard: KPIs, MRR chart, plan mix, live subscription activity, payouts.
export { RevenueMrrDashboardBlock };`,
    usageCode: `import RevenueMrrDashboardBlock from "@/components/fade-ui/revenue-mrr-dashboard-block/revenue-mrr-dashboard-block";

export default function RevenuePage() {
  return (
    <div className="h-screen">
      <RevenueMrrDashboardBlock accent="#2563eb" />
    </div>
  );
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the MRR chart and highlights." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays subtle feedback on filters, hover and live events." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Enables chart scrubbing, live events and dismissing rows." },
      { name: "compact", type: "boolean", defaultValue: "false", description: "Smaller layout for thumbnails and cards, with live updates off." },
      { name: "className", type: "string", defaultValue: "undefined", description: "Optional classes for the root container." },
    ],
  },
  "tag-input": {
    code: `"use client";

import { TagInput } from "@/components/fade-ui/tag-input/tag-input";

// Recessed double-bordered tag composer with spring popLayout chips,
// Enter / comma commit, Backspace removal, and tabular limit counter.
export { TagInput };`,
    usageCode: `import { TagInput } from "@/components/fade-ui/tag-input/tag-input";

export function StackTags() {
  return (
    <TagInput
      initialTags={["React 19", "Motion", "Tailwind v4"]}
      maxTags={8}
      onTagsChange={(tags) => console.log(tags)}
    />
  );
}`,
    props: [
      { name: "initialTags", type: "string[]", defaultValue: '["React 19", "Motion", "Tailwind v4"]', description: "Initial tags populated in the composer." },
      { name: "placeholder", type: "string", defaultValue: '"Add tag..."', description: "Placeholder text shown when empty." },
      { name: "maxTags", type: "number", defaultValue: "8", description: "Maximum number of tags allowed." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays micro-tick audio on tag add or remove." },
      { name: "onTagsChange", type: "(tags: string[]) => void", defaultValue: "undefined", description: "Fired whenever tags are added or removed." },
    ],
  },
  "event-scheduler": {
    code: `"use client";

import { EventScheduler } from "@/components/fade-ui/event-scheduler/event-scheduler";

// Interactive Month & Agenda calendar with day indicators,
// inline spring event creation modal, deletion, and CSV export.
export { EventScheduler };`,
    usageCode: `import { EventScheduler } from "@/components/fade-ui/event-scheduler/event-scheduler";

export function TeamCalendar() {
  return <EventScheduler soundEnabled />;
}`,
    props: [
      { name: "initialEvents", type: "SchedulerEvent[]", defaultValue: "buildDefaultEvents()", description: "Initial scheduled events rendered on the calendar." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays subtle Web Audio clicks on navigation and saves." },
      { name: "compact", type: "boolean", defaultValue: "false", description: "Compact mini calendar preview mode." },
      { name: "className", type: "string", defaultValue: '""', description: "Optional container class names." },
    ],
  },
  "dynamic-checkout": {
    code: `"use client";

import { DynamicCheckout } from "@/components/fade-ui/dynamic-checkout/dynamic-checkout";

// 4-step morphing checkout flow with directional blur-slide transitions
// and an interactive 3D flipping payment card on CVV focus.
export { DynamicCheckout };`,
    usageCode: `import { DynamicCheckout } from "@/components/fade-ui/dynamic-checkout/dynamic-checkout";

export function ProCheckout() {
  return (
    <DynamicCheckout
      productName="Fade UI Pro License"
      amount="$149.00"
      soundEnabled
    />
  );
}`,
    props: [
      { name: "productName", type: "string", defaultValue: '"Fade UI Pro License"', description: "Line item displayed in the review summary." },
      { name: "amount", type: "string", defaultValue: '"$149.00"', description: "Formatted price shown on review and pay CTA." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile audio across step transitions and card flip." },
      { name: "compact", type: "boolean", defaultValue: "false", description: "Compact preview card mode for registry tiles." },
    ],
  },
  "smart-code-diff": {
    code: `"use client";

import { SmartCodeDiff } from "@/components/fade-ui/smart-code-diff/smart-code-diff";

// Adaptive Light & Dark split/unified code diff inspector
// with file tabs, copy action, and sliding spring terminal drawer.
export { SmartCodeDiff };`,
    usageCode: `import { SmartCodeDiff } from "@/components/fade-ui/smart-code-diff/smart-code-diff";

export function DiffWorkbench() {
  return <SmartCodeDiff soundEnabled />;
}`,
    props: [
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile tick and verification audio cues." },
      { name: "compact", type: "boolean", defaultValue: "false", description: "Compact diff preview for catalog tiles." },
      { name: "className", type: "string", defaultValue: '""', description: "Optional wrapper class names." },
    ],
  },
  "signature-pad": {
    code: `"use client";

import { SignaturePad } from "@/components/fade-ui/signature-pad/signature-pad";

// Pressure-reactive HiDPI canvas signature pad with pixel-dust evaporation,
// floating confirm dock, verification overlay, and PNG download.
export { SignaturePad };`,
    usageCode: `import { SignaturePad } from "@/components/fade-ui/signature-pad/signature-pad";

export function ContractSign() {
  return (
    <SignaturePad
      height={230}
      onSave={(dataUrl) => console.log("Signed PNG:", dataUrl.slice(0, 32))}
    />
  );
}`,
    props: [
      { name: "height", type: "number", defaultValue: "230", description: "Drawing surface height in CSS pixels." },
      { name: "onSave", type: "(dataUrl: string) => void", defaultValue: "undefined", description: "Callback receiving the base64 PNG signature on confirm." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays subtle audio cues on clear, confirm, and export." },
      { name: "compact", type: "boolean", defaultValue: "false", description: "Compact signature surface for grid thumbnails." },
    ],
  },
  "apple-notifications": {
    code: `"use client";

import { AppleNotificationStack } from "@/components/fade-ui/apple-notifications/apple-notifications";

export { AppleNotificationStack };`,
    usageCode: `import { AppleNotificationStack } from "@/components/fade-ui/apple-notifications/apple-notifications";

export function LockScreenDemo() {
  return <AppleNotificationStack soundEnabled />;
}`,
    props: [
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays subtle micro-acoustics on swipe, stack fan-out, and live pings.",
      },
      {
        name: "className",
        type: "string",
        defaultValue: '""',
        description: "Optional Tailwind classes merged onto the outer lock-screen container.",
      },
    ],
  },
  "kanban-board": {
    code: `"use client";

import KanbanBoard from "@/components/fade-ui/kanban-board/kanban-board";

export default KanbanBoard;`,
    usageCode: `import KanbanBoard from "@/components/fade-ui/kanban-board/kanban-board";

export function SprintBoard() {
  return (
    <KanbanBoard
      onTaskAdd={(colId, task) => console.log("Added to", colId, task)}
    />
  );
}`,
    props: [
      {
        name: "initialData",
        type: "Column[]",
        defaultValue: "INITIAL_COLUMNS",
        description: "Initial Kanban columns and task items.",
      },
      {
        name: "onTaskAdd",
        type: "(columnId: string, task: Task) => void",
        defaultValue: "undefined",
        description: "Callback invoked when a new task is created in a column.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays subtle audio cues when creating, moving, or removing tasks.",
      },
    ],
  },
  "dynamic-island": {
    code: `"use client";

import DynamicIsland from "@/components/fade-ui/dynamic-island/dynamic-island";

export default DynamicIsland;`,
    usageCode: `import DynamicIsland from "@/components/fade-ui/dynamic-island/dynamic-island";

export function IslandShowcase() {
  return <DynamicIsland defaultState="music" />;
}`,
    props: [
      {
        name: "defaultState",
        type: '"idle" | "airdrop" | "timer" | "ring" | "silent" | "call" | "calling" | "record" | "music" | "airdrop-mini" | "find-my" | "navigation"',
        defaultValue: '"idle"',
        description: "Initial live activity displayed inside the Dynamic Island.",
      },
      {
        name: "className",
        type: "string",
        defaultValue: '""',
        description: "Optional Tailwind classes merged onto the root container.",
      },
    ],
  },
  "gravity-toast-stack": {
    code: `"use client";

import GravityToastStack from "@/components/fade-ui/gravity-toast-stack/gravity-toast-stack";

export default GravityToastStack;`,
    usageCode: `import GravityToastStack from "@/components/fade-ui/gravity-toast-stack/gravity-toast-stack";

export function AlertsDemo() {
  return <GravityToastStack soundEnabled />;
}`,
    props: [
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays subtle micro-acoustics when triggering or dismissing toasts.",
      },
      {
        name: "className",
        type: "string",
        defaultValue: '""',
        description: "Optional Tailwind classes merged onto the wrapper.",
      },
    ],
  },
  "file-tree": {
    code: `"use client";

import InteractiveFileTree from "@/components/fade-ui/file-tree/file-tree";

export default InteractiveFileTree;`,
    usageCode: `import InteractiveFileTree from "@/components/fade-ui/file-tree/file-tree";

export function ProjectExplorer() {
  return <InteractiveFileTree soundEnabled />;
}`,
    props: [
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays tactile ticks on folder toggle, keyboard nav, and path copy.",
      },
      {
        name: "className",
        type: "string",
        defaultValue: '""',
        description: "Optional Tailwind classes merged onto the container.",
      },
    ],
  },
  "comment-thread": {
    code: `"use client";

import CommentThread from "@/components/fade-ui/comment-thread/comment-thread";

export default CommentThread;`,
    usageCode: `import CommentThread from "@/components/fade-ui/comment-thread/comment-thread";

export function FeedbackPanel() {
  return <CommentThread soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Optional accent hex tint applied to the primary Post button.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays subtle micro-acoustics on likes, replies, and posting.",
      },
    ],
  },
  "pocket-wallet": {
    code: `"use client";

import PocketWallet from "@/components/fade-ui/pocket-wallet/pocket-wallet";

export default PocketWallet;`,
    usageCode: `import PocketWallet from "@/components/fade-ui/pocket-wallet/pocket-wallet";

export function WalletShowcase() {
  return <PocketWallet soundEnabled />;
}`,
    props: [
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays tactile ticks when selecting individual cards from the pocket.",
      },
      {
        name: "className",
        type: "string",
        defaultValue: '""',
        description: "Optional Tailwind classes merged onto the wrapper.",
      },
    ],
  },
  "mechanical-keyboard": {
    code: `"use client";

import MechanicalKeyboard from "@/components/fade-ui/mechanical-keyboard/mechanical-keyboard";

export default MechanicalKeyboard;`,
    usageCode: `import MechanicalKeyboard from "@/components/fade-ui/mechanical-keyboard/mechanical-keyboard";

export function KeyboardDemo() {
  return <MechanicalKeyboard soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Accent color applied to the Return keycap.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Synthesizes realistic Web Audio PBT switch acoustics per keystroke.",
      },
    ],
  },
  "agent-run-pipeline": {
    code: `"use client";

import AgentRunPipeline from "@/components/fade-ui/agent-run-pipeline/agent-run-pipeline";

export default AgentRunPipeline;`,
    usageCode: `import AgentRunPipeline from "@/components/fade-ui/agent-run-pipeline/agent-run-pipeline";

export function WorkflowDemo() {
  return <AgentRunPipeline soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Semantic accent color for active Bézier signal beams, running shimmer, and Approve CTA.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Enables subtle Web Audio micro-acoustics on stage transitions, approval, and fallback events.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a zero-timer static snapshot suitable for lightweight catalog cards.",
      },
    ],
  },
  "agent-branch-timeline": {
    code: `"use client";

import AgentBranchTimeline from "@/components/fade-ui/agent-branch-timeline/agent-branch-timeline";

export default AgentBranchTimeline;`,
    usageCode: `import AgentBranchTimeline from "@/components/fade-ui/agent-branch-timeline/agent-branch-timeline";

export function AgentTimelineDemo() {
  return <AgentBranchTimeline soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Primary orchestrator trunk & head node accent color.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays subtle tactile audio ticks on step progression and checkpoint inspection.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a zero-timer static snapshot with a showcase popover for catalog tiles.",
      },
    ],
  },
  "agent-waterfall-trace": {
    code: `"use client";

import AgentWaterfallTrace from "@/components/fade-ui/agent-waterfall-trace/agent-waterfall-trace";

export default AgentWaterfallTrace;`,
    usageCode: `import AgentWaterfallTrace from "@/components/fade-ui/agent-waterfall-trace/agent-waterfall-trace";

export function WaterfallDemo() {
  return <AgentWaterfallTrace soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Accent color for critical-path handoff pulses.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays crisp Web Audio feedback on assembly, dissolve, and bottleneck threshold shifts.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a zero-timer static snapshot for catalog cards.",
      },
    ],
  },
  "agent-state-loop": {
    code: `"use client";

import AgentStateLoop from "@/components/fade-ui/agent-state-loop/agent-state-loop";

export default AgentStateLoop;`,
    usageCode: `import AgentStateLoop from "@/components/fade-ui/agent-state-loop/agent-state-loop";

export function AgentLoopDemo() {
  return <AgentStateLoop soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Primary state circuit accent color.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays subtle audio feedback on state transitions, healing retries, and completion.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a zero-timer static snapshot suitable for catalog cards.",
      },
    ],
  },
  "agent-context-router": {
    code: `"use client";

import AgentContextRouter from "@/components/fade-ui/agent-context-router/agent-context-router";

export default AgentContextRouter;`,
    usageCode: `import AgentContextRouter from "@/components/fade-ui/agent-context-router/agent-context-router";

export function ContextRouterDemo() {
  return <AgentContextRouter soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Accent color for the central token budget ring and synthesis beam.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays crisp Web Audio ticks on source toggles, mist dissolve, and grounded completion.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a static snapshot suitable for lightweight catalog tiles.",
      },
    ],
  },
  "agent-model-arena": {
    code: `"use client";

import AgentModelArena from "@/components/fade-ui/agent-model-arena/agent-model-arena";

export default AgentModelArena;`,
    usageCode: `import AgentModelArena from "@/components/fade-ui/agent-model-arena/agent-model-arena";

export function ModelArenaDemo() {
  return <AgentModelArena soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#3186FF"',
        description: "Fallback accent for monochrome candidate routes and dispatch beacon.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Enables subtle audio ticks on candidate switching and patch approval.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a zero-timer static snapshot suitable for catalog cards.",
      },
    ],
  },
  "agent-approval-gate": {
    code: `"use client";

import AgentApprovalGate from "@/components/fade-ui/agent-approval-gate/agent-approval-gate";

export function ProductionGate() {
  return <AgentApprovalGate accent="#2563eb" />;
}`,
    usageCode: `import { AgentApprovalGate } from "@/components/fade-ui/agent-approval-gate/agent-approval-gate";

export function Example() {
  return <AgentApprovalGate accent="#2563eb" soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Primary telemetry accent color during pre-flight scanning.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Enables synthesized mechanical detents on gate passes, arming, and abort.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a settled preview snapshot suitable for catalog tiles.",
      },
    ],
  },
  "agent-memory-graph": {
    code: `"use client";

import AgentMemoryGraph from "@/components/fade-ui/agent-memory-graph/agent-memory-graph";

export function SemanticRecall() {
  return <AgentMemoryGraph accent="#2563eb" />;
}`,
    usageCode: `import { AgentMemoryGraph } from "@/components/fade-ui/agent-memory-graph/agent-memory-graph";

export function Example() {
  return <AgentMemoryGraph accent="#2563eb" soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Primary accent color for the recall core and query link.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays subtle acoustics on threshold pruning and memory inspection.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a static snapshot suitable for catalog previews.",
      },
    ],
  },
  "milestone-task-card": {
    code: `"use client";

import MilestoneTaskCard from "@/components/fade-ui/milestone-task-card/milestone-task-card";

export function SprintMilestone() {
  return <MilestoneTaskCard />;
}`,
    usageCode: `import { MilestoneTaskCard } from "@/components/fade-ui/milestone-task-card/milestone-task-card";

export function Example() {
  return <MilestoneTaskCard soundEnabled />;
}`,
    props: [
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays subtle tactile clicks on task toggles, dropdown cycles, and milestone completion.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a non-interactive snapshot suitable for catalog cards.",
      },
    ],
  },
  "editorial-bento-block": {
    code: `"use client";

import EditorialBentoBlock from "@/components/fade-ui/editorial-bento-block/editorial-bento-block";

export function FeaturesSection() {
  return <EditorialBentoBlock accent="#2563eb" />;
}`,
    usageCode: `import { EditorialBentoBlock } from "@/components/fade-ui/editorial-bento-block/editorial-bento-block";

export function LandingSection() {
  return <EditorialBentoBlock accent="#2563eb" soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Accent color for active latency bars and runtime guardrail toggles.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays subtle clicks on region switches, toggles, and CLI copy.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a static snapshot suitable for catalog cards.",
      },
    ],
  },
  "ai-chatbot-block": {
    code: `"use client";

import AiChatbotBlock from "@/components/fade-ui/ai-chatbot-block/ai-chatbot-block";

export function AiWorkspaceView() {
  return <AiChatbotBlock accent="#2563eb" />;
}`,
    usageCode: `import AiChatbotBlock from "@/components/fade-ui/ai-chatbot-block/ai-chatbot-block";

export function Example() {
  return <AiChatbotBlock accent="#2563eb" soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Accent color used for active reasoning pulses, token progress, and highlights.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Enables subtle tactile clicks on sending messages, switching models, and copying snippets.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a clean static snapshot suitable for catalog previews.",
      },
    ],
  },
  "ai-chat-ui": {
    code: `"use client";

import AiChatUi from "@/components/fade-ui/ai-chat-ui/ai-chat-ui";

export function ChatPage() {
  return <AiChatUi accent="#2563eb" />;
}`,
    usageCode: `import AiChatUi from "@/components/fade-ui/ai-chat-ui/ai-chat-ui";

export function Example() {
  return <AiChatUi accent="#2563eb" soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Accent color for active reasoning dither pulse and focus highlights.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Enables subtle Web Audio ticks for sending, switching models, and clearing chat.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a clean static snapshot suitable for catalog tiles.",
      },
    ],
  },
  "task-manager-block": {
    code: `"use client";

import TaskManagerBlock from "@/components/fade-ui/task-manager-block/task-manager-block";

export function SprintWorkspace() {
  return <TaskManagerBlock accent="#2563eb" />;
}`,
    usageCode: `import TaskManagerBlock from "@/components/fade-ui/task-manager-block/task-manager-block";

export function Example() {
  return <TaskManagerBlock accent="#2563eb" soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Accent color used for the sprint completion ring, drag insertion indicator, and subtask bars.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays subtle Web Audio feedback on drag-drop, completion toggles, and Fade pixel-dispersion deletes.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a clean static board snapshot for catalog cards.",
      },
    ],
  },
  "analytics-overview-block": {
    code: `"use client";

import AnalyticsOverviewBlock from "@/components/fade-ui/analytics-overview-block/analytics-overview-block";

export function ExecutiveTelemetry() {
  return <AnalyticsOverviewBlock accent="#2563eb" />;
}`,
    usageCode: `import AnalyticsOverviewBlock from "@/components/fade-ui/analytics-overview-block/analytics-overview-block";

export function Example() {
  return <AnalyticsOverviewBlock accent="#2563eb" soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Accent color for the spline curve, area fill gradient, active KPI hairline, and attribution bars.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays subtle Web Audio ticks on timeframe switches, crosshair scrub points, CSV export, and event dispersion.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a clean static telemetry snapshot for catalog tiles.",
      },
    ],
  },
  "onboarding-flow-block": {
    code: `"use client";

import OnboardingFlowBlock from "@/components/fade-ui/onboarding-flow-block/onboarding-flow-block";

export function WorkspaceSetup() {
  return <OnboardingFlowBlock accent="#2563eb" />;
}`,
    usageCode: `import OnboardingFlowBlock from "@/components/fade-ui/onboarding-flow-block/onboarding-flow-block";

export function Example() {
  return <OnboardingFlowBlock accent="#2563eb" soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Initial brand accent color for the progress beam, readiness meter, and live workspace preview.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays subtle Web Audio feedback on step transitions, stack toggles, invites, and provisioning completion.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a clean static snapshot suitable for catalog preview tiles.",
      },
    ],
  },
  "billing-console-block": {
    code: `"use client";

import BillingConsoleBlock from "@/components/fade-ui/billing-console-block/billing-console-block";

export function BillingAccessConsole() {
  return <BillingConsoleBlock accent="#2563eb" />;
}`,
    usageCode: `import BillingConsoleBlock from "@/components/fade-ui/billing-console-block/billing-console-block";

export function Example() {
  return <BillingConsoleBlock accent="#2563eb" soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Accent color used for plan selection aura, primary API usage meter, and key mint actions.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays subtle Web Audio cues on seat stepper clicks, key creation/revocation, and invoice settlement.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a clean static console snapshot for catalog cards.",
      },
    ],
  },
  "inbox-workspace-block": {
    code: `"use client";

import InboxWorkspaceBlock from "@/components/fade-ui/inbox-workspace-block/inbox-workspace-block";

export function TeamInbox() {
  return <InboxWorkspaceBlock accent="#2563eb" />;
}`,
    usageCode: `import InboxWorkspaceBlock from "@/components/fade-ui/inbox-workspace-block/inbox-workspace-block";

export function Example() {
  return <InboxWorkspaceBlock accent="#2563eb" soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Accent color for unread indicators, triage progress segments, and send controls.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays subtle Web Audio cues on thread selection, snooze, replies, and Fade dispersion archive.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a clean static inbox snapshot for catalog tiles.",
      },
    ],
  },
  "calendar-schedule-block": {
    code: `"use client";

import CalendarScheduleBlock from "@/components/fade-ui/calendar-schedule-block/calendar-schedule-block";

export function TeamCalendar() {
  return <CalendarScheduleBlock accent="#2563eb" />;
}`,
    usageCode: `import CalendarScheduleBlock from "@/components/fade-ui/calendar-schedule-block/calendar-schedule-block";

export function Example() {
  return <CalendarScheduleBlock accent="#2563eb" soundEnabled />;
}`,
    props: [
      {
        name: "accent",
        type: "string",
        defaultValue: '"#2563eb"',
        description: "Primary accent hue for today highlights, active mini-day pill, and default top dither aura.",
      },
      {
        name: "soundEnabled",
        type: "boolean",
        defaultValue: "true",
        description: "Plays subtle Web Audio cues on view switch, 1-click task slotting, rescheduling, and Fade dispersion cancel.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "When false, renders a clean static schedule snapshot for library catalog tiles.",
      },
    ],
  },
  "ai-prompt-lens": {
    code: `"use client";

import AiPromptLens from "@/components/fade-ui/ai-prompt-lens/ai-prompt-lens";

export function AiFeatureVisual() {
  return <AiPromptLens accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import AiPromptLens from "@/components/fade-ui/ai-prompt-lens/ai-prompt-lens";

export function FeatureCard() {
  return <AiPromptLens accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to the send detent." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a tactile tick when switching models." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Enables interactive model selection." },
    ],
  },
  "inline-mention-card": {
    code: `"use client";

import InlineMentionCard from "@/components/fade-ui/inline-mention-card/inline-mention-card";

export function InlineFeatureVisual() {
  return <InlineMentionCard accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import InlineMentionCard from "@/components/fade-ui/inline-mention-card/inline-mention-card";

export function FeatureCard() {
  return <InlineMentionCard accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the primary action pill and inline highlight." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays subtle audio when toggling schedule confirmation." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking the toolbar to toggle scheduled state." },
    ],
  },
  "invoice-sheet-stack": {
    code: `"use client";

import InvoiceSheetStack from "@/components/fade-ui/invoice-sheet-stack/invoice-sheet-stack";

export function BillingFeatureVisual() {
  return <InvoiceSheetStack accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import InvoiceSheetStack from "@/components/fade-ui/invoice-sheet-stack/invoice-sheet-stack";

export function FeatureCard() {
  return <InvoiceSheetStack accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the status dot and drawn signature ink." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays confirmation audio when signing the invoice." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking the signature well to animate approval." },
    ],
  },
  "kanban-drop-vignette": {
    code: `"use client";

import KanbanDropVignette from "@/components/fade-ui/kanban-drop-vignette/kanban-drop-vignette";

export function TasksFeatureVisual() {
  return <KanbanDropVignette accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import KanbanDropVignette from "@/components/fade-ui/kanban-drop-vignette/kanban-drop-vignette";

export function FeatureCard() {
  return <KanbanDropVignette accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the dotted drop target and avatar badge." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a soft tap sound when snapping the card across columns." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking to spring-snap the tilted card into Ready for Review." },
    ],
  },
  "voice-waveform-card": {
    code: `"use client";

import VoiceWaveformCard from "@/components/fade-ui/voice-waveform-card/voice-waveform-card";

export function VoiceFeatureVisual() {
  return <VoiceWaveformCard accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import VoiceWaveformCard from "@/components/fade-ui/voice-waveform-card/voice-waveform-card";

export function FeatureCard() {
  return <VoiceWaveformCard accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the play detent and played waveform bars." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a tactile tick when toggling playback, seeking, or switching speed." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Enables ambient waveform progression and click-to-seek." },
    ],
  },
  "usage-flow-bridge": {
    code: `"use client";

import UsageFlowBridge from "@/components/fade-ui/usage-flow-bridge/usage-flow-bridge";

export function FlowFeatureVisual() {
  return <UsageFlowBridge accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import UsageFlowBridge from "@/components/fade-ui/usage-flow-bridge/usage-flow-bridge";

export function FeatureCard() {
  return <UsageFlowBridge accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to the active SVG rail filament and hub icon." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a soft tick when selecting a provider source card." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Enables ambient rail cycling and hover/click provider focus." },
    ],
  },
  "webhook-retry-card": {
    code: `"use client";

import WebhookRetryCard from "@/components/fade-ui/webhook-retry-card/webhook-retry-card";

export function WebhookFeatureVisual() {
  return <WebhookRetryCard accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import WebhookRetryCard from "@/components/fade-ui/webhook-retry-card/webhook-retry-card";

export function FeatureCard() {
  return <WebhookRetryCard accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to the active retry dot." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a tactile tick or confirmation sound when inspecting attempts." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Enables ambient retry replay and hover/click attempt selection." },
    ],
  },
  "calendar-invite-card": {
    code: `"use client";

import CalendarInviteCard from "@/components/fade-ui/calendar-invite-card/calendar-invite-card";

export function InviteFeatureVisual() {
  return <CalendarInviteCard accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import CalendarInviteCard from "@/components/fade-ui/calendar-invite-card/calendar-invite-card";

export function FeatureCard() {
  return <CalendarInviteCard accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the video icon and active Going RSVP label." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays subtle audio when switching RSVP responses." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Enables ambient RSVP switching and click selection." },
    ],
  },
  "search-index-tilt": {
    code: `"use client";

import SearchIndexTilt from "@/components/fade-ui/search-index-tilt/search-index-tilt";

export function SearchFeatureVisual() {
  return <SearchIndexTilt accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import SearchIndexTilt from "@/components/fade-ui/search-index-tilt/search-index-tilt";

export function FeatureCard() {
  return <SearchIndexTilt accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the active result border and relevance score." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a soft tick when focusing a search result." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Enables ambient focus sweep and hover/click row lerp." },
    ],
  },
  "memory-context-tilt": {
    code: `"use client";

import MemoryContextTilt from "@/components/fade-ui/memory-context-tilt/memory-context-tilt";

export function MemoryFeatureVisual() {
  return <MemoryContextTilt accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import MemoryContextTilt from "@/components/fade-ui/memory-context-tilt/memory-context-tilt";

export function FeatureCard() {
  return <MemoryContextTilt accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to the header icon and token budget bar." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a subtle tick when focusing a remembered context item." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Enables ambient memory recall and hover/click row focus." },
    ],
  },
  "token-diff-tooltip": {
    code: `"use client";

import TokenDiffTooltip from "@/components/fade-ui/token-diff-tooltip/token-diff-tooltip";

export function SpecFeatureVisual() {
  return <TokenDiffTooltip accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import TokenDiffTooltip from "@/components/fade-ui/token-diff-tooltip/token-diff-tooltip";

export function FeatureCard() {
  return <TokenDiffTooltip accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the primary glossy gradient inline highlight." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a tactile tick when focusing a highlighted token." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Enables ambient tooltip cycling and hover/click token inspection." },
    ],
  },
  "shortcut-command-dock": {
    code: `"use client";

import ShortcutCommandDock from "@/components/fade-ui/shortcut-command-dock/shortcut-command-dock";

export function ShortcutFeatureVisual() {
  return <ShortcutCommandDock accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import ShortcutCommandDock from "@/components/fade-ui/shortcut-command-dock/shortcut-command-dock";

export function FeatureCard() {
  return <ShortcutCommandDock accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the active keycap LED dot and glossy command pill." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a soft mechanical tap when pressing any keycap." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Enables ambient keycap press sequence and click/hover presses." },
    ],
  },
  "notification-dismiss-card": {
    code: `"use client";

import NotificationDismissCard from "@/components/fade-ui/notification-dismiss-card/notification-dismiss-card";

export function AlertsFeatureVisual() {
  return <NotificationDismissCard accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import NotificationDismissCard from "@/components/fade-ui/notification-dismiss-card/notification-dismiss-card";

export function FeatureCard() {
  return <NotificationDismissCard accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent tint used for pixel dispersion particles." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "When true, dissolves dismissed alerts with HiDPI pixel dispersion; when false, uses smooth slide exit." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays subtle morph/tick audio on dismiss and restore." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Enables click-to-dismiss and restore actions." },
    ],
  },
  "api-rate-shield": {
    code: `"use client";

import ApiRateShield from "@/components/fade-ui/api-rate-shield/api-rate-shield";

export function RateLimitFeatureVisual() {
  return <ApiRateShield accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import ApiRateShield from "@/components/fade-ui/api-rate-shield/api-rate-shield";

export function FeatureCard() {
  return <ApiRateShield accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the shield icon, normal traffic bars, and status pill." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a tactile tick when switching between Normal, Burst, and Limit modes." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking the bottom mode switcher to animate the histogram." },
    ],
  },
  "mobile-compose-sheet": {
    code: `"use client";

import MobileComposeSheet from "@/components/fade-ui/mobile-compose-sheet/mobile-compose-sheet";

export function MobileFeatureVisual() {
  return <MobileComposeSheet accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import MobileComposeSheet from "@/components/fade-ui/mobile-compose-sheet/mobile-compose-sheet";

export function FeatureCard() {
  return <MobileComposeSheet accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the send detent and glossy inline highlight." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays confirmation audio when toggling send." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking the send button to toggle delivered state." },
    ],
  },
  "timeline-poll-strip": {
    code: `"use client";

import TimelinePollStrip from "@/components/fade-ui/timeline-poll-strip/timeline-poll-strip";

export function TimelineFeatureVisual() {
  return <TimelinePollStrip accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import TimelinePollStrip from "@/components/fade-ui/timeline-poll-strip/timeline-poll-strip";

export function FeatureCard() {
  return <TimelinePollStrip accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the active timeline node ring and dot." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a soft tick when focusing a timeline milestone." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Enables gliding milestone pill on hover and click." },
    ],
  },
  "file-upload-pill": {
    code: `"use client";

import FileUploadPill from "@/components/fade-ui/file-upload-pill/file-upload-pill";

export function UploadFeatureVisual() {
  return <FileUploadPill accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import FileUploadPill from "@/components/fade-ui/file-upload-pill/file-upload-pill";

export function FeatureCard() {
  return <FileUploadPill accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to the active upload progress bar." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays subtle confirmation audio when completing upload." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking the card to toggle between Uploading and Ready." },
    ],
  },
  "passkey-vault-card": {
    code: `"use client";

import PasskeyVaultCard from "@/components/fade-ui/passkey-vault-card/passkey-vault-card";

export function SecurityFeatureVisual() {
  return <PasskeyVaultCard accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import PasskeyVaultCard from "@/components/fade-ui/passkey-vault-card/passkey-vault-card";

export function FeatureCard() {
  return <PasskeyVaultCard accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to the fingerprint glyph and resting progress arc." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays confirmation audio when authenticating." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking the biometric sensor to animate verification." },
    ],
  },
  "conversion-lift-card": {
    code: `"use client";

import ConversionLiftCard from "@/components/fade-ui/conversion-lift-card/conversion-lift-card";

export function GrowthFeatureVisual() {
  return <ConversionLiftCard accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import ConversionLiftCard from "@/components/fade-ui/conversion-lift-card/conversion-lift-card";

export function FeatureCard() {
  return <ConversionLiftCard accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the sparkline stroke, gradient fill, and crosshair dot." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a soft tick when switching 30d/90d ranges or scrubbing points." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Enables interactive range switching and hover point scrubbing." },
    ],
  },
  "role-access-card": {
    code: `"use client";

import RoleAccessCard from "@/components/fade-ui/role-access-card/role-access-card";

export function AccessFeatureVisual() {
  return <RoleAccessCard accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import RoleAccessCard from "@/components/fade-ui/role-access-card/role-access-card";

export function FeatureCard() {
  return <RoleAccessCard accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied when the Admin role is active." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a soft tick when cycling member roles." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking the role pill to cycle Admin, Editor, and Viewer." },
    ],
  },
  "deploy-region-strip": {
    code: `"use client";

import DeployRegionStrip from "@/components/fade-ui/deploy-region-strip/deploy-region-strip";

export function RegionsFeatureVisual() {
  return <DeployRegionStrip accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import DeployRegionStrip from "@/components/fade-ui/deploy-region-strip/deploy-region-strip";

export function FeatureCard() {
  return <DeployRegionStrip accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to the active region latency readout." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a tactile tick when focusing a region tile." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Enables gliding active tile highlight on hover and click." },
    ],
  },
  "ai-translate-card": {
    code: `"use client";

import AiTranslateCard from "@/components/fade-ui/ai-translate-card/ai-translate-card";

export function TranslateFeatureVisual() {
  return <AiTranslateCard soundEnabled />;
}`,
    usageCode: `import AiTranslateCard from "@/components/fade-ui/ai-translate-card/ai-translate-card";

export function FeatureCard() {
  return <AiTranslateCard soundEnabled />;
}`,
    props: [
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a subtle tick when switching target languages." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking ES, JP, or FR to morph the translation." },
    ],
  },
  "brand-integrations-card": {
    code: `"use client";

import BrandIntegrationsCard from "@/components/fade-ui/brand-integrations-card/brand-integrations-card";

export function IntegrationsFeatureVisual() {
  return <BrandIntegrationsCard accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import BrandIntegrationsCard from "@/components/fade-ui/brand-integrations-card/brand-integrations-card";

export function FeatureCard() {
  return <BrandIntegrationsCard accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to connected check buttons." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays confirmation audio when connecting or disconnecting an app." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking each app button to toggle connection state." },
    ],
  },
  "commit-branch-tree": {
    code: `"use client";

import CommitBranchTree from "@/components/fade-ui/commit-branch-tree/commit-branch-tree";

export function GitFeatureVisual() {
  return <CommitBranchTree soundEnabled />;
}`,
    usageCode: `import CommitBranchTree from "@/components/fade-ui/commit-branch-tree/commit-branch-tree";

export function FeatureCard() {
  return <CommitBranchTree soundEnabled />;
}`,
    props: [
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a soft tick when focusing a commit row." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Enables interactive hover/click commit focus and branch rail highlighting." },
    ],
  },
  "ai-model-selector": {
    code: `"use client";

import AiModelSelector from "@/components/fade-ui/ai-model-selector/ai-model-selector";

export function ModelPickerVisual() {
  return <AiModelSelector accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import AiModelSelector from "@/components/fade-ui/ai-model-selector/ai-model-selector";

export function FeatureCard() {
  return <AiModelSelector accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to the active model check mark." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Enables HiDPI pixel dispersion on the trigger label when switching models." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile morph/tick audio when selecting a model." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking any model row to switch the active selection." },
    ],
  },
  "agent-node-flow": {
    code: `"use client";

import AgentNodeFlow from "@/components/fade-ui/agent-node-flow/agent-node-flow";

export function WorkflowVisual() {
  return <AgentNodeFlow accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import AgentNodeFlow from "@/components/fade-ui/agent-node-flow/agent-node-flow";

export function FeatureCard() {
  return <AgentNodeFlow accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the active branch pipe and traveling pulse." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a tactile tick when toggling the downstream branch route." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking the Router, Vercel, or Supabase nodes to switch routes." },
    ],
  },
  "edge-observatory-map": {
    code: `"use client";

import EdgeObservatoryMap from "@/components/fade-ui/edge-observatory-map/edge-observatory-map";

export function GlobalEdgeVisual() {
  return <EdgeObservatoryMap accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import EdgeObservatoryMap from "@/components/fade-ui/edge-observatory-map/edge-observatory-map";

export function FeatureCard() {
  return <EdgeObservatoryMap accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to the active relay pin ring and latency readout." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a tactile tick when switching edge relay pins." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows hovering or clicking SFO, FRA, and NRT pins." },
    ],
  },
  "editorial-studio-card": {
    code: `"use client";

import EditorialStudioCard from "@/components/fade-ui/editorial-studio-card/editorial-studio-card";

export function StudioArtworkVisual() {
  return <EditorialStudioCard soundEnabled />;
}`,
    usageCode: `import EditorialStudioCard from "@/components/fade-ui/editorial-studio-card/editorial-studio-card";

export function FeatureCard() {
  return <EditorialStudioCard soundEnabled />;
}`,
    props: [
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a soft tick when switching optical ink modes." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows toggling between Cobalt, Graphite, and Cyan ink treatments." },
    ],
  },
  "agent-trace-inspector": {
    code: `"use client";

import AgentTraceInspector from "@/components/fade-ui/agent-trace-inspector/agent-trace-inspector";

export function TraceFeatureVisual() {
  return <AgentTraceInspector accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import AgentTraceInspector from "@/components/fade-ui/agent-trace-inspector/agent-trace-inspector";

export function FeatureCard() {
  return <AgentTraceInspector accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to the active waterfall bar and status tag." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Enables HiDPI pixel dispersion on the payload output when inspecting another span." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile morph/tick audio when inspecting a span." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows hovering or clicking waterfall rows to inspect payloads." },
    ],
  },
  "agent-activity-stack": {
    code: `"use client";

import AgentActivityStack from "@/components/fade-ui/agent-activity-stack/agent-activity-stack";

export function AgentFeedVisual() {
  return <AgentActivityStack soundEnabled />;
}`,
    usageCode: `import AgentActivityStack from "@/components/fade-ui/agent-activity-stack/agent-activity-stack";

export function FeatureCard() {
  return <AgentActivityStack soundEnabled />;
}`,
    props: [
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays subtle morph audio when cycling stacked agent cards." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking any card in the stack to bring it to the front." },
    ],
  },
  "secret-env-vault": {
    code: `"use client";

import SecretEnvVault from "@/components/fade-ui/secret-env-vault/secret-env-vault";

export function SecurityFeatureVisual() {
  return <SecretEnvVault accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import SecretEnvVault from "@/components/fade-ui/secret-env-vault/secret-env-vault";

export function FeatureCard() {
  return <SecretEnvVault accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to revealed secret values." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Enables HiDPI pixel dispersion when masking or revealing a secret token." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile morph, copy, and tick audio cues." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows toggling Production/Preview, revealing keys, and copying tokens." },
    ],
  },
  "ecosystem-flower-grid": {
    code: `"use client";

import EcosystemFlowerGrid from "@/components/fade-ui/ecosystem-flower-grid/ecosystem-flower-grid";

export function StackFlowerVisual() {
  return <EcosystemFlowerGrid accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import EcosystemFlowerGrid from "@/components/fade-ui/ecosystem-flower-grid/ecosystem-flower-grid";

export function FeatureCard() {
  return <EcosystemFlowerGrid accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to the center hub highlight." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a soft tick when hovering petal tiles." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Enables spring micro-lift and caption updates on hover." },
    ],
  },
  "macbook-deploy-peek": {
    code: `"use client";

import MacbookDeployPeek from "@/components/fade-ui/macbook-deploy-peek/macbook-deploy-peek";

export function DeviceFeatureVisual() {
  return <MacbookDeployPeek accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import MacbookDeployPeek from "@/components/fade-ui/macbook-deploy-peek/macbook-deploy-peek";

export function FeatureCard() {
  return <MacbookDeployPeek accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to the active metric delta and peak bar." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a tactile tick when switching sidebar tabs." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking Overview, Deploys, and Edge tabs." },
    ],
  },
  "cli-terminal-peek": {
    code: `"use client";

import CliTerminalPeek from "@/components/fade-ui/cli-terminal-peek/cli-terminal-peek";

export function CliFeatureVisual() {
  return <CliTerminalPeek accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import CliTerminalPeek from "@/components/fade-ui/cli-terminal-peek/cli-terminal-peek";

export function FeatureCard() {
  return <CliTerminalPeek accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to the terminal prompt symbol." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Enables HiDPI pixel dispersion when switching npx, pnpm, and bun." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile morph/tick audio on switcher click." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking npx, pnpm, and bun tabs." },
    ],
  },
  "mobile-checkout-peek": {
    code: `"use client";

import MobileCheckoutPeek from "@/components/fade-ui/mobile-checkout-peek/mobile-checkout-peek";

export function MobilePayVisual() {
  return <MobileCheckoutPeek accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import MobileCheckoutPeek from "@/components/fade-ui/mobile-checkout-peek/mobile-checkout-peek";

export function FeatureCard() {
  return <MobileCheckoutPeek accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to the Pay button." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays confirmation audio when toggling paid state." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking the Pay button to toggle confirmation." },
    ],
  },
  "perspective-analytics-deck": {
    code: `"use client";

import PerspectiveAnalyticsDeck from "@/components/fade-ui/perspective-analytics-deck/perspective-analytics-deck";

export function MetricsFeatureVisual() {
  return <PerspectiveAnalyticsDeck accent="#2563eb" soundEnabled />;
}`,
    usageCode: `import PerspectiveAnalyticsDeck from "@/components/fade-ui/perspective-analytics-deck/perspective-analytics-deck";

export function FeatureCard() {
  return <PerspectiveAnalyticsDeck accent="#2563eb" soundEnabled />;
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the sparkline curve, peak dot, and delta badge." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays a soft tick when switching 7d, 30d, and 90d ranges." },
      { name: "interactive", type: "boolean", defaultValue: "true", description: "Allows clicking 7d, 30d, and 90d tabs to morph the chart." },
    ],
  },
  "hold-confirm-button": {
    code: `"use client";

import HoldConfirmButton from "@/components/fade-ui/hold-confirm-button/hold-confirm-button";

export function DestructiveActionDemo() {
  return <HoldConfirmButton holdDurationMs={1250} fadeEnabled soundEnabled />;
}`,
    usageCode: `import HoldConfirmButton from "@/components/fade-ui/hold-confirm-button/hold-confirm-button";

export function DangerZone() {
  return (
    <HoldConfirmButton
      onConfirm={(id) => console.log("Deleted", id)}
      onRestore={() => console.log("Restored")}
    />
  );
}`,
    props: [
      { name: "holdDurationMs", type: "number", defaultValue: "1250", description: "Milliseconds to hold before disintegrating the active asset." },
      { name: "label", type: "string", defaultValue: '"Hold to Delete"', description: "Idle button label prefix." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Enables HiDPI Fade pixel dispersion on delete and pixel coalescence on Restore." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays pitch-ramped ratchet clicks, spring recoil, and vapor shatter audio." },
      { name: "onConfirm", type: "(assetId: string) => void", defaultValue: "undefined", description: "Callback fired once hold completes to 100%." },
    ],
  },
  "usage-tier-slider": {
    code: `"use client";

import UsageTierSlider from "@/components/fade-ui/usage-tier-slider/usage-tier-slider";

export function PricingFaderDemo() {
  return <UsageTierSlider accent="#2563eb" defaultTierIndex={2} soundEnabled />;
}`,
    usageCode: `import UsageTierSlider from "@/components/fade-ui/usage-tier-slider/usage-tier-slider";

export function PricingCard() {
  return (
    <UsageTierSlider
      accent="#2563eb"
      onTierChange={(tier, annual) => console.log(tier.name, annual)}
    />
  );
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to illuminated optical ticks, center fader ridge, and unit cost." },
      { name: "defaultTierIndex", type: "number", defaultValue: "2", description: "Initial selected volume tier index (0 to 5)." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays rotary micrometer clicks and magnetic detent snaps." },
      { name: "compact", type: "boolean", defaultValue: "false", description: "Hides capability unlock chips for compact previews." },
      { name: "onTierChange", type: "(tier: UsageTier, annual: boolean) => void", defaultValue: "undefined", description: "Callback fired whenever tier or billing cadence changes." },
    ],
  },
  "tear-confirm-ticket": {
    code: `"use client";

import TearConfirmTicket from "@/components/fade-ui/tear-confirm-ticket/tear-confirm-ticket";

export function ClaimPassDemo() {
  return <TearConfirmTicket accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import TearConfirmTicket from "@/components/fade-ui/tear-confirm-ticket/tear-confirm-ticket";

export function ReleaseTicket() {
  return (
    <TearConfirmTicket
      title="Pro Access Pass"
      subtitle="Early release · Full registry"
      passId="#0482"
      onTear={() => console.log("Pass claimed")}
    />
  );
}`,
    props: [
      { name: "title", type: "string", defaultValue: '"Pro Access Pass"', description: "Primary pass title shown on the main ticket body." },
      { name: "subtitle", type: "string", defaultValue: '"Early release · Full registry"', description: "Secondary metadata line below the title." },
      { name: "passId", type: "string", defaultValue: '"#0482"', description: "Serial pass identifier shown in the top badge and footer." },
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color applied to the active rip point and progress hairline." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Disperses the detached stub into HiDPI Fade pixels upon tear completion." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Synthesizes velocity-reactive cardstock fiber rip ticks and confirmation chime." },
      { name: "onTear", type: "() => void", defaultValue: "undefined", description: "Callback fired when the stub cleanly detaches." },
    ],
  },
  "voice-note-recorder": {
    code: `"use client";

import VoiceNoteRecorder from "@/components/fade-ui/voice-note-recorder/voice-note-recorder";

export function VoiceComposerDemo() {
  return <VoiceNoteRecorder accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import VoiceNoteRecorder from "@/components/fade-ui/voice-note-recorder/voice-note-recorder";

export function ComposerVoiceBar() {
  return (
    <VoiceNoteRecorder
      accent="#2563eb"
      onSave={({ durationSec, transcript }) =>
        console.log("Saved", durationSec, transcript)
      }
    />
  );
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the finish button, played waveform bars, and live word highlight." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves discarded or deleted notes into HiDPI Fade pixels." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile shutter-start, save chime, and micrometer scrub ticks." },
      { name: "compact", type: "boolean", defaultValue: "false", description: "Renders the sleek playback waveform pill for compact cards." },
      { name: "onSave", type: "(payload: { durationSec: number; transcript: string }) => void", defaultValue: "undefined", description: "Callback fired once the user saves a recorded voice note." },
    ],
  },
  "file-upload-dropzone": {
    code: `"use client";

import FileUploadDropzone from "@/components/fade-ui/file-upload-dropzone/file-upload-dropzone";

export function AssetUploader() {
  return <FileUploadDropzone accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import FileUploadDropzone from "@/components/fade-ui/file-upload-dropzone/file-upload-dropzone";

export function UploadForm() {
  return (
    <FileUploadDropzone
      accent="#2563eb"
      onFilesAdded={(files) => console.log("Added", files)}
    />
  );
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for active progress rings, transfer bars, and drop highlight." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves removed files into HiDPI Fade pixels." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile drop, pause/resume, completion chime, and remove acoustics." },
      { name: "compact", type: "boolean", defaultValue: "false", description: "Renders a tighter preview with up to 2 queued files." },
      { name: "onFilesAdded", type: "(files: File[]) => void", defaultValue: "undefined", description: "Callback receiving native File objects dropped or selected by the user." },
    ],
  },
  "ai-prompt-composer": {
    code: `"use client";

import AiPromptComposer from "@/components/fade-ui/ai-prompt-composer/ai-prompt-composer";

export function AssistantBar() {
  return <AiPromptComposer accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import AiPromptComposer from "@/components/fade-ui/ai-prompt-composer/ai-prompt-composer";

export function PromptInputDemo() {
  return (
    <AiPromptComposer
      accent="#2563eb"
      onSubmit={({ prompt, modelId, mode, attachments }) =>
        console.log({ prompt, modelId, mode, attachments })
      }
    />
  );
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for drop highlights and dictation waveform emphasis." },
      { name: "placeholder", type: "string", defaultValue: '"Ask anything, type / for commands..."', description: "Placeholder text inside the elevated prompt sheet." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves removed stacked asset cards and cleared answers into HiDPI Fade pixels." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays subtle Web Audio micro-clicks on model switch, mode glide, and send." },
      { name: "onSubmit", type: "(payload) => void", defaultValue: "undefined", description: "Callback fired with prompt, modelId, active mode (search | think | fast), and attachment names." },
    ],
  },
  "ai-citation": {
    code: `"use client";

import AiCitation from "@/components/fade-ui/ai-citation/ai-citation";

export function VerifiedSummary() {
  return <AiCitation defaultStyle="named" fadeEnabled soundEnabled />;
}`,
    usageCode: `import AiCitation from "@/components/fade-ui/ai-citation/ai-citation";

export function CitationDemo() {
  return (
    <AiCitation
      defaultStyle="named"
      fadeEnabled
      soundEnabled
    />
  );
}`,
    props: [
      { name: "defaultStyle", type: '"named" | "numbered"', defaultValue: '"named"', description: "Sets initial inline citation format between named brand pills and compact [1] markers." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves dismissed source cards into HiDPI Fade pixels." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile micro-clicks on citation hover, pin, and quote copy." },
      { name: "compact", type: "boolean", defaultValue: "false", description: "Renders a condensed inline excerpt with stacked source badges for tight cards." },
    ],
  },
  "ai-thinking-stream": {
    code: `"use client";

import AiThinkingStream from "@/components/fade-ui/ai-thinking-stream/ai-thinking-stream";

export function ReasoningTrace() {
  return <AiThinkingStream defaultDepth="balanced" fadeEnabled soundEnabled />;
}`,
    usageCode: `import AiThinkingStream from "@/components/fade-ui/ai-thinking-stream/ai-thinking-stream";

export function ThinkingDemo() {
  return (
    <AiThinkingStream
      defaultDepth="balanced"
      fadeEnabled
      soundEnabled
    />
  );
}`,
    props: [
      { name: "defaultDepth", type: '"quick" | "balanced" | "deep"', defaultValue: '"balanced"', description: "Sets initial reasoning depth and step sequence." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves dismissed reasoning steps into HiDPI Fade pixels." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile clicks on depth switch, replay, and completion chime." },
      { name: "compact", type: "boolean", defaultValue: "false", description: "Renders a settled compact summary of 3 reasoning steps for catalog tiles." },
    ],
  },
  "ai-command-search": {
    code: `"use client";

import AiCommandSearch from "@/components/fade-ui/ai-command-search/ai-command-search";

export function WorkspaceSearch() {
  return <AiCommandSearch accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import AiCommandSearch from "@/components/fade-ui/ai-command-search/ai-command-search";

export function SearchBarDemo() {
  return (
    <AiCommandSearch
      accent="#2563eb"
      onSelectDoc={(doc) => console.log("Opened", doc.title)}
    />
  );
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for matched query highlights, Ask AI dither pulse, and verified source badges." },
      { name: "defaultMode", type: '"search" | "ask"', defaultValue: '"search"', description: "Initial active tab between instant doc search and Ask AI." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves cleared AI answers into HiDPI Fade pixels." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile ticks on mode switch, confirm, and clear." },
      { name: "onSelectDoc", type: "(doc: SearchDocItem) => void", defaultValue: "undefined", description: "Callback fired when a user selects a search result." },
    ],
  },
  "ai-inline-rewrite": {
    code: `"use client";

import AiInlineRewrite from "@/components/fade-ui/ai-inline-rewrite/ai-inline-rewrite";

export function EditorialAssistant() {
  return <AiInlineRewrite accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import AiInlineRewrite from "@/components/fade-ui/ai-inline-rewrite/ai-inline-rewrite";

export function InlineRewriteDemo() {
  return (
    <AiInlineRewrite
      accent="#2563eb"
      onAccept={({ before, after, tone }) =>
        console.log("Accepted", tone, { before, after })
      }
    />
  );
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Highlight wash color for the currently selected editorial sentence." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves replaced or discarded diff spans into HiDPI Fade pixels." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile ticks on sentence select, tone switch, accept, and discard." },
      { name: "onAccept", type: "(payload) => void", defaultValue: "undefined", description: "Callback fired when the user accepts an inline rewrite diff." },
    ],
  },
  "ai-tool-call": {
    code: `"use client";

import AiToolCall from "@/components/fade-ui/ai-tool-call/ai-tool-call";

export function AgentTranscript() {
  return <AiToolCall accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import AiToolCall from "@/components/fade-ui/ai-tool-call/ai-tool-call";

export function ToolApprovalDemo() {
  return (
    <AiToolCall
      accent="#2563eb"
      onApprove={(tool) => console.log("Approved", tool)}
      onDecline={(tool) => console.log("Skipped", tool)}
    />
  );
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Accent color for the Bayer DitherTopAura wave and live pixel pulse." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves skipped code-diff blocks into HiDPI Fade pixels." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile ticks on tool expand, approve, skip, and completion chime." },
      { name: "onApprove", type: "(toolName: string) => void", defaultValue: "undefined", description: "Callback fired when the user approves the write-gate tool call." },
      { name: "onDecline", type: "(toolName: string) => void", defaultValue: "undefined", description: "Callback fired when the user skips the write-gate tool call." },
    ],
  },
  "ai-voice-orb": {
    code: `"use client";

import AiVoiceOrb from "@/components/fade-ui/ai-voice-orb/ai-voice-orb";

export function VoiceAssistant() {
  return <AiVoiceOrb accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import AiVoiceOrb from "@/components/fade-ui/ai-voice-orb/ai-voice-orb";

export function VoiceSessionDemo() {
  return (
    <AiVoiceOrb
      accent="#2563eb"
      onTranscript={({ user, reply }) =>
        console.log("Voice turn", { user, reply })
      }
    />
  );
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Primary cerulean/fluid pigment tint blended inside the WebGL GLSL sphere shader." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves cleared voice transcripts into HiDPI Fade pixels." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays subtle harmonic lift and stop chimes on voice turn start/end." },
      { name: "onTranscript", type: "(payload: { user: string; reply: string }) => void", defaultValue: "undefined", description: "Callback fired once a spoken turn is transcribed and answered." },
    ],
  },
  "ai-context-window": {
    code: `"use client";

import AiContextWindow from "@/components/fade-ui/ai-context-window/ai-context-window";

export function ContextInspector() {
  return <AiContextWindow accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import AiContextWindow from "@/components/fade-ui/ai-context-window/ai-context-window";

export function WorkspaceContextMeter() {
  return (
    <AiContextWindow
      accent="#2563eb"
      onTokensChange={({ used, limit }) =>
        console.log("Context budget", { used, limit })
      }
    />
  );
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Primary accent hue for the Files arc segment and Bayer compaction ripple." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves pruned context rows into HiDPI Fade micro-particles." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays subtle detent, dissolve, and compaction confirmation audio cues." },
      { name: "onTokensChange", type: "(payload: { used: number; limit: number }) => void", defaultValue: "undefined", description: "Callback fired whenever token budget or active model window changes." },
    ],
  },
  "ai-artifact-workbench": {
    code: `"use client";

import AiArtifactWorkbench from "@/components/fade-ui/ai-artifact-workbench/ai-artifact-workbench";

export function ArtifactStudio() {
  return <AiArtifactWorkbench accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import AiArtifactWorkbench from "@/components/fade-ui/ai-artifact-workbench/ai-artifact-workbench";

export function GeneratedArtifactDemo() {
  return (
    <AiArtifactWorkbench
      accent="#2563eb"
      onVersionChange={(v) => console.log("Active version", v)}
    />
  );
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Primary accent tint for the Bayer dither refinement wave and preview badge." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves discarded iterations into HiDPI Fade pixels when resetting to v1." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile detent clicks and harmonic version-ready chimes." },
      { name: "onVersionChange", type: '(version: "v1" | "v2" | "v3") => void', defaultValue: "undefined", description: "Callback fired whenever the user switches or refines to a new artifact version." },
    ],
  },
  "ai-prompt-enhancer": {
    code: `"use client";

import AiPromptEnhancer from "@/components/fade-ui/ai-prompt-enhancer/ai-prompt-enhancer";

export function PromptOptimizer() {
  return <AiPromptEnhancer accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import AiPromptEnhancer from "@/components/fade-ui/ai-prompt-enhancer/ai-prompt-enhancer";

export function OptimizerDemo() {
  return (
    <AiPromptEnhancer
      accent="#2563eb"
      onApply={(enhanced) => console.log("Enhanced prompt", enhanced)}
    />
  );
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Primary accent tint for the Bayer dither ripple and active constraint pills." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves enhanced prompt text into HiDPI Fade micro-particles on revert." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile detent clicks and dual-tone chime on prompt enhancement." },
      { name: "onApply", type: "(enhancedPrompt: string) => void", defaultValue: "undefined", description: "Callback fired once the prompt finishes optimizing." },
    ],
  },
  "ai-automation-flow": {
    code: `"use client";

import AiAutomationFlow from "@/components/fade-ui/ai-automation-flow/ai-automation-flow";

export function AutomationBuilder() {
  return <AiAutomationFlow accent="#2563eb" fadeEnabled soundEnabled />;
}`,
    usageCode: `import AiAutomationFlow from "@/components/fade-ui/ai-automation-flow/ai-automation-flow";

export function LeadTriageDemo() {
  return (
    <AiAutomationFlow
      accent="#2563eb"
      onRunComplete={({ preset, passed }) =>
        console.log("Automation completed", { preset, passed })
      }
    />
  );
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Primary accent tint for active signal pulses and the Bayer dither ripple." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves removed custom action nodes into HiDPI Fade micro-particles." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays precision step ticks, pass tones, and completion chimes." },
      { name: "onRunComplete", type: '(payload: { preset: "leads" | "pr"; passed: number }) => void', defaultValue: "undefined", description: "Callback fired after a live test run finishes executing all enabled steps." },
    ],
  },
  "ai-code-reviewer": {
    code: `"use client";

import { AiCodeReviewer } from "@/components/fade-ui/ai-code-reviewer/ai-code-reviewer";

export function CodeReviewDemo() {
  return <AiCodeReviewer accent="#ef4444" fadeEnabled soundEnabled />;
}`,
    usageCode: `import { AiCodeReviewer } from "@/components/fade-ui/ai-code-reviewer/ai-code-reviewer";

export function ReviewerPage() {
  return (
    <AiCodeReviewer
      accent="#ef4444"
      fadeEnabled
      soundEnabled
      onDismiss={(id) => console.log("Dismissed", id)}
    />
  );
}`,
    props: [
      { name: "accent", type: "string", defaultValue: '"#ef4444"', description: "Accent color applied to critical severity badges and progress beam." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves dismissed issue cards into HiDPI Fade pixel dispersion particles." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile ticks on reveal, clicks on card select, tap on dismiss, and copy chime." },
      { name: "onDismiss", type: "(issueId: string) => void", defaultValue: "undefined", description: "Callback fired when an issue card is dismissed via pixel dispersion." },
    ],
  },
  "floating-action-bar": {
    code: `"use client";

import FloatingActionBar from "@/components/fade-ui/floating-action-bar/floating-action-bar";

export function AssetSelectionDemo() {
  return <FloatingActionBar soundEnabled fadeEnabled />;
}`,
    usageCode: `import FloatingActionBar from "@/components/fade-ui/floating-action-bar/floating-action-bar";

export function BulkActionWorkspace() {
  return (
    <FloatingActionBar
      defaultSelectedIds={["asset-1", "asset-2"]}
      onMove={(ids, folder) => console.log("Move", ids, "to", folder)}
      onTag={(ids, tag) => console.log("Tag", ids, tag)}
      onDelete={(ids) => console.log("Delete", ids)}
    />
  );
}`,
    props: [
      { name: "initialItems", type: "SelectableAssetItem[]", defaultValue: "DEFAULT_ITEMS", description: "Initial list of selectable files or records rendered inside the Apple glass tray." },
      { name: "defaultSelectedIds", type: "string[]", defaultValue: '["asset-1", "asset-2"]', description: "Pre-selected item IDs on mount so the floating HUD pill is immediately inspectable." },
      { name: "onMove", type: "(ids: string[], folder: string) => void", defaultValue: "undefined", description: "Callback fired when selected rows are moved inline to a target folder." },
      { name: "onTag", type: "(ids: string[], tagLabel: string | null) => void", defaultValue: "undefined", description: "Callback fired when a color tag is applied or cleared inline." },
      { name: "onDelete", type: "(ids: string[]) => void", defaultValue: "undefined", description: "Callback fired when selected rows are removed via HiDPI Fade pixel dispersion." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves deleted rows into real sampled Fade micro-particles." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays quiet tactile Web Audio clicks on select, inline morph, and bulk actions." },
    ],
  },
  "date-range-picker": {
    code: `"use client";

import DateRangePicker from "@/components/fade-ui/date-range-picker/date-range-picker";

export function AnalyticsDateFilter() {
  return <DateRangePicker soundEnabled />;
}`,
    usageCode: `import DateRangePicker from "@/components/fade-ui/date-range-picker/date-range-picker";

export function BookingRange() {
  return (
    <DateRangePicker
      onRangeChange={({ start, end }) => console.log("Selected range", start, end)}
    />
  );
}`,
    props: [
      { name: "defaultRange", type: "{ start: Date; end: Date }", defaultValue: "May 8 – May 18, 2026", description: "Initial date range highlighted on mount." },
      { name: "onRangeChange", type: "(range: DateRangeValue) => void", defaultValue: "undefined", description: "Callback fired whenever a full range is selected or confirmed." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays crisp Web Audio ticks on day selection, month stepping, and preset switching." },
    ],
  },
  "otp-verification-input": {
    code: `"use client";

import OtpVerificationInput from "@/components/fade-ui/otp-verification-input/otp-verification-input";

export function TwoFactorCard() {
  return <OtpVerificationInput expectedCode="428190" fadeEnabled soundEnabled />;
}`,
    usageCode: `import OtpVerificationInput from "@/components/fade-ui/otp-verification-input/otp-verification-input";

export function VerifyLogin() {
  return (
    <OtpVerificationInput
      length={6}
      expectedCode="428190"
      onComplete={(code, isValid) => console.log({ code, isValid })}
    />
  );
}`,
    props: [
      { name: "length", type: "number", defaultValue: "6", description: "Number of passcode digit slots." },
      { name: "expectedCode", type: "string", defaultValue: '"428190"', description: "Expected code used for interactive valid/invalid state demonstration." },
      { name: "onComplete", type: "(code: string, isValid: boolean) => void", defaultValue: "undefined", description: "Fired once all digits are entered and verification resolves." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves invalid codes via Fade pixel dispersion after the damped shake." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays subtle ticks on digit entry and confirmation/error chimes." },
    ],
  },
  "command-palette": {
    code: `"use client";

import CommandPalette from "@/components/fade-ui/command-palette/command-palette";

export function QuickActionsMenu() {
  return <CommandPalette fadeEnabled soundEnabled />;
}`,
    usageCode: `import CommandPalette from "@/components/fade-ui/command-palette/command-palette";

export function GlobalCommandMenu() {
  return (
    <CommandPalette
      onSelectCommand={(id, label) => console.log("Executed", id, label)}
    />
  );
}`,
    props: [
      { name: "onSelectCommand", type: "(commandId: string, label: string) => void", defaultValue: "undefined", description: "Callback fired when a command or nested sub-page option is selected." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves cleared Recent entries via HiDPI Fade pixel dispersion." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays quiet tactile ticks on keyboard navigation and page transitions." },
    ],
  },
  "range-filter-slider": {
    code: `"use client";

import RangeFilterSlider from "@/components/fade-ui/range-filter-slider/range-filter-slider";

export function PriceFilter() {
  return <RangeFilterSlider min={0} max={500} step={10} defaultValue={[100, 340]} />;
}`,
    usageCode: `import RangeFilterSlider from "@/components/fade-ui/range-filter-slider/range-filter-slider";

export function CatalogFilter() {
  return (
    <RangeFilterSlider
      prefix="$"
      defaultValue={[100, 340]}
      onValueChange={([low, high]) => console.log("Range", low, high)}
    />
  );
}`,
    props: [
      { name: "min", type: "number", defaultValue: "0", description: "Lower bound of the range filter." },
      { name: "max", type: "number", defaultValue: "500", description: "Upper bound of the range filter." },
      { name: "step", type: "number", defaultValue: "10", description: "Snap step increment for both thumbs." },
      { name: "defaultValue", type: "[number, number]", defaultValue: "[100, 340]", description: "Initial selected [min, max] range." },
      { name: "onValueChange", type: "(range: [number, number]) => void", defaultValue: "undefined", description: "Callback fired whenever either thumb or a preset updates the range." },
    ],
  },
  "cylindrical-typography": {
    code: `"use client";

import CylindricalTypography from "@/components/fade-ui/cylindrical-typography/cylindrical-typography";

export function HeroHeadline() {
  return <CylindricalTypography prefixText="We animate" soundEnabled />;
}`,
    usageCode: `import CylindricalTypography from "@/components/fade-ui/cylindrical-typography/cylindrical-typography";

export function KineticHero() {
  return (
    <CylindricalTypography
      prefixText="We craft"
      words={["interfaces", "systems", "products", "motions", "brands"]}
      defaultMode="spin_to_target"
    />
  );
}`,
    props: [
      { name: "prefixText", type: "string", defaultValue: '"We animate"', description: "Static headline prefix anchored to the left of the revolving cylinder." },
      { name: "words", type: "string[]", defaultValue: "7 default words", description: "List of words projected around the 3D cylindrical drum." },
      { name: "defaultMode", type: '"continuous" | "spin_to_target"', defaultValue: '"continuous"', description: "Playback mode: step-looping or fast deceleration spin onto targetIndex." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays procedural 5kHz mechanical ticker ticks on slot crossings." },
    ],
  },
  "statement-drum": {
    code: `"use client";

import StatementDrum from "@/components/fade-ui/statement-drum/statement-drum";

export function ValuePropDrum() {
  return <StatementDrum defaultMode="spin_to_target" soundEnabled />;
}`,
    usageCode: `import StatementDrum from "@/components/fade-ui/statement-drum/statement-drum";

export function FeatureStatements() {
  return (
    <StatementDrum
      statements={[
        "Sub-frame spring motion.",
        "Optical depth & blur physics.",
        "Borderless matte dark surfaces.",
        "Crafted with Fade UI.",
      ]}
      targetIndex={3}
    />
  );
}`,
    props: [
      { name: "statements", type: "string[]", defaultValue: "8 statements", description: "Full-line statements projected around the 3D drum." },
      { name: "defaultMode", type: '"spin_to_target" | "step_pause" | "continuous"', defaultValue: '"spin_to_target"', description: "Initial rotational choreography mode." },
      { name: "targetIndex", type: "number", defaultValue: "7", description: "Statement index that spin_to_target decelerates onto." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile mechanical ticker sound on slot crossings." },
    ],
  },
  "curved-panorama": {
    code: `"use client";

import CurvedPanorama from "@/components/fade-ui/curved-panorama/curved-panorama";

export function ShowcaseArc() {
  return <CurvedPanorama defaultMode="step_pause" />;
}`,
    usageCode: `import CurvedPanorama from "@/components/fade-ui/curved-panorama/curved-panorama";

export function ProductCylinder() {
  return (
    <CurvedPanorama
      images={["/images/slate/products/prod-1.png", "/images/slate/products/prod-2.webp"]}
      tilt={-10}
    />
  );
}`,
    props: [
      { name: "images", type: "string[]", defaultValue: "8 curated posters", description: "Image URLs mapped onto GPU-curved cylindrical cards." },
      { name: "defaultMode", type: '"step_pause" | "continuous"', defaultValue: '"step_pause"', description: "Carousel stepping cadence (also supports direct pointer drag)." },
      { name: "tilt", type: "number", defaultValue: "-10", description: "3D pitch tilt of the cylinder ring in degrees." },
    ],
  },
  "ocean-swell": {
    code: `"use client";

import OceanSwell from "@/components/fade-ui/ocean-swell/ocean-swell";

export function EditorialGallery() {
  return <OceanSwell waveIntensity={0.055} />;
}`,
    usageCode: `import OceanSwell from "@/components/fade-ui/ocean-swell/ocean-swell";

export function LookbookPlate() {
  return (
    <OceanSwell
      waveIntensity={0.06}
      waveFrequency={10}
      waveSpeed={4.2}
    />
  );
}`,
    props: [
      { name: "images", type: "string[]", defaultValue: "10 curated frames", description: "Editorial image plates transitioned via the GLSL wave displacement shader." },
      { name: "waveIntensity", type: "number", defaultValue: "0.055", description: "Amplitude of horizontal sine-wave liquid refraction during crossfade." },
      { name: "waveFrequency", type: "number", defaultValue: "10", description: "Vertical wave density across the image plate." },
      { name: "waveSpeed", type: "number", defaultValue: "4.2", description: "Temporal oscillation speed of the liquid swell." },
    ],
  },
  "claude-chat-teaser": {
    code: `"use client";

import ClaudeChatTeaser from "@/components/fade-ui/claude-chat-teaser/claude-chat-teaser";

export function AiChatHero() {
  return <ClaudeChatTeaser soundEnabled />;
}`,
    usageCode: `import ClaudeChatTeaser from "@/components/fade-ui/claude-chat-teaser/claude-chat-teaser";

export function EditorialAiPreview() {
  return (
    <ClaudeChatTeaser
      userPrompt="Help us design a calm kinetic motion teaser."
      claudeResponse="Lead with calm typography, tactile physics, and one focal reveal that breathes."
    />
  );
}`,
    props: [
      { name: "userPrompt", type: "string", defaultValue: "Preset prompt", description: "Optional initial prompt typed character-by-character." },
      { name: "claudeResponse", type: "string", defaultValue: "Preset response", description: "Optional response streamed word-by-word with liquid ink drift." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays subtle mechanical key ticks and liquid ink cues after interaction." },
    ],
  },
  "particle-matrix-chart": {
    code: `"use client";

import ParticleMatrixChart from "@/components/fade-ui/particle-matrix-chart/particle-matrix-chart";

export function MonthlyReturnsChart() {
  return <ParticleMatrixChart defaultView="distribution" soundEnabled />;
}`,
    usageCode: `import ParticleMatrixChart from "@/components/fade-ui/particle-matrix-chart/particle-matrix-chart";

export function AnalyticsDistribution() {
  return <ParticleMatrixChart defaultView="average" />;
}`,
    props: [
      { name: "defaultView", type: '"distribution" | "average" | "ranked"', defaultValue: '"distribution"', description: "Initial particle formation mode across the 12 monthly columns." },
      { name: "default3D", type: "boolean", defaultValue: "false", description: "Starts the particle matrix in volumetric 3D isometric prism mode with interactive pointer tilt." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays subtle acoustic feedback when morphing between chart views." },
    ],
  },
  "particle-wave-chart": {
    code: `"use client";

import ParticleWaveChart from "@/components/fade-ui/particle-wave-chart/particle-wave-chart";

export function RevenuePie() {
  return <ParticleWaveChart defaultMode="pie" default3D soundEnabled />;
}`,
    usageCode: `import ParticleWaveChart from "@/components/fade-ui/particle-wave-chart/particle-wave-chart";

export function SegmentBreakdown() {
  return <ParticleWaveChart defaultMode="donut" default3D />;
}`,
    props: [
      { name: "defaultMode", type: '"pie" | "donut" | "exploded"', defaultValue: '"pie"', description: "Initial slice layout: solid 3D Pie, Donut ring, or Exploded wedges." },
      { name: "default3D", type: "boolean", defaultValue: "true", description: "Renders true extruded 3D slice thickness with shaded curved walls and drag-to-rotate orbit." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays quiet acoustic cues on slice lock, mode morph, and 3D toggle." },
    ],
  },
  "multi-select-combobox": {
    code: `"use client";

import MultiSelectCombobox from "@/components/fade-ui/multi-select-combobox/multi-select-combobox";

export function TopicPicker() {
  return <MultiSelectCombobox defaultSelected={["design", "motion"]} fadeEnabled soundEnabled />;
}`,
    usageCode: `import MultiSelectCombobox from "@/components/fade-ui/multi-select-combobox/multi-select-combobox";

export function FilterBar() {
  return (
    <MultiSelectCombobox
      onChange={(values) => console.log("Selected topics", values)}
    />
  );
}`,
    props: [
      { name: "options", type: "ComboboxOption[]", defaultValue: "7 default topics", description: "Searchable list of selectable options." },
      { name: "defaultSelected", type: "string[]", defaultValue: '["design", "motion"]', description: "Initially selected option values." },
      { name: "onChange", type: "(values: string[]) => void", defaultValue: "undefined", description: "Callback fired whenever selected chips change." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves removed chips via HiDPI Fade pixel dispersion." },
    ],
  },
  "action-popover-menu": {
    code: `"use client";

import ActionPopoverMenu from "@/components/fade-ui/action-popover-menu/action-popover-menu";

export function RowActions() {
  return <ActionPopoverMenu fadeEnabled soundEnabled />;
}`,
    usageCode: `import ActionPopoverMenu from "@/components/fade-ui/action-popover-menu/action-popover-menu";

export function DocumentMenu() {
  return (
    <ActionPopoverMenu
      defaultOpen={false}
      onAction={(id) => console.log("Action", id)}
    />
  );
}`,
    props: [
      { name: "defaultOpen", type: "boolean", defaultValue: "true", description: "Controls whether the dropdown starts expanded." },
      { name: "onAction", type: "(actionId: string) => void", defaultValue: "undefined", description: "Callback fired when any menu item or submenu action is triggered." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves the menu panel on confirmed delete via Fade pixel dispersion." },
    ],
  },
  "precision-accordion": {
    code: `"use client";

import PrecisionAccordion from "@/components/fade-ui/precision-accordion/precision-accordion";

export function HelpFaq() {
  return <PrecisionAccordion defaultBehavior="single" soundEnabled />;
}`,
    usageCode: `import PrecisionAccordion from "@/components/fade-ui/precision-accordion/precision-accordion";

export function DisclosureList() {
  return (
    <PrecisionAccordion
      defaultBehavior="multiple"
      defaultOpenIds={["customize"]}
    />
  );
}`,
    props: [
      { name: "items", type: "AccordionEntry[]", defaultValue: "4 FAQ entries", description: "List of disclosure question/answer entries." },
      { name: "defaultBehavior", type: '"single" | "multiple"', defaultValue: '"single"', description: "Allows either one item or multiple items open simultaneously." },
      { name: "defaultOpenIds", type: "string[]", defaultValue: '["customize"]', description: "IDs of initially expanded rows." },
    ],
  },
  "fade-dialog": {
    code: `"use client";

import FadeDialog from "@/components/fade-ui/fade-dialog/fade-dialog";

export function CreateCollectionModal() {
  return <FadeDialog fadeEnabled soundEnabled />;
}`,
    usageCode: `import FadeDialog from "@/components/fade-ui/fade-dialog/fade-dialog";

export function CollectionToolbar() {
  return (
    <FadeDialog
      defaultOpen={false}
      onSave={(data) => console.log("Created", data)}
    />
  );
}`,
    props: [
      { name: "defaultOpen", type: "boolean", defaultValue: "true", description: "Controls whether the modal starts open." },
      { name: "onSave", type: "(payload) => void", defaultValue: "undefined", description: "Callback fired when the collection form is submitted." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves the modal surface with HiDPI Fade pixel dispersion on close." },
    ],
  },
  "inline-editable-field": {
    code: `"use client";

import InlineEditableField from "@/components/fade-ui/inline-editable-field/inline-editable-field";

export function EditableDocumentHeader() {
  return <InlineEditableField fadeEnabled soundEnabled />;
}`,
    usageCode: `import InlineEditableField from "@/components/fade-ui/inline-editable-field/inline-editable-field";

export function ProjectSummary() {
  return (
    <InlineEditableField
      defaultTitle="Autumn Editorial Shoot"
      onSave={(data) => console.log("Saved", data)}
    />
  );
}`,
    props: [
      { name: "defaultTitle", type: "string", defaultValue: '"Autumn Editorial Shoot"', description: "Initial heading text." },
      { name: "defaultSummary", type: "string", defaultValue: '"Minimal lookbook layout..."', description: "Initial subtitle line." },
      { name: "defaultNote", type: "string", defaultValue: '"Keep daylight diffusers..."', description: "Initial editable note paragraph." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves cleared notes via HiDPI Fade pixel dispersion." },
    ],
  },
  "slide-over-sheet": {
    code: `"use client";

import SlideOverSheet from "@/components/fade-ui/slide-over-sheet/slide-over-sheet";

export function CartDrawer() {
  return <SlideOverSheet fadeEnabled soundEnabled />;
}`,
    usageCode: `import SlideOverSheet from "@/components/fade-ui/slide-over-sheet/slide-over-sheet";

export function StoreHeader() {
  return (
    <SlideOverSheet
      defaultOpen={false}
      onCheckout={(total) => console.log("Checkout total", total)}
    />
  );
}`,
    props: [
      { name: "defaultOpen", type: "boolean", defaultValue: "true", description: "Controls whether the slide-over sheet starts open." },
      { name: "initialItems", type: "SheetBagItem[]", defaultValue: "3 studio items", description: "Line items rendered inside the drawer." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves removed items via HiDPI Fade pixel dispersion." },
    ],
  },
  "hover-profile-card": {
    code: `"use client";

import HoverProfileCard from "@/components/fade-ui/hover-profile-card/hover-profile-card";

export function AuthorMentions() {
  return <HoverProfileCard soundEnabled />;
}`,
    usageCode: `import HoverProfileCard from "@/components/fade-ui/hover-profile-card/hover-profile-card";

export function EditorialByline() {
  return <HoverProfileCard defaultOpenId={null} />;
}`,
    props: [
      { name: "profiles", type: "HoverMemberProfile[]", defaultValue: "3 profiles", description: "Profiles bound to inline trigger pills." },
      { name: "defaultOpenId", type: "string | null", defaultValue: '"maya"', description: "Initially open profile card ID." },
    ],
  },
  "radio-choice-cards": {
    code: `"use client";

import RadioChoiceCards from "@/components/fade-ui/radio-choice-cards/radio-choice-cards";

export function ShippingSelector() {
  return <RadioChoiceCards defaultValue="express" soundEnabled />;
}`,
    usageCode: `import RadioChoiceCards from "@/components/fade-ui/radio-choice-cards/radio-choice-cards";

export function CheckoutDelivery() {
  return (
    <RadioChoiceCards
      baseSubtotal={185}
      onChange={(id) => console.log("Selected delivery", id)}
    />
  );
}`,
    props: [
      { name: "options", type: "RadioChoiceOption[]", defaultValue: "3 delivery tiers", description: "Selectable radio options rendered as elevated cards." },
      { name: "defaultValue", type: "string", defaultValue: '"express"', description: "Initially selected option ID." },
      { name: "baseSubtotal", type: "number", defaultValue: "185", description: "Base subtotal combined with the selected option fee." },
    ],
  },
  "precision-pagination": {
    code: `"use client";

import PrecisionPagination from "@/components/fade-ui/precision-pagination/precision-pagination";

export function CatalogList() {
  return <PrecisionPagination pageSize={3} soundEnabled />;
}`,
    usageCode: `import PrecisionPagination from "@/components/fade-ui/precision-pagination/precision-pagination";

export function ResultsPager() {
  return (
    <PrecisionPagination
      defaultPage={1}
      onPageChange={(page) => console.log("Page", page)}
    />
  );
}`,
    props: [
      { name: "items", type: "PaginatedCatalogItem[]", defaultValue: "18 items", description: "Items paginated across the minimal catalog sheet." },
      { name: "pageSize", type: "number", defaultValue: "3", description: "Number of rows shown per page." },
      { name: "defaultPage", type: "number", defaultValue: "1", description: "Initial 1-indexed active page." },
    ],
  },
  "filter-bar": {
    code: `"use client";

import FilterBar from "@/components/fade-ui/filter-bar/filter-bar";

export function CatalogFilter() {
  return <FilterBar soundEnabled fadeEnabled />;
}`,
    usageCode: `import FilterBar from "@/components/fade-ui/filter-bar/filter-bar";

export function StudioCatalog() {
  return <FilterBar soundEnabled fadeEnabled />;
}`,
    props: [
      { name: "items", type: "FilterCatalogItem[]", defaultValue: "8 studio pieces", description: "Catalog records filtered by category, availability, search query, and sort order." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile Web Audio ticks and morph chimes on filter actions." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Triggers HiDPI Fade pixel dispersion when removing filter chips." },
    ],
  },
  "contextual-tooltip": {
    code: `"use client";

import ContextualTooltip from "@/components/fade-ui/contextual-tooltip/contextual-tooltip";

export function EditorToolbar() {
  return <ContextualTooltip defaultPlacement="top" soundEnabled />;
}`,
    usageCode: `import ContextualTooltip from "@/components/fade-ui/contextual-tooltip/contextual-tooltip";

export function StudioToolbar() {
  return <ContextualTooltip defaultPlacement="top" />;
}`,
    props: [
      { name: "defaultPlacement", type: '"top" | "bottom"', defaultValue: '"top"', description: "Initial placement of the shared-geometry gliding tooltip." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays soft micro-ticks when gliding between toolbar buttons." },
    ],
  },
  "confirmation-popover": {
    code: `"use client";

import ConfirmationPopover from "@/components/fade-ui/confirmation-popover/confirmation-popover";

export function CollectionsList() {
  return <ConfirmationPopover defaultOpenId="col-2" soundEnabled fadeEnabled />;
}`,
    usageCode: `import ConfirmationPopover from "@/components/fade-ui/confirmation-popover/confirmation-popover";

export function WorkspaceCollections() {
  return <ConfirmationPopover defaultOpenId={null} fadeEnabled />;
}`,
    props: [
      { name: "initialItems", type: "CollectionItem[]", defaultValue: "4 collections", description: "Workspace collection rows supporting inline Archive and Delete confirmations." },
      { name: "defaultOpenId", type: "string | null", defaultValue: '"col-2"', description: "Optional row ID whose anchored confirm popover opens initially." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Dissolves confirmed rows via HiDPI Fade pixel dispersion." },
    ],
  },
  "ios-wheel-picker": {
    code: `"use client";

import IosWheelPicker from "@/components/fade-ui/ios-wheel-picker/ios-wheel-picker";

export function DateWheel() {
  return <IosWheelPicker defaultMode="date" soundEnabled />;
}`,
    usageCode: `import IosWheelPicker from "@/components/fade-ui/ios-wheel-picker/ios-wheel-picker";

export function BirthdayPicker() {
  return (
    <IosWheelPicker
      defaultMode="date"
      onChange={(val) => console.log("Selected", val)}
    />
  );
}`,
    props: [
      { name: "defaultMode", type: '"date" | "time"', defaultValue: '"date"', description: "Initial 3D cylindrical wheel mode (Date or Time)." },
      { name: "onChange", type: "(value: IosWheelValue) => void", defaultValue: "undefined", description: "Fires continuously as any 3D cylindrical drum lands on a slot." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays authentic 5kHz mechanical scroll-wheel detent ticks." },
    ],
  },
  "particle-button": {
    code: `"use client";

import ParticleButton from "@/components/fade-ui/particle-button/particle-button";

export function HeroCta() {
  return <ParticleButton defaultFinish="graphite" soundEnabled />;
}`,
    usageCode: `import ParticleButton from "@/components/fade-ui/particle-button/particle-button";

export function UpgradeAction() {
  return <ParticleButton defaultFinish="titanium" />;
}`,
    props: [
      { name: "defaultFinish", type: '"graphite" | "titanium" | "anodized"', defaultValue: '"graphite"', description: "Machined metallic finish with center-bright corner-faded luminous white micro-dots." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays tactile Web Audio feedback on click and completion." },
    ],
  },
  "morphing-surface": {
    code: `"use client";

import MorphingSurface from "@/components/fade-ui/morphing-surface/morphing-surface";

export function WorkspaceDock() {
  return <MorphingSurface defaultMode="idle" soundEnabled />;
}`,
    usageCode: `import MorphingSurface from "@/components/fade-ui/morphing-surface/morphing-surface";

export function FloatingActions() {
  return <MorphingSurface defaultMode="idle" />;
}`,
    props: [
      { name: "defaultMode", type: '"idle" | "share" | "feedback" | "invite" | "sent"', defaultValue: '"idle"', description: "Initial morphed surface state." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays soft tactile clicks on morph open, copy, and submit." },
    ],
  },
  "metaball-navbar": {
    code: `"use client";

import MetaballNavbar from "@/components/fade-ui/metaball-navbar/metaball-navbar";

export function HeaderNav() {
  return <MetaballNavbar defaultAccent="cobalt" soundEnabled />;
}`,
    usageCode: `import MetaballNavbar from "@/components/fade-ui/metaball-navbar/metaball-navbar";

export function FloatingNav() {
  return (
    <MetaballNavbar
      defaultAccent="cobalt"
      onSelect={(id) => console.log("Route", id)}
    />
  );
}`,
    props: [
      { name: "items", type: "MetaballNavItem[]", defaultValue: "4 routes", description: "Navigation pills fused into a flat bar via real-time WebGL GLSL smin metaball SDF." },
      { name: "defaultAccent", type: '"cobalt" | "emerald" | "coral"', defaultValue: '"cobalt"', description: "Hovered detached pill accent color that bleeds smoothly across the jelly bridge." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays soft liquid-droplet audio pop on detach and re-fuse." },
    ],
  },
  "jelly-dropdown": {
    code: `"use client";

import JellyDropdown from "@/components/fade-ui/jelly-dropdown/jelly-dropdown";

export function StatusPicker() {
  return <JellyDropdown defaultValue="review" soundEnabled />;
}`,
    usageCode: `import JellyDropdown from "@/components/fade-ui/jelly-dropdown/jelly-dropdown";

export function ProjectStatus() {
  return (
    <JellyDropdown
      defaultValue="active"
      defaultOpen={false}
      onChange={(id) => console.log("Status", id)}
    />
  );
}`,
    props: [
      { name: "options", type: "JellyStatusOption[]", defaultValue: "5 statuses", description: "Selectable status entries rendered inside the WebGL liquid menu surface." },
      { name: "defaultValue", type: "string", defaultValue: '"review"', description: "Initially active status ID." },
      { name: "defaultOpen", type: "boolean", defaultValue: "false", description: "Controls whether the liquid jelly menu starts open." },
    ],
  },
  "roller-select": {
    code: `"use client";

import RollerSelect from "@/components/fade-ui/roller-select/roller-select";

export function RegionSelect() {
  return <RollerSelect defaultValue="tyo" soundEnabled />;
}`,
    usageCode: `import RollerSelect from "@/components/fade-ui/roller-select/roller-select";

export function TimezoneDropdown() {
  return (
    <RollerSelect
      defaultValue="sf"
      defaultOpen={false}
      onChange={(id) => console.log("Region", id)}
    />
  );
}`,
    props: [
      { name: "options", type: "RollerSelectOption[]", defaultValue: "8 regions", description: "Options arranged on the 3D curved cylindrical roller drum." },
      { name: "defaultValue", type: "string", defaultValue: '"tyo"', description: "Initially centered option ID." },
      { name: "defaultOpen", type: "boolean", defaultValue: "true", description: "Controls whether the inline 3D roller starts expanded." },
    ],
  },
  "morph-submenu": {
    code: `"use client";

import MorphSubmenu from "@/components/fade-ui/morph-submenu/morph-submenu";

export function FileActions() {
  return <MorphSubmenu soundEnabled fadeEnabled />;
}`,
    usageCode: `import MorphSubmenu from "@/components/fade-ui/morph-submenu/morph-submenu";

export function DocumentMenu() {
  return <MorphSubmenu defaultOpen={false} fadeEnabled />;
}`,
    props: [
      { name: "defaultOpen", type: "boolean", defaultValue: "true", description: "Controls whether the Apple frosted glass dropdown starts open." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays soft tactile clicks on sub-menu morph and actions." },
      { name: "fadeEnabled", type: "boolean", defaultValue: "true", description: "Triggers HiDPI Fade pixel dispersion when deleting the file." },
    ],
  },
  "x-profile-card": {
    code: `"use client";

import XProfileCard from "@/components/fade-ui/x-profile-card/x-profile-card";

export function CreatorCard() {
  return (
    <XProfileCard
      name="VIKAS YADAV"
      handle="VikasYadav1518"
      following={83}
      followers={89}
      verified
    />
  );
}`,
    usageCode: `import XProfileCard from "@/components/fade-ui/x-profile-card/x-profile-card";

export function SocialEmbed() {
  return (
    <XProfileCard
      name="VIKAS YADAV"
      handle="VikasYadav1518"
      avatar="/images/x-profile/avatar.webp"
      banner="/images/x-profile/banner.webp"
    />
  );
}`,
    props: [
      { name: "name", type: "string", defaultValue: '"VIKAS YADAV"', description: "Display name rendered beside the scalloped verified badge." },
      { name: "handle", type: "string", defaultValue: '"VikasYadav1518"', description: "X username (without leading @) used for the handle and profile URL." },
      { name: "avatar", type: "string", defaultValue: '"/images/x-profile/avatar.webp"', description: "Circular profile image URL." },
      { name: "banner", type: "string", defaultValue: '"/images/x-profile/banner.webp"', description: "Header banner image with subtle 3D parallax tilt." },
      { name: "following", type: "number", defaultValue: "83", description: "Following count." },
      { name: "followers", type: "number", defaultValue: "89", description: "Base follower count (rolls smoothly +1 when Follow is toggled)." },
      { name: "verified", type: "boolean", defaultValue: "true", description: "Shows the scalloped blue verified badge." },
    ],
  },
  "x-tweet-card": {
    code: `"use client";

import XTweetCard from "@/components/fade-ui/x-tweet-card/x-tweet-card";

export function FeaturedPost() {
  return (
    <XTweetCard
      name="VIKAS YADAV"
      handle="VikasYadav1518"
      content="I build interfaces to impress myself."
    />
  );
}`,
    usageCode: `import XTweetCard from "@/components/fade-ui/x-tweet-card/x-tweet-card";

export function SocialProof() {
  return (
    <XTweetCard
      name="VIKAS YADAV"
      handle="VikasYadav1518"
      content="I build interfaces to impress myself."
      likes={1842}
      reposts={142}
    />
  );
}`,
    props: [
      { name: "name", type: "string", defaultValue: '"VIKAS YADAV"', description: "Author display name." },
      { name: "handle", type: "string", defaultValue: '"VikasYadav1518"', description: "Author handle (without leading @)." },
      { name: "content", type: "string", defaultValue: '"I build interfaces..."', description: "Main tweet text body." },
      { name: "reposts", type: "number", defaultValue: "142", description: "Base repost count (rolls live when toggled)." },
      { name: "likes", type: "number", defaultValue: "1842", description: "Base like count (rolls live with micro-dot heart burst)." },
    ],
  },
  "social-proof-wall": {
    code: `"use client";

import SocialProofWall from "@/components/fade-ui/social-proof-wall/social-proof-wall";

export function TestimonialsSection() {
  return <SocialProofWall soundEnabled />;
}`,
    usageCode: `import SocialProofWall from "@/components/fade-ui/social-proof-wall/social-proof-wall";

export function FounderWall() {
  return <SocialProofWall soundEnabled />;
}`,
    props: [
      { name: "items", type: "SocialEndorsement[]", defaultValue: "6 verified notes", description: "X-style endorsements rendered in an optical focus spotlight grid." },
      { name: "soundEnabled", type: "boolean", defaultValue: "true", description: "Plays soft tactile clicks on filter change, card focus, and like." },
    ],
  },
};

const PILLAR_EMPTY_META: Record<
  string,
  { label: string; hint: string; icon: typeof Layers }
> = {
  "pillar:components": { label: "Components", hint: "src/registry/components", icon: Layers },
  "pillar:ai": { label: "AI", hint: "src/registry/ai", icon: Cpu },
  "pillar:charts": { label: "Charts & Graphs", hint: "src/registry/charts", icon: Layers },
  "pillar:workflows": { label: "Workflows", hint: "src/registry/workflows", icon: GitBranch },
  "pillar:blocks": { label: "Blocks", hint: "src/registry/blocks", icon: Blocks },
  "pillar:illustrations": { label: "Illustrations", hint: "src/registry/illustrations", icon: Cpu },
  "pillar:screens": { label: "Templates", hint: "src/registry/templates", icon: LayoutTemplate },
};

function PillarEmptyPreview({ slug }: { slug: string }) {
  const meta = PILLAR_EMPTY_META[slug] ?? {
    label: "Registry Slot",
    hint: "Ready for live component",
    icon: Layers,
  };
  const Icon = meta.icon;

  return (
    <div className="flex w-full max-w-[240px] flex-col items-center justify-center rounded-[13px] border border-dashed border-black/[0.09] bg-background/60 px-4 py-6 text-center dark:border-white/[0.09] dark:bg-[#111114]/70">
      <span className="grid size-8 place-items-center rounded-[9px] bg-black/[0.045] text-muted-foreground dark:bg-white/[0.06]">
        <Icon className="size-4" strokeWidth={1.7} />
      </span>
      <span className="mt-2.5 text-[12px] font-medium text-foreground">{meta.label}</span>
      <span className="mt-0.5 text-[10.5px] text-muted-foreground">{meta.hint}</span>
    </div>
  );
}

export function renderRegistryPreview(
  slug: string,
  options?: RegistryPreviewOptions
): ReactNode {
  const renderer = REGISTRY_PREVIEW_MAP[slug];
  if (renderer) {
    return renderer(options);
  }
  return <PillarEmptyPreview slug={slug} />;
}

export function getRegistryDocsMeta(
  slug: string,
  name: string
): RegistryDocsMeta {
  if (REGISTRY_DOCS_MAP[slug]) {
    return REGISTRY_DOCS_MAP[slug];
  }

  const componentName = name.replace(/[^a-zA-Z0-9]/g, "") || "FadeComponent";

  return {
    code: `"use client";\n\nexport interface ${componentName}Props {\n  className?: string;\n}\n\nexport function ${componentName}({ className = "" }: ${componentName}Props) {\n  return <div className={className}>${name}</div>;\n}\n`,
    usageCode: `import { ${componentName} } from "@/components/ui/${slug}";\n\nexport function Example() {\n  return <${componentName} />;\n}\n`,
    props: [
      {
        name: "className",
        type: "string",
        defaultValue: '""',
        description: "Optional Tailwind classes merged onto the root container.",
      },
    ],
  };
}
