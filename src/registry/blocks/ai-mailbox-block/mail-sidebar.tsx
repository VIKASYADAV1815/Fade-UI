"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Archive,
  Clock,
  Cpu,
  FileEdit,
  Inbox,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Receipt,
  Reply,
  Send,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  MAIL_LABELS,
  SILK_EASE,
  SPRING_SNAPPY,
  VIKAS_PROFILE,
} from "./constants";
import { FadeMailMark, MailAvatar } from "./icons";
import type {
  MailFolderId,
  MailLabelId,
  MailNavFilter,
  MailSmartViewId,
} from "./types";

interface MailSidebarProps {
  uid: string;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  navFilter: MailNavFilter;
  onSelectFilter: (filter: MailNavFilter) => void;
  counts: {
    inboxUnread: number;
    starred: number;
    snoozed: number;
    drafts: number;
    priority: number;
    needsReply: number;
    receipts: number;
    labels: Record<MailLabelId, number>;
  };
  onOpenCompose: () => void;
  onCloseMobile?: () => void;
}

const FOLDERS: {
  id: MailFolderId;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "starred", label: "Starred", icon: Star },
  { id: "snoozed", label: "Snoozed", icon: Clock },
  { id: "sent", label: "Sent", icon: Send },
  { id: "drafts", label: "Drafts", icon: FileEdit },
  { id: "archive", label: "Archive", icon: Archive },
  { id: "trash", label: "Trash", icon: Trash2 },
];

const SMART_VIEWS: {
  id: MailSmartViewId;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: "priority", label: "AI Priority", icon: Cpu },
  { id: "needs-reply", label: "Needs Reply", icon: Reply },
  { id: "receipts", label: "Receipts", icon: Receipt },
];

export function MailSidebar({
  uid,
  collapsed = false,
  onToggleCollapse,
  navFilter,
  onSelectFilter,
  counts,
  onOpenCompose,
  onCloseMobile,
}: MailSidebarProps) {
  const isActive = (f: MailNavFilter) =>
    navFilter.kind === f.kind && navFilter.id === f.id;

  const getFolderBadge = (id: MailFolderId) => {
    if (id === "inbox" && counts.inboxUnread > 0) return counts.inboxUnread;
    if (id === "starred" && counts.starred > 0) return counts.starred;
    if (id === "snoozed" && counts.snoozed > 0) return counts.snoozed;
    if (id === "drafts" && counts.drafts > 0) return counts.drafts;
    return 0;
  };

  const getSmartBadge = (id: MailSmartViewId) => {
    if (id === "priority") return counts.priority;
    if (id === "needs-reply") return counts.needsReply;
    return counts.receipts;
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[#f5f5f7] dark:bg-[#0f0f12]">
      {/* Brand Header + Smooth Collapse Toggle */}
      <div
        className={cn(
          "flex h-[48px] shrink-0 items-center",
          collapsed ? "justify-center px-2" : "justify-between px-3.5"
        )}
      >
        {!collapsed ? (
          <>
            <div className="flex min-w-0 items-center gap-2 text-[#111114] dark:text-[#f4f4f5]">
              <FadeMailMark className="size-[17px]" />
              <span className="truncate text-[13.5px] font-semibold tracking-[-0.025em]">
                Fade Mail
              </span>
            </div>

            <div className="flex items-center gap-1">
              {onToggleCollapse && (
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  title="Collapse sidebar ([)"
                  aria-label="Collapse sidebar"
                  className="grid size-7 cursor-pointer place-items-center rounded-[7px] text-zinc-400 transition-colors hover:bg-black/[0.05] hover:text-[#18181b] dark:text-zinc-500 dark:hover:bg-[#1c1c22] dark:hover:text-zinc-200"
                >
                  <PanelLeftClose className="size-3.5" strokeWidth={1.85} />
                </button>
              )}
              {onCloseMobile && (
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close navigation"
                  className="grid size-7 cursor-pointer place-items-center rounded-[7px] text-zinc-500 transition-colors hover:bg-black/[0.05] dark:text-zinc-400 dark:hover:bg-[#1c1c22]"
                >
                  <X className="size-3.5" strokeWidth={1.85} />
                </button>
              )}
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Expand sidebar ([)"
            aria-label="Expand sidebar"
            className="group/exp grid size-8 cursor-pointer place-items-center rounded-[8px] text-[#18181b] transition-colors hover:bg-black/[0.05] dark:text-[#f4f4f5] dark:hover:bg-[#1c1c22]"
          >
            <FadeMailMark className="size-[17px] group-hover/exp:hidden" />
            <PanelLeftOpen
              className="hidden size-3.5 text-zinc-600 group-hover/exp:block dark:text-zinc-300"
              strokeWidth={1.85}
            />
          </button>
        )}
      </div>

      {/* Compose CTA — Tactile Ink Keycap */}
      <div className={cn("shrink-0 pb-2.5", collapsed ? "px-2" : "px-3")}>
        <motion.button
          whileTap={{ scale: 0.97 }}
          type="button"
          title="Compose"
          onClick={onOpenCompose}
          className={cn(
            "flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-[#18181b] text-[12px] font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.12)] transition-colors hover:bg-[#27272a] dark:bg-[#f4f4f5] dark:text-[#141416] dark:shadow-none dark:hover:bg-white",
            collapsed ? "mx-auto w-8.5 px-0" : "w-full px-3"
          )}
        >
          <Pencil className="size-3.5 shrink-0" strokeWidth={1.85} />
          {!collapsed && <span>Compose</span>}
        </motion.button>
      </div>

      {/* Scrollable Navigation Sections */}
      <div
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0px, black 8px, black calc(100% - 10px), transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0px, black 8px, black calc(100% - 10px), transparent 100%)",
        }}
        className={cn(
          "min-h-0 flex-1 overflow-y-auto py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          collapsed ? "space-y-3 px-1.5" : "space-y-4 px-2.5"
        )}
      >
        {/* Primary Folders */}
        <div className="space-y-0.5">
          {FOLDERS.map((item) => {
            const Icon = item.icon;
            const active = isActive({ kind: "folder", id: item.id });
            const badge = getFolderBadge(item.id);
            return (
              <button
                key={item.id}
                type="button"
                title={
                  collapsed
                    ? `${item.label}${badge > 0 ? ` (${badge})` : ""}`
                    : undefined
                }
                onClick={() => onSelectFilter({ kind: "folder", id: item.id })}
                className={cn(
                  "relative flex cursor-pointer items-center rounded-[8px] text-[12px] transition-colors",
                  collapsed
                    ? "mx-auto size-8.5 justify-center"
                    : "w-full justify-between px-2.5 py-[6px]",
                  active
                    ? "font-semibold text-[#111114] dark:text-white"
                    : "font-normal text-zinc-600 hover:bg-black/[0.035] hover:text-[#111114] dark:text-zinc-400 dark:hover:bg-[#18181e] dark:hover:text-zinc-200"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`mail-nav-${uid}`}
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-[8px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1c1c22] dark:shadow-none"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Icon
                    className={cn(
                      "size-3.5 shrink-0",
                      active
                        ? "text-[#18181b] dark:text-white"
                        : "text-zinc-400 dark:text-zinc-500"
                    )}
                    strokeWidth={1.8}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>

                {collapsed && item.id === "inbox" && badge > 0 && (
                  <span
                    style={{ backgroundColor: "var(--mail-accent)" }}
                    className="absolute right-1.5 top-1.5 z-10 size-1.5 rounded-full"
                  />
                )}

                {!collapsed && badge > 0 && (
                  <span
                    className={cn(
                      "relative z-10 text-[10.5px] tabular-nums",
                      item.id === "inbox"
                        ? "rounded-[5px] bg-black/[0.06] px-1.5 py-[1px] font-medium text-[#18181b] dark:bg-[#23232c] dark:text-zinc-200"
                        : "text-zinc-400 dark:text-zinc-500"
                    )}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Divider in collapsed mode */}
        {collapsed && (
          <div className="mx-auto h-px w-5 bg-black/[0.06] dark:bg-[#1c1c22]" />
        )}

        {/* AI Smart Triage Views */}
        <div className="space-y-0.5">
          {!collapsed && (
            <div className="px-2.5 pb-1 text-[10.5px] font-medium tracking-[0.01em] text-zinc-400 dark:text-zinc-500">
              Smart Views
            </div>
          )}
          {SMART_VIEWS.map((view) => {
            const Icon = view.icon;
            const active = isActive({ kind: "smart", id: view.id });
            const badge = getSmartBadge(view.id);
            return (
              <button
                key={view.id}
                type="button"
                title={
                  collapsed
                    ? `${view.label}${badge > 0 ? ` (${badge})` : ""}`
                    : undefined
                }
                onClick={() => onSelectFilter({ kind: "smart", id: view.id })}
                className={cn(
                  "relative flex cursor-pointer items-center rounded-[8px] text-[12px] transition-colors",
                  collapsed
                    ? "mx-auto size-8.5 justify-center"
                    : "w-full justify-between px-2.5 py-[6px]",
                  active
                    ? "font-semibold text-[#111114] dark:text-white"
                    : "font-normal text-zinc-600 hover:bg-black/[0.035] hover:text-[#111114] dark:text-zinc-400 dark:hover:bg-[#18181e] dark:hover:text-zinc-200"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`mail-nav-${uid}`}
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-[8px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1c1c22] dark:shadow-none"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Icon
                    className={cn(
                      "size-3.5 shrink-0",
                      active
                        ? "text-[#18181b] dark:text-white"
                        : "text-zinc-400 dark:text-zinc-500"
                    )}
                    strokeWidth={1.8}
                  />
                  {!collapsed && <span className="truncate">{view.label}</span>}
                </span>
                {!collapsed && badge > 0 && (
                  <span className="relative z-10 text-[10.5px] tabular-nums text-zinc-400 dark:text-zinc-500">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Divider in collapsed mode */}
        {collapsed && (
          <div className="mx-auto h-px w-5 bg-black/[0.06] dark:bg-[#1c1c22]" />
        )}

        {/* Labels */}
        <div className="space-y-0.5">
          {!collapsed && (
            <div className="px-2.5 pb-1 text-[10.5px] font-medium tracking-[0.01em] text-zinc-400 dark:text-zinc-500">
              Labels
            </div>
          )}
          {MAIL_LABELS.map((lbl) => {
            const active = isActive({ kind: "label", id: lbl.id });
            const count = counts.labels[lbl.id] ?? 0;
            return (
              <button
                key={lbl.id}
                type="button"
                title={
                  collapsed
                    ? `${lbl.label}${count > 0 ? ` (${count})` : ""}`
                    : undefined
                }
                onClick={() => onSelectFilter({ kind: "label", id: lbl.id })}
                className={cn(
                  "relative flex cursor-pointer items-center rounded-[8px] text-[12px] transition-colors",
                  collapsed
                    ? "mx-auto size-8 justify-center"
                    : "w-full justify-between px-2.5 py-[6px]",
                  active
                    ? "font-medium text-[#18181b] dark:text-white"
                    : "font-normal text-zinc-600 hover:bg-black/[0.035] hover:text-[#18181b] dark:text-zinc-400 dark:hover:bg-[#18181e] dark:hover:text-zinc-200"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`mail-nav-${uid}`}
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-[8px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1c1c22] dark:shadow-none"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2.5">
                  <span className={cn("size-2 shrink-0 rounded-full", lbl.dot)} />
                  {!collapsed && <span className="truncate">{lbl.label}</span>}
                </span>
                {!collapsed && count > 0 && (
                  <span className="relative z-10 text-[10.5px] tabular-nums text-zinc-400 dark:text-zinc-500">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main User Profile Dock — Vikas Yadav */}
      <div className={cn("shrink-0 border-t border-black/[0.055] dark:border-transparent", collapsed ? "p-2" : "px-2.5 py-2")}>
        <AnimatePresence mode="wait" initial={false}>
          {collapsed ? (
            <motion.button
              key="prof-mini"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14, ease: SILK_EASE }}
              type="button"
              onClick={onToggleCollapse}
              title={`${VIKAS_PROFILE.name} · ${VIKAS_PROFILE.email}`}
              className="mx-auto flex size-9 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-black/[0.04] dark:hover:bg-[#1c1c22]"
            >
              <span className="relative inline-flex shrink-0">
                <MailAvatar
                  participant={VIKAS_PROFILE}
                  size="sm"
                  className="ring-1 ring-black/[0.08] dark:ring-0"
                />
                <span className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full border-[1.5px] border-[#f5f5f7] bg-emerald-500 dark:border-[#0f0f12]" />
              </span>
            </motion.button>
          ) : (
            <motion.div
              key="prof-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14, ease: SILK_EASE }}
              className="flex items-center gap-2.5 rounded-[9px] px-1.5 py-1.5 transition-colors hover:bg-black/[0.035] dark:hover:bg-[#1c1c22]"
            >
              <span className="relative inline-flex shrink-0">
                <MailAvatar
                  participant={VIKAS_PROFILE}
                  size="sm"
                  className="ring-1 ring-black/[0.08] dark:ring-0"
                />
                <span className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full border-[1.5px] border-[#f5f5f7] bg-emerald-500 dark:border-[#0f0f12]" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12px] font-semibold leading-tight tracking-[-0.016em] text-[#111114] dark:text-white">
                  {VIKAS_PROFILE.name}
                </div>
                <div className="mt-0.5 truncate text-[10.5px] text-zinc-500 dark:text-zinc-400">
                  {VIKAS_PROFILE.email}
                </div>
              </div>
              <span className="shrink-0 rounded-[5px] bg-black/[0.05] px-1.5 py-[2px] text-[9.5px] font-medium tabular-nums text-zinc-500 dark:bg-[#23232c] dark:text-zinc-400">
                Pro
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
