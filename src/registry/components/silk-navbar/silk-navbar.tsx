"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CLOTH_COLS,
  CLOTH_FOV,
  CLOTH_ROWS,
  createSilkCloth3D,
  stepSilkCloth3D,
  triggerClothImpulse,
  triggerClothUnfurl,
  type SilkCloth3D,
} from "../silk-select/cloth-sheet";
import { WebGLSilkRenderer } from "../silk-select/webgl-cloth";
import {
  playSilkFold,
  playSilkSelect,
  playSilkTick,
  playSilkUnfurl,
} from "../silk-select/audio";
import {
  DEFAULT_SILK_NAV_SECTIONS,
  MEGA_CARD_H,
  MEGA_CARD_W,
  MEGA_CARD_X,
  MEGA_CARD_Y,
  MEGA_H,
  MEGA_LEFT_W,
  MEGA_PAD,
  MEGA_ROW_H,
  MEGA_W,
  paintMegaMenuTexture,
  type SilkNavSection,
} from "./silk-navbar-data";

export type {
  SilkNavSection,
  SilkNavLink,
  SilkNavFeatured,
  NavIconKind,
} from "./silk-navbar-data";
export { DEFAULT_SILK_NAV_SECTIONS };

export interface SilkNavbarProps {
  /** Mega-menu sections rendered on hover */
  sections?: SilkNavSection[];
  /** Brand title in the frosted glass navbar */
  brand?: string;
  /** Optional initial hovered section id for showcases */
  defaultOpenSection?: string | null;
  /** Fires when user clicks any dropdown link or featured editorial card */
  onNavigate?: (itemId: string, title: string) => void;
  /** Enable procedural Web Audio silk acoustics */
  soundEnabled?: boolean;
  /** Compact mode for catalog preview tiles */
  compact?: boolean;
  className?: string;
}

const PAD_X = 64;
const PAD_TOP = 18;
const PAD_BOTTOM = 72;

type HoverTarget =
  | { type: "link"; index: number }
  | { type: "featured" }
  | null;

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

export function SilkNavbar({
  sections = DEFAULT_SILK_NAV_SECTIONS,
  brand = "Fade",
  defaultOpenSection = null,
  onNavigate,
  soundEnabled = true,
  compact = false,
  className,
}: SilkNavbarProps) {
  const prefersReduced = useReducedMotion();
  const isDark = useIsDarkMode();

  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [lastSectionId, setLastSectionId] = useState<string>(
    defaultOpenSection ?? sections[0]?.id ?? "footwear"
  );
  const [sheetVisible, setSheetVisible] = useState(false);
  const [hoverTarget, setHoverTarget] = useState<HoverTarget>(null);
  const [isDraggingCloth, setIsDraggingCloth] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [assetTick, setAssetTick] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const texCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<WebGLSilkRenderer | null>(null);
  const clothRef = useRef<SilkCloth3D | null>(null);
  const imagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const texDirtyRef = useRef(true);
  const closeTimerRef = useRef<number | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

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
    downTarget: null as HoverTarget,
    grabRestX: 0,
    grabRestY: 0,
  });

  const displaySection = useMemo(
    () =>
      sections.find((s) => s.id === (activeSectionId ?? lastSectionId)) ??
      sections[0],
    [sections, activeSectionId, lastSectionId]
  );

  // Preload all editorial photography images for instant zero-flicker WebGL cloth textures
  useEffect(() => {
    if (typeof window === "undefined") return;
    let alive = true;
    for (const sec of sections) {
      const src = sec.featured.image;
      if (!src || imagesRef.current.has(src)) continue;
      const img = new Image();
      img.onload = () => {
        if (alive) setAssetTick((t) => t + 1);
      };
      img.src = src;
      imagesRef.current.set(src, img);
    }
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (alive) setAssetTick((t) => t + 1);
      });
    }
    return () => {
      alive = false;
    };
  }, [sections]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  // Optional showcase auto-open so the silk mega-menu unfurls live on mount
  useEffect(() => {
    if (!defaultOpenSection || compact) return;
    const t = window.setTimeout(() => {
      openRef.current = true;
      setLastSectionId(defaultOpenSection);
      setActiveSectionId(defaultOpenSection);
      setSheetVisible(true);
    }, 260);
    return () => window.clearTimeout(t);
  }, [defaultOpenSection, compact]);

  // Repaint the 2x HiDPI mega-menu texture whenever active section, hover target, theme, or images update
  const repaintTexture = useCallback(
    (sec: SilkNavSection, target: HoverTarget) => {
      if (typeof document === "undefined") return;
      if (!texCanvasRef.current) {
        texCanvasRef.current = document.createElement("canvas");
      }
      paintMegaMenuTexture(
        texCanvasRef.current,
        sec,
        target,
        imagesRef.current,
        isDarkRef.current
      );
      texDirtyRef.current = true;
    },
    []
  );

  useEffect(() => {
    if (displaySection) {
      repaintTexture(displaySection, hoverTarget);
    }
  }, [repaintTexture, displaySection, hoverTarget, isDark, assetTick]);

  const cancelScheduledClose = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    cancelScheduledClose();
    if (dragRef.current.dragging) return;
    closeTimerRef.current = window.setTimeout(() => {
      if (!openRef.current) return;
      openRef.current = false;
      if (clothRef.current) clothRef.current.grabActive = false;
      setActiveSectionId(null);
      setHoverTarget(null);
      if (soundEnabled) playSilkFold();
      if (prefersReduced) setSheetVisible(false);
    }, 150);
  }, [cancelScheduledClose, soundEnabled, prefersReduced]);

  const openSection = useCallback(
    (secId: string) => {
      cancelScheduledClose();
      const prevIdx = sections.findIndex((s) => s.id === lastSectionId);
      const nextIdx = sections.findIndex((s) => s.id === secId);
      const wasOpen = openRef.current;

      openRef.current = true;
      setLastSectionId(secId);
      setActiveSectionId(secId);
      setHoverTarget(null);
      setSheetVisible(true);

      if (!wasOpen) {
        if (soundEnabled) playSilkUnfurl();
        if (clothRef.current && !prefersReduced) {
          triggerClothUnfurl(clothRef.current);
        }
      } else if (prevIdx !== nextIdx) {
        if (soundEnabled) playSilkTick();
        // Send a graceful directional silk breeze wave across the mega-panel when switching nav tabs!
        if (clothRef.current && !prefersReduced) {
          const dir = nextIdx > prevIdx ? 1 : -1;
          triggerClothImpulse(
            clothRef.current,
            PAD_X + MEGA_W * (dir > 0 ? 0.35 : 0.65),
            PAD_TOP + MEGA_H * 0.45,
            dir * 3.2,
            0.4,
            3.4,
            240
          );
        }
      }
    },
    [cancelScheduledClose, sections, lastSectionId, soundEnabled, prefersReduced]
  );

  const flashNotice = useCallback((label: string) => {
    setStatusNotice(label);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(
      () => setStatusNotice(null),
      2000
    );
  }, []);

  const handleSelectTarget = useCallback(
    (target: HoverTarget, pressX?: number, pressY?: number) => {
      if (!target || !displaySection) return;
      const item =
        target.type === "featured"
          ? { id: displaySection.featured.id, title: displaySection.featured.title }
          : displaySection.links[target.index];
      if (!item) return;

      onNavigate?.(item.id, item.title);
      flashNotice(`Opened ${item.title}`);

      if (clothRef.current && !prefersReduced) {
        triggerClothImpulse(
          clothRef.current,
          pressX ?? PAD_X + MEGA_W * 0.5,
          pressY ?? PAD_TOP + MEGA_H * 0.5,
          0,
          -0.9,
          -2.4,
          135
        );
      }
      if (soundEnabled) playSilkSelect();

      window.setTimeout(() => {
        openRef.current = false;
        if (clothRef.current) clothRef.current.grabActive = false;
        setActiveSectionId(null);
        setHoverTarget(null);
        if (prefersReduced) setSheetVisible(false);
      }, 110);
    },
    [displaySection, onNavigate, flashNotice, prefersReduced, soundEnabled]
  );

  // Close on Escape or outside click
  useEffect(() => {
    if (!activeSectionId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        openRef.current = false;
        setActiveSectionId(null);
        setHoverTarget(null);
        if (soundEnabled) playSilkFold();
        if (prefersReduced) setSheetVisible(false);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        openRef.current = false;
        setActiveSectionId(null);
        setHoverTarget(null);
        if (soundEnabled) playSilkFold();
        if (prefersReduced) setSheetVisible(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [activeSectionId, soundEnabled, prefersReduced]);

  // WebGL Smooth-Normal 17x23 Soft-Silk Simulation Loop
  useEffect(() => {
    if (!sheetVisible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const canvasW = MEGA_W + PAD_X * 2;
    const canvasH = MEGA_H + PAD_TOP + PAD_BOTTOM;
    canvas.style.width = `${canvasW}px`;
    canvas.style.height = `${canvasH}px`;

    if (displaySection) {
      repaintTexture(displaySection, hoverTarget);
    }

    const glRenderer = WebGLSilkRenderer.create(canvas, CLOTH_COLS, CLOTH_ROWS);
    rendererRef.current = glRenderer;
    const fallbackCtx = glRenderer ? null : canvas.getContext("2d");

    const cloth = createSilkCloth3D(MEGA_W, MEGA_H, PAD_X, PAD_TOP);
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
          MEGA_W,
          MEGA_H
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
  }, [sheetVisible, prefersReduced]);

  // Hit-testing on the 2-column silk mega-dropdown
  const getPointerInfo = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas || !displaySection) return null;
      const rect = canvas.getBoundingClientRect();
      const cx = clientX - rect.left;
      const cy = clientY - rect.top;
      const lx = cx - PAD_X;
      const ly = cy - PAD_TOP;
      const inSheet = lx >= 0 && lx <= MEGA_W && ly >= 0 && ly <= MEGA_H;

      let target: HoverTarget = null;
      if (inSheet) {
        if (
          lx >= MEGA_CARD_X &&
          lx <= MEGA_CARD_X + MEGA_CARD_W &&
          ly >= MEGA_CARD_Y &&
          ly <= MEGA_CARD_Y + MEGA_CARD_H
        ) {
          target = { type: "featured" };
        } else if (lx >= MEGA_PAD - 2 && lx <= MEGA_PAD + MEGA_LEFT_W) {
          const idx = Math.floor((ly - MEGA_PAD) / MEGA_ROW_H);
          if (idx >= 0 && idx < displaySection.links.length) {
            target = { type: "link", index: idx };
          }
        }
      }
      return { cx, cy, lx, ly, inSheet, target };
    },
    [displaySection]
  );

  const sameTarget = (a: HoverTarget, b: HoverTarget) => {
    if (a === b) return true;
    if (!a || !b) return false;
    if (a.type !== b.type) return false;
    if (a.type === "link" && b.type === "link") return a.index === b.index;
    return true;
  };

  const handleCanvasMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const info = getPointerInfo(e.clientX, e.clientY);
      if (!info) return;
      if (info.inSheet) cancelScheduledClose();

      const ptr = pointerRef.current;
      if (ptr.active) {
        ptr.vx = Math.max(-26, Math.min(26, info.cx - ptr.lastX));
        ptr.vy = Math.max(-26, Math.min(26, info.cy - ptr.lastY));
      } else {
        ptr.vx = 0;
        ptr.vy = 0;
      }
      ptr.x = info.cx;
      ptr.y = info.cy;
      ptr.lastX = info.cx;
      ptr.lastY = info.cy;
      ptr.active = info.inSheet || dragRef.current.dragging;

      // Soft Gaussian pinch-tug if user drags the silk mega-menu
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
            Math.min(PAD_X + MEGA_W + 48, info.cx)
          );
          clothRef.current.grabTargetY = Math.max(
            PAD_TOP + 22,
            Math.min(PAD_TOP + MEGA_H + 52, info.cy)
          );
          clothRef.current.grabTargetZ = 34;
          return;
        }
      }

      if (!sameTarget(info.target, hoverTarget)) {
        setHoverTarget(info.target);
        if (info.target && openRef.current) {
          if (soundEnabled) playSilkTick();
          if (clothRef.current && !prefersReduced) {
            triggerClothImpulse(
              clothRef.current,
              info.cx,
              info.cy,
              ptr.vx * 0.14,
              ptr.vy * 0.14,
              -1.7,
              125
            );
          }
        }
      }
    },
    [
      getPointerInfo,
      cancelScheduledClose,
      hoverTarget,
      prefersReduced,
      soundEnabled,
    ]
  );

  const handleCanvasDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!openRef.current) return;
      const info = getPointerInfo(e.clientX, e.clientY);
      if (!info) return;
      if (!info.inSheet) {
        openRef.current = false;
        setActiveSectionId(null);
        setHoverTarget(null);
        if (soundEnabled) playSilkFold();
        return;
      }

      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        down: true,
        dragging: false,
        startClientX: e.clientX,
        startClientY: e.clientY,
        downTarget: info.target,
        grabRestX: info.cx,
        grabRestY: info.cy,
      };

      if (clothRef.current && !prefersReduced) {
        triggerClothImpulse(
          clothRef.current,
          info.cx,
          info.cy,
          0,
          0.4,
          -2.6,
          105
        );
      }
    },
    [getPointerInfo, prefersReduced, soundEnabled]
  );

  const handleCanvasUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!dragRef.current.down) return;
      const wasDragging = dragRef.current.dragging;
      const downTarget = dragRef.current.downTarget;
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
        const info = getPointerInfo(e.clientX, e.clientY);
        const picked = info?.target ?? downTarget;
        if (picked) {
          handleSelectTarget(picked, info?.cx, info?.cy);
        }
      }
    },
    [getPointerInfo, handleSelectTarget, soundEnabled]
  );

  return (
    <div
      ref={rootRef}
      onMouseLeave={scheduleClose}
      className={cn(
        "relative flex flex-col items-center select-none",
        className
      )}
    >
      {/* Minimal Borderless Frosted Dock-Glass Navbar */}
      <nav
        aria-label="Primary"
        onMouseEnter={cancelScheduledClose}
        className={cn(
          "relative z-20 flex h-[48px] items-center justify-between gap-4 rounded-[16px] px-2.5",
          "bg-[rgba(226,228,234,0.74)] backdrop-blur-[76px] backdrop-saturate-[1.65]",
          "dark:bg-[rgba(22,22,28,0.84)]",
          compact ? "w-[460px]" : "w-[568px] max-w-full"
        )}
      >
        {/* Minimal Brand Mark */}
        <div className="flex items-center gap-2 pl-2">
          <span className="relative flex h-5 w-5 items-center justify-center">
            <span className="absolute left-0.5 top-0.5 h-3 w-3 rounded-[4px] bg-zinc-900 dark:bg-zinc-100" />
            <span className="absolute bottom-0.5 right-0.5 h-3 w-3 rounded-[4px] bg-zinc-900/35 dark:bg-zinc-100/35" />
          </span>
          <span className="text-[13.5px] font-semibold tracking-[-0.02em] text-zinc-950 dark:text-zinc-50">
            {brand}
          </span>
        </div>

        {/* Hover-Triggered Nav Links */}
        <div className="flex items-center gap-0.5">
          {sections.map((sec) => {
            const isOpen = activeSectionId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                aria-expanded={isOpen}
                onMouseEnter={() => openSection(sec.id)}
                onFocus={() => openSection(sec.id)}
                onClick={() => {
                  if (isOpen) {
                    openRef.current = false;
                    setActiveSectionId(null);
                    if (soundEnabled) playSilkFold();
                    if (prefersReduced) setSheetVisible(false);
                  } else {
                    openSection(sec.id);
                  }
                }}
                className={cn(
                  "inline-flex h-[32px] items-center gap-1 rounded-[10px] px-3 text-[12.5px] font-medium tracking-[-0.01em] transition-colors outline-none",
                  isOpen
                    ? "bg-white/80 text-zinc-950 dark:bg-[#2a2a36] dark:text-zinc-50"
                    : "text-zinc-600 hover:bg-white/45 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
                )}
              >
                <span>{sec.label}</span>
                <motion.span
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="flex items-center justify-center opacity-60"
                >
                  <ChevronDown className="h-3 w-3" strokeWidth={2} />
                </motion.span>
              </button>
            );
          })}

          <button
            type="button"
            onMouseEnter={scheduleClose}
            onClick={() => {
              onNavigate?.("journal", "Journal");
              flashNotice("Opened Journal");
              if (soundEnabled) playSilkTick();
            }}
            className="inline-flex h-[32px] items-center rounded-[10px] px-3 text-[12.5px] font-medium tracking-[-0.01em] text-zinc-600 transition-colors hover:bg-white/45 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
          >
            Journal
          </button>
        </div>

        {/* Minimal CTA Pill */}
        <button
          type="button"
          onMouseEnter={scheduleClose}
          onClick={() => {
            onNavigate?.("bag", "Bag");
            flashNotice("Opened Bag");
            if (soundEnabled) playSilkSelect();
          }}
          className="inline-flex h-[32px] items-center rounded-[10px] bg-zinc-900 px-3 text-[12px] font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          Shop
        </button>
      </nav>

      {/* Invisible Hover Bridge spanning the 8px gap between Navbar and Silk Dropdown */}
      {sheetVisible && (
        <div
          onMouseEnter={cancelScheduledClose}
          className="absolute left-0 right-0 top-[46px] z-20 h-[14px]"
        />
      )}

      {/* WebGL 17x23 Soft-Silk Image-Backed Mega-Dropdown */}
      {sheetVisible && (
        <div
          onMouseEnter={cancelScheduledClose}
          className="pointer-events-none absolute top-[56px] z-30"
          style={{ width: MEGA_W, height: MEGA_H }}
        >
          <canvas
            ref={canvasRef}
            onPointerMove={handleCanvasMove}
            onPointerDown={handleCanvasDown}
            onPointerUp={handleCanvasUp}
            onPointerCancel={handleCanvasUp}
            onPointerLeave={() => {
              if (!dragRef.current.dragging) {
                pointerRef.current.active = false;
                setHoverTarget(null);
              }
            }}
            className={cn(
              "pointer-events-auto absolute touch-none",
              isDraggingCloth
                ? "cursor-grabbing"
                : hoverTarget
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

      {/* Subtle status confirmation pill when a nav link or featured photo card is clicked */}
      {statusNotice && !compact && (
        <div className="pointer-events-none mt-3 rounded-full bg-zinc-900/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-zinc-500 dark:bg-white/[0.07] dark:text-zinc-400">
          {statusNotice}
        </div>
      )}
    </div>
  );
}

export default SilkNavbar;
