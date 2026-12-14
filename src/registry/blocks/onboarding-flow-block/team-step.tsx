"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, UserPlus, X } from "lucide-react";
import {
  triggerPixelCoalescence,
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import {
  OWNER_AVATAR,
  OWNER_NAME,
  QUICK_SUGGESTIONS,
  ROLE_CYCLE,
  SILK_EASE,
  SPRING_SOFT,
} from "./constants";
import type { TeamInvite, TeamRole } from "./types";

interface TeamStepProps {
  team: TeamInvite[];
  justAddedId: string | null;
  accentHex: string;
  interactive: boolean;
  onAddInvite: (name: string, email: string, role: TeamRole) => void;
  onCycleRole: (id: string) => void;
  onRemoveInvite: (invite: TeamInvite) => void;
}

function InviteRow({
  invite,
  isJustAdded,
  accentHex,
  interactive,
  onCycleRole,
  onRemove,
}: {
  invite: TeamInvite;
  isJustAdded: boolean;
  accentHex: string;
  interactive: boolean;
  onCycleRole: (id: string) => void;
  onRemove: (invite: TeamInvite) => void;
}) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const coalescedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!isJustAdded || coalescedRef.current || !rowRef.current) return;
    coalescedRef.current = true;
    const raf = window.requestAnimationFrame(() => {
      if (!rowRef.current) return;
      triggerPixelCoalescence({
        element: rowRef.current,
        label: invite.name,
        subtitle: invite.email,
        accent: accentHex,
        direction: "up-right",
        intensity: "subtle",
        durationScale: 0.85,
        maxParticles: 720,
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isJustAdded, invite.name, invite.email, accentHex]);

  const handleRemove = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!interactive) return;
    if (rowRef.current) {
      triggerPixelDispersion({
        element: rowRef.current,
        label: invite.name,
        subtitle: invite.email,
        accent: accentHex,
        direction: "up-right",
        intensity: "normal",
        durationScale: 1.0,
        maxParticles: 900,
      });
    }
    onRemove(invite);
  };

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: -5, filter: "blur(3px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{
        opacity: 0,
        height: 0,
        marginBottom: 0,
        overflow: "hidden",
        transition: {
          opacity: { duration: 0.035 },
          height: { duration: 0.22, delay: 0.14, ease: SILK_EASE },
        },
      }}
      transition={{ layout: SPRING_SOFT, duration: 0.2, ease: SILK_EASE }}
    >
      <div
        ref={rowRef}
        className="group flex items-center justify-between gap-2 rounded-[9px] bg-[#f5f6f9] px-2.5 py-2 transition-colors hover:bg-[#eff1f6] dark:bg-[#1c1c24] dark:hover:bg-[#22222c]"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            style={{
              backgroundColor: `color-mix(in srgb, ${invite.tint} 16%, var(--surface))`,
              color: invite.tint,
            }}
            className="grid size-6.5 shrink-0 place-items-center rounded-full text-[9.5px] font-semibold"
          >
            {invite.initials}
          </span>
          <div className="min-w-0 leading-[1.25]">
            <p className="truncate text-[11px] font-medium text-foreground">
              {invite.name}
            </p>
            <p className="truncate text-[9.5px] text-muted-foreground">
              {invite.email}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            title="Click to cycle role"
            onClick={() => {
              if (interactive) onCycleRole(invite.id);
            }}
            className="cursor-pointer rounded-[6px] bg-white px-2 py-0.5 text-[9.5px] font-medium text-foreground/85 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:text-foreground dark:bg-[#262632] dark:shadow-none dark:hover:bg-[#2e2e3d]"
          >
            {invite.role}
          </button>

          <button
            type="button"
            title="Dissolve invite"
            aria-label={`Remove ${invite.name}`}
            onClick={handleRemove}
            className="grid size-5.5 cursor-pointer place-items-center rounded-[5.5px] text-muted-foreground/70 transition-colors hover:bg-rose-500/12 hover:text-rose-600 dark:hover:text-rose-400"
          >
            <X className="size-3" strokeWidth={2.1} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function TeamStep({
  team,
  justAddedId,
  accentHex,
  interactive,
  onAddInvite,
  onCycleRole,
  onRemoveInvite,
}: TeamStepProps) {
  const [emailInput, setEmailInput] = useState("");
  const [role, setRole] = useState<TeamRole>("Editor");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!interactive) return;
    const raw = emailInput.trim();
    if (!raw) return;
    const email = raw.includes("@") ? raw : `${raw.toLowerCase().replace(/\s+/g, ".")}@northstar.dev`;
    const namePart = email.split("@")[0].replace(/[._-]+/g, " ");
    const formattedName = namePart
      .split(" ")
      .filter(Boolean)
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join(" ");
    onAddInvite(formattedName || "New Member", email, role);
    setEmailInput("");
  };

  const availableSuggestions = QUICK_SUGGESTIONS.filter(
    (s) => !team.some((t) => t.email === s.email)
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Add Collaborator Composer */}
      <form onSubmit={handleSubmit} className="flex shrink-0 items-center gap-1.5">
        <div className="flex h-8.5 flex-1 items-center gap-2 rounded-[9px] bg-[#f3f4f7] px-2.5 transition-colors focus-within:bg-[#eceef3] dark:bg-[#1c1c25] dark:focus-within:bg-[#22222d]">
          <UserPlus className="size-3.5 shrink-0 text-muted-foreground/70" strokeWidth={1.8} />
          <input
            type="text"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="teammate@company.com"
            className="w-full bg-transparent text-[11.5px] text-foreground placeholder:text-muted-foreground/55 outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            const idx = ROLE_CYCLE.indexOf(role);
            setRole(ROLE_CYCLE[(idx + 1) % ROLE_CYCLE.length]);
          }}
          className="h-8.5 shrink-0 cursor-pointer rounded-[9px] bg-[#f3f4f7] px-2.5 text-[10.5px] font-medium text-foreground/85 transition-colors hover:bg-[#e8eaf0] dark:bg-[#1c1c25] dark:hover:bg-[#242430]"
        >
          {role}
        </button>

        <motion.button
          type="submit"
          whileTap={{ scale: 0.95 }}
          disabled={!emailInput.trim()}
          style={emailInput.trim() ? { backgroundColor: accentHex } : undefined}
          className={cn(
            "inline-flex h-8.5 shrink-0 cursor-pointer items-center gap-1 rounded-[9px] px-3 text-[11px] font-medium transition-colors",
            emailInput.trim()
              ? "text-white"
              : "cursor-not-allowed bg-[#e9ebf0] text-muted-foreground dark:bg-[#20202a]"
          )}
        >
          <Plus className="size-3" strokeWidth={2.3} />
          <span>Invite</span>
        </motion.button>
      </form>

      {/* Quick-add preset pills */}
      {availableSuggestions.length > 0 && (
        <div className="mt-2 flex shrink-0 flex-wrap items-center gap-1.5">
          <span className="text-[9.5px] text-muted-foreground/75">Quick add:</span>
          {availableSuggestions.map((s) => (
            <button
              key={s.email}
              type="button"
              onClick={() => {
                if (interactive) onAddInvite(s.name, s.email, s.role);
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-[#f4f5f8] px-2 py-[2px] text-[9.5px] font-medium text-muted-foreground transition-colors hover:bg-[#e9ecf2] hover:text-foreground dark:bg-[#1c1c25] dark:hover:bg-[#242430]"
            >
              <Plus className="size-2.5 opacity-70" strokeWidth={2.2} />
              <span>{s.name}</span>
            </button>
          ))}
        </div>
      )}

      {/* Owner Row + Scrollable Invite Roster with Soft Bottom Fade Mask */}
      <div
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, black 0%, black 85%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, black 0%, black 85%, transparent 100%)",
        }}
        className="no-scrollbar mt-2.5 min-h-0 flex-1 space-y-1.5 overflow-y-auto pb-5"
      >
        {/* Fixed Owner Profile Row (Vikas real avatar) */}
        <div className="flex items-center justify-between gap-2 rounded-[9px] bg-[#eef2fa]/70 px-2.5 py-2 dark:bg-[#1f212e]">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src={OWNER_AVATAR}
              alt={OWNER_NAME}
              className="size-6.5 shrink-0 rounded-full object-cover ring-[1.5px] ring-white dark:ring-[#1f212e]"
            />
            <div className="min-w-0 leading-[1.25]">
              <p className="truncate text-[11px] font-medium text-foreground">
                {OWNER_NAME}
              </p>
              <p className="truncate text-[9.5px] text-muted-foreground">
                vikas@fadeui.com
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-[5.5px] bg-white px-2 py-0.5 text-[9px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#282836] dark:shadow-none">
            Owner
          </span>
        </div>

        <AnimatePresence initial={false}>
          {team.map((invite) => (
            <InviteRow
              key={invite.id}
              invite={invite}
              isJustAdded={justAddedId === invite.id}
              accentHex={accentHex}
              interactive={interactive}
              onCycleRole={onCycleRole}
              onRemove={onRemoveInvite}
            />
          ))}
        </AnimatePresence>

        {team.length === 0 && (
          <div className="flex h-24 items-center justify-center rounded-[10px] bg-[#f6f7fa] text-[10.5px] text-muted-foreground/75 dark:bg-[#1a1a22]">
            No pending invites — you can add teammates anytime later.
          </div>
        )}
      </div>
    </div>
  );
}
