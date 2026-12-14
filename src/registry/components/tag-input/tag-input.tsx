"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Hash, Plus, X } from "lucide-react";
import {
  triggerPixelCoalescence,
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

const SUGGESTED_TAGS = ["Motion", "Shaders", "Framer", "WebGL", "Canvas"];

export interface TagInputProps {
  placeholder?: string;
  initialTags?: string[];
  maxTags?: number;
  accent?: string;
  soundEnabled?: boolean;
  onTagsChange?: (tags: string[]) => void;
  className?: string;
}

export function TagInput({
  placeholder = "Add a tag...",
  initialTags = ["React", "Next.js", "Tailwind"],
  maxTags = 10,
  accent,
  soundEnabled = true,
  onTagsChange,
  className,
}: TagInputProps) {
  const [tags, setTags] = useState<string[]>(initialTags);
  const [inputValue, setInputValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [duplicateShake, setDuplicateShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const chipNodesRef = useRef<Map<string, HTMLElement>>(new Map());
  /** Tracks tags added interactively (vs initial render) so only new tags coalesce in */
  const newlyAddedRef = useRef<Set<string>>(new Set());

  const registerChipNode = (tag: string, el: HTMLElement | null) => {
    if (el) {
      chipNodesRef.current.set(tag, el);
    } else {
      chipNodesRef.current.delete(tag);
    }
  };

  const commitAddTag = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (tags.includes(trimmed) || tags.length >= maxTags) {
      setDuplicateShake(true);
      window.setTimeout(() => setDuplicateShake(false), 320);
      return;
    }
    newlyAddedRef.current.add(trimmed);
    const next = [...tags, trimmed];
    setTags(next);
    setInputValue("");
    if (soundEnabled) playSound("tick");
    onTagsChange?.(next);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commitAddTag(inputValue);
    } else if (e.key === "Backspace" && !inputValue && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  };

  const removeTag = (index: number) => {
    const tag = tags[index];
    if (!tag) return;

    // Snapshot exact rendered pixels of this chip onto our HiDPI dispersion canvas BEFORE unmount
    const chipEl = chipNodesRef.current.get(tag);
    if (chipEl) {
      triggerPixelDispersion({
        element: chipEl,
        label: tag,
        hasHash: true,
        hasClose: true,
        accent,
        direction: "up-right",
        durationScale: 1.08,
      });
    }

    const next = tags.filter((_, i) => i !== index);
    setTags(next);
    if (soundEnabled) playSound("morph");
    onTagsChange?.(next);
  };

  const clearAll = () => {
    // Disperse every mounted chip in a crisp staggered erosion wave
    tags.forEach((tag, idx) => {
      const chipEl = chipNodesRef.current.get(tag);
      if (chipEl) {
        triggerPixelDispersion({
          element: chipEl,
          label: tag,
          hasHash: true,
          hasClose: true,
          accent,
          direction: "up-right",
          durationScale: 1.05,
          staggerMs: idx * 75,
        });
      }
    });

    setTags([]);
    if (soundEnabled) playSound("morph");
    onTagsChange?.([]);
    inputRef.current?.focus();
  };

  const availableSuggestions = SUGGESTED_TAGS.filter((s) => !tags.includes(s)).slice(0, 3);

  const focusStyle: CSSProperties | undefined = isFocused
    ? {
        borderColor:
          accent && accent !== "#2563eb"
            ? `color-mix(in srgb, ${accent} 45%, transparent)`
            : undefined,
      }
    : undefined;

  return (
    <div className={cn("mx-auto w-full max-w-[440px] font-sans", className)}>
      <motion.div
        animate={duplicateShake ? { x: [0, -3, 3, -1.5, 1.5, 0] } : { x: 0 }}
        transition={{ duration: 0.28 }}
        onClick={() => inputRef.current?.focus()}
        style={focusStyle}
        className={cn(
          "relative flex min-h-[52px] cursor-text flex-wrap items-center gap-y-1.5 overflow-visible rounded-[13px] border bg-white py-2 pl-2.5 pr-14 transition-[border-color,box-shadow] duration-300 ease-out dark:border-transparent dark:bg-[#141416]",
          isFocused
            ? "border-black/[0.12] shadow-[0_8px_22px_-12px_rgba(15,23,42,0.1),0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-none"
            : "border-black/[0.07] shadow-[0_1px_2px_rgba(15,23,42,0.04),0_4px_12px_-6px_rgba(15,23,42,0.055)] hover:border-black/[0.11] dark:shadow-none"
        )}
      >
        <AnimatePresence initial={false}>
          {tags.map((tag, index) => (
            <DispersingTagChip
              key={tag}
              tag={tag}
              accent={accent}
              shouldCoalesce={newlyAddedRef.current.has(tag)}
              onCoalesced={() => newlyAddedRef.current.delete(tag)}
              onRegister={(el) => registerChipNode(tag, el)}
              onRemove={() => removeTag(index)}
            />
          ))}
        </AnimatePresence>

        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={tags.length === 0 ? placeholder : "Add tag..."}
          className="h-7 min-w-[92px] flex-1 border-none bg-transparent px-1 text-[12.5px] tracking-[-0.01em] text-foreground outline-none placeholder:text-muted-foreground/50"
        />

        {/* Quiet Rolling Digit Counter */}
        <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
          <span
            className={cn(
              "inline-flex items-center overflow-hidden rounded-[6px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none tabular-nums transition-colors",
              tags.length >= maxTags
                ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                : "bg-black/[0.035] text-muted-foreground/80 dark:bg-white/[0.06]"
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={tags.length}
                initial={{ y: 5, opacity: 0, filter: "blur(2px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={{ y: -5, opacity: 0, filter: "blur(2px)" }}
                transition={{ duration: 0.24, ease: SILK_EASE }}
                className="inline-block"
              >
                {tags.length}
              </motion.span>
            </AnimatePresence>
            <span>/{maxTags}</span>
          </span>
        </div>
      </motion.div>

      {/* Quiet Helper + Quick-Add Fade Chips */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-muted-foreground/80">
        <div className="flex flex-wrap items-center gap-1.5">
          {availableSuggestions.length > 0 && tags.length < maxTags ? (
            <>
              <span className="text-[10.5px] text-muted-foreground/60">Quick add</span>
              <AnimatePresence initial={false}>
                {availableSuggestions.map((s) => (
                  <motion.button
                    key={s}
                    type="button"
                    layout
                    initial={{ opacity: 0, filter: "blur(3px)", scale: 0.94 }}
                    animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                    exit={{ opacity: 0, filter: "blur(3px)", scale: 0.92 }}
                    transition={{ duration: 0.26, ease: SILK_EASE }}
                    onClick={() => commitAddTag(s)}
                    className="inline-flex cursor-pointer items-center gap-0.5 rounded-[6px] bg-black/[0.035] px-1.5 py-[2px] text-[10.5px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.07] hover:text-foreground dark:bg-white/[0.05] dark:hover:bg-white/[0.1]"
                  >
                    <Plus className="size-2.5 opacity-65" strokeWidth={2.1} />
                    <span>{s}</span>
                  </motion.button>
                ))}
              </AnimatePresence>
            </>
          ) : (
            <span className="flex items-center gap-1">
              <span>Press</span>
              <kbd className="rounded-[5px] bg-black/[0.045] px-1.5 py-[2px] text-[10px] font-medium leading-none text-foreground/80 dark:bg-white/[0.08]">
                Enter
              </kbd>
              <span>or comma to add</span>
            </span>
          )}
        </div>

        {tags.length >= maxTags ? (
          <span className="font-medium text-amber-600 dark:text-amber-400">
            Limit reached
          </span>
        ) : tags.length > 0 ? (
          <button
            type="button"
            onClick={clearAll}
            className="cursor-pointer font-medium text-muted-foreground/75 transition-colors hover:text-foreground"
          >
            Clear
          </button>
        ) : null}
      </div>
    </div>
  );
}

function DispersingTagChip({
  tag,
  accent,
  shouldCoalesce,
  onCoalesced,
  onRegister,
  onRemove,
}: {
  tag: string;
  accent?: string;
  shouldCoalesce: boolean;
  onCoalesced: () => void;
  onRegister: (el: HTMLElement | null) => void;
  onRemove: () => void;
}) {
  const chipRef = useRef<HTMLSpanElement | null>(null);
  const [isFresh] = useState(shouldCoalesce);
  const hasCoalescedRef = useRef(false);

  useEffect(() => {
    if (!isFresh || hasCoalescedRef.current) return;
    hasCoalescedRef.current = true;
    const raf = window.requestAnimationFrame(() => {
      if (chipRef.current) {
        triggerPixelCoalescence({
          element: chipRef.current,
          label: tag,
          hasHash: true,
          hasClose: true,
          accent,
        });
      }
    });
    const cleanup = window.setTimeout(() => onCoalesced(), 900);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(cleanup);
    };
  }, [isFresh, tag, accent, onCoalesced]);

  return (
    <motion.div
      initial={{ width: 0, marginRight: 0 }}
      animate={{
        width: "auto",
        marginRight: 6,
        transition: { duration: 0.44, ease: SILK_EASE },
      }}
      exit={{
        width: 0,
        marginRight: 0,
        // Hold layout space briefly while the canvas erosion wave eats across the real pixels,
        // then smoothly glide neighboring tags closed!
        transition: { duration: 0.48, delay: 0.36, ease: SILK_EASE },
      }}
      className="relative flex shrink-0 items-center overflow-visible"
    >
      {/* Real Tag Chip — Synchronized Left→Right Crystallize Wipe Behind Converging Dust, Clean Handoff to Canvas on Delete */}
      <motion.span
        ref={(el) => {
          chipRef.current = el;
          onRegister(el);
        }}
        initial={
          isFresh
            ? {
                opacity: 0,
                clipPath: "inset(0 100% 0 0 round 7px)",
                filter: "blur(4px)",
              }
            : false
        }
        animate={{
          opacity: 1,
          clipPath: "inset(0 0% 0 0 round 7px)",
          filter: "blur(0px)",
          transition: {
            opacity: { duration: 0.44, delay: isFresh ? 0.24 : 0, ease: SILK_EASE },
            clipPath: { duration: 0.56, delay: isFresh ? 0.2 : 0, ease: SILK_EASE },
            filter: { duration: 0.52, delay: isFresh ? 0.24 : 0, ease: SILK_EASE },
          },
        }}
        exit={{
          // Immediate handoff to the pixel-exact Canvas dispersion overlay — zero double-ghost!
          opacity: 0,
          transition: { duration: 0.03 },
        }}
        style={{
          willChange: "clip-path, opacity, filter",
        }}
        className="group relative inline-flex cursor-default items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-[7px] bg-black/[0.045] py-1 pl-2 pr-1 text-[12px] font-medium tracking-[-0.01em] text-foreground/90 transition-colors duration-200 hover:bg-black/[0.075] hover:text-foreground dark:bg-white/[0.07] dark:hover:bg-white/[0.11]"
      >
        {/* Subtle One-Shot Silk Sheen Sweep Right Behind the Crystallization Frontier */}
        {isFresh && (
          <motion.span
            aria-hidden="true"
            initial={{ x: "-130%", opacity: 0.55 }}
            animate={{ x: "230%", opacity: 0 }}
            transition={{ duration: 0.72, delay: 0.32, ease: SILK_EASE }}
            className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent dark:via-white/20"
          />
        )}

        <Hash
          data-tag-hash=""
          className="relative z-10 size-3 shrink-0 text-muted-foreground/45 transition-colors duration-200 group-hover:text-muted-foreground/80"
          strokeWidth={1.75}
        />
        <span data-tag-label="" className="relative z-10">
          {tag}
        </span>
        <button
          type="button"
          data-tag-close=""
          aria-label={`Remove ${tag}`}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="relative z-10 grid size-4 shrink-0 cursor-pointer place-items-center rounded-[5px] text-muted-foreground/55 transition-all duration-200 hover:bg-black/[0.07] hover:text-foreground active:scale-90 dark:hover:bg-white/[0.1]"
        >
          <X className="size-2.5" strokeWidth={2.1} />
        </button>
      </motion.span>
    </motion.div>
  );
}

export default TagInput;
