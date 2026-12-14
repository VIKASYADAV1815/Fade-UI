"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { renderRegistryPreview } from "@/components/detail/RegistrySandbox";
import { playSound } from "@/lib/sound";
import {
  getAutoCollectionCards,
  type CollectionDirectoryCard,
} from "@/registry/collections";

export function CategoryShowcase() {
  const router = useRouter();
  const collections = useMemo(() => getAutoCollectionCards(), []);

  const renderCard = (card: CollectionDirectoryCard) => {
    const handleOpen = () => {
      playSound("tap");
      router.push(card.href);
    };

    return (
      <div
        key={card.id}
        role="button"
        tabIndex={0}
        onClick={handleOpen}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleOpen();
          }
        }}
        className="group flex h-full w-full cursor-pointer flex-col rounded-[16px] border border-black/[0.08] bg-tile/80 p-[3.5px] text-left transition-colors duration-150 hover:border-black/[0.13] hover:bg-tile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/25 dark:border-white/[0.065] dark:bg-[#0e0e10] dark:hover:border-white/[0.11] dark:hover:bg-[#111114]"
      >
        {/* Top Quiet Collection Label + Count */}
        <div className="flex items-center justify-between gap-2 px-3 pb-2.5 pt-2.5">
          <div className="min-w-0">
            <h3 className="truncate text-[13.5px] font-medium leading-[1.3] tracking-[-0.016em] text-foreground">
              {card.title}
            </h3>
            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="shrink-0 whitespace-nowrap tabular-nums">{card.countLabel}</span>
              <span className="opacity-35">·</span>
              <span className="truncate">{card.subtitle}</span>
            </div>
          </div>

          <span className="grid size-6 shrink-0 place-items-center text-faint-foreground transition-colors group-hover:text-foreground">
            <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
          </span>
        </div>

        {/* Bottom Inner Crisp Bordered Preview Box */}
        <div
          className={`flex w-full items-center justify-center overflow-hidden rounded-[12.5px] border border-black/[0.055] bg-surface px-3.5 py-5 shadow-[0_1px_2px_rgba(0,0,0,0.025)] dark:border-white/[0.05] dark:bg-[#09090b] dark:shadow-none min-h-[220px] flex-1`}
        >
          <div className="pointer-events-none flex w-full items-center justify-center">
            {renderRegistryPreview(card.previewSlug, { compact: true })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      id="categories"
      className="w-full border-b border-black/[0.045] py-20 sm:py-24 dark:border-white/[0.06]"
    >
      <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6 lg:px-8">
        {/* Centered Clean Two-Tone Header */}
        <div className="mx-auto mb-12 max-w-[600px] text-center">
          <h2 className="text-balance text-[26px] font-medium leading-[1.15] tracking-[-0.028em] text-foreground sm:text-[32px]">
            Explore the library.{" "}
            <span className="text-muted-foreground/85">
              Components, workflows, blocks, and templates.
            </span>
          </h2>
          <p className="mt-2.5 text-[13.5px] text-muted-foreground">
            Every collection updates automatically as new primitives land in the registry.
          </p>
        </div>

        {/* Equal-height grid: every card in a row lines up */}
        <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((card) => renderCard(card))}
        </div>
      </div>
    </section>
  );
}
