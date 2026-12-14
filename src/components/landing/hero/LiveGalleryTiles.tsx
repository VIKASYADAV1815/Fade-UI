"use client";

import Link from "next/link";
import { ArrowUpRight, Layers } from "lucide-react";
import { renderRegistryPreview } from "@/components/detail/RegistrySandbox";
import { playSound } from "@/lib/sound";
import { REGISTRY_MANIFEST } from "@/registry/manifest";
import { getPillarMeta } from "@/registry/types";

export function LiveShowcaseGrid() {
  const featuredItems = REGISTRY_MANIFEST.slice(0, 6);

  return (
    <section
      id="showcase"
      className="relative z-10 w-full border-b border-black/[0.05] py-16 sm:py-20 dark:border-white/[0.06]"
    >
      <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6 lg:px-8">
        {/* Centered Editorial Header */}
        <div className="mx-auto max-w-[620px] text-center">
          <h2 className="text-balance text-[26px] font-medium leading-[1.12] tracking-[-0.03em] text-foreground sm:text-[34px]">
            Live interactive showcase.{" "}
            <span className="text-muted-foreground">
              Every tile runs real source code.
            </span>
          </h2>
          <p className="mx-auto mt-2.5 max-w-[480px] text-balance text-[13.5px] leading-[1.6] text-muted-foreground">
            As you add real primitives, workflows, and blocks to the registry, they appear here live with zero configuration.
          </p>
        </div>

        {/* Manifest-Driven Showcase Grid */}
        {featuredItems.length > 0 ? (
          <div className="mt-9 grid grid-cols-1 gap-1 md:grid-cols-2 lg:grid-cols-3">
            {featuredItems.map((item) => {
              const pillar = getPillarMeta(item.pillar);
              return (
                <article
                  key={item.slug}
                  className="single-tile group relative flex min-h-[268px] flex-col justify-between p-4"
                >
                  {/* Top Safe Zone */}
                  <div className="flex h-5 shrink-0 items-center justify-between gap-2 opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                    <span className="truncate text-[10.5px] font-medium text-muted-foreground">
                      {pillar.label}
                      {item.domains[0] ? ` · ${item.domains[0]}` : ""}
                    </span>
                    <span
                      className={
                        item.tier === "pro"
                          ? "badge-pro shrink-0"
                          : "badge-free shrink-0"
                      }
                    >
                      {item.tier === "pro" ? "Pro" : "Free"}
                    </span>
                  </div>

                  {/* Live Component Stage */}
                  <div className="relative z-10 flex w-full flex-1 items-center justify-center py-3">
                    {renderRegistryPreview(item.slug, { compact: true, soundEnabled: false })}
                  </div>

                  {/* Light Frosted Bottom Strip */}
                  <div className="-mx-4 -mb-4 flex min-h-[48px] shrink-0 translate-y-1 items-end justify-between gap-2.5 bg-tile/90 px-4 pb-3.5 pt-2.5 opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100 dark:bg-[#0b0b0d]/90">
                    <div className="min-w-0">
                      <h3 className="truncate text-[12.5px] font-medium leading-tight tracking-[-0.015em] text-foreground">
                        {item.name}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-[10.5px] leading-tight text-muted-foreground">
                        {item.summary}
                      </p>
                    </div>

                    <Link
                      href={`/components/${item.slug}`}
                      onClick={() => playSound("tap")}
                      className="inline-flex shrink-0 items-center gap-1 py-0.5 text-[11px] font-medium text-muted-foreground no-underline transition-colors hover:text-foreground"
                    >
                      <span>View</span>
                      <ArrowUpRight className="size-3" strokeWidth={1.75} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-9 grid grid-cols-1 gap-1 md:grid-cols-3">
            {[
              { title: "Components", path: "src/registry/components", href: "/components" },
              { title: "Workflows", path: "src/registry/workflows", href: "/workflows" },
              { title: "Blocks & Templates", path: "src/registry/blocks", href: "/blocks" },
            ].map((slot) => (
              <Link
                key={slot.title}
                href={slot.href}
                onClick={() => playSound("tick")}
                className="single-tile group flex min-h-[210px] flex-col items-center justify-center p-6 text-center no-underline"
              >
                <span className="grid size-9 place-items-center rounded-[10px] bg-black/[0.045] text-muted-foreground dark:bg-white/[0.06]">
                  <Layers className="size-4" strokeWidth={1.7} />
                </span>
                <span className="mt-3 text-[13.5px] font-medium tracking-[-0.015em] text-foreground">
                  {slot.title}
                </span>
                <span className="mt-1 text-[11.5px] text-muted-foreground">
                  {slot.path}
                </span>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                  <span>Open pillar</span>
                  <ArrowUpRight className="size-3" strokeWidth={1.75} />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
