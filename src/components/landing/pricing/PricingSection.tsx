"use client";

import { useId, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Check, Plus } from "lucide-react";
import { TactileButton } from "@/components/ui/TactileButton";
import { playSound } from "@/lib/sound";
import { SPRING_SNAPPY } from "@/lib/tokens";

type LicenseScope = "solo" | "team";

interface PricingTier {
  id: string;
  name: string;
  badge?: string;
  description: string;
  priceSolo: string;
  priceTeam: string;
  cadenceSolo: string;
  cadenceTeam: string;
  highlighted?: boolean;
  ctaLabel: string;
  href?: string;
  features: string[];
}

const TIERS: PricingTier[] = [
  {
    id: "open",
    name: "Open Core",
    description: "Essential Apple-grade primitives and traces ready for immediate CLI install.",
    priceSolo: "$0",
    priceTeam: "$0",
    cadenceSolo: "MIT forever",
    cadenceTeam: "MIT forever",
    ctaLabel: "Explore Free Items",
    href: "/library?tier=free",
    features: [
      "6 production primitives including Dynamic Island",
      "Keycap Detent Button & Spring Segmented Control",
      "Tapered Comet Circuit Trace & Git-Graph Timeline",
      "Unlimited commercial & client projects",
    ],
  },
  {
    id: "pro",
    name: "Pro Registry",
    badge: "Complete access",
    description: "Every interactive workflow canvas, dither chart, AI agent pattern, and full screen.",
    priceSolo: "$149",
    priceTeam: "$349",
    cadenceSolo: "One-time · 1 developer",
    cadenceTeam: "One-time · up to 5 seats",
    highlighted: true,
    ctaLabel: "Unlock Pro Registry",
    features: [
      "All Components, Workflows, Charts & Illustrations",
      "Full Workflow Studio & SaaS Product Screens",
      "Private shadcn CLI token + MCP server for Cursor & Claude",
      "Mobile-unlocked Web Audio SFX + lifetime updates",
    ],
  },
  {
    id: "studio",
    name: "Organization",
    description: "Dedicated design-engineering tokens, unlimited seats, and direct team support.",
    priceSolo: "$690",
    priceTeam: "$690",
    cadenceSolo: "One-time · unlimited seats",
    cadenceTeam: "One-time · unlimited seats",
    ctaLabel: "Explore Library",
    href: "/library",
    features: [
      "Unlimited organization seats & internal repositories",
      "Custom Tailwind v4 brand palette & theme preset export",
      "CI/CD private registry bearer token provisioning",
      "Direct architecture review & priority requests",
    ],
  },
];

const FAQS = [
  {
    q: "Do I own the source code after purchasing?",
    a: "Yes. Installing via shadcn CLI or copying from the registry places plain, readable TypeScript files directly into your src directory. There is zero external package lock-in and no license expiry check at runtime.",
  },
  {
    q: "How does the MCP server work inside Cursor, Claude Code, or Antigravity?",
    a: "Point your editor's mcp.json to the fade-ui MCP server with your registry token. Your coding agent can inspect component props, fetch exact dependency graphs, and wire components into your layout with matching CSS tokens.",
  },
  {
    q: "Are Tailwind CSS v4 and React 19 required?",
    a: "Every component ships with semantic CSS custom properties compatible with both Tailwind v4 (@theme inline) and Tailwind v3 configs, using React 19 and Motion primitives.",
  },
  {
    q: "How does the Fade UI sound engine handle mobile Safari and Chrome?",
    a: "The Web Audio synthesizer unlocks cleanly on the first pointer, touch, or keyboard interaction and respects both the navbar mute toggle and system reduced-motion preferences.",
  },
  {
    q: "Are future components and screens included in Pro?",
    a: "Yes. Every new workflow block, AI agent approval pattern, chart variant, and full app screen added to the registry is included for life with a single one-time purchase.",
  },
];

export function PricingSection() {
  const scopeId = useId();
  const [scope, setScope] = useState<LicenseScope>("solo");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [selectedPlanNotice, setSelectedPlanNotice] = useState<string | null>(null);

  return (
    <section
      id="pricing"
      className="w-full border-t border-black/[0.045] py-20 sm:py-24 dark:border-white/[0.06]"
    >
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Centered Header + License Scope Switcher */}
        <div className="mx-auto mb-12 flex max-w-[600px] flex-col items-center text-center">
          <h2 className="text-balance text-[26px] font-medium leading-[1.15] tracking-[-0.028em] text-foreground sm:text-[32px]">
            One-time license.{" "}
            <span className="text-muted-foreground/85">Built to ship every product for life.</span>
          </h2>
          <p className="mt-2.5 text-[13.5px] leading-[1.55] text-muted-foreground">
            No monthly subscriptions or per-project fees. Copy clean source code and deploy
            without limits.
          </p>

          <LayoutGroup id={`${scopeId}-scope`}>
            <div className="seg-track mt-6 inline-flex items-center">
              {(
                [
                  { id: "solo", label: "Individual" },
                  { id: "team", label: "Team · 5 seats" },
                ] as const
              ).map((opt) => {
                const active = scope === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setScope(opt.id);
                      playSound("tick");
                    }}
                    className={`relative rounded-[6px] px-3.5 py-1.5 text-[12px] font-medium transition-colors ${active
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={`${scopeId}-pill`}
                        transition={SPRING_SNAPPY}
                        className="seg-thumb pointer-events-none absolute inset-0"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        {/* 3 Double-Shell Tier Cards */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {TIERS.map((tier) => {
            const price = scope === "solo" ? tier.priceSolo : tier.priceTeam;
            const cadence = scope === "solo" ? tier.cadenceSolo : tier.cadenceTeam;

            return (
              <div
                key={tier.id}
                className={`flex flex-col rounded-[18px] p-[4px] transition-colors ${tier.highlighted
                    ? "bg-[#2563eb]/10 ring-1 ring-[#2563eb]/25 dark:bg-[#2563eb]/12 dark:ring-[#3b82f6]/30"
                    : "bg-tile/70 dark:bg-white/[0.03]"
                  }`}
              >
                {/* Top Header Strip inside outer bevel */}
                <div className="flex items-center justify-between px-3.5 py-2.5">
                  <span className="text-[14px] font-medium tracking-[-0.015em] text-foreground">
                    {tier.name}
                  </span>
                  {tier.badge ? (
                    <span className="inline-flex items-center rounded-full bg-[#2563eb] px-2.5 py-0.5 text-[10.5px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
                      {tier.badge}
                    </span>
                  ) : (
                    <span className="text-[11px] text-muted-foreground">Instant access</span>
                  )}
                </div>

                {/* Inner Elevated Surface */}
                <div className="flex flex-1 flex-col justify-between rounded-[14px] border border-black/[0.04] bg-surface p-5 shadow-[0_0_0_0.2px_rgba(0,0,0,0.16),0_1px_2px_rgba(0,0,0,0.02)] dark:border-white/[0.05] dark:shadow-[0_0_0_0.2px_rgba(255,255,255,0.14),0_1px_2px_rgba(0,0,0,0.3)]">
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={`${tier.id}-${price}`}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16 }}
                          className="text-[32px] font-medium leading-none tracking-[-0.03em] text-foreground tabular-nums"
                        >
                          {price}
                        </motion.span>
                      </AnimatePresence>
                      <span className="text-[11.5px] text-muted-foreground">{cadence}</span>
                    </div>

                    <p className="mt-3 text-[12.5px] leading-[1.55] text-muted-foreground">
                      {tier.description}
                    </p>

                    <div className="my-5 h-px w-full bg-black/[0.05] dark:bg-white/[0.06]" />

                    <ul className="flex flex-col gap-2.5">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-[12px] text-foreground">
                          <span
                            className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full ${tier.highlighted
                                ? "bg-[#2563eb]/12 text-[#2563eb] dark:text-[#60a5fa]"
                                : "bg-tile text-muted-foreground dark:bg-white/[0.07]"
                              }`}
                          >
                            <Check className="size-2.5" strokeWidth={2.5} />
                          </span>
                          <span className="leading-[1.45] text-muted-foreground">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-2">
                    {tier.href ? (
                      <TactileButton
                        variant={tier.highlighted ? "primary" : "secondary"}
                        withArrow
                        href={tier.href}
                        className="w-full"
                      >
                        {tier.ctaLabel}
                      </TactileButton>
                    ) : (
                      <TactileButton
                        variant="primary"
                        withArrow
                        className="w-full"
                        onClick={() => {
                          setSelectedPlanNotice(
                            `${tier.name} (${scope === "solo" ? "Individual" : "Team · 5 seats"} — ${price}) · Early access checkout opens soon`
                          );
                        }}
                      >
                        {tier.ctaLabel}
                      </TactileButton>
                    )}

                    {selectedPlanNotice && tier.highlighted && (
                      <p className="mt-2 text-center text-[11px] text-[#2563eb] dark:text-[#60a5fa]">
                        Selected: {selectedPlanNotice}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Clean Minimal FAQ Accordion */}
        <div className="mx-auto mt-16 max-w-[780px]">
          <div className="mb-6 flex flex-col items-center text-center">
            <h3 className="text-[19px] font-medium tracking-[-0.02em] text-foreground sm:text-[21px]">
              Frequently asked questions
            </h3>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Everything about source ownership, MCP setup, and licensing.
            </p>
          </div>

          <div className="rounded-[18px] bg-tile/70 p-[4px] dark:bg-white/[0.03]">
            <div className="divide-y divide-black/[0.05] overflow-hidden rounded-[14px] border border-black/[0.04] bg-surface shadow-[0_0_0_0.2px_rgba(0,0,0,0.16),0_1px_2px_rgba(0,0,0,0.02)] dark:divide-white/[0.06] dark:border-white/[0.05] dark:shadow-[0_0_0_0.2px_rgba(255,255,255,0.14),0_1px_2px_rgba(0,0,0,0.3)]">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenFaq(isOpen ? null : idx);
                        playSound(isOpen ? "toggleOff" : "toggleOn");
                      }}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-surface-header/60 dark:hover:bg-white/[0.02]"
                    >
                      <span className="text-[13.5px] font-medium tracking-[-0.012em] text-foreground">
                        {item.q}
                      </span>
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={SPRING_SNAPPY}
                        className="grid size-6 shrink-0 place-items-center rounded-[6px] bg-tile/80 text-muted-foreground dark:bg-white/[0.06]"
                      >
                        <Plus className="size-3.5" strokeWidth={1.8} />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-4.5 pr-12 text-[12.5px] leading-[1.6] text-muted-foreground">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
