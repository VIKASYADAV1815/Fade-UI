"use client";

import { useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, Eye, EyeOff, Lock } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface SecretEnvVaultProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  interactive?: boolean;
}

type EnvScope = "prod" | "preview";

interface SecretSpec {
  id: "stripe" | "openai" | "supabase";
  keyName: string;
  masked: string;
  prodValue: string;
  previewValue: string;
}

const SECRETS: SecretSpec[] = [
  {
    id: "stripe",
    keyName: "STRIPE_SECRET_KEY",
    masked: "••••••••••••9f2a",
    prodValue: "sk_live_49a8...9f2a",
    previewValue: "sk_test_18c4...9f2a",
  },
  {
    id: "openai",
    keyName: "OPENAI_API_KEY",
    masked: "••••••••••••4b1d",
    prodValue: "sk-proj-8c2e...4b1d",
    previewValue: "sk-dev-3f90...4b1d",
  },
  {
    id: "supabase",
    keyName: "SUPABASE_ROLE_KEY",
    masked: "••••••••••••7e3c",
    prodValue: "sbp_prod_91f...7e3c",
    previewValue: "sbp_prev_24a...7e3c",
  },
];

function ProviderMicroBadge({ id }: { id: SecretSpec["id"] }) {
  const uid = useId().replace(/:/g, "");

  return (
    <span className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-[#f4f4f6] ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0">
      {id === "stripe" ? (
        <svg viewBox="0 0 24 24" className="size-3 fill-[#635BFF]" aria-hidden="true">
          <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z" />
        </svg>
      ) : id === "openai" ? (
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-3.5 text-foreground" aria-hidden="true">
          <path d="M22.282 9.821a5.985 5.985 0 00-.516-4.91 6.046 6.046 0 00-6.51-2.9A6.065 6.065 0 004.981 4.18a5.985 5.985 0 00-3.998 2.9 6.046 6.046 0 00.743 7.097 5.98 5.98 0 00.51 4.911 6.051 6.051 0 006.515 2.9A5.985 5.985 0 0013.26 24a6.056 6.056 0 005.772-4.206 5.99 5.99 0 003.997-2.9 6.056 6.056 0 00-.747-7.073zM13.26 22.43a4.476 4.476 0 01-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 00.392-.681v-6.737l2.02 1.168a.071.071 0 01.038.052v5.583a4.504 4.504 0 01-4.494 4.494zM3.6 18.304a4.47 4.47 0 01-.535-3.014l.142.085 4.783 2.759a.771.771 0 00.78 0l5.843-3.369v2.332a.08.08 0 01-.033.062L9.74 19.95a4.5 4.5 0 01-6.14-1.646zM2.34 7.896a4.485 4.485 0 012.366-1.973V11.6a.766.766 0 00.388.676l5.815 3.355-2.02 1.168a.076.076 0 01-.071 0l-4.83-2.786A4.504 4.504 0 012.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 01.071 0l4.83 2.791a4.494 4.494 0 01-.676 8.105v-5.678a.79.79 0 00-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 00-.785 0L9.409 9.23V6.897a.066.066 0 01.028-.061l4.83-2.787a4.5 4.5 0 016.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 01-.038-.057V6.075a4.5 4.5 0 017.375-3.453l-.142.08L8.704 5.46a.795.795 0 00-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" aria-hidden="true">
          <path
            d="M13.35 21.39c-.52.66-1.58.3-1.6-.55l-.18-8.28h8.34c1.51 0 2.35 1.74 1.41 2.93l-7.97 5.9Z"
            fill="#3ECF8E"
          />
          <path
            d="M13.35 21.39c-.52.66-1.58.3-1.6-.55l-.18-8.28h8.34c1.51 0 2.35 1.74 1.41 2.93l-7.97 5.9Z"
            fill={`url(#${uid}-sb)`}
            fillOpacity="0.22"
          />
          <path
            d="M10.65 2.61c.52-.66 1.58-.3 1.6.55l.1 8.28H4.09c-1.51 0-2.35-1.74-1.41-2.93l7.97-5.9Z"
            fill="#3ECF8E"
          />
          <defs>
            <linearGradient id={`${uid}-sb`} x1="12" y1="12.5" x2="18.5" y2="17" gradientUnits="userSpaceOnUse">
              <stop stopColor="#000000" />
              <stop offset="1" stopColor="#000000" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      )}
    </span>
  );
}

export default function SecretEnvVault({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  fadeEnabled = true,
  interactive = true,
}: SecretEnvVaultProps) {
  const uid = useId();
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [env, setEnv] = useState<EnvScope>("prod");
  const [revealed, setRevealed] = useState<Record<string, boolean>>({
    stripe: true,
    openai: false,
    supabase: false,
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const valueRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  const toggleReveal = (item: SecretSpec) => {
    if (!interactive) return;
    const isCurrentlyOpen = !!revealed[item.id];
    const el = valueRefs.current[item.id];
    const currentText = isCurrentlyOpen
      ? env === "prod"
        ? item.prodValue
        : item.previewValue
      : item.masked;

    if (fadeEnabled && el) {
      triggerPixelDispersion({
        element: el,
        label: currentText,
        direction: "up-right",
        durationScale: 0.72,
        intensity: "normal",
        maxParticles: 460,
      });
      if (soundEnabled) playSound("morph");
    } else if (soundEnabled) {
      playSound("tick");
    }

    setRevealed((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
  };

  const handleCopy = (id: string) => {
    if (!interactive) return;
    setCopiedId(id);
    if (soundEnabled) playSound("copy");
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === id ? null : cur));
    }, 1100);
  };

  const switchEnv = (next: EnvScope) => {
    if (!interactive || next === env) return;
    setEnv(next);
    if (soundEnabled) playSound("tick");
  };

  return (
    /* FRAMELESS ENCRYPTED ENV SECRETS VAULT WITH REAL FADE FX REVEAL */
    <div
      className={cn(
        "relative mx-auto flex w-full max-w-[356px] flex-col px-1 py-1.5 font-sans select-none",
        className
      )}
    >
      {/* WITHOUT-BOX EDITORIAL VAULT HEADER */}
      <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-muted-foreground">
          <Lock className="size-3 opacity-75" strokeWidth={1.9} />
          <span className="text-foreground/90">Vault</span>
          <span className="opacity-35">·</span>
          <span className="tabular-nums">AES-256</span>
        </div>

        <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.045] p-0.5 dark:bg-white/[0.06]">
          {(
            [
              { id: "prod", label: "Production" },
              { id: "preview", label: "Preview" },
            ] as const
          ).map((tab) => {
            const isSelected = env === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchEnv(tab.id)}
                className={cn(
                  "relative rounded-[5px] px-2 py-0.5 text-[9.5px] font-medium transition-colors",
                  interactive ? "cursor-pointer" : "cursor-default",
                  isSelected
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId={`${uid}-env-tab`}
                    transition={{ type: "spring", stiffness: 440, damping: 34 }}
                    className="pointer-events-none absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.08)] dark:bg-[#23232c] dark:shadow-none"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3 FLOATING #141416 SECRET ROWS (ZERO OUTER WRAPPER BOX) */}
      <div className="flex flex-col gap-1.5">
        {SECRETS.map((item) => {
          const isRevealed = !!revealed[item.id];
          const isCopied = copiedId === item.id;
          const displayVal = isRevealed
            ? env === "prod"
              ? item.prodValue
              : item.previewValue
            : item.masked;

          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2.5 rounded-[11px] bg-white px-3 py-2.5 shadow-[0_6px_18px_-10px_rgba(15,23,42,0.12),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.055] dark:bg-[#141416] dark:shadow-none dark:ring-0"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <ProviderMicroBadge id={item.id} />
                <div className="min-w-0">
                  <div className="truncate text-[10.5px] font-medium tracking-[-0.01em] text-foreground">
                    {item.keyName}
                  </div>
                  <span
                    ref={(el) => {
                      valueRefs.current[item.id] = el;
                    }}
                    className={cn(
                      "mt-0.5 block truncate text-[10px] leading-tight tabular-nums transition-colors",
                      isRevealed
                        ? "font-medium"
                        : "text-muted-foreground/75"
                    )}
                    style={isRevealed ? { color: primaryColor } : undefined}
                  >
                    {displayVal}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  aria-label={isRevealed ? `Mask ${item.keyName}` : `Reveal ${item.keyName}`}
                  onClick={() => toggleReveal(item)}
                  className={cn(
                    "grid size-6 place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-[#f4f4f6] hover:text-foreground dark:hover:bg-[#23232c]",
                    interactive ? "cursor-pointer" : "cursor-default"
                  )}
                >
                  {isRevealed ? (
                    <EyeOff className="size-3" strokeWidth={1.9} />
                  ) : (
                    <Eye className="size-3" strokeWidth={1.9} />
                  )}
                </button>
                <button
                  type="button"
                  aria-label={`Copy ${item.keyName}`}
                  onClick={() => handleCopy(item.id)}
                  className={cn(
                    "grid size-6 place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-[#f4f4f6] hover:text-foreground dark:hover:bg-[#23232c]",
                    interactive ? "cursor-pointer" : "cursor-default"
                  )}
                >
                  {isCopied ? (
                    <Check className="size-3 text-emerald-500" strokeWidth={2.3} />
                  ) : (
                    <Copy className="size-3" strokeWidth={1.85} />
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* WITHOUT-BOX QUIET SYNC FOOTNOTE */}
      <div className="mt-2 flex items-center justify-between px-1.5 text-[9.5px] text-muted-foreground/70">
        <span>Zero-knowledge edge sync</span>
        <span className="tabular-nums">Rotated 2h ago</span>
      </div>
    </div>
  );
}
