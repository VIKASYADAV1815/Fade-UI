"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface ComboboxOption {
  value: string;
  label: string;
  dot: string;
  group: string;
}

export interface MultiSelectComboboxProps {
  /** Selectable options */
  options?: ComboboxOption[];
  /** Initially selected option values */
  defaultSelected?: string[];
  /** Keep the dropdown open initially so it is inspectable right away */
  defaultOpen?: boolean;
  placeholder?: string;
  onChange?: (values: string[]) => void;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_OPTIONS: ComboboxOption[] = [
  { value: "design", label: "Design", dot: "bg-blue-500", group: "Craft" },
  { value: "typography", label: "Typography", dot: "bg-emerald-500", group: "Craft" },
  { value: "motion", label: "Motion", dot: "bg-amber-500", group: "Craft" },
  { value: "editorial", label: "Editorial", dot: "bg-rose-500", group: "Discipline" },
  { value: "product", label: "Product", dot: "bg-cyan-500", group: "Discipline" },
  { value: "branding", label: "Branding", dot: "bg-indigo-500", group: "Discipline" },
  { value: "photography", label: "Photography", dot: "bg-zinc-500", group: "Discipline" },
];

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export function MultiSelectCombobox({
  options = DEFAULT_OPTIONS,
  defaultSelected = ["design", "motion"],
  defaultOpen = true,
  placeholder = "Search topics…",
  onChange,
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  className,
}: MultiSelectComboboxProps) {
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(defaultOpen);
  const [selected, setSelected] = useState<string[]>(defaultSelected);
  const [query, setQuery] = useState("");
  const [activeValue, setActiveValue] = useState<string>(options[0]?.value ?? "");

  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const chipRefs = useRef<Map<string, HTMLSpanElement>>(new Map());

  const selectedSet = useMemo(() => new Set(selected), [selected]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? options.filter(
          (o) =>
            o.label.toLowerCase().includes(q) ||
            o.group.toLowerCase().includes(q)
        )
      : options;
    return compact ? list.slice(0, 4) : list;
  }, [options, query, compact]);

  const effectiveActive = useMemo(() => {
    if (filtered.some((o) => o.value === activeValue)) return activeValue;
    return filtered[0]?.value ?? "";
  }, [filtered, activeValue]);

  useEffect(() => {
    if (compact) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, [compact]);

  const dissolveChip = (val: string, label: string) => {
    if (!fadeEnabled || prefersReduced) return;
    const el = chipRefs.current.get(val);
    if (!el) return;
    triggerPixelDispersion({
      element: el,
      label,
      direction: "up-right",
      intensity: "subtle",
      durationScale: 0.78,
      maxParticles: 420,
    });
  };

  const toggleOption = (opt: ComboboxOption) => {
    if (compact) return;
    const exists = selectedSet.has(opt.value);
    if (exists) {
      dissolveChip(opt.value, opt.label);
      if (soundEnabled) playSound("morph");
      const next = selected.filter((v) => v !== opt.value);
      setSelected(next);
      onChange?.(next);
    } else {
      if (soundEnabled) playSound("tick");
      const next = [...selected, opt.value];
      setSelected(next);
      onChange?.(next);
    }
  };

  const removeChip = (e: React.MouseEvent, opt: ComboboxOption) => {
    e.stopPropagation();
    if (compact) return;
    dissolveChip(opt.value, opt.label);
    if (soundEnabled) playSound("morph");
    const next = selected.filter((v) => v !== opt.value);
    setSelected(next);
    onChange?.(next);
  };

  const clearAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (compact || selected.length === 0) return;
    for (const val of selected) {
      const opt = options.find((o) => o.value === val);
      if (opt) dissolveChip(opt.value, opt.label);
    }
    if (soundEnabled) playSound("morph");
    setSelected([]);
    onChange?.([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      if (filtered.length === 0) return;
      const idx = filtered.findIndex((o) => o.value === effectiveActive);
      setActiveValue(filtered[(idx + 1) % filtered.length].value);
      if (soundEnabled) playSound("tick");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length === 0) return;
      const idx = filtered.findIndex((o) => o.value === effectiveActive);
      setActiveValue(
        filtered[(idx - 1 + filtered.length) % filtered.length].value
      );
      if (soundEnabled) playSound("tick");
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      const target = filtered.find((o) => o.value === effectiveActive);
      if (target) toggleOption(target);
    } else if (e.key === "Backspace" && !query && selected.length > 0) {
      const lastVal = selected[selected.length - 1];
      const opt = options.find((o) => o.value === lastVal);
      if (opt) {
        dissolveChip(opt.value, opt.label);
        if (soundEnabled) playSound("morph");
        const next = selected.slice(0, -1);
        setSelected(next);
        onChange?.(next);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const selectedOptions = selected
    .map((v) => options.find((o) => o.value === v))
    .filter(Boolean) as ComboboxOption[];

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative mx-auto w-full font-sans select-none",
        compact ? "max-w-[348px]" : "max-w-[388px]",
        className
      )}
    >
      {/* Clean Minimal Shadcn Trigger / Token Input */}
      <div
        onClick={() => {
          if (compact) return;
          setOpen(true);
          inputRef.current?.focus();
        }}
        className={cn(
          "flex min-h-[42px] w-full flex-wrap items-center gap-1.5 rounded-[12px] bg-white px-2.5 py-1.5 ring-1 transition-all dark:bg-[#16161d] dark:ring-0",
          !compact && "cursor-text",
          open
            ? "ring-black/[0.16] shadow-[0_2px_10px_-3px_rgba(0,0,0,0.06)] dark:bg-[#1a1a23]"
            : "ring-black/[0.08] hover:ring-black/[0.13]"
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {selectedOptions.map((opt) => (
            <motion.span
              key={opt.value}
              ref={(el) => {
                if (el) chipRefs.current.set(opt.value, el);
                else chipRefs.current.delete(opt.value);
              }}
              layout
              initial={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.9, filter: "blur(3px)" }
              }
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.08 } }}
              transition={{ duration: 0.16, ease: SILK_EASE }}
              className="inline-flex h-[24px] items-center gap-1.5 rounded-[7px] bg-[#f4f4f6] pl-2 pr-1 text-[12px] font-medium text-zinc-800 dark:bg-[#23232e] dark:text-zinc-200"
            >
              <span className={cn("size-1.5 rounded-full", opt.dot)} />
              <span>{opt.label}</span>
              {!compact && (
                <button
                  type="button"
                  aria-label={`Remove ${opt.label}`}
                  onClick={(e) => removeChip(e, opt)}
                  className="grid size-4 cursor-pointer place-items-center rounded-[4px] text-zinc-400 transition-colors hover:bg-black/[0.06] hover:text-zinc-900 dark:hover:bg-[#2e2e3d] dark:hover:text-white"
                >
                  <X className="size-2.5" strokeWidth={2.2} />
                </button>
              )}
            </motion.span>
          ))}
        </AnimatePresence>

        <input
          ref={inputRef}
          type="text"
          value={query}
          disabled={compact}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={selectedOptions.length === 0 ? placeholder : "Add…"}
          className="min-w-[68px] flex-1 bg-transparent py-0.5 text-[12.5px] font-normal text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />

        <div className="flex shrink-0 items-center gap-0.5 pl-1">
          {!compact && selected.length > 0 && (
            <button
              type="button"
              aria-label="Clear all"
              onClick={clearAll}
              className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-[#242430] dark:hover:text-zinc-100"
            >
              <X className="size-3" />
            </button>
          )}
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={(e) => {
              e.stopPropagation();
              if (compact) return;
              setOpen((v) => !v);
              if (soundEnabled) playSound("tick");
            }}
            className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-zinc-400 transition-colors hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            <ChevronDown
              className={cn(
                "size-3.5 transition-transform duration-200",
                open && "rotate-180"
              )}
            />
          </button>
        </div>
      </div>

      {/* Minimal Shadcn Popover Panel */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="combobox-popover"
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: -5, scale: 0.985, filter: "blur(3px)" }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: -4, scale: 0.985, filter: "blur(3px)" }
            }
            transition={{ duration: 0.16, ease: SILK_EASE }}
            className="mt-1.5 rounded-[14px] bg-[#f4f4f6] p-[4px] ring-1 ring-black/[0.06] shadow-[0_14px_34px_-14px_rgba(0,0,0,0.12)] dark:bg-[#0e0e12] dark:ring-0 dark:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.6)]"
          >
            <div className="overflow-hidden rounded-[10px] bg-white p-1 dark:bg-[#16161d]">
              {filtered.length === 0 ? (
                <div className="flex items-center justify-center gap-1.5 py-6 text-[12px] text-zinc-400 dark:text-zinc-500">
                  <Search className="size-3.5" />
                  <span>No matching topics</span>
                </div>
              ) : (
                <div
                  className="max-h-[214px] space-y-[1px] overflow-y-auto py-0.5 pr-1 [scrollbar-width:thin] [scrollbar-color:rgba(0,0,0,0.14)_transparent] dark:[scrollbar-color:rgba(255,255,255,0.14)_transparent] [&::-webkit-scrollbar]:w-[4px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-black/[0.12] hover:[&::-webkit-scrollbar-thumb]:bg-black/[0.22] dark:[&::-webkit-scrollbar-thumb]:bg-white/[0.14] dark:hover:[&::-webkit-scrollbar-thumb]:bg-white/[0.24]"
                  style={{
                    maskImage:
                      "linear-gradient(to bottom, transparent 0%, black 4%, black 96%, transparent 100%)",
                    WebkitMaskImage:
                      "linear-gradient(to bottom, transparent 0%, black 4%, black 96%, transparent 100%)",
                  }}
                >
                  {filtered.map((opt) => {
                    const isSelected = selectedSet.has(opt.value);
                    const isActive = opt.value === effectiveActive;

                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onMouseEnter={() => !compact && setActiveValue(opt.value)}
                        onClick={() => toggleOption(opt)}
                        className={cn(
                          "relative flex h-[34px] w-full items-center justify-between rounded-[7px] px-2.5 text-left text-[12.5px]",
                          !compact && "cursor-pointer"
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="combobox-active-pill"
                            transition={{
                              type: "spring",
                              stiffness: 500,
                              damping: 36,
                            }}
                            className="absolute inset-0 rounded-[7px] bg-zinc-100/95 dark:bg-[#22222d]"
                          />
                        )}

                        <span className="relative z-10 flex items-center gap-2">
                          <span className={cn("size-2 rounded-full", opt.dot)} />
                          <span
                            className={cn(
                              "font-medium tracking-[-0.01em]",
                              isSelected
                                ? "text-zinc-950 dark:text-white"
                                : "text-zinc-700 dark:text-zinc-300"
                            )}
                          >
                            {opt.label}
                          </span>
                        </span>

                        <span className="relative z-10 flex items-center gap-2">
                          <span className="text-[10.5px] font-normal text-zinc-400 dark:text-zinc-500">
                            {opt.group}
                          </span>
                          <span
                            className={cn(
                              "grid size-4 place-items-center rounded-[4px] transition-colors",
                              isSelected
                                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                                : "bg-transparent text-transparent"
                            )}
                          >
                            <Check className="size-2.5" strokeWidth={2.8} />
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Quiet Footer Count */}
              {!compact && (
                <div className="mt-1 flex items-center justify-between border-t border-black/[0.05] px-2.5 py-1.5 text-[10.5px] text-zinc-400 dark:border-[#22222c] dark:text-zinc-500">
                  <span className="tabular-nums">
                    {selected.length} of {options.length} selected
                  </span>
                  <span>⌫ removes chip</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default MultiSelectCombobox;
