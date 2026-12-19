"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Minus, Plus, RotateCcw, ShoppingBag, Trash2, X } from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface SheetBagItem {
  id: string;
  name: string;
  variant: string;
  price: number;
  qty: number;
  image: string;
}

export interface SlideOverSheetProps {
  /** Start open so the slide-over sheet is immediately inspectable */
  defaultOpen?: boolean;
  initialItems?: SheetBagItem[];
  onCheckout?: (total: number) => void;
  soundEnabled?: boolean;
  fadeEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_BAG: SheetBagItem[] = [
  {
    id: "bag-1",
    name: "Aero Runner 01",
    variant: "Bone · EU 42",
    price: 185,
    qty: 1,
    image: "/images/navbar/footwear.jpg",
  },
  {
    id: "bag-2",
    name: "Obsidian Daypack",
    variant: "Matte Black · 20L",
    price: 210,
    qty: 1,
    image: "/images/navbar/bags.jpg",
  },
  {
    id: "bag-3",
    name: "Desk Valet Tray",
    variant: "Brushed Alloy",
    price: 75,
    qty: 1,
    image: "/images/navbar/objects.jpg",
  },
];

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

function RollingPrice({ value }: { value: number }) {
  const str = String(Math.max(0, Math.round(value)));
  return (
    <span className="inline-flex items-baseline tabular-nums">
      <span>$</span>
      {str.split("").map((ch, idx) => {
        const d = Number(ch);
        return (
          <span
            key={`p-${str.length - idx}`}
            className="relative inline-block h-[1.15em] w-[0.62em] overflow-hidden align-top"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
            }}
          >
            <motion.span
              aria-hidden="true"
              animate={{ y: `${-d * 10}%` }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              className="flex flex-col items-center leading-[1.15em]"
            >
              {DIGITS.map((n) => (
                <span key={n} className="block h-[1.15em]">
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

export function SlideOverSheet({
  defaultOpen = true,
  initialItems = DEFAULT_BAG,
  onCheckout,
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  className,
}: SlideOverSheetProps) {
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(defaultOpen);
  const [items, setItems] = useState<SheetBagItem[]>(initialItems);
  const [checkedOut, setCheckedOut] = useState(false);

  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const totalCount = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  useEffect(() => {
    if (compact || !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        if (soundEnabled) playSound("tick");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [compact, open, soundEnabled]);

  const stepQty = (id: string, delta: 1 | -1) => {
    if (compact) return;
    const item = items.find((i) => i.id === id);
    if (!item) return;
    if (item.qty + delta <= 0) {
      removeItem(id);
      return;
    }
    if (soundEnabled) playSound("tick");
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
    );
  };

  const removeItem = (id: string) => {
    if (compact) return;
    const el = rowRefs.current.get(id);
    const item = items.find((i) => i.id === id);
    if (fadeEnabled && !prefersReduced && el && item) {
      triggerPixelDispersion({
        element: el,
        label: item.name,
        subtitle: item.variant,
        direction: "right",
        intensity: "subtle",
        durationScale: 0.78,
        maxParticles: 560,
      });
    }
    if (soundEnabled) playSound("morph");
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleRestore = () => {
    setItems(initialItems);
    setCheckedOut(false);
    if (soundEnabled) playSound("tick");
  };

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-[#f2f3f7] font-sans select-none dark:bg-[#0d0d11]",
        compact ? "h-[280px]" : "h-full min-h-[520px]",
        className
      )}
    >
      {/* Full-Canvas Studio Store Behind Sheet */}
      <div className="flex size-full flex-col justify-between p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-zinc-900 dark:bg-zinc-100" />
            <span className="text-[13px] font-semibold tracking-[-0.014em] text-zinc-900 dark:text-zinc-100">
              Studio Store
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              if (compact) return;
              setOpen(true);
              setCheckedOut(false);
              if (soundEnabled) playSound("tick");
            }}
            className="inline-flex h-8.5 cursor-pointer items-center gap-2 rounded-[10px] bg-[rgba(220,223,231,0.78)] px-3 text-[12px] font-medium text-zinc-900 transition-colors hover:bg-[rgba(210,214,224,0.92)] dark:bg-[#1b1b24] dark:text-zinc-100 dark:hover:bg-[#242431]"
          >
            <ShoppingBag className="size-3.5" strokeWidth={1.85} />
            <span>Bag</span>
            <span className="rounded-[6px] bg-white/85 px-1.5 py-[1px] text-[10.5px] tabular-nums text-zinc-800 dark:bg-[#2b2b3a] dark:text-zinc-100">
              {totalCount}
            </span>
          </button>
        </div>

        <div className="my-auto max-w-[330px] space-y-4">
          <div className="space-y-1.5">
            <div className="text-[18px] font-semibold tracking-[-0.022em] text-zinc-900 dark:text-zinc-100">
              Everyday Essentials
            </div>
            <p className="text-[12.5px] leading-[1.6] text-zinc-500 dark:text-zinc-400">
              Borderless Apple frosted glass slide-over sheet with smooth GPU glide, rolling subtotal, and Fade item removal.
            </p>
          </div>

          {!compact && (
            <div className="grid grid-cols-3 gap-2.5">
              {DEFAULT_BAG.map((preview) => (
                <button
                  key={preview.id}
                  type="button"
                  onClick={() => {
                    setOpen(true);
                    if (soundEnabled) playSound("tick");
                  }}
                  className="cursor-pointer overflow-hidden rounded-[12px] bg-white/85 p-1.5 text-left transition-transform hover:-translate-y-0.5 dark:bg-[#171720]"
                >
                  <div className="aspect-square overflow-hidden rounded-[8px] bg-[#eceef2] dark:bg-[#22222e]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={preview.image}
                      alt={preview.name}
                      draggable={false}
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="mt-1.5 truncate text-[10.5px] font-medium text-zinc-800 dark:text-zinc-200">
                    {preview.name}
                  </div>
                  <div className="text-[10px] tabular-nums text-zinc-400 dark:text-zinc-500">
                    ${preview.price}
                  </div>
                </button>
              ))}
            </div>
          )}

          {!open && !compact && (
            <button
              type="button"
              onClick={() => {
                setOpen(true);
                if (soundEnabled) playSound("tick");
              }}
              className="inline-flex h-8.5 cursor-pointer items-center gap-2 rounded-[9px] bg-[#16161c] px-3.5 text-[12px] font-medium text-white transition-opacity hover:opacity-90 dark:bg-zinc-100 dark:text-[#111114]"
            >
              <ShoppingBag className="size-3.5" />
              <span>Open bag ({totalCount})</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] text-zinc-400 dark:text-zinc-500">
          <span>Esc to close</span>
          <span>·</span>
          <span>Click backdrop to dismiss</span>
        </div>
      </div>

      {/* Pure GPU Opacity Scrim (Zero Blur-Repaint Lag) */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: SILK_EASE }}
            style={{ willChange: "opacity" }}
            onClick={() => {
              if (compact) return;
              setOpen(false);
              if (soundEnabled) playSound("tick");
            }}
            className={cn(
              "absolute inset-0 z-10 bg-zinc-950/[0.16] dark:bg-black/48",
              !compact && "cursor-pointer"
            )}
          />
        )}
      </AnimatePresence>

      {/* Borderless Apple iOS Frosted Glass Drawer (Pure GPU Transform) */}
      <AnimatePresence>
        {open && (
          <motion.aside
            key="sheet-panel"
            initial={prefersReduced ? { opacity: 0 } : { x: "104%" }}
            animate={{ x: "0%", opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { x: "104%" }}
            transition={{
              duration: prefersReduced ? 0.12 : 0.28,
              ease: SILK_EASE,
            }}
            style={{ willChange: "transform" }}
            className={cn(
              "absolute inset-y-2.5 right-2.5 z-20 flex flex-col overflow-hidden rounded-[14px] bg-[rgba(222,225,233,0.92)] dark:bg-[#17171f]",
              compact ? "w-[264px]" : "w-[356px]"
            )}
          >
            {/* Sheet Header */}
            <div className="flex items-center justify-between px-4 pb-3 pt-4">
              <div className="flex items-center gap-2">
                <span className="text-[14px] font-semibold tracking-[-0.016em] text-zinc-900 dark:text-zinc-100">
                  Your Bag
                </span>
                <span className="rounded-[6px] bg-white/80 px-1.5 py-[1px] text-[10.5px] font-medium tabular-nums text-zinc-700 dark:bg-[#242432] dark:text-zinc-200">
                  {totalCount}
                </span>
              </div>

              {!compact && (
                <button
                  type="button"
                  aria-label="Close drawer"
                  onClick={() => {
                    setOpen(false);
                    if (soundEnabled) playSound("tick");
                  }}
                  className="grid size-7 cursor-pointer place-items-center rounded-[8px] bg-white/70 text-zinc-500 transition-colors hover:bg-white hover:text-zinc-900 dark:bg-[#232330] dark:text-zinc-400 dark:hover:bg-[#2d2d3d] dark:hover:text-white"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            {/* Scrollable Floating iOS Frosted Item Tiles */}
            <div className="flex-1 space-y-2 overflow-y-auto px-3.5 py-1">
              <AnimatePresence initial={false}>
                {(compact ? items.slice(0, 2) : items).map((item) => (
                  <motion.div
                    key={item.id}
                    ref={(el) => {
                      if (el) rowRefs.current.set(item.id, el);
                      else rowRefs.current.delete(item.id);
                    }}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{
                      opacity: 0,
                      height: 0,
                      marginBottom: 0,
                      paddingTop: 0,
                      paddingBottom: 0,
                      overflow: "hidden",
                      transition: {
                        opacity: { duration: 0.04 },
                        height: { duration: 0.22, delay: 0.1, ease: SILK_EASE },
                      },
                    }}
                    className="flex items-center gap-3 rounded-[11px] bg-white/88 p-2.5 dark:bg-[#1f1f2a]"
                  >
                    <div className="size-12 shrink-0 overflow-hidden rounded-[8px] bg-[#eceef2] dark:bg-[#282836]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        draggable={false}
                        className="size-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-medium text-zinc-900 dark:text-zinc-100">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {item.variant}
                      </div>

                      {!compact && (
                        <div className="mt-1.5 flex items-center justify-between">
                          <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-black/[0.05] p-[2px] dark:bg-[#292938]">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => stepQty(item.id, -1)}
                              className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-zinc-600 transition-colors hover:bg-white hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-[#343448]"
                            >
                              <Minus className="size-2.5" />
                            </button>
                            <span className="min-w-[18px] text-center text-[11px] font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => stepQty(item.id, 1)}
                              className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-zinc-600 transition-colors hover:bg-white hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-[#343448]"
                            >
                              <Plus className="size-2.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[12.5px] font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                              ${item.price * item.qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => removeItem(item.id)}
                              className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-zinc-400 transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                            >
                              <Trash2 className="size-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {items.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-[11px] bg-white/80 py-14 text-center dark:bg-[#1f1f2a]">
                  <p className="text-[13px] font-medium text-zinc-700 dark:text-zinc-300">
                    Your bag is empty
                  </p>
                  <button
                    type="button"
                    onClick={handleRestore}
                    className="mt-3 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#16161c] px-3.5 text-[11.5px] font-medium text-white dark:bg-white dark:text-[#111114]"
                  >
                    <RotateCcw className="size-3" />
                    <span>Restore items</span>
                  </button>
                </div>
              )}
            </div>

            {/* Borderless iOS Footer Summary */}
            <div className="mt-auto px-4 pb-4 pt-3">
              <div className="mb-3 rounded-[11px] bg-white/75 px-3.5 py-2.5 dark:bg-[#1f1f2a]">
                <div className="mb-1 flex items-center justify-between text-[11.5px]">
                  <span className="text-zinc-500 dark:text-zinc-400">
                    Shipping
                  </span>
                  <span className="rounded-[5px] bg-emerald-500/[0.12] px-1.5 py-[1px] text-[10.5px] font-medium text-emerald-700 dark:bg-emerald-400/[0.15] dark:text-emerald-300">
                    Free
                  </span>
                </div>
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    Subtotal
                  </span>
                  <span className="text-[15.5px] font-semibold text-zinc-900 dark:text-zinc-100">
                    <RollingPrice value={subtotal} />
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={items.length === 0 || compact}
                onClick={() => {
                  if (soundEnabled) playSound("copy");
                  setCheckedOut(true);
                  onCheckout?.(subtotal);
                  window.setTimeout(() => setCheckedOut(false), 1600);
                }}
                className="inline-flex h-9.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-[#15151a] text-[12.5px] font-medium text-white transition-all hover:bg-[#23232c] active:scale-[0.985] disabled:opacity-40 dark:bg-zinc-100 dark:text-[#111114] dark:hover:bg-white"
              >
                {checkedOut ? (
                  <>
                    <Check className="size-3.5" strokeWidth={2.2} />
                    <span>Order confirmed</span>
                  </>
                ) : (
                  <span>Continue to checkout</span>
                )}
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}

export default SlideOverSheet;
