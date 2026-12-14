"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Globe2,
  Layers,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import {
  ACCENT_CHOICES,
  AVATAR_TINTS,
  DEPLOYMENT_PROFILES,
  getMonogram,
  INITIAL_TEAM,
  ONBOARDING_STEPS,
  OWNER_AVATAR,
  OWNER_NAME,
  PROVISION_TASKS,
  REGIONS,
  ROLE_CYCLE,
  SILK_EASE,
  slugifyWorkspace,
  SPRING_SNAPPY,
  STACK_CHOICES,
} from "./constants";
import { LivePreviewPane } from "./live-preview-pane";
import { ProvisionStep } from "./provision-step";
import { StepRail } from "./step-rail";
import { TeamStep } from "./team-step";
import type {
  DeploymentProfileId,
  OnboardingFlowBlockProps,
  OnboardingStepId,
  RegionId,
  SurfacePreset,
  TeamInvite,
  TeamRole,
} from "./types";

const STEP_VARIANTS = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? 14 : -14,
    filter: "blur(3px)",
  }),
  center: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? -14 : 14,
    filter: "blur(3px)",
  }),
};

/**
 * Fade UI — SaaS Workspace Onboarding + Live Preview Block:
 * - 4-step wizard with 32-segment precision progress beam & directional blur-fade transitions
 * - Rich Workspace config: namespace + availability pill, region latency bars, brand accent, live Paper Light / Matte Dark surface switch, and Deployment Profile
 * - Double-bezel Live Workspace Shell with Deep-Edge -> Feathered-Bloom spreading top aura & 24-segment readiness meter
 * - Reverse Fade coalescence on invite add & real-pixel Canvas dispersion on invite remove + Undo
 */
export default function OnboardingFlowBlock({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: OnboardingFlowBlockProps) {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const manualSurfaceRef = useRef<boolean>(false);
  const initialAccent = accent && accent !== "#141416" ? accent : "#2563eb";

  const [stepId, setStepId] = useState<OnboardingStepId>("workspace");
  const [direction, setDirection] = useState<number>(1);
  const [maxReachedIdx, setMaxReachedIdx] = useState<number>(0);

  const [workspaceName, setWorkspaceName] = useState<string>("Northstar Studio");
  const [regionId, setRegionId] = useState<RegionId>("us-east");
  const [profileId, setProfileId] = useState<DeploymentProfileId>("team");
  const [surfacePreset, setSurfacePreset] = useState<SurfacePreset>("light");
  const [selectedAccent, setSelectedAccent] = useState<string>(initialAccent);
  const [auraStamp, setAuraStamp] = useState<number>(0);
  const [selectedStackIds, setSelectedStackIds] = useState<string[]>([
    "nextjs",
    "tailwind",
    "motion",
    "typescript",
  ]);
  const [team, setTeam] = useState<TeamInvite[]>(INITIAL_TEAM);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [lastRemoved, setLastRemoved] = useState<TeamInvite | null>(null);
  const [provisionDone, setProvisionDone] = useState<number>(0);

  const undoTimerRef = useRef<number | null>(null);
  const addTimerRef = useRef<number | null>(null);
  const provTimersRef = useRef<number[]>([]);

  useEffect(() => {
    const syncSurfaceWithStage = () => {
      if (manualSurfaceRef.current) return;
      const el = rootRef.current;
      const stageIsDark =
        Boolean(el?.closest(".dark")) ||
        document.documentElement.classList.contains("dark");
      setSurfacePreset(stageIsDark ? "dark" : "light");
    };
    syncSurfaceWithStage();

    const observer = new MutationObserver(syncSurfaceWithStage);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    const darkHost = rootRef.current?.parentElement?.closest("[class]");
    if (darkHost && darkHost !== document.documentElement) {
      observer.observe(darkHost, { attributes: true, attributeFilter: ["class"] });
    }

    return () => {
      observer.disconnect();
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      if (addTimerRef.current) window.clearTimeout(addTimerRef.current);
      provTimersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const clearProvisionTimers = () => {
    provTimersRef.current.forEach((t) => window.clearTimeout(t));
    provTimersRef.current = [];
  };

  const startProvisioning = () => {
    clearProvisionTimers();
    setProvisionDone(0);
    PROVISION_TASKS.forEach((_, idx) => {
      const timer = window.setTimeout(() => {
        setProvisionDone(idx + 1);
        if (soundEnabled) {
          playSound(idx === PROVISION_TASKS.length - 1 ? "copy" : "tick");
        }
      }, 520 + idx * 540);
      provTimersRef.current.push(timer);
    });
  };

  const currentStep =
    ONBOARDING_STEPS.find((s) => s.id === stepId) ?? ONBOARDING_STEPS[0];

  const goToStep = (nextId: OnboardingStepId) => {
    const nextMeta =
      ONBOARDING_STEPS.find((s) => s.id === nextId) ?? ONBOARDING_STEPS[0];
    setDirection(nextMeta.index >= currentStep.index ? 1 : -1);
    setStepId(nextId);
    setMaxReachedIdx((m) => Math.max(m, nextMeta.index));
    setAuraStamp((n) => n + 1);
    if (soundEnabled) playSound("tick");
    if (nextId === "launch") {
      startProvisioning();
    } else {
      clearProvisionTimers();
    }
  };

  const handleNext = () => {
    if (!interactive) return;
    const next = ONBOARDING_STEPS[currentStep.index + 1];
    if (next) goToStep(next.id);
  };

  const handleBack = () => {
    if (!interactive) return;
    const prev = ONBOARDING_STEPS[currentStep.index - 1];
    if (prev) goToStep(prev.id);
  };

  const handleReset = () => {
    if (!interactive) return;
    if (soundEnabled) playSound("tick");
    clearProvisionTimers();
    setDirection(-1);
    setStepId("workspace");
    setMaxReachedIdx(0);
    setWorkspaceName("Northstar Studio");
    setRegionId("us-east");
    setProfileId("team");
    manualSurfaceRef.current = false;
    const stageIsDark =
      Boolean(rootRef.current?.closest(".dark")) ||
      document.documentElement.classList.contains("dark");
    setSurfacePreset(stageIsDark ? "dark" : "light");
    setSelectedAccent(initialAccent);
    setSelectedStackIds(["nextjs", "tailwind", "motion", "typescript"]);
    setTeam(INITIAL_TEAM);
    setProvisionDone(0);
    setLastRemoved(null);
    setAuraStamp((n) => n + 1);
  };

  const handleToggleStack = (id: string) => {
    if (!interactive) return;
    if (soundEnabled) playSound("tick");
    setSelectedStackIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddInvite = (name: string, email: string, role: TeamRole) => {
    if (soundEnabled) playSound("copy");
    const tint = AVATAR_TINTS[team.length % AVATAR_TINTS.length];
    const created: TeamInvite = {
      id: `inv-${Date.now()}`,
      name,
      email,
      role,
      initials: getMonogram(name),
      tint,
    };
    setTeam((prev) => [created, ...prev]);
    setJustAddedId(created.id);
    if (addTimerRef.current) window.clearTimeout(addTimerRef.current);
    addTimerRef.current = window.setTimeout(() => setJustAddedId(null), 950);
  };

  const handleCycleRole = (id: string) => {
    if (soundEnabled) playSound("tick");
    setTeam((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const nextRole =
          ROLE_CYCLE[(ROLE_CYCLE.indexOf(m.role) + 1) % ROLE_CYCLE.length];
        return { ...m, role: nextRole };
      })
    );
  };

  const handleRemoveInvite = (invite: TeamInvite) => {
    if (soundEnabled) playSound("morph");
    setTeam((prev) => prev.filter((m) => m.id !== invite.id));
    setLastRemoved(invite);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setLastRemoved(null), 4000);
  };

  const handleUndoRemove = () => {
    if (!lastRemoved) return;
    if (soundEnabled) playSound("tick");
    setTeam((prev) => [lastRemoved, ...prev]);
    setJustAddedId(lastRemoved.id);
    if (addTimerRef.current) window.clearTimeout(addTimerRef.current);
    addTimerRef.current = window.setTimeout(() => setJustAddedId(null), 950);
    setLastRemoved(null);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  };

  const isProvisioned =
    stepId === "launch" && provisionDone >= PROVISION_TASKS.length;

  const readinessPct =
    stepId === "launch"
      ? Math.min(
          100,
          75 + Math.round((provisionDone / PROVISION_TASKS.length) * 25)
        )
      : 25 + currentStep.index * 25;

  const totalBundleKb = STACK_CHOICES.filter((s) =>
    selectedStackIds.includes(s.id)
  ).reduce((acc, s) => acc + s.sizeKb, 0);

  return (
    <div className="@container w-full">
      <div
        ref={rootRef}
        className={cn(
          "relative flex h-[580px] w-full flex-col overflow-hidden bg-[#f1f2f5] font-sans select-none dark:bg-[#0f0f12]",
          className
        )}
      >
        {/* TOP WORKSPACE SETUP HEADER */}
        <header className="flex h-[48px] shrink-0 items-center justify-between gap-2 bg-white px-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] @min-[640px]:px-4 dark:bg-[#141419] dark:shadow-none">
          <div className="flex items-center gap-2.5">
            <img
              src={OWNER_AVATAR}
              alt={OWNER_NAME}
              className="size-7 rounded-full object-cover ring-[1.5px] ring-black/[0.06] dark:ring-white/[0.1]"
            />
            <div className="leading-[1.2]">
              <div className="flex items-center gap-1.5">
                <h3 className="text-[12px] font-medium tracking-[-0.016em] text-foreground">
                  Workspace Setup
                </h3>
                <span className="rounded-[5px] bg-[#f1f3f7] px-1.5 py-[0.5px] text-[9px] font-medium text-muted-foreground tabular-nums dark:bg-[#22222d]">
                  {currentStep.index + 1}/{ONBOARDING_STEPS.length}
                </span>
              </div>
              <span className="block text-[9.5px] text-muted-foreground tabular-nums">
                {OWNER_NAME} · {readinessPct}% configured
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#f3f4f7] px-2.5 text-[10.5px] font-medium text-muted-foreground transition-colors hover:bg-[#e8eaf0] hover:text-foreground dark:bg-[#1d1d26] dark:hover:bg-[#252531]"
          >
            <RotateCcw className="size-3" strokeWidth={1.9} />
            <span>Reset</span>
          </button>
        </header>

        {/* MAIN TWO-PANE ONBOARDING STAGE */}
        <div className="no-scrollbar grid min-h-0 flex-1 grid-cols-1 gap-2.5 overflow-y-auto p-2.5 @min-[740px]:grid-cols-12 @min-[740px]:overflow-hidden">
          {/* LEFT (7 cols): High-Density Borderless Multi-Step Wizard Card */}
          <div className="flex min-h-[450px] flex-col justify-between overflow-hidden rounded-[13px] bg-white p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] @min-[740px]:col-span-7 @min-[740px]:min-h-0 dark:bg-[#16161d] dark:shadow-none">
            {/* Top Segmented Progress Rail + Step Header */}
            <div className="shrink-0">
              <StepRail
                currentStepId={stepId}
                maxReachedIndex={maxReachedIdx}
                accentColor={selectedAccent}
                interactive={interactive}
                onJumpStep={goToStep}
              />

              <div className="mt-1.5 px-0.5">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`head-${stepId}`}
                    initial={{ opacity: 0, y: 3, filter: "blur(2px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -3, filter: "blur(2px)" }}
                    transition={{ duration: 0.18, ease: SILK_EASE }}
                  >
                    <h4 className="text-[14.5px] font-medium tracking-[-0.022em] text-foreground">
                      {currentStep.headline}
                    </h4>
                    <p className="mt-0.5 text-[10.5px] leading-[1.4] text-muted-foreground">
                      {currentStep.subtitle}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Step Body with Directional Blur-Fade Morph */}
            <div className="mt-3 min-h-0 flex-1 overflow-hidden px-0.5">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                {stepId === "workspace" && (
                  <motion.div
                    key="workspace"
                    custom={direction}
                    variants={STEP_VARIANTS}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.22, ease: SILK_EASE }}
                    className="space-y-3"
                  >
                    {/* Row 1: Workspace Name + Live Domain Availability Pill */}
                    <div className="grid grid-cols-1 gap-2 @min-[640px]:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[10px] font-medium text-muted-foreground">
                          Workspace name
                        </label>
                        <input
                          type="text"
                          value={workspaceName}
                          onChange={(e) => setWorkspaceName(e.target.value)}
                          maxLength={28}
                          placeholder="e.g. Northstar Studio"
                          className="h-8.5 w-full rounded-[8.5px] bg-[#f3f4f7] px-2.5 text-[11.5px] font-medium text-foreground placeholder:text-muted-foreground/50 outline-none transition-colors focus:bg-[#eceef3] dark:bg-[#1d1d26] dark:focus:bg-[#23232f]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[10px] font-medium text-muted-foreground">
                          Namespace URL
                        </label>
                        <div className="flex h-8.5 items-center justify-between gap-1.5 rounded-[8.5px] bg-[#f3f4f7] px-2.5 text-[11px] dark:bg-[#1d1d26]">
                          <span className="truncate text-muted-foreground tabular-nums">
                            fadeui.app/
                            <strong className="font-medium text-foreground">
                              {slugifyWorkspace(workspaceName)}
                            </strong>
                          </span>
                          <span className="shrink-0 rounded-[4.5px] bg-emerald-500/[0.11] px-1.5 py-[1px] text-[8.5px] font-medium text-emerald-700 dark:bg-emerald-400/[0.14] dark:text-emerald-300">
                            Free
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Row 2: Primary Edge Region with Live Signal Bars */}
                    <div>
                      <label className="mb-1 block text-[10px] font-medium text-muted-foreground">
                        Primary edge region
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {REGIONS.map((reg) => {
                          const active = reg.id === regionId;
                          return (
                            <button
                              key={reg.id}
                              type="button"
                              onClick={() => {
                                if (!interactive) return;
                                if (soundEnabled) playSound("tick");
                                setRegionId(reg.id);
                                setAuraStamp((n) => n + 1);
                              }}
                              className={cn(
                                "relative flex cursor-pointer flex-col items-start rounded-[9.5px] px-2.5 py-2 text-left transition-colors",
                                active
                                  ? "bg-[#eaeff9] dark:bg-[#222638]"
                                  : "bg-[#f5f6f9] hover:bg-[#eef0f5] dark:bg-[#1c1c24] dark:hover:bg-[#22222c]"
                              )}
                            >
                              <div className="flex w-full items-center justify-between gap-1">
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground">
                                  <Globe2 className="size-3 opacity-70" strokeWidth={1.8} />
                                  <span>{reg.label}</span>
                                </span>
                                {/* 3-Bar Live Latency Signal Indicator */}
                                <span
                                  aria-hidden="true"
                                  className="inline-flex h-2.5 items-end gap-[1.5px]"
                                >
                                  {[1, 2, 3].map((b) => (
                                    <span
                                      key={b}
                                      style={{ height: `${b * 33}%` }}
                                      className={cn(
                                        "w-[2px] rounded-full",
                                        b <= reg.bars
                                          ? "bg-emerald-500"
                                          : "bg-black/[0.12] dark:bg-white/[0.15]"
                                      )}
                                    />
                                  ))}
                                </span>
                              </div>
                              <span className="mt-1 text-[9.5px] text-muted-foreground tabular-nums">
                                {reg.city} · {reg.latency}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Row 3: Brand Accent Swatches + Live Preview Surface Mode Toggle */}
                    <div className="grid grid-cols-1 gap-2 @min-[640px]:grid-cols-12">
                      <div className="@min-[640px]:col-span-7">
                        <label className="mb-1 block text-[10px] font-medium text-muted-foreground">
                          Brand accent token
                        </label>
                        <div className="flex flex-wrap items-center gap-1">
                          {ACCENT_CHOICES.map((choice) => {
                            const active =
                              selectedAccent.toLowerCase() ===
                              choice.hex.toLowerCase();
                            return (
                              <button
                                key={choice.id}
                                type="button"
                                onClick={() => {
                                  if (!interactive) return;
                                  if (soundEnabled) playSound("tick");
                                  setSelectedAccent(choice.hex);
                                  setAuraStamp((n) => n + 1);
                                }}
                                className={cn(
                                  "inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-[8px] px-2 text-[10px] font-medium transition-colors",
                                  active
                                    ? "bg-[#eaedf5] text-foreground dark:bg-[#252534]"
                                    : "bg-[#f5f6f9] text-muted-foreground hover:bg-[#eff1f6] hover:text-foreground dark:bg-[#1c1c24] dark:hover:bg-[#22222c]"
                                )}
                              >
                                <span
                                  style={{ backgroundColor: choice.hex }}
                                  className="grid size-3 place-items-center rounded-full"
                                >
                                  {active && (
                                    <Check className="size-2 text-white" strokeWidth={3} />
                                  )}
                                </span>
                                <span>{choice.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="@min-[640px]:col-span-5">
                        <label className="mb-1 block text-[10px] font-medium text-muted-foreground">
                          Preview surface
                        </label>
                        <LayoutGroup id={`${uid}-surf`}>
                          <div className="grid h-7.5 grid-cols-2 gap-0.5 rounded-[8px] bg-[#f1f2f6] p-[2.5px] dark:bg-[#111117]">
                            {(
                              [
                                { id: "light" as const, label: "Light", icon: Sun },
                                { id: "dark" as const, label: "Matte", icon: Moon },
                              ] as const
                            ).map((mode) => {
                              const Icon = mode.icon;
                              const active = surfacePreset === mode.id;
                              return (
                                <button
                                  key={mode.id}
                                  type="button"
                                  onClick={() => {
                                    if (!interactive) return;
                                    if (soundEnabled) playSound("tick");
                                    manualSurfaceRef.current = true;
                                    setSurfacePreset(mode.id);
                                    setAuraStamp((n) => n + 1);
                                  }}
                                  className={cn(
                                    "relative inline-flex cursor-pointer items-center justify-center gap-1 rounded-[6px] text-[10px] font-medium transition-colors",
                                    active
                                      ? "text-foreground"
                                      : "text-muted-foreground hover:text-foreground"
                                  )}
                                >
                                  {active && (
                                    <motion.span
                                      layoutId={`${uid}-surf-pill`}
                                      transition={SPRING_SNAPPY}
                                      className="pointer-events-none absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#242431] dark:shadow-none"
                                    />
                                  )}
                                  <Icon className="relative z-10 size-3 opacity-75" strokeWidth={1.85} />
                                  <span className="relative z-10">{mode.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </LayoutGroup>
                      </div>
                    </div>

                    {/* Row 4: Deployment Scale Profile (Fills Lower Wizard with Purposeful Control!) */}
                    <div>
                      <label className="mb-1 block text-[10px] font-medium text-muted-foreground">
                        Deployment profile
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {DEPLOYMENT_PROFILES.map((prof) => {
                          const active = prof.id === profileId;
                          return (
                            <button
                              key={prof.id}
                              type="button"
                              onClick={() => {
                                if (!interactive) return;
                                if (soundEnabled) playSound("tick");
                                setProfileId(prof.id);
                                setAuraStamp((n) => n + 1);
                              }}
                              className={cn(
                                "flex cursor-pointer flex-col items-start rounded-[9.5px] px-2.5 py-2 text-left transition-colors",
                                active
                                  ? "bg-[#eaeff9] dark:bg-[#222638]"
                                  : "bg-[#f5f6f9] hover:bg-[#eef0f5] dark:bg-[#1c1c24] dark:hover:bg-[#22222c]"
                              )}
                            >
                              <div className="flex w-full items-center justify-between gap-1">
                                <span className="truncate text-[10.5px] font-medium text-foreground">
                                  {prof.label}
                                </span>
                                {active && (
                                  <ShieldCheck
                                    style={{ color: selectedAccent }}
                                    className="size-3 shrink-0"
                                    strokeWidth={2.2}
                                  />
                                )}
                              </div>
                              <span className="mt-0.5 truncate text-[9px] text-muted-foreground">
                                {prof.meta}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}

                {stepId === "stack" && (
                  <motion.div
                    key="stack"
                    custom={direction}
                    variants={STEP_VARIANTS}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.22, ease: SILK_EASE }}
                    className="flex h-full flex-col justify-between gap-2.5"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      {STACK_CHOICES.map((item) => {
                        const active = selectedStackIds.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleToggleStack(item.id)}
                            className={cn(
                              "group flex cursor-pointer items-center justify-between gap-2 rounded-[10px] px-3 py-2.5 text-left transition-colors",
                              active
                                ? "bg-[#eaeff9] dark:bg-[#222536]"
                                : "bg-[#f5f6f9] hover:bg-[#eef0f5] dark:bg-[#1c1c24] dark:hover:bg-[#22222c]"
                            )}
                          >
                            <div className="min-w-0 leading-[1.25]">
                              <p className="truncate text-[11.5px] font-medium text-foreground">
                                {item.label}
                              </p>
                              <p className="mt-0.5 truncate text-[9.5px] text-muted-foreground tabular-nums">
                                {item.category} ·{" "}
                                {item.sizeKb === 0 ? "0 kB" : `${item.sizeKb} kB`}
                              </p>
                            </div>

                            <span
                              style={
                                active
                                  ? { backgroundColor: selectedAccent }
                                  : undefined
                              }
                              className={cn(
                                "grid size-5 shrink-0 place-items-center rounded-[6px] transition-colors",
                                active
                                  ? "text-white"
                                  : "bg-black/[0.06] text-muted-foreground/50 dark:bg-white/[0.07]"
                              )}
                            >
                              {active ? (
                                <Check className="size-3" strokeWidth={2.5} />
                              ) : (
                                <Layers className="size-2.5" strokeWidth={1.8} />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Runtime Footprint Telemetry Strip */}
                    <div className="flex items-center justify-between rounded-[9.5px] bg-[#f5f6fa] px-3 py-2 text-[10px] tabular-nums dark:bg-[#1b1b24]">
                      <span className="text-muted-foreground">
                        <strong className="font-medium text-foreground">
                          {selectedStackIds.length}/{STACK_CHOICES.length}
                        </strong>{" "}
                        armed ·{" "}
                        <strong className="font-medium text-foreground">
                          {totalBundleKb.toFixed(1)} kB
                        </strong>{" "}
                        gzip
                      </span>
                      <span className="rounded-[5px] bg-emerald-500/[0.1] px-1.5 py-[1px] text-[9px] font-medium text-emerald-700 dark:bg-emerald-400/[0.13] dark:text-emerald-300">
                        Tree-shakeable
                      </span>
                    </div>
                  </motion.div>
                )}

                {stepId === "team" && (
                  <motion.div
                    key="team"
                    custom={direction}
                    variants={STEP_VARIANTS}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.22, ease: SILK_EASE }}
                    className="h-full"
                  >
                    <TeamStep
                      team={team}
                      justAddedId={justAddedId}
                      accentHex={selectedAccent}
                      interactive={interactive}
                      onAddInvite={handleAddInvite}
                      onCycleRole={handleCycleRole}
                      onRemoveInvite={handleRemoveInvite}
                    />
                  </motion.div>
                )}

                {stepId === "launch" && (
                  <motion.div
                    key="launch"
                    custom={direction}
                    variants={STEP_VARIANTS}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.22, ease: SILK_EASE }}
                    className="h-full"
                  >
                    <ProvisionStep
                      completedCount={provisionDone}
                      accentHex={selectedAccent}
                      workspaceName={workspaceName}
                      teamCount={team.length}
                      stackCount={selectedStackIds.length}
                      onReplay={startProvisioning}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Wizard Footer Controls */}
            <div className="mt-2.5 flex shrink-0 items-center justify-between border-t border-black/[0.05] pt-2.5 dark:border-white/[0.05]">
              <button
                type="button"
                disabled={currentStep.index === 0}
                onClick={handleBack}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-[8px] px-2.5 text-[11px] font-medium transition-colors",
                  currentStep.index === 0
                    ? "cursor-not-allowed text-muted-foreground/40"
                    : "cursor-pointer text-muted-foreground hover:bg-[#f3f4f7] hover:text-foreground dark:hover:bg-[#20202b]"
                )}
              >
                <ArrowLeft className="size-3.5" strokeWidth={1.9} />
                <span>Back</span>
              </button>

              {stepId !== "launch" ? (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={handleNext}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8.5px] bg-[#2a2d36] px-3.5 text-[11px] font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.09)] transition-colors hover:bg-[#1f222a] dark:bg-[#eceef2] dark:text-[#141416] dark:hover:bg-white"
                >
                  <span>
                    {stepId === "team" ? "Launch workspace" : "Continue"}
                  </span>
                  <ArrowRight className="size-3.5" strokeWidth={2} />
                </motion.button>
              ) : (
                <span className="text-[10.5px] font-medium text-muted-foreground tabular-nums">
                  {isProvisioned
                    ? "4/4 commits verified"
                    : `Commit ${Math.min(PROVISION_TASKS.length, provisionDone + 1)}/${PROVISION_TASKS.length}`}
                </span>
              )}
            </div>
          </div>

          {/* RIGHT (5 cols): Double-Bezel Live Workspace Shell */}
          <div className="min-h-[380px] @min-[740px]:col-span-5 @min-[740px]:min-h-0">
            <LivePreviewPane
              workspaceName={workspaceName}
              regionId={regionId}
              profileId={profileId}
              surfacePreset={surfacePreset}
              accentHex={selectedAccent}
              auraStamp={auraStamp}
              selectedStackIds={selectedStackIds}
              team={team}
              readinessPct={readinessPct}
              isProvisioned={isProvisioned}
              soundEnabled={soundEnabled}
              interactive={interactive}
            />
          </div>
        </div>

        {/* FLOATING UNDO TOAST FOR DISSOLVED TEAM INVITES */}
        <AnimatePresence>
          {lastRemoved && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 8, scale: 0.96, filter: "blur(3px)" }}
              transition={{ duration: 0.2, ease: SILK_EASE }}
              className="absolute bottom-3.5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2.5 rounded-[10px] bg-white px-3 py-1.5 text-[11px] shadow-[0_12px_28px_-10px_rgba(15,23,42,0.2),0_1px_3px_rgba(15,23,42,0.08)] dark:bg-[#23232e] dark:shadow-none"
            >
              <span className="max-w-[190px] truncate text-muted-foreground">
                Removed{" "}
                <span className="font-medium text-foreground">
                  {lastRemoved.name}
                </span>
              </span>
              <button
                type="button"
                onClick={handleUndoRemove}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-[#f3f4f6] px-2 py-0.5 text-[10.5px] font-medium text-foreground transition-colors hover:bg-[#e7e9ee] dark:bg-white/[0.1] dark:hover:bg-white/[0.16]"
              >
                <RotateCcw className="size-2.5" strokeWidth={2.1} />
                <span>Undo</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
