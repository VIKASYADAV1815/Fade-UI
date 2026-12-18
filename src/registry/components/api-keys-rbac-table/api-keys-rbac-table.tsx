"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Terminal,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import {
  ALL_SCOPES,
  ENV_META,
  ENV_TABS,
  EXTRA_TOKENS,
  INITIAL_RBAC_MEMBERS,
  INITIAL_TOKENS,
  ROLE_OPTIONS,
} from "./constants";
import type {
  AccessTabId,
  ApiKeysRbacTableProps,
  ApiTokenRow,
  KeyEnvironment,
  RbacMemberRow,
  RbacRole,
  ScopePermission,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

function AvatarBadge({
  avatarUrl,
  initials,
  color,
  name,
  online = false,
}: {
  avatarUrl?: string;
  initials: string;
  color: string;
  name: string;
  online?: boolean;
}) {
  return (
    <span className="relative shrink-0">
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={name}
          className="size-7 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.12]"
        />
      ) : (
        <span
          className="grid size-7 place-items-center rounded-full text-[10px] font-semibold text-white ring-1 ring-black/[0.06] dark:ring-white/[0.1]"
          style={{ backgroundColor: color }}
        >
          {initials}
        </span>
      )}
      {online && (
        <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-white bg-emerald-500 dark:border-[#15151e]" />
      )}
    </span>
  );
}

export default function ApiKeysRbacTable({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  compact = false,
}: ApiKeysRbacTableProps) {
  const uid = useId();
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const roleMenuRef = useRef<HTMLDivElement | null>(null);
  const addCursor = useRef(0);

  const primary = accent && accent !== "#141416" ? accent : "#2563eb";

  const [tab, setTab] = useState<AccessTabId>("tokens");
  const [tokens, setTokens] = useState<ApiTokenRow[]>(INITIAL_TOKENS);
  const [members, setMembers] = useState<RbacMemberRow[]>(INITIAL_RBAC_MEMBERS);
  const [envFilter, setEnvFilter] = useState<"all" | KeyEnvironment>("all");
  const [query, setQuery] = useState("");
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedEnvId, setCopiedEnvId] = useState<string | null>(null);
  const [rotatedId, setRotatedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>("key_01");
  const [openRoleId, setOpenRoleId] = useState<string | null>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (roleMenuRef.current && !roleMenuRef.current.contains(e.target as Node)) {
        setOpenRoleId(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenRoleId(null);
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const visibleTokens = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tokens.filter((t) => {
      const mEnv = envFilter === "all" || t.env === envFilter;
      const mQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.prefix.toLowerCase().includes(q) ||
        t.role.toLowerCase().includes(q) ||
        t.ownerName.toLowerCase().includes(q);
      return mEnv && mQ;
    });
  }, [envFilter, query, tokens]);

  const visibleMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q)
    );
  }, [members, query]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    if (soundEnabled) playSound("tick");
  };

  const handleCopyToken = (row: ApiTokenRow) => {
    navigator.clipboard?.writeText(row.fullToken).catch(() => {});
    setCopiedId(row.id);
    if (soundEnabled) playSound("copy");
    window.setTimeout(() => setCopiedId(null), 1400);
  };

  const handleCopyEnv = (row: ApiTokenRow) => {
    navigator.clipboard?.writeText(`FADE_API_KEY=${row.fullToken}`).catch(() => {});
    setCopiedEnvId(row.id);
    if (soundEnabled) playSound("copy");
    window.setTimeout(() => setCopiedEnvId(null), 1400);
  };

  const handleRotateKey = (rowId: string) => {
    const rand = Math.random().toString(36).slice(2, 6);
    setTokens((prev) =>
      prev.map((t) =>
        t.id === rowId
          ? {
              ...t,
              secretTail: rand,
              fullToken: `${t.prefix}r9x_${Math.random().toString(36).slice(2, 12)}${rand}`,
              lastUsed: "Rotated now",
            }
          : t
      )
    );
    setRotatedId(rowId);
    if (soundEnabled) playSound("morph");
    window.setTimeout(() => setRotatedId(null), 1400);
  };

  const handleRoleChange = (id: string, nextRole: RbacRole, isMember = false) => {
    if (isMember) {
      setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, role: nextRole } : m)));
    } else {
      setTokens((prev) => prev.map((t) => (t.id === id ? { ...t, role: nextRole } : t)));
    }
    setOpenRoleId(null);
    if (soundEnabled) playSound("tick");
  };

  const toggleScope = (rowId: string, scope: ScopePermission) => {
    setTokens((prev) =>
      prev.map((t) => {
        if (t.id !== rowId) return t;
        const has = t.scopes.includes(scope);
        const nextScopes = has
          ? t.scopes.filter((s) => s !== scope)
          : [...t.scopes, scope];
        return { ...t, scopes: nextScopes.length > 0 ? nextScopes : ["read"] };
      })
    );
    if (soundEnabled) playSound("tick");
  };

  const handleCreateKey = () => {
    const tpl = EXTRA_TOKENS[addCursor.current % EXTRA_TOKENS.length];
    addCursor.current += 1;
    const newId = `key_live_${Date.now()}`;
    setTokens((prev) => [{ ...tpl, id: newId }, ...prev]);
    setExpandedId(newId);
    setTab("tokens");
    if (soundEnabled) playSound("copy");
  };

  // Fade Dispersion ONLY when permanently revoking an API key
  const handleRevokeKey = (row: ApiTokenRow) => {
    const el = rowRefs.current[row.id];
    if (el && !compact) {
      triggerPixelDispersion({
        element: el,
        label: `${row.prefix}••••${row.secretTail}`,
        subtitle: `${row.name} revoked`,
        accent: "#f43f5e",
        direction: "up-right",
        durationScale: 0.85,
        intensity: "normal",
        maxParticles: 600,
      });
    }
    if (soundEnabled) playSound("morph");
    setTokens((prev) => prev.filter((t) => t.id !== row.id));
    if (expandedId === row.id) setExpandedId(null);
  };

  const toggleMemberMfa = (id: string) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, mfaEnabled: !m.mfaEnabled } : m))
    );
    if (soundEnabled) playSound("tick");
  };

  return (
    <div
      className={cn(
        "@container relative w-full max-w-[920px] select-none rounded-[22px] bg-[#f4f4f6] p-[5px] text-[#141416] dark:bg-[#101016] dark:text-[#f2f2f5]",
        className
      )}
    >
      {/* Top Bezel Header with Operator Profile Pill & Quick Stats */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-[#141416] text-white dark:bg-[#1d1d28]">
            <KeyRound className="size-3.5" />
          </span>
          <h3 className="text-[12.5px] font-medium tracking-[-0.015em] text-[#141416] dark:text-[#f4f4f7]">
            API Keys & RBAC Access
          </h3>
          <span className="rounded-[5px] bg-white px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-black/60 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1a1a24] dark:text-white/60 dark:shadow-none">
            {tokens.length} keys · 1.75M calls/24h
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Operator PP Chip */}
          <div className="hidden items-center gap-1.5 rounded-[8px] bg-white px-2 py-1 text-[10.5px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:inline-flex dark:bg-[#1b1b25] dark:shadow-none">
            <img
              src="/images/vikas-portrait.webp"
              alt="Vikas Yadav"
              className="size-4 rounded-full object-cover"
            />
            <span className="font-medium text-[#141416] dark:text-[#f2f2f5]">Vikas Yadav</span>
            <span className="text-[9.5px] text-emerald-600 dark:text-emerald-400">Owner</span>
          </div>

          {tokens.length < INITIAL_TOKENS.length && (
            <button
              type="button"
              onClick={() => {
                setTokens(INITIAL_TOKENS);
                if (soundEnabled) playSound("tick");
              }}
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-white px-2 text-[10.5px] font-medium text-black/65 shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:text-black dark:bg-[#1b1b25] dark:text-white/70 dark:shadow-none"
            >
              <RotateCcw className="size-3" />
              <span>Restore</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCreateKey}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-[#141416] px-2.5 text-[10.5px] font-medium text-white transition-opacity hover:opacity-90 dark:bg-[#f2f2f5] dark:text-[#0d0d11]"
          >
            <Plus className="size-3" />
            <span>Create Key</span>
          </button>
        </div>
      </div>

      {/* Main White / Obsidian Surface */}
      <div className="overflow-hidden rounded-[17px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.035)] dark:bg-[#15151e] dark:shadow-none">
        {/* Toolbar: Tokens vs Team Roles Switcher + Environment Filter + Search */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.055] px-3.5 py-2.5 dark:border-white/[0.055]">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-[3px] dark:bg-[#1d1d28]">
              {[
                { id: "tokens" as const, label: "API Tokens", Icon: Lock },
                { id: "rbac" as const, label: "Team Roles", Icon: Users },
              ].map(({ id, label, Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setTab(id);
                      if (soundEnabled) playSound("tick");
                    }}
                    className={cn(
                      "relative inline-flex cursor-pointer items-center gap-1.5 rounded-[5.5px] px-2.5 py-1 text-[10.5px] font-medium transition-colors",
                      active
                        ? "text-[#141416] dark:text-[#f4f4f7]"
                        : "text-black/50 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`ak-tab-${uid}`}
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-[5.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#272736] dark:shadow-none"
                      />
                    )}
                    <Icon className="relative z-10 size-3" />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>

            {tab === "tokens" && (
              <div className="inline-flex flex-wrap items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-[3px] dark:bg-[#1d1d28]">
                {ENV_TABS.map((et) => {
                  const active = envFilter === et.id;
                  return (
                    <button
                      key={et.id}
                      type="button"
                      onClick={() => {
                        setEnvFilter(et.id);
                        if (soundEnabled) playSound("tick");
                      }}
                      className={cn(
                        "relative cursor-pointer rounded-[5.5px] px-2 py-1 text-[10px] font-medium transition-colors",
                        active
                          ? "text-[#141416] dark:text-[#f4f4f7]"
                          : "text-black/50 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={`ak-env-${uid}`}
                          transition={SPRING_PILL}
                          className="absolute inset-0 rounded-[5.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#272736] dark:shadow-none"
                        />
                      )}
                      <span className="relative z-10">{et.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-2.5 size-3 text-black/40 dark:text-white/40" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tab === "tokens" ? "Search keys or owners..." : "Search members..."}
              className="h-7 w-[172px] rounded-[7px] bg-[#f6f6f8] pl-7 pr-6 text-[11px] text-[#141416] outline-none transition-colors placeholder:text-black/35 focus:bg-[#efeff2] dark:bg-[#1c1c27] dark:text-[#f2f2f5] dark:placeholder:text-white/35 dark:focus:bg-[#222230]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-1.5 grid size-4 cursor-pointer place-items-center text-black/40 hover:text-black dark:text-white/40"
              >
                <X className="size-2.5" />
              </button>
            )}
          </div>
        </div>

        {/* Content Body (Consistent Fixed Height) */}
        {tab === "tokens" ? (
          <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="min-w-[680px]">
              <div
                style={{
                  gridTemplateColumns:
                    "minmax(195px, 1.4fr) minmax(190px, 1.3fr) 98px 98px 104px 32px",
                }}
                className="grid items-center gap-2 border-b border-black/[0.05] bg-[#fafafa] px-3.5 py-2 text-[10px] font-medium text-black/45 dark:border-white/[0.05] dark:bg-[#181822] dark:text-white/45"
              >
                <span>Token & Owner</span>
                <span>Secret Key</span>
                <span>Environment</span>
                <span>RBAC Role</span>
                <span className="text-right">Quota / 24h</span>
                <span />
              </div>

              <div className="h-[322px] divide-y divide-black/[0.045] overflow-y-auto py-1 dark:divide-white/[0.05] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <AnimatePresence initial={false}>
                  {visibleTokens.map((row) => {
                    const isRevealed = revealedIds.includes(row.id);
                    const isExpanded = expandedId === row.id;
                    const envMeta = ENV_META[row.env];

                    return (
                      <motion.div
                        key={row.id}
                        layout="position"
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: SILK_EASE }}
                        ref={(el) => {
                          rowRefs.current[row.id] = el;
                        }}
                        className="group transition-colors hover:bg-[#fafafa] dark:hover:bg-[#191924]"
                      >
                        <div
                          style={{
                            gridTemplateColumns:
                              "minmax(195px, 1.4fr) minmax(190px, 1.3fr) 98px 98px 104px 32px",
                          }}
                          className="grid items-center gap-2 px-3.5 py-2.5 text-[11.5px] tabular-nums"
                        >
                          {/* Token Owner Avatar + Name + Region Chip */}
                          <button
                            type="button"
                            onClick={() => {
                              setExpandedId(isExpanded ? null : row.id);
                              if (soundEnabled) playSound("tick");
                            }}
                            className="flex min-w-0 cursor-pointer items-center gap-2 text-left"
                          >
                            <ChevronRight
                              className={cn(
                                "size-3 shrink-0 text-black/30 transition-transform duration-200 dark:text-white/30",
                                isExpanded && "rotate-90 text-black/70 dark:text-white/70"
                              )}
                            />
                            <AvatarBadge
                              avatarUrl={row.ownerAvatarUrl}
                              initials={row.ownerInitials}
                              color={row.ownerColor}
                              name={row.ownerName}
                              online={row.env === "production"}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate font-medium text-[#141416] dark:text-[#f4f4f7]">
                                  {row.name}
                                </span>
                                <span className="shrink-0 rounded-[4px] bg-black/[0.045] px-1 py-px text-[8.5px] font-medium text-black/50 dark:bg-white/[0.08] dark:text-white/55">
                                  {row.regionTag}
                                </span>
                              </div>
                              <div className="truncate text-[10px] text-black/45 dark:text-white/45">
                                {row.ownerName} · {row.lastUsed}
                              </div>
                            </div>
                          </button>

                          {/* Masked / Revealed Secret Key + Eye & Copy Buttons */}
                          <div className="flex min-w-0 items-center gap-1">
                            <code className="min-w-0 flex-1 truncate rounded-[6px] bg-black/[0.04] px-2 py-1 font-mono text-[10.5px] text-[#141416] dark:bg-white/[0.06] dark:text-[#e5e5ec]">
                              {isRevealed
                                ? row.fullToken
                                : `${row.prefix}••••••••${row.secretTail}`}
                            </code>
                            <button
                              type="button"
                              title={isRevealed ? "Mask key" : "Reveal key"}
                              onClick={() => toggleReveal(row.id)}
                              className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-[5px] text-black/45 hover:bg-black/[0.06] hover:text-black dark:text-white/45 dark:hover:bg-white/[0.08] dark:hover:text-white"
                            >
                              {isRevealed ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
                            </button>
                            <button
                              type="button"
                              title="Copy secret key"
                              onClick={() => handleCopyToken(row)}
                              className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-[5px] text-black/45 hover:bg-black/[0.06] hover:text-black dark:text-white/45 dark:hover:bg-white/[0.08] dark:hover:text-white"
                            >
                              {copiedId === row.id ? (
                                <Check className="size-3 text-emerald-500" />
                              ) : (
                                <Copy className="size-3" />
                              )}
                            </button>
                          </div>

                          {/* Environment Pill */}
                          <div>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-[5.5px] px-2 py-0.5 text-[10px] font-medium",
                                envMeta.badgeClass
                              )}
                            >
                              <span className={cn("size-1.5 rounded-full", envMeta.dot)} />
                              <span>{envMeta.label}</span>
                            </span>
                          </div>

                          {/* Interactive RBAC Role Selector Popover */}
                          <div
                            ref={openRoleId === row.id ? roleMenuRef : null}
                            className="relative"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenRoleId(openRoleId === row.id ? null : row.id);
                                if (soundEnabled) playSound("tick");
                              }}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-[5.5px] bg-black/[0.045] px-2 py-0.5 text-[10.5px] font-medium text-[#141416] hover:bg-black/[0.08] dark:bg-white/[0.07] dark:text-[#f2f2f5] dark:hover:bg-white/[0.12]"
                            >
                              <span>{row.role}</span>
                              <ChevronDown className="size-2.5 opacity-60" />
                            </button>

                            <AnimatePresence>
                              {openRoleId === row.id && (
                                <motion.div
                                  initial={{ opacity: 0, y: 4, scale: 0.96, filter: "blur(3px)" }}
                                  animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                                  exit={{ opacity: 0, y: 2, scale: 0.97, filter: "blur(3px)" }}
                                  transition={{ duration: 0.14, ease: SILK_EASE }}
                                  className="absolute left-0 top-[calc(100%+5px)] z-40 w-[120px] rounded-[10px] bg-[#f4f4f6] p-[3px] shadow-[0_14px_30px_-8px_rgba(15,23,42,0.22)] dark:bg-[#0d0d13] dark:shadow-[0_18px_36px_-8px_rgba(0,0,0,0.85)]"
                                >
                                  <div className="space-y-0.5 rounded-[7px] bg-white p-1 dark:bg-[#1a1a24]">
                                    {ROLE_OPTIONS.map((r) => (
                                      <button
                                        key={r}
                                        type="button"
                                        onClick={() => handleRoleChange(row.id, r, false)}
                                        className="flex w-full cursor-pointer items-center justify-between rounded-[5px] px-2 py-1 text-[10.5px] font-medium text-[#141416] hover:bg-black/[0.04] dark:text-[#f2f2f5] dark:hover:bg-white/[0.06]"
                                      >
                                        <span>{r}</span>
                                        {row.role === r && (
                                          <Check className="size-2.5 text-[#2563eb]" />
                                        )}
                                      </button>
                                    ))}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>

                          {/* Rate-Limit Quota Meter + 24h Traffic */}
                          <div className="text-right leading-tight">
                            <div className="flex items-center justify-end gap-1.5">
                              <span className="font-medium text-[#141416] dark:text-[#f4f4f7]">
                                {row.requests24h}
                              </span>
                              <span className="text-[9px] text-black/40 dark:text-white/40">
                                ({row.quotaPct}%)
                              </span>
                            </div>
                            <div className="mt-1 h-[3.5px] w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
                              <div
                                className="h-full rounded-full transition-all duration-300"
                                style={{
                                  width: `${row.quotaPct}%`,
                                  backgroundColor:
                                    row.quotaPct >= 70 ? "#f59e0b" : primary,
                                }}
                              />
                            </div>
                          </div>

                          {/* Revoke Key (Fade Dispersion) */}
                          <div className="flex justify-end">
                            <button
                              type="button"
                              title="Revoke token"
                              onClick={() => handleRevokeKey(row)}
                              className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-black/25 opacity-0 transition-all hover:bg-rose-500/10 hover:text-rose-600 group-hover:opacity-100 dark:text-white/30 dark:hover:text-rose-400"
                            >
                              <Trash2 className="size-3" />
                            </button>
                          </div>
                        </div>

                        {/* Expandable Scopes, IP Policy, Rotate Key & Copy .env */}
                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2, ease: SILK_EASE }}
                              className="overflow-hidden"
                            >
                              <div className="mx-3.5 mb-2.5 flex flex-wrap items-center justify-between gap-2.5 rounded-[10px] bg-[#fafafa] px-3 py-2 text-[10.5px] dark:bg-[#191924]">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="mr-1 text-[10px] text-black/45 dark:text-white/45">
                                    Scopes:
                                  </span>
                                  {ALL_SCOPES.map((sc) => {
                                    const active = row.scopes.includes(sc);
                                    return (
                                      <button
                                        key={sc}
                                        type="button"
                                        onClick={() => toggleScope(row.id, sc)}
                                        style={
                                          active
                                            ? {
                                                backgroundColor: `${primary}1a`,
                                                color: primary,
                                              }
                                            : undefined
                                        }
                                        className={cn(
                                          "inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10px] font-medium transition-colors",
                                          !active &&
                                            "bg-black/[0.045] text-black/45 hover:text-black/75 dark:bg-white/[0.06] dark:text-white/45"
                                        )}
                                      >
                                        {active && <Check className="size-2.5" strokeWidth={2.5} />}
                                        <span>{sc}</span>
                                      </button>
                                    );
                                  })}
                                </div>

                                <div className="flex flex-wrap items-center gap-2 tabular-nums">
                                  <span className="text-[10px] text-black/50 dark:text-white/50">
                                    IP:{" "}
                                    <strong className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                                      {row.ipWhitelist}
                                    </strong>{" "}
                                    · {row.expiresLabel}
                                  </span>

                                  <button
                                    type="button"
                                    onClick={() => handleRotateKey(row.id)}
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] bg-white px-2 py-0.5 text-[10px] font-medium text-black/65 shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:text-black dark:bg-[#222232] dark:text-white/75 dark:shadow-none"
                                  >
                                    {rotatedId === row.id ? (
                                      <>
                                        <Check className="size-2.5 text-emerald-500" />
                                        <span>Rotated</span>
                                      </>
                                    ) : (
                                      <>
                                        <RefreshCw className="size-2.5" />
                                        <span>Rotate</span>
                                      </>
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleCopyEnv(row)}
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] bg-white px-2 py-0.5 text-[10px] font-medium text-black/65 shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:text-black dark:bg-[#222232] dark:text-white/75 dark:shadow-none"
                                  >
                                    {copiedEnvId === row.id ? (
                                      <>
                                        <Check className="size-2.5 text-emerald-500" />
                                        <span>Copied .env</span>
                                      </>
                                    ) : (
                                      <>
                                        <Terminal className="size-2.5" />
                                        <span>Copy .env</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                {visibleTokens.length === 0 && (
                  <div className="grid h-[220px] place-items-center text-[11px] text-black/45 dark:text-white/45">
                    No matching API keys — create a new token or clear filters.
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="min-w-[660px]">
              <div
                style={{
                  gridTemplateColumns: "minmax(220px, 1.6fr) 115px 104px 104px 86px",
                }}
                className="grid items-center gap-2 border-b border-black/[0.05] bg-[#fafafa] px-3.5 py-2 text-[10px] font-medium text-black/45 dark:border-white/[0.05] dark:bg-[#181822] dark:text-white/45"
              >
                <span>Member</span>
                <span>RBAC Role</span>
                <span>SSO Guard</span>
                <span>Passkey MFA</span>
                <span className="text-right">Last Seen</span>
              </div>

              <div className="h-[322px] divide-y divide-black/[0.045] overflow-y-auto py-1 dark:divide-white/[0.05] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {visibleMembers.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      gridTemplateColumns: "minmax(220px, 1.6fr) 115px 104px 104px 86px",
                    }}
                    className="grid items-center gap-2 px-3.5 py-2.5 text-[11.5px] tabular-nums hover:bg-[#fafafa] dark:hover:bg-[#191924]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <AvatarBadge
                        avatarUrl={m.avatarUrl}
                        initials={m.initials}
                        color={m.avatarColor}
                        name={m.name}
                        online={m.lastActive === "Online now" || m.lastActive.includes("m ago")}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-medium text-[#141416] dark:text-[#f4f4f7]">
                            {m.name}
                          </span>
                          <span className="rounded bg-black/[0.045] px-1 py-px text-[8.5px] text-black/50 dark:bg-white/[0.07] dark:text-white/55">
                            {m.keysOwned} key{m.keysOwned === 1 ? "" : "s"}
                          </span>
                        </div>
                        <div className="truncate text-[10px] text-black/45 dark:text-white/45">
                          {m.title} · {m.email}
                        </div>
                      </div>
                    </div>

                    <div ref={openRoleId === m.id ? roleMenuRef : null} className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenRoleId(openRoleId === m.id ? null : m.id);
                          if (soundEnabled) playSound("tick");
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[5.5px] bg-black/[0.045] px-2 py-0.5 text-[10.5px] font-medium hover:bg-black/[0.08] dark:bg-white/[0.07] dark:hover:bg-white/[0.12]"
                      >
                        <span>{m.role}</span>
                        <ChevronDown className="size-2.5 opacity-60" />
                      </button>

                      <AnimatePresence>
                        {openRoleId === m.id && (
                          <motion.div
                            initial={{ opacity: 0, y: 4, scale: 0.96, filter: "blur(3px)" }}
                            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                            exit={{ opacity: 0, y: 2, scale: 0.97, filter: "blur(3px)" }}
                            transition={{ duration: 0.14, ease: SILK_EASE }}
                            className="absolute left-0 top-[calc(100%+5px)] z-40 w-[120px] rounded-[10px] bg-[#f4f4f6] p-[3px] shadow-[0_14px_30px_-8px_rgba(15,23,42,0.22)] dark:bg-[#0d0d13] dark:shadow-[0_18px_36px_-8px_rgba(0,0,0,0.85)]"
                          >
                            <div className="space-y-0.5 rounded-[7px] bg-white p-1 dark:bg-[#1a1a24]">
                              {ROLE_OPTIONS.map((r) => (
                                <button
                                  key={r}
                                  type="button"
                                  onClick={() => handleRoleChange(m.id, r, true)}
                                  className="flex w-full cursor-pointer items-center justify-between rounded-[5px] px-2 py-1 text-[10.5px] font-medium text-[#141416] hover:bg-black/[0.04] dark:text-[#f2f2f5] dark:hover:bg-white/[0.06]"
                                >
                                  <span>{r}</span>
                                  {m.role === r && <Check className="size-2.5 text-[#2563eb]" />}
                                </button>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div>
                      <span className="inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/[0.1] px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400">
                        <ShieldCheck className="size-2.5" />
                        <span>SAML OK</span>
                      </span>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => toggleMemberMfa(m.id)}
                        className={cn(
                          "cursor-pointer rounded-[5px] px-2 py-0.5 text-[10px] font-medium transition-colors",
                          m.mfaEnabled
                            ? "bg-blue-500/[0.11] text-blue-600 dark:bg-blue-500/[0.18] dark:text-blue-400"
                            : "bg-rose-500/[0.11] text-rose-600 dark:bg-rose-500/[0.18] dark:text-rose-400"
                        )}
                      >
                        {m.mfaEnabled ? "Enabled" : "Required"}
                      </button>
                    </div>

                    <span className="text-right text-[10.5px] text-black/50 dark:text-white/50">
                      {m.lastActive}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Footer Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.055] bg-[#fafafa] px-3.5 py-2 text-[10px] tabular-nums text-black/55 dark:border-white/[0.055] dark:bg-[#181822] dark:text-white/55">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-emerald-500" />
            <span>Zero-trust SHA-256 hashed storage · Click any key row to rotate or edit scopes</span>
          </span>
          <span>
            MFA enforcement:{" "}
            <strong className="font-medium text-[#141416] dark:text-[#f4f4f7]">
              {members.filter((m) => m.mfaEnabled).length}/{members.length} verified
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
}
