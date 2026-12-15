"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { Check, Link2, Plus } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface BrandIntegrationsCardProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

type AppId = "gemini" | "supabase" | "stripe";

interface AppSpec {
  id: AppId;
  name: string;
  desc: string;
}

const APPS: AppSpec[] = [
  { id: "gemini", name: "Gemini", desc: "Multimodal reasoning model" },
  { id: "supabase", name: "Supabase", desc: "Postgres & realtime auth" },
  { id: "stripe", name: "Stripe", desc: "Billing & instant payouts" },
];

function OfficialAppIcon({ id }: { id: AppId }) {
  const uid = useId().replace(/:/g, "");
  const gemPath =
    "M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z";

  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-[#f4f4f6] ring-1 ring-black/[0.05] dark:bg-[#23232c] dark:ring-0">
      {id === "gemini" ? (
        <svg viewBox="0 0 24 24" fill="none" className="size-4" aria-hidden="true">
          <path d={gemPath} fill="#3186FF" />
          <path d={gemPath} fill={`url(#${uid}-g0)`} />
          <path d={gemPath} fill={`url(#${uid}-g1)`} />
          <path d={gemPath} fill={`url(#${uid}-g2)`} />
          <defs>
            <linearGradient id={`${uid}-g0`} gradientUnits="userSpaceOnUse" x1="7" x2="11" y1="15.5" y2="12">
              <stop stopColor="#08B962" />
              <stop offset="1" stopColor="#08B962" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${uid}-g1`} gradientUnits="userSpaceOnUse" x1="8" x2="11.5" y1="5.5" y2="11">
              <stop stopColor="#F94543" />
              <stop offset="1" stopColor="#F94543" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${uid}-g2`} gradientUnits="userSpaceOnUse" x1="3.5" x2="17.5" y1="13.5" y2="12">
              <stop stopColor="#FABC12" />
              <stop offset="0.46" stopColor="#FABC12" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      ) : id === "supabase" ? (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden="true">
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
      ) : (
        <svg viewBox="0 0 24 24" className="size-3.5 fill-[#635BFF]" aria-hidden="true">
          <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z" />
        </svg>
      )}
    </span>
  );
}

export default function BrandIntegrationsCard({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: BrandIntegrationsCardProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [connected, setConnected] = useState<Record<AppId, boolean>>({
    gemini: true,
    supabase: true,
    stripe: false,
  });

  const count = Object.values(connected).filter(Boolean).length;

  const toggleApp = (id: AppId) => {
    if (!interactive) return;
    setConnected((prev) => {
      const next = !prev[id];
      if (soundEnabled) playSound(next ? "copy" : "tick");
      return { ...prev, [id]: next };
    });
  };

  return (
    /* DOUBLE-BEZEL CONNECTOR CARD */
    <div
      className={cn(
        "relative mx-auto w-full max-w-[332px] py-2 font-sans select-none",
        className
      )}
    >
      <div className="relative rounded-[16px] bg-[#f4f4f6] p-[4px] ring-1 ring-black/[0.05] dark:bg-[#0f0f12] dark:ring-0">
        <div className="flex items-center justify-between px-2.5 pt-1.5 pb-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground/85">
            <Link2 className="size-3 opacity-70" strokeWidth={1.85} />
            <span>Integrations</span>
          </span>
          <span className="text-[10px] font-medium text-muted-foreground tabular-nums">
            {count}/3 active
          </span>
        </div>

        <div className="divide-y divide-black/[0.05] rounded-[12px] bg-white px-3 py-1 shadow-[0_8px_22px_-12px_rgba(15,23,42,0.12)] ring-1 ring-black/[0.045] dark:divide-white/[0.05] dark:bg-[#141416] dark:shadow-none dark:ring-0">
          {APPS.map((app) => {
            const isOn = connected[app.id];
            return (
              <div
                key={app.id}
                className="flex items-center justify-between gap-2.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <OfficialAppIcon id={app.id} />
                  <div className="min-w-0">
                    <div className="truncate text-[12px] font-medium tracking-[-0.012em] text-foreground">
                      {app.name}
                    </div>
                    <div className="truncate text-[10px] text-muted-foreground">
                      {app.desc}
                    </div>
                  </div>
                </div>

                <motion.button
                  type="button"
                  aria-label={isOn ? `Disconnect ${app.name}` : `Connect ${app.name}`}
                  onClick={() => toggleApp(app.id)}
                  whileTap={interactive ? { scale: 0.9 } : undefined}
                  style={{
                    backgroundColor: isOn ? `${primaryColor}16` : undefined,
                    color: isOn ? primaryColor : undefined,
                  }}
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-[8px] transition-colors",
                    interactive ? "cursor-pointer" : "cursor-default",
                    !isOn &&
                    "bg-[#f4f4f6] text-muted-foreground hover:text-foreground dark:bg-[#23232c]"
                  )}
                >
                  {isOn ? (
                    <Check className="size-3.5" strokeWidth={2.2} />
                  ) : (
                    <Plus className="size-3.5" strokeWidth={1.9} />
                  )}
                </motion.button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
