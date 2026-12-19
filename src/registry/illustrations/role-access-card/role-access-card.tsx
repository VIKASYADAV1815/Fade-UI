"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface RoleAccessCardProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

type RoleId = "Admin" | "Editor" | "Viewer";

const ROLE_ORDER: RoleId[] = ["Admin", "Editor", "Viewer"];

const ROLE_SCOPE: Record<RoleId, string> = {
  Admin: "Deploy, billing & team access",
  Editor: "Push branches & review PRs",
  Viewer: "Read-only workspace access",
};

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export default function RoleAccessCard({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: RoleAccessCardProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [secondRole, setSecondRole] = useState<RoleId>("Editor");

  const cycleRole = () => {
    if (!interactive) return;
    setSecondRole((prev) => {
      const idx = ROLE_ORDER.indexOf(prev);
      return ROLE_ORDER[(idx + 1) % ROLE_ORDER.length];
    });
    if (soundEnabled) playSound("tick");
  };

  return (
    /* QUIET MINIMAL ACCESS CONTROL CARD */
    <div
      className={cn(
        "relative mx-auto w-full max-w-[344px] rounded-[15px] bg-white p-3.5 font-sans shadow-[0_10px_26px_-14px_rgba(15,23,42,0.12),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.06] select-none dark:bg-[#141416] dark:shadow-none dark:ring-0",
        className
      )}
    >
      <div className="mb-2.5 flex items-center justify-between px-0.5 text-[10.5px]">
        <span className="font-medium text-foreground/85">Workspace Access</span>
        <span className="text-muted-foreground tabular-nums">2 members</span>
      </div>

      <div className="divide-y divide-black/[0.05] dark:divide-white/[0.05]">
        {/* MEMBER 1: OWNER */}
        <div className="flex items-center justify-between gap-2.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/testimonials/vikas.webp"
              alt="Vikas Yadav"
              className="size-7 shrink-0 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.1]"
            />
            <div className="min-w-0">
              <div className="truncate text-[12px] font-medium tracking-[-0.012em] text-foreground">
                Vikas Yadav
              </div>
              <div className="truncate text-[10px] text-muted-foreground">
                vikas@fadeui.com
              </div>
            </div>
          </div>

          <span className="shrink-0 rounded-[6px] bg-[#f4f4f6] px-2 py-1 text-[10.5px] font-medium text-muted-foreground dark:bg-[#23232c]">
            Owner
          </span>
        </div>

        {/* MEMBER 2: INTERACTIVE ROLE SWITCHER */}
        <div className="flex items-center justify-between gap-2.5 pt-2.5 pb-1">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg"
              alt="Rohan Kapoor"
              className="size-7 shrink-0 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.1]"
            />
            <div className="min-w-0">
              <div className="truncate text-[12px] font-medium tracking-[-0.012em] text-foreground">
                Rohan Kapoor
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={secondRole}
                  initial={{ opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -2 }}
                  transition={{ duration: 0.16, ease: SILK_EASE }}
                  className="truncate text-[10px] text-muted-foreground"
                >
                  {ROLE_SCOPE[secondRole]}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <button
            type="button"
            onClick={cycleRole}
            style={{
              background:
                secondRole === "Admin"
                  ? `linear-gradient(180deg, ${primaryColor}20 0%, ${primaryColor}0c 100%)`
                  : undefined,
              color: secondRole === "Admin" ? primaryColor : undefined,
            }}
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-[6px] px-2 py-1 text-[10.5px] font-medium transition-colors",
              interactive ? "cursor-pointer" : "cursor-default",
              secondRole !== "Admin" &&
                "bg-[#f4f4f6] text-foreground hover:bg-[#eaeaee] dark:bg-[#23232c] dark:hover:bg-[#2b2b36]"
            )}
          >
            <span>{secondRole}</span>
            <ChevronDown className="size-3 opacity-60" strokeWidth={1.8} />
          </button>
        </div>
      </div>
    </div>
  );
}
