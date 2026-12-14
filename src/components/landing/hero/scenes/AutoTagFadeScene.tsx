"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Hash, X } from "lucide-react";
import {
  HeroDirectorCursor,
  safeHeroCoalesce,
  safeHeroDisperse,
  SILK_EASE,
  useSceneInView,
} from "./HeroDirectorCursor";

const NEW_TAG = "fade-ui";

/**
 * Native 1:1 Half-Width Autopilot Tag Input + Exact Fade Canvas Evaporation Scene:
 * - Auto-types `"fade-ui"` -> crystallizes with authentic `triggerPixelCoalescence`
 * - Cursor clicks `×` on `#dither` -> authentic `triggerPixelDispersion` evaporates the real chip pixels upward
 */
export function AutoTagFadeScene() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const chipRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const inView = useSceneInView(rootRef);

  const [tags, setTags] = useState<string[]>(["motion", "dither", "shadcn"]);
  const [typed, setTyped] = useState("");
  const [cursor, setCursor] = useState({
    x: 64,
    y: 66,
    clicking: false,
    visible: true,
  });

  useEffect(() => {
    if (!inView) return;

    let disposed = false;
    const timers: number[] = [];

    const runCycle = () => {
      if (disposed) return;
      setTags(["motion", "dither", "shadcn"]);
      setTyped("");
      setCursor({ x: 66, y: 66, clicking: false, visible: true });

      // Smoothly auto-type "fade-ui"
      for (let i = 1; i <= NEW_TAG.length; i++) {
        timers.push(
          window.setTimeout(() => {
            if (!disposed) setTyped(NEW_TAG.slice(0, i));
          }, 280 + i * 72)
        );
      }

      // Commit tag + fire authentic reverse pixel crystallization on newly added chip
      timers.push(
        window.setTimeout(() => {
          if (disposed) return;
          setTyped("");
          setTags(["motion", "dither", "shadcn", "fade-ui"]);
          window.requestAnimationFrame(() => {
            const addedEl = chipRefs.current["fade-ui"];
            if (addedEl) {
              safeHeroCoalesce({
                element: addedEl,
                label: "fade-ui",
                hasHash: true,
                hasClose: true,
                accent: "#2563eb",
              });
            }
          });
        }, 1040)
      );

      // Glide cursor cleanly onto "#dither" chip
      timers.push(
        window.setTimeout(() => {
          if (!disposed)
            setCursor({ x: 46, y: 43, clicking: false, visible: true });
        }, 1750)
      );

      // Click `×` -> fire authentic HiDPI Fade Canvas pixel dispersion directly on `#dither`!
      timers.push(
        window.setTimeout(() => {
          if (disposed) return;
          setCursor({ x: 46, y: 43, clicking: true, visible: true });
          const targetEl = chipRefs.current["dither"];
          if (targetEl) {
            safeHeroDisperse({
              element: targetEl,
              label: "dither",
              hasHash: true,
              hasClose: true,
              accent: "#2563eb",
            });
          }
          setTags(["motion", "shadcn", "fade-ui"]);
        }, 2500)
      );

      // Relax cursor quietly
      timers.push(
        window.setTimeout(() => {
          if (!disposed)
            setCursor({ x: 52, y: 46, clicking: false, visible: false });
        }, 2900)
      );

      // Seamless loop
      timers.push(
        window.setTimeout(() => {
          if (!disposed) runCycle();
        }, 5600)
      );
    };

    runCycle();
    return () => {
      disposed = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [inView]);

  return (
    <div
      ref={rootRef}
      className="relative flex h-[248px] w-full flex-col justify-center overflow-hidden px-5 py-5 font-sans text-foreground antialiased sm:h-[268px]"
    >
      <div className="mx-auto w-full max-w-[310px]">
        <div className="mb-2 flex items-center justify-between px-1 text-[10px] font-medium text-muted-foreground">
          <span>Design tokens</span>
          <span className="tabular-nums opacity-70">{tags.length} active</span>
        </div>

        {/* Double-Bezel Tactile Soft Dock */}
        <div className="relative rounded-[14px] bg-[#eceef2]/90 p-[3.5px] ring-1 ring-black/[0.055] dark:bg-[#0d0d11] dark:ring-0">
          <div className="relative flex min-h-[82px] flex-wrap content-start items-center gap-1.5 rounded-[10.5px] bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.045] dark:bg-[#17171e] dark:shadow-none dark:ring-0">
            <AnimatePresence initial={false}>
              {tags.map((tag) => {
                const isNew = tag === "fade-ui";
                return (
                  <motion.span
                    key={tag}
                    ref={(node) => {
                      chipRefs.current[tag] = node;
                    }}
                    layout
                    initial={{ opacity: 0, scale: 0.94, filter: "blur(2.5px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={{
                      opacity: 0,
                      transition: { duration: 0.03 },
                    }}
                    transition={{
                      layout: { type: "spring", stiffness: 420, damping: 32 },
                      duration: 0.24,
                      ease: SILK_EASE,
                    }}
                    className={`inline-flex h-[24px] items-center gap-1 rounded-[7px] px-2 text-[11px] font-medium ${
                      isNew
                        ? "bg-[#2563eb]/10 text-[#2563eb] dark:bg-[#2563eb]/20 dark:text-[#93c5fd]"
                        : "bg-[#f3f4f6] text-foreground/90 dark:bg-[#22222c]"
                    }`}
                  >
                    <Hash className="size-2.5 opacity-55" strokeWidth={2.2} />
                    <span>{tag}</span>
                    <X className="ml-0.5 size-2.5 opacity-45" strokeWidth={2.2} />
                  </motion.span>
                );
              })}
            </AnimatePresence>

            {/* Live Typing Input */}
            <span className="inline-flex h-[24px] items-center px-1 text-[11px] text-foreground">
              {typed ? (
                <>
                  <span>{typed}</span>
                  <motion.span
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 0.65, repeat: Infinity }}
                    className="ml-[1px] inline-block h-[11px] w-[1.5px] bg-[#2563eb]"
                  />
                </>
              ) : (
                <span className="text-muted-foreground/55">Add tag…</span>
              )}
            </span>
          </div>
        </div>
      </div>

      <HeroDirectorCursor
        xPct={cursor.x}
        yPct={cursor.y}
        clicking={cursor.clicking}
        visible={cursor.visible}
      />
    </div>
  );
}
