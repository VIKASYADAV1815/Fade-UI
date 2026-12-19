"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpDown,
  Check,
  ListFilter,
  Plus,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export type CatalogCategory = "Footwear" | "Carry" | "Objects" | "Apparel";
export type CatalogStatus = "In stock" | "Low stock" | "Pre-order";
export type SortKey = "featured" | "price-asc" | "price-desc";

export interface FilterCatalogItem {
  id: string;
  name: string;
  category: CatalogCategory;
  status: CatalogStatus;
  material: string;
  price: number;
}

export interface FilterBarProps {
  items?: FilterCatalogItem[];
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: FilterCatalogItem[] = [
  {
    id: "f-1",
    name: "Aero Runner 01",
    category: "Footwear",
    status: "In stock",
    material: "Bone Suede",
    price: 185,
  },
  {
    id: "f-2",
    name: "Obsidian Daypack 20L",
    category: "Carry",
    status: "In stock",
    material: "Ballistic Weave",
    price: 210,
  },
  {
    id: "f-3",
    name: "Desk Valet Tray",
    category: "Objects",
    status: "Low stock",
    material: "Brushed Alloy",
    price: 75,
  },
  {
    id: "f-4",
    name: "Field Overshirt",
    category: "Apparel",
    status: "In stock",
    material: "Heavy Twill",
    price: 145,
  },
  {
    id: "f-5",
    name: "Mono Desk Lamp",
    category: "Objects",
    status: "Pre-order",
    material: "Anodized Matte",
    price: 240,
  },
  {
    id: "f-6",
    name: "Weekender Duffel",
    category: "Carry",
    status: "Low stock",
    material: "Waxed Canvas",
    price: 265,
  },
  {
    id: "f-7",
    name: "Court Slip-On",
    category: "Footwear",
    status: "Pre-order",
    material: "Chalk Leather",
    price: 160,
  },
  {
    id: "f-8",
    name: "Merino Studio Knit",
    category: "Apparel",
    status: "In stock",
    material: "Fine Wool",
    price: 130,
  },
];

const CATEGORIES: CatalogCategory[] = ["Footwear", "Carry", "Objects", "Apparel"];
const STATUSES: CatalogStatus[] = ["In stock", "Low stock", "Pre-order"];

const SORT_LABELS: Record<SortKey, string> = {
  featured: "Featured",
  "price-asc": "Price: Low",
  "price-desc": "Price: High",
};

const SORT_ORDER: SortKey[] = ["featured", "price-asc", "price-desc"];
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const STATUS_BADGE: Record<CatalogStatus, string> = {
  "In stock":
    "bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-400/[0.14] dark:text-emerald-300",
  "Low stock":
    "bg-amber-500/[0.12] text-amber-700 dark:bg-amber-400/[0.15] dark:text-amber-300",
  "Pre-order":
    "bg-sky-500/[0.11] text-sky-700 dark:bg-sky-400/[0.15] dark:text-sky-300",
};

const STATUS_DOT: Record<CatalogStatus, string> = {
  "In stock": "bg-emerald-500 dark:bg-emerald-400",
  "Low stock": "bg-amber-500 dark:bg-amber-400",
  "Pre-order": "bg-sky-500 dark:bg-sky-400",
};

export function FilterBar({
  items = DEFAULT_ITEMS,
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  className,
}: FilterBarProps) {
  const prefersReduced = useReducedMotion();
  const [query, setQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<CatalogCategory[]>([
    "Carry",
    "Objects",
  ]);
  const [selectedStatus, setSelectedStatus] = useState<CatalogStatus | null>(null);
  const [sort, setSort] = useState<SortKey>("featured");
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [hoveredOpt, setHoveredOpt] = useState<string | null>(null);

  const popoverRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Map<string, HTMLSpanElement>>(new Map());
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!popoverOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPopoverOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [popoverOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = items.filter((item) => {
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(item.category)
      ) {
        return false;
      }
      if (selectedStatus && item.status !== selectedStatus) {
        return false;
      }
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.material.toLowerCase().includes(q) &&
        !item.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sort === "price-asc") {
      return [...result].sort((a, b) => a.price - b.price);
    }
    if (sort === "price-desc") {
      return [...result].sort((a, b) => b.price - a.price);
    }
    return result;
  }, [items, query, selectedCategories, selectedStatus, sort]);

  const activeTokens = useMemo(() => {
    const tokens: { key: string; group: string; label: string; dot?: string }[] = [];
    for (const cat of selectedCategories) {
      tokens.push({ key: `cat:${cat}`, group: "Category", label: cat });
    }
    if (selectedStatus) {
      tokens.push({
        key: `status:${selectedStatus}`,
        group: "Status",
        label: selectedStatus,
        dot: STATUS_DOT[selectedStatus],
      });
    }
    return tokens;
  }, [selectedCategories, selectedStatus]);

  const toggleCategory = (cat: CatalogCategory) => {
    if (compact) return;
    const exists = selectedCategories.includes(cat);
    if (exists) {
      const el = chipRefs.current.get(`cat:${cat}`);
      if (fadeEnabled && !prefersReduced && el) {
        triggerPixelDispersion({
          element: el,
          label: cat,
          direction: "up",
          intensity: "subtle",
          durationScale: 0.7,
          maxParticles: 320,
        });
      }
      if (soundEnabled) playSound("morph");
      setSelectedCategories((prev) => prev.filter((c) => c !== cat));
    } else {
      if (soundEnabled) playSound("tick");
      setSelectedCategories((prev) => [...prev, cat]);
    }
  };

  const toggleStatus = (status: CatalogStatus) => {
    if (compact) return;
    if (selectedStatus === status) {
      const el = chipRefs.current.get(`status:${status}`);
      if (fadeEnabled && !prefersReduced && el) {
        triggerPixelDispersion({
          element: el,
          label: status,
          direction: "up",
          intensity: "subtle",
          durationScale: 0.7,
          maxParticles: 320,
        });
      }
      if (soundEnabled) playSound("morph");
      setSelectedStatus(null);
    } else {
      if (soundEnabled) playSound("tick");
      setSelectedStatus(status);
    }
  };

  const removeToken = (tokenKey: string) => {
    if (tokenKey.startsWith("cat:")) {
      toggleCategory(tokenKey.slice(4) as CatalogCategory);
    } else if (tokenKey.startsWith("status:")) {
      toggleStatus(tokenKey.slice(7) as CatalogStatus);
    }
  };

  const clearAll = () => {
    if (compact) return;
    if (fadeEnabled && !prefersReduced) {
      activeTokens.forEach((t, idx) => {
        const el = chipRefs.current.get(t.key);
        if (el) {
          window.setTimeout(() => {
            triggerPixelDispersion({
              element: el,
              label: t.label,
              direction: "up",
              intensity: "subtle",
              durationScale: 0.65,
              maxParticles: 260,
            });
          }, idx * 25);
        }
      });
    }
    if (soundEnabled) playSound("morph");
    setSelectedCategories([]);
    setSelectedStatus(null);
    setQuery("");
  };

  const cycleSort = () => {
    if (compact) return;
    if (soundEnabled) playSound("tick");
    setSort((prev) => {
      const nextIdx = (SORT_ORDER.indexOf(prev) + 1) % SORT_ORDER.length;
      return SORT_ORDER[nextIdx];
    });
  };

  const filterKey = `${selectedCategories.join(",")}|${selectedStatus ?? ""}|${sort}|${query.trim()}`;

  return (
    <div
      className={cn(
        "w-full font-sans select-none",
        compact ? "max-w-[360px]" : "max-w-[540px]",
        className
      )}
    >
      {/* Double-Boxed Architectural SaaS Outer Bezel */}
      <div className="rounded-[15px] bg-[#f1f2f5] p-[5px] ring-1 ring-black/[0.065] dark:bg-[#0e0e13] dark:ring-0">
        <div className="rounded-[11px] bg-white ring-1 ring-black/[0.05] dark:bg-[#17171f] dark:ring-0">
          {/* Top Search & Controls Row */}
          <div className="flex flex-wrap items-center gap-2 border-b border-black/[0.055] px-3 py-2.5 dark:border-[#242430]">
            <div className="relative flex min-w-[140px] flex-1 items-center gap-2 rounded-[8px] bg-[#f4f5f7] px-2.5 py-1.5 dark:bg-[#20202b]">
              <Search className="size-3.5 shrink-0 text-zinc-400 dark:text-zinc-500" />
              <input
                type="text"
                value={query}
                disabled={compact}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search studio catalog..."
                className="w-full bg-transparent text-[12px] font-normal text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
              {query && !compact && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery("");
                    if (soundEnabled) playSound("tick");
                  }}
                  className="grid size-4 cursor-pointer place-items-center rounded-[4px] text-zinc-400 hover:bg-black/[0.06] hover:text-zinc-700 dark:hover:bg-[#2d2d3c] dark:hover:text-zinc-200"
                >
                  <X className="size-2.5" />
                </button>
              )}
            </div>

            {/* Filter Popover Trigger */}
            <div ref={popoverRef} className="relative">
              <button
                type="button"
                disabled={compact}
                onClick={() => {
                  setPopoverOpen((v) => !v);
                  if (soundEnabled) playSound("tick");
                }}
                className={cn(
                  "inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[11.5px] font-medium transition-colors",
                  popoverOpen
                    ? "bg-[#16161c] text-white dark:bg-zinc-100 dark:text-[#111114]"
                    : "bg-[#f4f5f7] text-zinc-700 hover:bg-[#e9eaef] hover:text-zinc-900 dark:bg-[#20202b] dark:text-zinc-200 dark:hover:bg-[#292938]"
                )}
              >
                <ListFilter className="size-3" />
                <span>Filter</span>
                {activeTokens.length > 0 && (
                  <span
                    className={cn(
                      "rounded-[4px] px-1 py-[0.5px] text-[10px] tabular-nums",
                      popoverOpen
                        ? "bg-white/20 text-white dark:bg-black/15 dark:text-[#111114]"
                        : "bg-white text-zinc-700 dark:bg-[#2d2d3d] dark:text-zinc-200"
                    )}
                  >
                    {activeTokens.length}
                  </span>
                )}
              </button>

              {/* Anchored Filter Popover */}
              <AnimatePresence>
                {popoverOpen && !compact && (
                  <motion.div
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, y: 5, scale: 0.98 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, y: 4, scale: 0.98 }
                    }
                    transition={{ duration: 0.16, ease: SILK_EASE }}
                    onMouseLeave={() => setHoveredOpt(null)}
                    className="absolute right-0 top-[calc(100%+6px)] z-30 w-[228px] rounded-[11px] bg-[#eef0f4] p-[4px] shadow-[0_14px_34px_-12px_rgba(12,12,20,0.2)] ring-1 ring-black/[0.08] dark:bg-[#101016] dark:shadow-[0_16px_40px_-10px_rgba(0,0,0,0.75)] dark:ring-0"
                  >
                    <div className="rounded-[8px] bg-white p-1.5 ring-1 ring-black/[0.04] dark:bg-[#1a1a24] dark:ring-0">
                      <div className="px-2 pb-1 pt-0.5 text-[10.5px] font-medium text-zinc-400 dark:text-zinc-500">
                        Category
                      </div>
                      <div className="space-y-0.5">
                        {CATEGORIES.map((cat) => {
                          const active = selectedCategories.includes(cat);
                          const optKey = `opt-cat-${cat}`;
                          return (
                            <button
                              key={cat}
                              type="button"
                              onMouseEnter={() => setHoveredOpt(optKey)}
                              onClick={() => toggleCategory(cat)}
                              className="relative flex w-full cursor-pointer items-center justify-between rounded-[6px] px-2 py-1.5 text-left text-[12px] font-medium text-zinc-700 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                            >
                              {hoveredOpt === optKey && (
                                <motion.span
                                  layoutId="filter-popover-hover"
                                  transition={{
                                    type: "spring",
                                    stiffness: 460,
                                    damping: 36,
                                  }}
                                  className="absolute inset-0 rounded-[6px] bg-[#f2f3f6] dark:bg-[#252534]"
                                />
                              )}
                              <span className="relative z-10">{cat}</span>
                              <span
                                className={cn(
                                  "relative z-10 grid size-4 place-items-center rounded-[4px] transition-colors",
                                  active
                                    ? "bg-[#16161c] text-white dark:bg-zinc-100 dark:text-[#111114]"
                                    : "bg-[#f0f1f4] text-transparent dark:bg-[#262635]"
                                )}
                              >
                                <Check className="size-2.5" strokeWidth={2.5} />
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="my-1.5 h-px bg-black/[0.055] dark:bg-[#262634]" />

                      <div className="px-2 pb-1 text-[10.5px] font-medium text-zinc-400 dark:text-zinc-500">
                        Availability
                      </div>
                      <div className="space-y-0.5">
                        {STATUSES.map((status) => {
                          const active = selectedStatus === status;
                          const optKey = `opt-st-${status}`;
                          return (
                            <button
                              key={status}
                              type="button"
                              onMouseEnter={() => setHoveredOpt(optKey)}
                              onClick={() => toggleStatus(status)}
                              className="relative flex w-full cursor-pointer items-center justify-between rounded-[6px] px-2 py-1.5 text-left text-[12px] font-medium text-zinc-700 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                            >
                              {hoveredOpt === optKey && (
                                <motion.span
                                  layoutId="filter-popover-hover"
                                  transition={{
                                    type: "spring",
                                    stiffness: 460,
                                    damping: 36,
                                  }}
                                  className="absolute inset-0 rounded-[6px] bg-[#f2f3f6] dark:bg-[#252534]"
                                />
                              )}
                              <span className="relative z-10 flex items-center gap-2">
                                <span
                                  className={cn(
                                    "size-1.5 rounded-full",
                                    STATUS_DOT[status]
                                  )}
                                />
                                <span>{status}</span>
                              </span>
                              <span
                                className={cn(
                                  "relative z-10 grid size-4 place-items-center rounded-[4px] transition-colors",
                                  active
                                    ? "bg-[#16161c] text-white dark:bg-zinc-100 dark:text-[#111114]"
                                    : "bg-[#f0f1f4] text-transparent dark:bg-[#262635]"
                                )}
                              >
                                <Check className="size-2.5" strokeWidth={2.5} />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {!compact && (
              <button
                type="button"
                onClick={cycleSort}
                className="inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-[7px] bg-[#f4f5f7] px-2.5 text-[11.5px] font-medium text-zinc-700 transition-colors hover:bg-[#e9eaef] hover:text-zinc-900 dark:bg-[#20202b] dark:text-zinc-300 dark:hover:bg-[#292938]"
              >
                <ArrowUpDown className="size-3 text-zinc-400" />
                <span>{SORT_LABELS[sort]}</span>
              </button>
            )}
          </div>

          {/* Active Filter Token Strip */}
          <div className="flex min-h-[38px] flex-wrap items-center justify-between gap-2 border-b border-black/[0.045] bg-[#fafafb] px-3 py-1.5 dark:border-[#23232f] dark:bg-[#14141c]">
            <div className="flex flex-wrap items-center gap-1.5">
              <AnimatePresence initial={false}>
                {activeTokens.map((token) => (
                  <motion.span
                    key={token.key}
                    ref={(el) => {
                      if (el) chipRefs.current.set(token.key, el);
                      else chipRefs.current.delete(token.key);
                    }}
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.92, filter: "blur(3px)" }
                    }
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={{
                      opacity: 0,
                      scale: 0.92,
                      transition: { duration: 0.08 },
                    }}
                    transition={{ duration: 0.2, ease: SILK_EASE }}
                    className="inline-flex items-center gap-1.5 rounded-[7px] bg-white px-2 py-[3px] text-[11px] font-medium text-zinc-800 ring-1 ring-black/[0.065] dark:bg-[#21212d] dark:text-zinc-100 dark:ring-0"
                  >
                    {token.dot && (
                      <span className={cn("size-1.5 rounded-full", token.dot)} />
                    )}
                    <span className="text-zinc-400 dark:text-zinc-500">
                      {token.group}
                    </span>
                    <span>{token.label}</span>
                    {!compact && (
                      <button
                        type="button"
                        aria-label={`Remove ${token.label}`}
                        onClick={() => removeToken(token.key)}
                        className="ml-0.5 grid size-3.5 cursor-pointer place-items-center rounded-[4px] text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-[#313144] dark:hover:text-white"
                      >
                        <X className="size-2.5" />
                      </button>
                    )}
                  </motion.span>
                ))}
              </AnimatePresence>

              {activeTokens.length === 0 && (
                <button
                  type="button"
                  disabled={compact}
                  onClick={() => {
                    setPopoverOpen(true);
                    if (soundEnabled) playSound("tick");
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 transition-colors hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300"
                >
                  <Plus className="size-3" />
                  <span>Add filter</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-[11px] font-medium tabular-nums text-zinc-400 dark:text-zinc-500">
                {filtered.length} {filtered.length === 1 ? "item" : "items"}
              </span>
              {activeTokens.length > 0 && !compact && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="cursor-pointer text-[11px] font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>

          {/* Filtered Live Result List (In-Place Blur-Fade Coalescence) */}
          <div ref={listRef} className="min-h-[212px] p-1.5">
            <AnimatePresence mode="wait" initial={false}>
              {filtered.length > 0 ? (
                <motion.div
                  key={filterKey}
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, filter: "blur(3px)" }
                  }
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  transition={{ duration: 0.22, ease: SILK_EASE }}
                  className="divide-y divide-black/[0.045] dark:divide-[#23232f]"
                >
                  {(compact ? filtered.slice(0, 3) : filtered.slice(0, 5)).map(
                    (item, idx) => (
                      <motion.div
                        key={item.id}
                        initial={
                          prefersReduced
                            ? { opacity: 1 }
                            : { opacity: 0, y: 4 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.22,
                          delay: prefersReduced ? 0 : idx * 0.025,
                          ease: SILK_EASE,
                        }}
                        className="flex items-center justify-between gap-3 rounded-[7px] px-2.5 py-2 transition-colors hover:bg-[#f6f6f9] dark:hover:bg-[#1e1e28]"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-[12.5px] font-medium text-zinc-900 dark:text-zinc-100">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
                            {item.category} · {item.material}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5">
                          <span
                            className={cn(
                              "rounded-[5px] px-1.5 py-[2px] text-[10px] font-medium",
                              STATUS_BADGE[item.status]
                            )}
                          >
                            {item.status}
                          </span>
                          <span className="min-w-[38px] text-right text-[12.5px] font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                            ${item.price}
                          </span>
                        </div>
                      </motion.div>
                    )
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="empty-results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-[200px] flex-col items-center justify-center text-center"
                >
                  <p className="text-[12.5px] font-medium text-zinc-600 dark:text-zinc-300">
                    No matching pieces found
                  </p>
                  <button
                    type="button"
                    onClick={clearAll}
                    className="mt-2.5 inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-[7px] bg-[#16161c] px-3 text-[11px] font-medium text-white dark:bg-zinc-100 dark:text-[#111114]"
                  >
                    <RotateCcw className="size-3" />
                    <span>Reset filters</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FilterBar;
