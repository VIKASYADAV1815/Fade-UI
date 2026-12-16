"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Search, Sun, Volume2, VolumeX, X } from "lucide-react";
import { useStudio } from "@/components/providers/StudioProvider";
import { BrandLogo } from "@/components/ui/BrandMark";
import { TactileButton } from "@/components/ui/TactileButton";
import { playSound } from "@/lib/sound";

const NAV_LINKS = [
  { label: "Docs", href: "/docs/introduction" },
  { label: "Library", href: "/library" },
  { label: "Components", href: "/components" },
  { label: "AI", href: "/ai" },
  { label: "Blocks", href: "/blocks" },
  { label: "Templates", href: "/templates" },
  { label: "Pricing", href: "/#pricing" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const { theme, mounted, toggleTheme, soundEnabled, toggleSound, setSpotlightOpen } = useStudio();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40">
      <div aria-hidden="true" className="ios-nav-blur-layer" />
      <div aria-hidden="true" className="ios-nav-scrim-layer" />

      {/* Full-width Navbar aligned edge-to-edge with outer stitched rails */}
      <div className="relative z-10 flex h-14 w-full items-center justify-between gap-4 px-5 sm:px-7 lg:px-9">
        {/* Left: Brand + Quiet Links */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="inline-flex items-center text-foreground no-underline"
          >
            <BrandLogo size="md" />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex">
            {NAV_LINKS.map((item) => {
              const active = !item.href.includes("#") && pathname === item.href;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onMouseEnter={() => playSound("tick")}
                  className={`text-[12px] no-underline transition-colors ${
                    active
                      ? "font-medium text-foreground"
                      : "font-normal text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Polished Recessed Search Bar + Sound + Theme + Primary CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              playSound("morph");
              setSpotlightOpen(true);
            }}
            className="group hidden h-[32px] w-52 cursor-pointer items-center justify-between rounded-[9px] border border-border bg-surface/95 px-2.5 text-[11.5px] text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_1px_2px_rgba(0,0,0,0.03)] transition-[border-color,color] hover:border-border-strong hover:text-foreground md:inline-flex dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
          >
            <span className="inline-flex items-center gap-2">
              <Search
                className="size-3.5 text-faint-foreground transition-colors group-hover:text-foreground"
                strokeWidth={1.65}
              />
              <span>Search library</span>
            </span>
            <span className="inline-flex items-center gap-0.5 font-mono">
              <kbd className="grid size-[18px] place-items-center rounded-[4.5px] border border-border bg-tile text-[10px] font-medium text-muted-foreground">
                ⌘
              </kbd>
              <kbd className="grid size-[18px] place-items-center rounded-[4.5px] border border-border bg-tile text-[10px] font-medium text-muted-foreground">
                K
              </kbd>
            </span>
          </button>

          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? "Mute audio" : "Enable audio"}
            className="grid size-[30px] cursor-pointer place-items-center rounded-[7px] text-muted-foreground transition-colors hover:bg-tile hover:text-foreground"
          >
            {mounted && !soundEnabled ? (
              <VolumeX className="size-[14px] opacity-55" strokeWidth={1.6} />
            ) : (
              <Volume2 className="size-[14px]" strokeWidth={1.6} />
            )}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="grid size-[30px] cursor-pointer place-items-center rounded-[7px] text-muted-foreground transition-colors hover:bg-tile hover:text-foreground"
          >
            {mounted && theme === "dark" ? (
              <Sun className="size-[14px]" strokeWidth={1.6} />
            ) : (
              <Moon className="size-[14px]" strokeWidth={1.6} />
            )}
          </button>

          <div className="hidden sm:block">
            <TactileButton size="sm" withArrow href="/library">
              Open Library
            </TactileButton>
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => {
              playSound("tick");
              setMobileOpen((v) => !v);
            }}
            className="grid size-[30px] cursor-pointer place-items-center rounded-[7px] text-foreground hover:bg-tile lg:hidden"
          >
            {mobileOpen ? (
              <X className="size-4" strokeWidth={1.6} />
            ) : (
              <Menu className="size-4" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="relative z-10 mx-4 rounded-[14px] border border-border bg-surface p-3 shadow-[0_14px_32px_-12px_rgba(0,0,0,0.18)] lg:hidden">
          <div className="flex flex-col gap-0.5">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-[7px] px-2.5 py-2 text-[12.5px] text-muted-foreground no-underline hover:bg-tile hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-2.5 flex gap-2 border-t border-border pt-2.5">
            <TactileButton
              size="sm"
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setMobileOpen(false);
                setSpotlightOpen(true);
              }}
            >
              Search
            </TactileButton>
            <TactileButton
              size="sm"
              href="/library"
              className="flex-1"
              onClick={() => setMobileOpen(false)}
            >
              Open Library
            </TactileButton>
          </div>
        </div>
      )}
    </header>
  );
}
