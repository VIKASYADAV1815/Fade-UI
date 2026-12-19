"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DEFAULT_MODEL_OPTIONS,
  ModelBrandIcon,
  type SilkModelOption,
} from "./models";
import {
  CLOTH_COLS,
  CLOTH_FOV,
  CLOTH_ROWS,
  createSilkCloth3D,
  getMenuSheetHeight,
  MENU_PAD_Y,
  MENU_ROW_H,
  paintModelMenuTexture,
  stepSilkCloth3D,
  triggerClothImpulse,
  triggerClothUnfurl,
  type SilkCloth3D,
} from "./cloth-sheet";
import { WebGLSilkRenderer } from "./webgl-cloth";
import {
  playSilkFold,
  playSilkSelect,
  playSilkTick,
  playSilkUnfurl,
} from "./audio";

export type { SilkModelOption, ModelBrandId } from "./models";
export { DEFAULT_MODEL_OPTIONS, ModelBrandIcon } from "./models";

export interface SilkSelectProps {
  /** Selectable AI models (defaults to Claude 3.7 Sonnet, Gemini 2.5 Pro, GPT-4o, Cursor Tab, Grok 3) */
  options?: SilkModelOption[];
  /** Controlled selected model value */
  value?: string;
  /** Initial model value when uncontrolled */
  defaultValue?: string;
  /** Callback fired when a model is selected */
  onChange?: (value: string, option: SilkModelOption) => void;
  /** Auto-unfurl the 3D silk cloth on mount (useful for showcases) */
  defaultOpen?: boolean;
  /** Accent hex color for active checkmark */
  accent?: string;
  /** Enable procedural Web Audio silk acoustics */
  soundEnabled?: boolean;
  /** Compact mode for catalog preview tiles */
  compact?: boolean;
  className?: string;
}

const PAD_X = 64;
const PAD_TOP = 18;
const PAD_BOTTOM = 72;
const DEFAULT_WIDTH = 280;

function useIsDarkMode(): boolean {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const check = () =>
      setDark(document.documentElement.classList.contains("dark"));
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => obs.disconnect();
  }, []);

  return dark;
}

export function SilkSelect({
  options = DEFAULT_MODEL_OPTIONS,
  value: controlledValue,
  defaultValue,
  onChange,
  defaultOpen = false,
  accent = "#2563eb",
  soundEnabled = true,
  compact = false,
  className,
}: SilkSelectProps) {
  const prefersReduced = useReducedMotion();
  const isDark = useIsDarkMode();
  const listboxId = useId();

  const isControlled = controlledValue !== undefined;
  const [internalValue, setInternalValue] = useState<string>(
    defaultValue ?? options[0]?.value ?? ""
  );
  const selectedValue = isControlled ? controlledValue : internalValue;

  const [open, setOpen] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(-1);
  const [isDraggingCloth, setIsDraggingCloth] = useState(false);
  const [sheetWidth, setSheetWidth] = useState(
    compact ? 242 : DEFAULT_WIDTH
  );
  const [fontReadyTick, setFontReadyTick] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const texCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<WebGLSilkRenderer | null>(null);
  const clothRef = useRef<SilkCloth3D | null>(null);
  const texDirtyRef = useRef(true);

  const openRef = useRef(false);
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  const pointerRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    lastX: 0,
    lastY: 0,
    active: false,
  });

  const dragRef = useRef({
    down: false,
    dragging: false,
    startClientX: 0,
    startClientY: 0,
    downRow: -1,
    grabRestX: 0,
    grabRestY: 0,
  });

  const selectedOption = useMemo(
    () => options.find((o) => o.value === selectedValue) ?? options[0],
    [options, selectedValue]
  );

  const sheetHeight = useMemo(
    () => getMenuSheetHeight(options.length),
    [options.length]
  );

  // Ensure crisp Inter font is ready for offscreen canvas texture painting
  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts?.ready) return;
    let alive = true;
    void document.fonts.ready.then(() => {
      if (alive) setFontReadyTick((t) => t + 1);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Measure responsive trigger width so the silk sheet matches seamlessly
  useEffect(() => {
    const el = triggerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const sync = () => {
      const w = Math.round(el.getBoundingClientRect().width);
      if (w >= 180) setSheetWidth(w);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Optional auto-unfurl on showcase mount
  useEffect(() => {
    if (!defaultOpen || compact) return;
    const t = window.setTimeout(() => {
      openRef.current = true;
      setOpen(true);
      setSheetVisible(true);
    }, 240);
    return () => window.clearTimeout(t);
  }, [defaultOpen, compact]);

  // Repaint 2x HiDPI offscreen menu texture & mark GPU texture dirty
  const repaintTexture = useCallback(
    (hoverIdx: number, selVal: string) => {
      if (typeof document === "undefined") return;
      if (!texCanvasRef.current) {
        texCanvasRef.current = document.createElement("canvas");
      }
      paintModelMenuTexture(
        texCanvasRef.current,
        sheetWidth,
        sheetHeight,
        options,
        selVal,
        hoverIdx,
        isDarkRef.current,
        accent
      );
      texDirtyRef.current = true;
    },
    [sheetWidth, sheetHeight, options, accent]
  );

  useEffect(() => {
    repaintTexture(hoveredIndex, selectedValue);
  }, [repaintTexture, hoveredIndex, selectedValue, isDark, fontReadyTick]);

  const openMenu = useCallback(() => {
    if (openRef.current) return;
    openRef.current = true;
    const idx = options.findIndex((o) => o.value === selectedValue);
    setHoveredIndex(idx);
    setOpen(true);
    setSheetVisible(true);
    if (soundEnabled) playSilkUnfurl();
    if (clothRef.current && !prefersReduced) {
      triggerClothUnfurl(clothRef.current);
    }
  }, [options, selectedValue, soundEnabled, prefersReduced]);

  const closeMenu = useCallback(
    (playCloseAudio = true) => {
      if (!openRef.current) return;
      openRef.current = false;
      if (clothRef.current) clothRef.current.grabActive = false;
      setIsDraggingCloth(false);
      setOpen(false);
      if (playCloseAudio && soundEnabled) playSilkFold();
      if (prefersReduced) setSheetVisible(false);
    },
    [soundEnabled, prefersReduced]
  );

  const selectOption = useCallback(
    (
      option: SilkModelOption,
      rowIdx: number,
      pressX?: number,
      pressY?: number
    ) => {
      if (!isControlled) setInternalValue(option.value);
      onChange?.(option.value, option);
      repaintTexture(rowIdx, option.value);

      if (clothRef.current && !prefersReduced) {
        const cx = pressX ?? PAD_X + sheetWidth * 0.5;
        const cy =
          pressY ?? PAD_TOP + MENU_PAD_Y + (rowIdx + 0.5) * MENU_ROW_H;
        // Gentle velvet tap depression before silk glides smoothly closed
        triggerClothImpulse(clothRef.current, cx, cy, 0, -0.8, -2.4, 115);
      }

      if (soundEnabled) playSilkSelect();

      // Crisp 120ms beat so checkmark registers cleanly, then smooth glide-close
      window.setTimeout(() => {
        openRef.current = false;
        if (clothRef.current) clothRef.current.grabActive = false;
        setOpen(false);
        if (prefersReduced) setSheetVisible(false);
      }, 120);
    },
    [
      isControlled,
      onChange,
      repaintTexture,
      prefersReduced,
      sheetWidth,
      soundEnabled,
    ]
  );

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onOutside = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        closeMenu(true);
      }
    };
    window.addEventListener("pointerdown", onOutside);
    return () => window.removeEventListener("pointerdown", onOutside);
  }, [open, closeMenu]);

  // WebGL Smooth-Normal 17x23 Soft-Silk Simulation & Render Loop
  useEffect(() => {
    if (!sheetVisible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const canvasW = sheetWidth + PAD_X * 2;
    const canvasH = sheetHeight + PAD_TOP + PAD_BOTTOM;
    canvas.style.width = `${canvasW}px`;
    canvas.style.height = `${canvasH}px`;

    if (!texCanvasRef.current) {
      texCanvasRef.current = document.createElement("canvas");
    }
    paintModelMenuTexture(
      texCanvasRef.current,
      sheetWidth,
      sheetHeight,
      options,
      selectedValue,
      hoveredIndex,
      isDarkRef.current,
      accent
    );
    texDirtyRef.current = true;

    const glRenderer = WebGLSilkRenderer.create(canvas, CLOTH_COLS, CLOTH_ROWS);
    rendererRef.current = glRenderer;

    const fallbackCtx = glRenderer ? null : canvas.getContext("2d");

    const cloth = createSilkCloth3D(sheetWidth, sheetHeight, PAD_X, PAD_TOP);
    if (prefersReduced) {
      cloth.unfold = openRef.current ? 1 : 0;
      for (const n of cloth.nodes) {
        n.x = n.restX;
        n.y = n.restY;
        n.z = 0;
        n.sx = n.restX;
        n.sy = n.restY;
      }
    } else if (openRef.current) {
      triggerClothUnfurl(cloth);
    }
    clothRef.current = cloth;

    let rafId = 0;
    let lastTs = performance.now();
    const startTs = lastTs;

    const tick = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      const timeSec = (now - startTs) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const ptr = pointerRef.current;
      ptr.vx *= 0.85;
      ptr.vy *= 0.85;

      let settledClosed = false;
      if (prefersReduced) {
        cloth.unfold = openRef.current ? 1 : 0;
      } else {
        const res = stepSilkCloth3D(cloth, {
          dt,
          timeSec,
          open: openRef.current,
          pointerX: ptr.x,
          pointerY: ptr.y,
          pointerVx: ptr.vx,
          pointerVy: ptr.vy,
          pointerActive: ptr.active,
        });
        settledClosed = res.settledClosed;
      }

      if (glRenderer && texCanvasRef.current) {
        if (texDirtyRef.current) {
          glRenderer.uploadTexture(texCanvasRef.current);
          texDirtyRef.current = false;
        }
        glRenderer.render(
          cloth,
          canvasW,
          canvasH,
          dpr,
          CLOTH_FOV,
          isDarkRef.current
        );
      } else if (fallbackCtx && texCanvasRef.current) {
        const pxW = Math.round(canvasW * dpr);
        const pxH = Math.round(canvasH * dpr);
        if (canvas.width !== pxW || canvas.height !== pxH) {
          canvas.width = pxW;
          canvas.height = pxH;
        }
        fallbackCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        fallbackCtx.clearRect(0, 0, canvasW, canvasH);
        fallbackCtx.globalAlpha = Math.max(0, Math.min(1, cloth.unfold * 2));
        fallbackCtx.drawImage(
          texCanvasRef.current,
          PAD_X,
          PAD_TOP,
          sheetWidth,
          sheetHeight * Math.max(0.1, cloth.unfold)
        );
      }

      if (settledClosed) {
        setSheetVisible(false);
        return;
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      glRenderer?.dispose();
      rendererRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheetVisible, sheetWidth, sheetHeight, prefersReduced]);

  // Pointer mapping from viewport to canvas & model row
  const getPointerCoords = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const cx = clientX - rect.left;
      const cy = clientY - rect.top;
      const localX = cx - PAD_X;
      const localY = cy - PAD_TOP;
      const inMenuX = localX >= 0 && localX <= sheetWidth;
      const rawRow = Math.floor((localY - MENU_PAD_Y) / MENU_ROW_H);
      const row =
        inMenuX && rawRow >= 0 && rawRow < options.length ? rawRow : -1;
      const inSheet = inMenuX && localY >= 0 && localY <= sheetHeight;
      return { cx, cy, localX, localY, row, inSheet };
    },
    [sheetWidth, sheetHeight, options.length]
  );

  const handleCanvasPointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const pos = getPointerCoords(e.clientX, e.clientY);
      if (!pos) return;
      const ptr = pointerRef.current;

      if (ptr.active) {
        ptr.vx = Math.max(-26, Math.min(26, pos.cx - ptr.lastX));
        ptr.vy = Math.max(-26, Math.min(26, pos.cy - ptr.lastY));
      } else {
        ptr.vx = 0;
        ptr.vy = 0;
      }
      ptr.x = pos.cx;
      ptr.y = pos.cy;
      ptr.lastX = pos.cx;
      ptr.lastY = pos.cy;
      ptr.active = pos.inSheet || dragRef.current.dragging;

      // Soft Gaussian multi-vertex silk pinch-tug
      if (dragRef.current.down && clothRef.current && !prefersReduced) {
        const moved = Math.hypot(
          e.clientX - dragRef.current.startClientX,
          e.clientY - dragRef.current.startClientY
        );
        if (!dragRef.current.dragging && moved > 6) {
          dragRef.current.dragging = true;
          setIsDraggingCloth(true);
          clothRef.current.grabActive = true;
          clothRef.current.grabRestX = dragRef.current.grabRestX;
          clothRef.current.grabRestY = dragRef.current.grabRestY;
        }
        if (dragRef.current.dragging && clothRef.current.grabActive) {
          clothRef.current.grabTargetX = Math.max(
            PAD_X - 48,
            Math.min(PAD_X + sheetWidth + 48, pos.cx)
          );
          clothRef.current.grabTargetY = Math.max(
            PAD_TOP + 24,
            Math.min(PAD_TOP + sheetHeight + 52, pos.cy)
          );
          clothRef.current.grabTargetZ = 34;
          return;
        }
      }

      if (pos.row !== hoveredIndex) {
        const prev = hoveredIndex;
        setHoveredIndex(pos.row);
        if (pos.row >= 0 && openRef.current) {
          if (soundEnabled) playSilkTick();
          if (clothRef.current && !prefersReduced) {
            const dirY = prev >= 0 ? Math.sign(pos.row - prev) : 1;
            triggerClothImpulse(
              clothRef.current,
              pos.cx,
              pos.cy,
              ptr.vx * 0.14,
              dirY * 0.9,
              -1.8,
              115
            );
          }
        }
      }
    },
    [
      getPointerCoords,
      hoveredIndex,
      prefersReduced,
      sheetWidth,
      sheetHeight,
      soundEnabled,
    ]
  );

  const handleCanvasPointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!openRef.current) return;
      const pos = getPointerCoords(e.clientX, e.clientY);
      if (!pos) return;
      if (!pos.inSheet) {
        closeMenu(true);
        return;
      }

      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        down: true,
        dragging: false,
        startClientX: e.clientX,
        startClientY: e.clientY,
        downRow: pos.row,
        grabRestX: pos.cx,
        grabRestY: pos.cy,
      };

      if (clothRef.current && !prefersReduced) {
        triggerClothImpulse(clothRef.current, pos.cx, pos.cy, 0, 0.5, -2.8, 100);
      }
    },
    [getPointerCoords, prefersReduced, closeMenu]
  );

  const handleCanvasPointerUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!dragRef.current.down) return;
      const wasDragging = dragRef.current.dragging;
      const downRow = dragRef.current.downRow;
      dragRef.current.down = false;
      dragRef.current.dragging = false;
      setIsDraggingCloth(false);

      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      if (clothRef.current && clothRef.current.grabActive) {
        clothRef.current.grabActive = false;
        if (soundEnabled) playSilkUnfurl();
      }

      if (!wasDragging) {
        const pos = getPointerCoords(e.clientX, e.clientY);
        const pickIdx = pos && pos.row >= 0 ? pos.row : downRow;
        if (pickIdx >= 0 && pickIdx < options.length) {
          selectOption(options[pickIdx], pickIdx, pos?.cx, pos?.cy);
        }
      }
    },
    [getPointerCoords, options, selectOption, soundEnabled]
  );

  const handleCanvasPointerLeave = useCallback(() => {
    if (!dragRef.current.dragging) {
      pointerRef.current.active = false;
      setHoveredIndex(-1);
    }
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!open) {
        if (
          e.key === "ArrowDown" ||
          e.key === "ArrowUp" ||
          e.key === "Enter" ||
          e.key === " "
        ) {
          e.preventDefault();
          openMenu();
        }
        return;
      }

      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu(true);
        triggerRef.current?.focus({ preventScroll: true });
        return;
      }

      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const delta = e.key === "ArrowDown" ? 1 : -1;
        const base =
          hoveredIndex >= 0
            ? hoveredIndex
            : Math.max(
                0,
                options.findIndex((o) => o.value === selectedValue)
              );
        const next = (base + delta + options.length) % options.length;
        setHoveredIndex(next);
        if (soundEnabled) playSilkTick();
        if (clothRef.current && !prefersReduced) {
          const y = PAD_TOP + MENU_PAD_Y + (next + 0.5) * MENU_ROW_H;
          triggerClothImpulse(
            clothRef.current,
            PAD_X + sheetWidth * 0.5,
            y,
            delta * 1.1,
            delta * 1.4,
            -3.0,
            130
          );
        }
        return;
      }

      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const idx =
          hoveredIndex >= 0
            ? hoveredIndex
            : options.findIndex((o) => o.value === selectedValue);
        if (idx >= 0 && options[idx]) {
          selectOption(options[idx], idx);
        }
      }
    },
    [
      open,
      openMenu,
      closeMenu,
      hoveredIndex,
      options,
      selectedValue,
      soundEnabled,
      prefersReduced,
      sheetWidth,
      selectOption,
    ]
  );

  return (
    <div
      ref={rootRef}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative select-none text-left",
        compact ? "w-[242px]" : "w-[280px]",
        className
      )}
    >
      {/* Minimal Borderless Shadowless Dock-Glass Trigger */}
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        onClick={() => {
          if (open) closeMenu(true);
          else openMenu();
        }}
        className={cn(
          "group relative z-20 flex h-[44px] w-full items-center justify-between gap-2.5 rounded-[14px] px-3.5 outline-none transition-colors duration-150",
          "bg-[rgba(226,228,234,0.74)] text-zinc-900 backdrop-blur-[76px] backdrop-saturate-[1.65]",
          "hover:bg-[rgba(220,222,229,0.88)]",
          "dark:bg-[rgba(22,22,28,0.82)] dark:text-zinc-100 dark:hover:bg-[rgba(30,30,38,0.9)]",
          open &&
            "bg-[rgba(220,222,229,0.88)] dark:bg-[rgba(30,30,38,0.9)]"
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {/* Unboxed Official Crisp Brand Icon */}
          <span className="flex h-5 w-5 shrink-0 items-center justify-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={selectedOption?.brand ?? "claude"}
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.84, filter: "blur(2px)" }
                }
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.84, filter: "blur(2px)" }
                }
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-center"
              >
                <ModelBrandIcon
                  brand={selectedOption?.brand ?? "claude"}
                  className="size-[17px]"
                />
              </motion.span>
            </AnimatePresence>
          </span>

          {/* Blur-Fade Morphing Model Name */}
          <div className="min-w-0 flex-1 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={selectedOption?.value ?? "empty"}
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: 4, filter: "blur(2px)" }
                }
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: -4, filter: "blur(2px)" }
                }
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="block truncate text-[13px] font-medium leading-none tracking-[-0.015em] text-zinc-900 dark:text-zinc-100"
              >
                {selectedOption?.label}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        {/* Subtle Context + Rotating Chevron */}
        <div className="flex shrink-0 items-center gap-2">
          {!compact && selectedOption?.context && (
            <span className="text-[11px] font-normal tabular-nums text-zinc-500/85 dark:text-zinc-400/80">
              {selectedOption.context}
            </span>
          )}
          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="flex h-4 w-4 items-center justify-center text-zinc-500 transition-colors group-hover:text-zinc-800 dark:text-zinc-400 dark:group-hover:text-zinc-200"
          >
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={2} />
          </motion.span>
        </div>
      </button>

      {/* Screen-Reader Accessible Listbox Mirror */}
      <ul id={listboxId} role="listbox" className="sr-only">
        {options.map((opt, idx) => (
          <li
            key={opt.value}
            role="option"
            aria-selected={opt.value === selectedValue}
            onClick={() => selectOption(opt, idx)}
          >
            {opt.label} — {opt.provider} ({opt.context})
          </li>
        ))}
      </ul>

      {/* WebGL Smooth-Normal 17x23 Soft-Silk Cloth Dropdown */}
      {sheetVisible && (
        <div
          className="pointer-events-none absolute left-0 right-0 top-[calc(100%+6px)] z-30"
          style={{ height: sheetHeight }}
        >
          <canvas
            ref={canvasRef}
            onPointerMove={handleCanvasPointerMove}
            onPointerDown={handleCanvasPointerDown}
            onPointerUp={handleCanvasPointerUp}
            onPointerCancel={handleCanvasPointerUp}
            onPointerLeave={handleCanvasPointerLeave}
            className={cn(
              "pointer-events-auto absolute touch-none",
              isDraggingCloth
                ? "cursor-grabbing"
                : hoveredIndex >= 0
                  ? "cursor-pointer"
                  : "cursor-grab"
            )}
            style={{
              left: -PAD_X,
              top: -PAD_TOP,
            }}
          />
        </div>
      )}
    </div>
  );
}

export default SilkSelect;
