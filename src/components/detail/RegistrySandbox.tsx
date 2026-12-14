"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Blocks, Cpu, GitBranch, Layers, LayoutTemplate } from "lucide-react";
import {
  AgentApprovalGate,
  AgentBranchTimeline,
  AgentContextRouter,
  AgentMemoryGraph,
  AgentModelArena,
  AgentRunPipeline,
  AgentStateLoop,
  AgentWaterfallTrace,
  AiChatbotBlock,
  AiChatUi,
  AnalyticsOverviewBlock,
  AppleNotificationStack,
  BillingConsoleBlock,
  CalendarScheduleBlock,
  CommentThread,
  ConfettiButton,
  CoreStack,
  DynamicCheckout,
  DynamicIsland,
  EditorialBentoBlock,
  EventScheduler,
  GravityToastStack,
  InboxWorkspaceBlock,
  InteractiveFileTree,
  KanbanBoard,
  MechanicalKeyboard,
  MilestoneTaskCard,
  OnboardingFlowBlock,
  PocketWallet,
  SignaturePad,
  SmartCodeDiff,
  StackCarousel,
  TagInput,
  TaskManagerBlock,
} from "@/registry/components";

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
};

function AutoFitPreview({
  naturalWidth,
  naturalHeight,
  maxScale = 1,
  children,
}: {
  naturalWidth: number;
  naturalHeight: number;
  maxScale?: number;
  children: ReactNode;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(() => Math.min(maxScale, 300 / naturalWidth));

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      if (w > 0) {
        const next = Math.min(maxScale, w / naturalWidth);
        setScale((prev) => (Math.abs(prev - next) > 0.01 ? next : prev));
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [naturalWidth, maxScale]);

  const fittedHeight = Math.round(naturalHeight * scale);

  return (
    <div
      ref={hostRef}
      style={{ height: fittedHeight }}
      className="pointer-events-none relative w-full overflow-hidden select-none"
    >
      <div
        style={{
          width: naturalWidth,
          height: naturalHeight,
          transform: `translate(-50%, -50%) scale(${scale})`,
        }}
        className="absolute left-1/2 top-1/2 flex items-center justify-center"
      >
        {children}
      </div>
    </div>
  );
}

export const REGISTRY_PREVIEW_MAP: Record<
  string,
  (options?: RegistryPreviewOptions) => ReactNode
> = {
  "core-stack": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={580} naturalHeight={190} maxScale={0.86}>
        <CoreStack className="!py-4" accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
      </AutoFitPreview>
    ) : (
      <CoreStack accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
    ),
  "confetti-button": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={290} naturalHeight={96} maxScale={1}>
        <ConfettiButton accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
      </AutoFitPreview>
    ) : (
      <ConfettiButton accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
    ),
  "stack-carousel": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={680} naturalHeight={460} maxScale={0.78}>
        <StackCarousel
          className="!min-h-0 !p-4"
          accent={opts?.accentHex}
          soundEnabled={opts?.soundEnabled}
        />
      </AutoFitPreview>
    ) : (
      <StackCarousel accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
    ),
  "tag-input": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={460} naturalHeight={125} maxScale={0.9}>
        <TagInput accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
      </AutoFitPreview>
    ) : (
      <TagInput accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
    ),
  "event-scheduler": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={740} naturalHeight={475} maxScale={0.7}>
        <div className="w-[720px]">
          <EventScheduler accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
        </div>
      </AutoFitPreview>
    ) : (
      <div className="w-full max-w-[740px]">
        <EventScheduler accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
      </div>
    ),
  "dynamic-checkout": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={390} naturalHeight={445} maxScale={0.7}>
        <div className="w-[380px]">
          <DynamicCheckout accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
        </div>
      </AutoFitPreview>
    ) : (
      <DynamicCheckout accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
    ),
  "smart-code-diff": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={840} naturalHeight={560} maxScale={0.62}>
        <div className="w-[820px]">
          <SmartCodeDiff
            accent={opts?.accentHex}
            soundEnabled={opts?.soundEnabled}
            className="h-[550px]"
          />
        </div>
      </AutoFitPreview>
    ) : (
      <div className="w-full max-w-[900px]">
        <SmartCodeDiff accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
      </div>
    ),
  "signature-pad": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={440} naturalHeight={240} maxScale={0.86}>
        <div className="w-[420px]">
          <SignaturePad accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
        </div>
      </AutoFitPreview>
    ) : (
      <div className="w-full max-w-[440px]">
        <SignaturePad accent={opts?.accentHex} soundEnabled={opts?.soundEnabled} />
      </div>
    ),
  "apple-notifications": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={400} naturalHeight={440} maxScale={0.7}>
        <div className="w-[390px]">
          <AppleNotificationStack
            accent={opts?.accentHex}
            soundEnabled={opts?.soundEnabled}
          />
        </div>
      </AutoFitPreview>
    ) : (
      <AppleNotificationStack
        accent={opts?.accentHex}
        soundEnabled={opts?.soundEnabled}
      />
    ),
  "kanban-board": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={800} naturalHeight={400} maxScale={0.64}>
        <div className="w-[790px]">
          <KanbanBoard
            accent={opts?.accentHex}
            soundEnabled={opts?.soundEnabled}
          />
        </div>
      </AutoFitPreview>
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
      <AutoFitPreview naturalWidth={700} naturalHeight={360} maxScale={0.68}>
        <div className="w-[680px]">
          <DynamicIsland defaultState="music" soundEnabled={opts?.soundEnabled} />
        </div>
      </AutoFitPreview>
    ) : (
      <div className="w-full max-w-[700px]">
        <DynamicIsland defaultState="idle" soundEnabled={opts?.soundEnabled} />
      </div>
    ),
  "gravity-toast-stack": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={390} naturalHeight={255} maxScale={0.82}>
        <div className="w-[380px]">
          <GravityToastStack
            accent={opts?.accentHex}
            soundEnabled={opts?.soundEnabled}
          />
        </div>
      </AutoFitPreview>
    ) : (
      <GravityToastStack
        accent={opts?.accentHex}
        soundEnabled={opts?.soundEnabled}
      />
    ),
  "file-tree": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={290} naturalHeight={320} maxScale={0.84}>
        <div className="w-[274px]">
          <InteractiveFileTree
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
    ) : (
      <InteractiveFileTree
        accent={opts?.accentHex}
        soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
        interactive={opts?.interactive ?? true}
      />
    ),
  "comment-thread": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={390} naturalHeight={350} maxScale={0.78}>
        <div className="w-[378px]">
          <CommentThread
            accent={opts?.accentHex}
            soundEnabled={opts?.soundEnabled}
          />
        </div>
      </AutoFitPreview>
    ) : (
      <CommentThread
        accent={opts?.accentHex}
        soundEnabled={opts?.soundEnabled}
      />
    ),
  "pocket-wallet": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={400} naturalHeight={450} maxScale={0.64}>
        <div className="w-[390px]">
          <PocketWallet soundEnabled={opts?.soundEnabled} />
        </div>
      </AutoFitPreview>
    ) : (
      <PocketWallet soundEnabled={opts?.soundEnabled} />
    ),
  "mechanical-keyboard": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={620} naturalHeight={235} maxScale={0.76}>
        <div className="w-[610px]">
          <MechanicalKeyboard
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
    ) : (
      <div className="w-full max-w-[620px]">
        <MechanicalKeyboard
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "agent-run-pipeline": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={670} naturalHeight={515} maxScale={0.56}>
        <div className="w-[660px]">
          <AgentRunPipeline
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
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
      <AutoFitPreview naturalWidth={500} naturalHeight={420} maxScale={0.68}>
        <div className="w-[492px]">
          <AgentBranchTimeline
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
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
      <AutoFitPreview naturalWidth={700} naturalHeight={390} maxScale={0.6}>
        <div className="w-[688px]">
          <AgentWaterfallTrace
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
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
      <AutoFitPreview naturalWidth={700} naturalHeight={340} maxScale={0.62}>
        <div className="w-[688px]">
          <AgentStateLoop
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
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
      <AutoFitPreview naturalWidth={706} naturalHeight={355} maxScale={0.6}>
        <div className="w-[696px]">
          <AgentContextRouter
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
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
      <AutoFitPreview naturalWidth={676} naturalHeight={365} maxScale={0.62}>
        <div className="w-[660px]">
          <AgentModelArena
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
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
      <AutoFitPreview naturalWidth={706} naturalHeight={448} maxScale={0.56}>
        <div className="w-[696px]">
          <AgentApprovalGate
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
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
      <AutoFitPreview naturalWidth={552} naturalHeight={395} maxScale={0.68}>
        <div className="w-[540px]">
          <AgentMemoryGraph
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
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
      <AutoFitPreview naturalWidth={422} naturalHeight={395} maxScale={0.68}>
        <div className="w-[408px]">
          <MilestoneTaskCard
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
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
      <AutoFitPreview naturalWidth={940} naturalHeight={645} maxScale={0.44}>
        <div className="w-[920px]">
          <EditorialBentoBlock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
    ) : (
      <div className="w-full max-w-[920px]">
        <EditorialBentoBlock
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "ai-chatbot-block": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={880} naturalHeight={580} maxScale={0.46}>
        <div className="w-[860px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <AiChatbotBlock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
    ) : (
      <div className="w-full">
        <AiChatbotBlock
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "ai-chat-ui": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={840} naturalHeight={580} maxScale={0.46}>
        <div className="w-[820px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <AiChatUi
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
    ) : (
      <div className="w-full">
        <AiChatUi
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "task-manager-block": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={920} naturalHeight={580} maxScale={0.43}>
        <div className="w-[900px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <TaskManagerBlock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
    ) : (
      <div className="w-full">
        <TaskManagerBlock
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "analytics-overview-block": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={920} naturalHeight={580} maxScale={0.43}>
        <div className="w-[900px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <AnalyticsOverviewBlock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
    ) : (
      <div className="w-full">
        <AnalyticsOverviewBlock
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "onboarding-flow-block": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={920} naturalHeight={580} maxScale={0.43}>
        <div className="w-[900px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <OnboardingFlowBlock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
    ) : (
      <div className="w-full">
        <OnboardingFlowBlock
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "billing-console-block": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={920} naturalHeight={580} maxScale={0.43}>
        <div className="w-[900px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <BillingConsoleBlock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
    ) : (
      <div className="w-full">
        <BillingConsoleBlock
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "inbox-workspace-block": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={920} naturalHeight={580} maxScale={0.43}>
        <div className="w-[900px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <InboxWorkspaceBlock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
    ) : (
      <div className="w-full">
        <InboxWorkspaceBlock
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
  "calendar-schedule-block": (opts) =>
    opts?.compact ? (
      <AutoFitPreview naturalWidth={920} naturalHeight={580} maxScale={0.43}>
        <div className="w-[900px] overflow-hidden rounded-[16px] border border-black/[0.07] dark:border-transparent">
          <CalendarScheduleBlock
            accent={opts?.accentHex}
            soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
            interactive={opts?.interactive ?? false}
          />
        </div>
      </AutoFitPreview>
    ) : (
      <div className="w-full">
        <CalendarScheduleBlock
          accent={opts?.accentHex}
          soundEnabled={opts?.interactive === false ? false : opts?.soundEnabled}
          interactive={opts?.interactive ?? true}
        />
      </div>
    ),
};

export const REGISTRY_DOCS_MAP: Record<string, RegistryDocsMeta> = {
  "core-stack": {
    code: `"use client";

import { motion } from "motion/react";
import { DEFAULT_CORE_STACK, type CoreStackProps } from "@/components/ui/core-stack";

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
    usageCode: `import { CoreStack } from "@/components/ui/core-stack";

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
    usageCode: `import { ConfettiButton } from "@/components/ui/confetti-button";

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

import { StackCarousel } from "@/registry/components/stack-carousel";

// Full swipeable 3D card stack with spring drag-throw physics,
// bespoke architectural SVG cards, and synchronized expandable inspector.
export { StackCarousel };`,
    usageCode: `import { StackCarousel } from "@/components/ui/stack-carousel";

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
  "tag-input": {
    code: `"use client";

import { TagInput } from "@/registry/components/tag-input";

// Recessed double-bordered tag composer with spring popLayout chips,
// Enter / comma commit, Backspace removal, and tabular limit counter.
export { TagInput };`,
    usageCode: `import { TagInput } from "@/components/ui/tag-input";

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

import { EventScheduler } from "@/registry/components/event-scheduler";

// Interactive Month & Agenda calendar with day indicators,
// inline spring event creation modal, deletion, and CSV export.
export { EventScheduler };`,
    usageCode: `import { EventScheduler } from "@/components/ui/event-scheduler";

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

import { DynamicCheckout } from "@/registry/components/dynamic-checkout";

// 4-step morphing checkout flow with directional blur-slide transitions
// and an interactive 3D flipping payment card on CVV focus.
export { DynamicCheckout };`,
    usageCode: `import { DynamicCheckout } from "@/components/ui/dynamic-checkout";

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

import { SmartCodeDiff } from "@/registry/components/smart-code-diff";

// Adaptive Light & Dark split/unified code diff inspector
// with file tabs, copy action, and sliding spring terminal drawer.
export { SmartCodeDiff };`,
    usageCode: `import { SmartCodeDiff } from "@/components/ui/smart-code-diff";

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

import { SignaturePad } from "@/registry/components/signature-pad";

// Pressure-reactive HiDPI canvas signature pad with pixel-dust evaporation,
// floating confirm dock, verification overlay, and PNG download.
export { SignaturePad };`,
    usageCode: `import { SignaturePad } from "@/components/ui/signature-pad";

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

import { AppleNotificationStack } from "@/registry/components/apple-notifications/apple-notifications";

export { AppleNotificationStack };`,
    usageCode: `import { AppleNotificationStack } from "@/components/ui/apple-notifications";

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

import KanbanBoard from "@/registry/components/kanban-board/kanban-board";

export default KanbanBoard;`,
    usageCode: `import KanbanBoard from "@/components/ui/kanban-board";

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

import DynamicIsland from "@/registry/components/dynamic-island/dynamic-island";

export default DynamicIsland;`,
    usageCode: `import DynamicIsland from "@/components/ui/dynamic-island";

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

import GravityToastStack from "@/registry/components/gravity-toast-stack/gravity-toast-stack";

export default GravityToastStack;`,
    usageCode: `import GravityToastStack from "@/components/ui/gravity-toast-stack";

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

import InteractiveFileTree from "@/registry/components/file-tree/file-tree";

export default InteractiveFileTree;`,
    usageCode: `import InteractiveFileTree from "@/components/ui/file-tree";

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

import CommentThread from "@/registry/components/comment-thread/comment-thread";

export default CommentThread;`,
    usageCode: `import CommentThread from "@/components/ui/comment-thread";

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

import PocketWallet from "@/registry/components/pocket-wallet/pocket-wallet";

export default PocketWallet;`,
    usageCode: `import PocketWallet from "@/components/ui/pocket-wallet";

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

import MechanicalKeyboard from "@/registry/components/mechanical-keyboard/mechanical-keyboard";

export default MechanicalKeyboard;`,
    usageCode: `import MechanicalKeyboard from "@/components/ui/mechanical-keyboard";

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

import AgentRunPipeline from "@/registry/components/agent-run-pipeline/agent-run-pipeline";

export default AgentRunPipeline;`,
    usageCode: `import AgentRunPipeline from "@/components/ui/agent-run-pipeline";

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

import AgentBranchTimeline from "@/registry/components/agent-branch-timeline/agent-branch-timeline";

export default AgentBranchTimeline;`,
    usageCode: `import AgentBranchTimeline from "@/components/ui/agent-branch-timeline";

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

import AgentWaterfallTrace from "@/registry/components/agent-waterfall-trace/agent-waterfall-trace";

export default AgentWaterfallTrace;`,
    usageCode: `import AgentWaterfallTrace from "@/components/ui/agent-waterfall-trace";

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

import AgentStateLoop from "@/registry/components/agent-state-loop/agent-state-loop";

export default AgentStateLoop;`,
    usageCode: `import AgentStateLoop from "@/components/ui/agent-state-loop";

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

import AgentContextRouter from "@/registry/components/agent-context-router/agent-context-router";

export default AgentContextRouter;`,
    usageCode: `import AgentContextRouter from "@/components/ui/agent-context-router";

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

import AgentModelArena from "@/registry/components/agent-model-arena/agent-model-arena";

export default AgentModelArena;`,
    usageCode: `import AgentModelArena from "@/components/ui/agent-model-arena";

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

import AgentApprovalGate from "@/components/ui/agent-approval-gate";

export function ProductionGate() {
  return <AgentApprovalGate accent="#2563eb" />;
}`,
    usageCode: `import { AgentApprovalGate } from "@/components/ui/agent-approval-gate";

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

import AgentMemoryGraph from "@/components/ui/agent-memory-graph";

export function SemanticRecall() {
  return <AgentMemoryGraph accent="#2563eb" />;
}`,
    usageCode: `import { AgentMemoryGraph } from "@/components/ui/agent-memory-graph";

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

import MilestoneTaskCard from "@/components/blocks/milestone-task-card";

export function SprintMilestone() {
  return <MilestoneTaskCard />;
}`,
    usageCode: `import { MilestoneTaskCard } from "@/components/blocks/milestone-task-card";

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

import EditorialBentoBlock from "@/components/blocks/editorial-bento-block";

export function FeaturesSection() {
  return <EditorialBentoBlock accent="#2563eb" />;
}`,
    usageCode: `import { EditorialBentoBlock } from "@/components/blocks/editorial-bento-block";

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

import AiChatbotBlock from "@/components/blocks/ai-chatbot-block";

export function AiWorkspaceView() {
  return <AiChatbotBlock accent="#2563eb" />;
}`,
    usageCode: `import AiChatbotBlock from "@/components/blocks/ai-chatbot-block";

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

import AiChatUi from "@/components/blocks/ai-chat-ui";

export function ChatPage() {
  return <AiChatUi accent="#2563eb" />;
}`,
    usageCode: `import AiChatUi from "@/components/blocks/ai-chat-ui";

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

import TaskManagerBlock from "@/components/blocks/task-manager-block";

export function SprintWorkspace() {
  return <TaskManagerBlock accent="#2563eb" />;
}`,
    usageCode: `import TaskManagerBlock from "@/components/blocks/task-manager-block";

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

import AnalyticsOverviewBlock from "@/components/blocks/analytics-overview-block";

export function ExecutiveTelemetry() {
  return <AnalyticsOverviewBlock accent="#2563eb" />;
}`,
    usageCode: `import AnalyticsOverviewBlock from "@/components/blocks/analytics-overview-block";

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

import OnboardingFlowBlock from "@/components/blocks/onboarding-flow-block";

export function WorkspaceSetup() {
  return <OnboardingFlowBlock accent="#2563eb" />;
}`,
    usageCode: `import OnboardingFlowBlock from "@/components/blocks/onboarding-flow-block";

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

import BillingConsoleBlock from "@/components/blocks/billing-console-block";

export function BillingAccessConsole() {
  return <BillingConsoleBlock accent="#2563eb" />;
}`,
    usageCode: `import BillingConsoleBlock from "@/components/blocks/billing-console-block";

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

import InboxWorkspaceBlock from "@/components/blocks/inbox-workspace-block";

export function TeamInbox() {
  return <InboxWorkspaceBlock accent="#2563eb" />;
}`,
    usageCode: `import InboxWorkspaceBlock from "@/components/blocks/inbox-workspace-block";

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

import CalendarScheduleBlock from "@/components/blocks/calendar-schedule-block";

export function TeamCalendar() {
  return <CalendarScheduleBlock accent="#2563eb" />;
}`,
    usageCode: `import CalendarScheduleBlock from "@/components/blocks/calendar-schedule-block";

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
};

const PILLAR_EMPTY_META: Record<
  string,
  { label: string; hint: string; icon: typeof Layers }
> = {
  "pillar:components": { label: "Components", hint: "src/registry/components", icon: Layers },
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
