"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Moon, PanelLeft, Search, Sun, Volume2, VolumeX } from "lucide-react";
import { useStudio } from "@/components/providers/StudioProvider";
import { SpotlightModal } from "@/components/ui/SpotlightModal";
import {
  CommitTreeSidebar,
  type ActiveDocSlug,
  type CommitTreeSidebarProps,
} from "@/components/workspace/CommitTreeSidebar";
import { playSound } from "@/lib/sound";
import { SPRING_SNAPPY } from "@/lib/tokens";
import { ASSET_PILLARS, type AssetPillar } from "@/registry/types";

export interface BreadcrumbSegment {
  label: string;
  href?: string;
}

interface WorkspaceShellProps {
  activePillar?: AssetPillar | "all";
  activeSlug?: string;
  activeDoc?: ActiveDocSlug;
  breadcrumbs: BreadcrumbSegment[];
  searchQuery?: CommitTreeSidebarProps["searchQuery"];
  onSearchChange?: CommitTreeSidebarProps["onSearchChange"];
  children: ReactNode;
}

export function WorkspaceShell({
  activePillar = "all",
  activeSlug,
  activeDoc,
  breadcrumbs,
  searchQuery,
  onSearchChange,
  children,
}: WorkspaceShellProps) {
  const {
    theme,
    mounted,
    toggleTheme,
    soundEnabled,
    toggleSound,
    setSpotlightOpen,
    sidebarOpen,
    setSidebarOpen,
  } = useStudio();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    /* FIXED VIEWPORT SHELL: Outer frame never scrolls — all 4 inset corners stay rounded */
    <div className="flex h-svh w-full overflow-hidden bg-[#f4f4f6] text-foreground dark:bg-[#0b0b0d]">
      {/* DESKTOP COLLAPSIBLE COMMIT-TREE SIDEBAR */}
      <aside
        aria-hidden={!sidebarOpen}
        className={`hidden h-full shrink-0 transition-opacity duration-150 lg:block ${
          sidebarOpen
            ? "w-[244px] opacity-100"
            : "pointer-events-none w-0 overflow-hidden opacity-0"
        }`}
      >
        <div className="h-full w-[244px]">
          <CommitTreeSidebar
            activePillar={activePillar}
            activeSlug={activeSlug}
            activeDoc={activeDoc}
            searchQuery={searchQuery}
            onSearchChange={onSearchChange}
            onCollapse={() => setSidebarOpen(false)}
          />
        </div>
      </aside>

      {/* MOBILE DRAWER */}
      <AnimatePresence>
        {mobileNavOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 z-40 bg-black/35 lg:hidden"
            />
            <motion.aside
              initial={{ x: -264 }}
              animate={{ x: 0 }}
              exit={{ x: -264 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 z-50 w-[260px] border-r border-black/[0.06] bg-[#f4f4f6] lg:hidden dark:border-white/[0.08] dark:bg-[#0b0b0d]"
            >
              <CommitTreeSidebar
                activePillar={activePillar}
                activeSlug={activeSlug}
                activeDoc={activeDoc}
                searchQuery={searchQuery}
                onSearchChange={onSearchChange}
                onCollapse={() => setMobileNavOpen(false)}
                onNavigate={() => setMobileNavOpen(false)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* RIGHT FIXED INSET ROUNDED WORKSPACE FRAME (Equal padding on all 4 sides when sidebar collapses) */}
      <div
        className={`flex h-full min-w-0 flex-1 flex-col p-1.5 sm:p-2.5 ${
          sidebarOpen ? "lg:pl-0" : "lg:pl-2.5"
        }`}
      >
        <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-[20px] bg-background shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_36px_-18px_rgba(15,23,42,0.07)] dark:bg-[#141416] dark:shadow-none">
          {/* PINNED BORDERLESS TOP NAVBAR WITH APPLE PROGRESSIVE BLUR FADE */}
          <header className="pointer-events-none absolute inset-x-0 top-0 z-30">
            <div aria-hidden="true" className="workspace-nav-blur" />
            <div aria-hidden="true" className="workspace-nav-scrim" />

            <div className="pointer-events-auto relative z-10 flex h-13 items-center justify-between gap-3 px-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-2">
                {!sidebarOpen && (
                  <button
                    type="button"
                    aria-label="Expand sidebar"
                    onClick={() => {
                      setSidebarOpen(true);
                      playSound("tick");
                    }}
                    className="hidden size-7 cursor-pointer place-items-center rounded-[7px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground lg:grid dark:hover:bg-white/[0.08]"
                  >
                    <PanelLeft className="size-3.5" strokeWidth={1.7} />
                  </button>
                )}

                <button
                  type="button"
                  aria-label="Open menu"
                  onClick={() => {
                    setMobileNavOpen(true);
                    playSound("tick");
                  }}
                  className="grid size-7 cursor-pointer place-items-center rounded-[7px] text-muted-foreground transition-colors hover:bg-black/[0.05] hover:text-foreground lg:hidden dark:hover:bg-white/[0.08]"
                >
                  <PanelLeft className="size-3.5" strokeWidth={1.7} />
                </button>

                {/* Breadcrumbs */}
                <nav
                  aria-label="Breadcrumb"
                  className="flex min-w-0 items-center gap-1.5 text-[11.5px] text-muted-foreground"
                >
                  {breadcrumbs.map((seg, idx) => {
                    const isLast = idx === breadcrumbs.length - 1;
                    return (
                      <span
                        key={`${seg.label}-${idx}`}
                        className={`min-w-0 items-center gap-1.5 ${
                          isLast ? "inline-flex" : "hidden sm:inline-flex"
                        }`}
                      >
                        {idx > 0 && <span className="hidden opacity-35 sm:inline">/</span>}
                        {seg.href && !isLast ? (
                          <Link
                            href={seg.href}
                            onClick={() => playSound("tick")}
                            className="truncate text-muted-foreground no-underline transition-colors hover:text-foreground"
                          >
                            {seg.label}
                          </Link>
                        ) : (
                          <span className="truncate font-medium text-foreground">{seg.label}</span>
                        )}
                      </span>
                    );
                  })}
                </nav>
              </div>

              {/* Center Quick Links */}
              <nav
                aria-label="Quick sections"
                className="hidden items-center gap-4 text-[11.5px] xl:flex"
              >
                <Link
                  href="/docs/introduction"
                  onClick={() => playSound("tick")}
                  className={`no-underline transition-colors ${
                    activeDoc
                      ? "font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Docs
                </Link>
                {ASSET_PILLARS.map((p) => {
                  const isActive = !activeSlug && !activeDoc && activePillar === p.id;
                  return (
                    <Link
                      key={p.id}
                      href={p.href}
                      onClick={() => playSound("tick")}
                      className={`no-underline transition-colors ${
                        isActive
                          ? "font-medium text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {p.id === "all" ? "Library" : p.label}
                    </Link>
                  );
                })}
              </nav>

              {/* Right Utility Controls */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    playSound("morph");
                    setSpotlightOpen(true);
                  }}
                  className="hidden h-7 cursor-pointer items-center gap-2 rounded-[8px] border border-black/[0.07] bg-surface/80 px-2.5 text-[11px] text-muted-foreground backdrop-blur-md transition-colors hover:border-black/[0.14] hover:text-foreground sm:inline-flex dark:border-white/[0.1] dark:bg-[#1b1b1e]/85 dark:hover:border-white/[0.18]"
                >
                  <Search className="size-3" strokeWidth={1.8} />
                  <span>Search</span>
                  <span className="rounded-[4px] bg-black/[0.06] px-1 py-[0.5px] font-mono text-[9.5px] dark:bg-white/[0.09]">
                    ⌘K
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label={soundEnabled ? "Mute audio" : "Enable audio"}
                  className="grid size-7 cursor-pointer place-items-center rounded-[8px] border border-black/[0.06] bg-surface/85 text-muted-foreground backdrop-blur-md transition-colors hover:text-foreground dark:border-white/[0.1] dark:bg-[#1b1b1e]/85"
                >
                  {mounted && !soundEnabled ? (
                    <VolumeX className="size-3.5 opacity-60" strokeWidth={1.7} />
                  ) : (
                    <Volume2 className="size-3.5 text-[#2563eb]" strokeWidth={1.7} />
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                  className="grid size-7 cursor-pointer place-items-center rounded-[8px] border border-black/[0.06] bg-surface/85 text-muted-foreground backdrop-blur-md transition-colors hover:text-foreground dark:border-white/[0.1] dark:bg-[#1b1b1e]/85"
                >
                  {mounted && theme === "dark" ? (
                    <Sun className="size-3.5" strokeWidth={1.7} />
                  ) : (
                    <Moon className="size-3.5" strokeWidth={1.7} />
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* INNER SCROLLABLE CONTENT CONTAINER (Silky smooth internal scroll beneath Apple blur navbar) */}
          <div
            id="workspace-scroll-container"
            className="no-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain scroll-smooth pt-13"
          >
            {children}
          </div>
        </div>
      </div>

      <SpotlightModal />
    </div>
  );
}
