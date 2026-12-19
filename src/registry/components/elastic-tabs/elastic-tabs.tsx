"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useReducedMotion } from "framer-motion";
import {
  Activity,
  LayoutGrid,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  buildElasticPillPath,
  createElasticState,
  launchElasticJump,
  stepElasticPill,
  type ElasticPillState,
  type TabRect,
} from "./elastic-physics";
import {
  playElasticRebound,
  playElasticSnap,
  playElasticStretchTick,
} from "./audio";

export interface ElasticTabItem {
  value: string;
  label: string;
  icon?: React.ReactNode;
  count?: number;
}

export interface ElasticTabsProps {
  /** Tab definitions (defaults to Overview, Activity, Members, Settings) */
  tabs?: ElasticTabItem[];
  /** Controlled active tab value */
  value?: string;
  /** Initial active tab value when uncontrolled */
  defaultValue?: string;
  /** Fires whenever active tab changes via click, drag-stretch, or keyboard */
  onChange?: (value: string, tab: ElasticTabItem) => void;
  /** Visual size preset */
  size?: "sm" | "md";
  /** Enable procedural Web Audio rubber-band acoustics */
  soundEnabled?: boolean;
  /** Compact mode for catalog preview tiles */
  compact?: boolean;
  className?: string;
}

export const DEFAULT_ELASTIC_TABS: ElasticTabItem[] = [
  {
    value: "overview",
    label: "Overview",
    icon: <LayoutGrid className="size-3.5" strokeWidth={1.9} />,
  },
  {
    value: "activity",
    label: "Activity",
    icon: <Activity className="size-3.5" strokeWidth={1.9} />,
  },
  {
    value: "members",
    label: "Members",
    icon: <Users className="size-3.5" strokeWidth={1.9} />,
  },
  {
    value: "settings",
    label: "Settings",
    icon: <SlidersHorizontal className="size-3.5" strokeWidth={1.9} />,
  },
];

const TRACK_PAD = 4;
const PILL_RADIUS = 11;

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

export function ElasticTabs({
  tabs = DEFAULT_ELASTIC_TABS,
  value: controlledValue,
  defaultValue,
  onChange,
  size = "md",
  soundEnabled = true,
  compact = false,
  className,
}: ElasticTabsProps) {
  const prefersReduced = useReducedMotion();
  const isDark = useIsDarkMode();
  const uid = useId().replace(/:/g, "");

  const isControlled = controlledValue !== undefined;
  const [internalValue, setInternalValue] = useState<string>(
    defaultValue ?? tabs[0]?.value ?? ""
  );
  const activeValue = isControlled ? controlledValue : internalValue;
  const activeIndex = Math.max(
    0,
    tabs.findIndex((t) => t.value === activeValue)
  );

  const [dragPreviewIndex, setDragPreviewIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [trackDims, setTrackDims] = useState({ width: 0, height: 0 });

  const trackRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const rectsRef = useRef<TabRect[]>([]);
  const pillPathRef = useRef<SVGPathElement>(null);
  const sheenPathRef = useRef<SVGPathElement>(null);

  const physRef = useRef<ElasticPillState | null>(null);
  const rafRef = useRef<number>(0);
  const lastTsRef = useRef<number>(0);

  const dragMetaRef = useRef({
    pointerDown: false,
    dragging: false,
    pointerId: -1,
    startClientX: 0,
    startIndex: 0,
    anchorIndex: 0,
    lastTickIndex: -1,
  });

  const displayIndex = dragPreviewIndex ?? activeIndex;

  // Apply live elastomer geometry directly to SVG path & track over-stretch (0 React re-renders/frame)
  const paintPillDOM = useCallback(
    (st: ElasticPillState, dims: { width: number; height: number }) => {
      if (!pillPathRef.current || dims.height <= 0) return;
      const pillH = Math.max(20, dims.height - TRACK_PAD * 2);
      const d = buildElasticPillPath(
        st.left,
        st.right,
        TRACK_PAD,
        pillH,
        PILL_RADIUS,
        st.tension,
        st.bulgeY
      );
      pillPathRef.current.setAttribute("d", d);

      if (sheenPathRef.current) {
        sheenPathRef.current.setAttribute("d", d);
        const sheenOp = Math.min(0.65, st.tension * 0.52);
        sheenPathRef.current.style.opacity = sheenOp.toFixed(3);
      }

      // Apply subtle volume-preserving rubber over-stretch to the entire dock track at boundaries!
      if (trackRef.current) {
        const sx = st.trackStretchX;
        if (Math.abs(sx) > 0.04 && dims.width > 0) {
          const stretchScaleX = 1 + Math.abs(sx) / (dims.width * 1.35);
          const squashScaleY = 1 / Math.sqrt(stretchScaleX);
          const origin = sx > 0 ? "left center" : "right center";
          trackRef.current.style.transformOrigin = origin;
          trackRef.current.style.transform = `translate3d(${(sx * 0.35).toFixed(2)}px, 0, 0) scale(${stretchScaleX.toFixed(4)}, ${squashScaleY.toFixed(4)})`;
        } else {
          trackRef.current.style.transform = "translate3d(0, 0, 0)";
        }
      }
    },
    []
  );

  const dimsRef = useRef(trackDims);
  dimsRef.current = trackDims;

  // Wake / run the 120fps physics loop until settled (sleeps at 0% CPU when idle!)
  const startPhysicsLoop = useCallback(() => {
    if (rafRef.current) return;
    lastTsRef.current = performance.now();

    const stepFrame = (now: number) => {
      const dt = (now - lastTsRef.current) / 1000;
      lastTsRef.current = now;
      const st = physRef.current;
      const dims = dimsRef.current;

      if (!st || dims.width <= 0) {
        rafRef.current = 0;
        return;
      }

      if (prefersReduced) {
        st.left = st.targetLeft;
        st.right = st.targetRight;
        st.tension = 0;
        st.bulgeY = 0;
        st.trackStretchX = 0;
        st.settled = true;
        paintPillDOM(st, dims);
        rafRef.current = 0;
        return;
      }

      const { settled } = stepElasticPill(st, dt, dims.width);
      paintPillDOM(st, dims);

      if (settled) {
        rafRef.current = 0;
        return;
      }
      rafRef.current = window.requestAnimationFrame(stepFrame);
    };

    rafRef.current = window.requestAnimationFrame(stepFrame);
  }, [paintPillDOM, prefersReduced]);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, []);

  // Measure all tab button rects inside the track
  const measureTabs = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const w = track.offsetWidth;
    const h = track.offsetHeight;
    const nextRects: TabRect[] = [];

    for (let i = 0; i < tabs.length; i++) {
      const btn = tabRefs.current[i];
      if (!btn) continue;
      const left = btn.offsetLeft;
      const width = btn.offsetWidth;
      nextRects.push({
        left,
        width,
        right: left + width,
        center: left + width * 0.5,
      });
    }

    rectsRef.current = nextRects;
    dimsRef.current = { width: w, height: h };
    setTrackDims({ width: w, height: h });

    const activeRect = nextRects[activeIndex];
    if (!activeRect) return;

    if (!physRef.current) {
      physRef.current = createElasticState(activeRect);
      paintPillDOM(physRef.current, { width: w, height: h });
    } else if (!physRef.current.dragging) {
      physRef.current.targetLeft = activeRect.left;
      physRef.current.targetRight = activeRect.right;
      physRef.current.anchorLeft = activeRect.left;
      physRef.current.anchorRight = activeRect.right;
      if (physRef.current.settled) {
        physRef.current.left = activeRect.left;
        physRef.current.right = activeRect.right;
        paintPillDOM(physRef.current, { width: w, height: h });
      }
    }
  }, [tabs.length, activeIndex, paintPillDOM]);

  useLayoutEffect(() => {
    measureTabs();
  }, [measureTabs, size, compact]);

  // Paint initial pill path immediately once the SVG mounts with measured track dimensions
  useLayoutEffect(() => {
    if (trackDims.width > 0 && trackDims.height > 0 && physRef.current) {
      paintPillDOM(physRef.current, trackDims);
    }
  }, [trackDims, paintPillDOM]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measureTabs());
    ro.observe(el);
    return () => ro.disconnect();
  }, [measureTabs]);

  // Trigger elastic stretch-and-snap whenever activeIndex changes externally or via click/keyboard
  const prevIndexRef = useRef(activeIndex);
  useEffect(() => {
    if (prevIndexRef.current === activeIndex) return;
    prevIndexRef.current = activeIndex;
    const nextRect = rectsRef.current[activeIndex];
    if (!nextRect) return;
    if (!physRef.current) {
      physRef.current = createElasticState(nextRect);
    } else {
      launchElasticJump(physRef.current, nextRect);
    }
    startPhysicsLoop();
  }, [activeIndex, startPhysicsLoop]);

  const commitIndex = useCallback(
    (nextIdx: number, playAudio = true) => {
      const clamped = Math.max(0, Math.min(tabs.length - 1, nextIdx));
      const nextTab = tabs[clamped];
      if (!nextTab) return;
      const span = Math.abs(clamped - activeIndex);

      if (!isControlled) setInternalValue(nextTab.value);
      onChange?.(nextTab.value, nextTab);

      const nextRect = rectsRef.current[clamped];
      if (nextRect && physRef.current) {
        launchElasticJump(physRef.current, nextRect);
        startPhysicsLoop();
      }
      prevIndexRef.current = clamped;

      if (playAudio && soundEnabled) {
        if (span > 0) playElasticSnap(span);
        else playElasticRebound();
      }
    },
    [tabs, activeIndex, isControlled, onChange, startPhysicsLoop, soundEnabled]
  );

  // Locate nearest tab index for a track-local X coordinate
  const findNearestTabIndex = useCallback((localX: number): number => {
    const rects = rectsRef.current;
    if (rects.length === 0) return 0;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < rects.length; i++) {
      const d = Math.abs(localX - rects[i].center);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }, []);

  // Direct finger/mouse grab-and-stretch interaction on the active pill
  const handleTrackPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 || prefersReduced) return;
      const track = trackRef.current;
      const activeRect = rectsRef.current[activeIndex];
      if (!track || !activeRect) return;

      const trackBox = track.getBoundingClientRect();
      const localX = e.clientX - trackBox.left;

      // Only initiate drag-stretch if grabbing the active pill (clicking other tabs jumps directly!)
      const grabbedActive =
        localX >= activeRect.left - 4 && localX <= activeRect.right + 4;
      if (!grabbedActive) return;

      dragMetaRef.current = {
        pointerDown: true,
        dragging: false,
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startIndex: activeIndex,
        anchorIndex: activeIndex,
        lastTickIndex: activeIndex,
      };
    },
    [activeIndex, prefersReduced]
  );

  const handleTrackPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const dm = dragMetaRef.current;
      if (!dm.pointerDown || !physRef.current || !trackRef.current) return;

      const dx = e.clientX - dm.startClientX;
      if (!dm.dragging && Math.abs(dx) > 5) {
        dm.dragging = true;
        setIsDragging(true);
        try {
          trackRef.current.setPointerCapture(dm.pointerId);
        } catch {
          // Pointer capture may not apply on synthetic events
        }
      }
      if (!dm.dragging) return;

      const trackBox = trackRef.current.getBoundingClientRect();
      const localX = e.clientX - trackBox.left;
      const rects = rectsRef.current;
      const anchorRect = rects[dm.anchorIndex];
      if (!anchorRect) return;

      const st = physRef.current;
      const dir: -1 | 0 | 1 =
        localX > anchorRect.center + 2
          ? 1
          : localX < anchorRect.center - 2
            ? -1
            : 0;

      const halfW = anchorRect.width * 0.5;
      st.dragging = true;
      st.anchorLeft = anchorRect.left;
      st.anchorRight = anchorRect.right;
      st.dragDir = dir;
      st.dragLeadX = dir >= 0 ? localX + halfW : localX - halfW;

      const hoveredIdx = findNearestTabIndex(localX);
      setDragPreviewIndex(hoveredIdx);

      // If user stretches REALLY far (> 1.45 tab widths from anchor), break anchor forward with a crisp elastic pop!
      const stretchDist = Math.abs(localX - anchorRect.center);
      const breakThreshold = anchorRect.width * 1.48;
      if (
        hoveredIdx !== dm.anchorIndex &&
        stretchDist > breakThreshold &&
        Math.abs(hoveredIdx - dm.anchorIndex) >= 1
      ) {
        const stepped =
          dm.anchorIndex + Math.sign(hoveredIdx - dm.anchorIndex);
        const nextAnchor = rects[stepped];
        if (nextAnchor) {
          dm.anchorIndex = stepped;
          st.anchorLeft = nextAnchor.left;
          st.anchorRight = nextAnchor.right;
          if (soundEnabled) playElasticStretchTick(0.85);
        }
      } else if (hoveredIdx !== dm.lastTickIndex) {
        dm.lastTickIndex = hoveredIdx;
        if (soundEnabled) {
          const t = Math.min(1, stretchDist / Math.max(60, anchorRect.width));
          playElasticStretchTick(t);
        }
      }

      startPhysicsLoop();
    },
    [findNearestTabIndex, soundEnabled, startPhysicsLoop]
  );

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const dm = dragMetaRef.current;
      if (!dm.pointerDown) return;
      const wasDragging = dm.dragging;
      dm.pointerDown = false;
      dm.dragging = false;
      setIsDragging(false);
      setDragPreviewIndex(null);

      if (
        trackRef.current &&
        trackRef.current.hasPointerCapture(e.pointerId)
      ) {
        trackRef.current.releasePointerCapture(e.pointerId);
      }

      if (!wasDragging || !trackRef.current || !physRef.current) return;

      const trackBox = trackRef.current.getBoundingClientRect();
      const localX = e.clientX - trackBox.left;
      const targetIdx = findNearestTabIndex(localX);

      physRef.current.dragging = false;
      commitIndex(targetIdx, true);
    },
    [findNearestTabIndex, commitIndex]
  );

  // Full keyboard navigation with elastic stretch
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        const next = (activeIndex + 1) % tabs.length;
        commitIndex(next, true);
        tabRefs.current[next]?.focus();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const next = (activeIndex - 1 + tabs.length) % tabs.length;
        commitIndex(next, true);
        tabRefs.current[next]?.focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        commitIndex(0, true);
        tabRefs.current[0]?.focus();
      } else if (e.key === "End") {
        e.preventDefault();
        const last = tabs.length - 1;
        commitIndex(last, true);
        tabRefs.current[last]?.focus();
      }
    },
    [activeIndex, tabs.length, commitIndex]
  );

  const isSm = size === "sm" || compact;

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-orientation="horizontal"
      onPointerDown={handleTrackPointerDown}
      onPointerMove={handleTrackPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative inline-flex touch-none select-none items-center rounded-[15px] p-[4px] will-change-transform",
        // Exact minimal borderless, shadowless Dock-Glass surface
        "bg-[rgba(226,228,234,0.74)] backdrop-blur-[76px] backdrop-saturate-[1.65]",
        "dark:bg-[rgba(22,22,28,0.84)]",
        isDragging ? "cursor-grabbing" : "cursor-default",
        className
      )}
    >
      {/* Live 120fps Volume-Preserving Elastomer Pill SVG */}
      {trackDims.width > 0 && trackDims.height > 0 && (
        <svg
          aria-hidden="true"
          width={trackDims.width}
          height={trackDims.height}
          viewBox={`0 0 ${trackDims.width} ${trackDims.height}`}
          className="pointer-events-none absolute inset-0 z-0 overflow-visible"
        >
          <defs>
            <linearGradient
              id={`elastic-fill-${uid}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              {isDark ? (
                <>
                  <stop offset="0%" stopColor="#2c2c38" />
                  <stop offset="100%" stopColor="#23232d" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#f6f7fa" />
                </>
              )}
            </linearGradient>

            {/* Subtle elastic sheen that brightens gently as tension builds */}
            <linearGradient
              id={`elastic-sheen-${uid}`}
              x1="0"
              y1="0"
              x2="1"
              y2="0"
            >
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop
                offset="50%"
                stopColor="#ffffff"
                stopOpacity={isDark ? "0.14" : "0.55"}
              />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path
            ref={pillPathRef}
            fill={`url(#elastic-fill-${uid})`}
          />
          <path
            ref={sheenPathRef}
            fill={`url(#elastic-sheen-${uid})`}
            style={{ opacity: 0 }}
          />
        </svg>
      )}

      {/* Interactive Tab Buttons */}
      {tabs.map((tab, idx) => {
        const isActive = idx === displayIndex;
        return (
          <button
            key={tab.value}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            tabIndex={idx === activeIndex ? 0 : -1}
            onClick={() => {
              if (dragMetaRef.current.dragging) return;
              commitIndex(idx, true);
            }}
            className={cn(
              "relative z-10 flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[11px] font-medium tracking-[-0.012em] outline-none transition-colors duration-150",
              isSm ? "h-[32px] px-3 text-[12px]" : "h-[36px] px-3.5 text-[13px]",
              isActive
                ? isDragging
                  ? "cursor-grabbing text-zinc-950 dark:text-zinc-50"
                  : "cursor-grab text-zinc-950 dark:text-zinc-50"
                : "cursor-pointer text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200",
              "focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:focus-visible:ring-zinc-100/20"
            )}
          >
            {tab.icon && (
              <span
                className={cn(
                  "flex shrink-0 items-center justify-center transition-opacity duration-150",
                  isActive ? "opacity-95" : "opacity-65"
                )}
              >
                {tab.icon}
              </span>
            )}
            <span>{tab.label}</span>
            {typeof tab.count === "number" && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-medium tabular-nums leading-none transition-colors",
                  isActive
                    ? "bg-zinc-900/[0.06] text-zinc-600 dark:bg-zinc-100/[0.08] dark:text-zinc-300"
                    : "bg-zinc-900/[0.04] text-zinc-400 dark:bg-zinc-100/[0.05] dark:text-zinc-500"
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default ElasticTabs;
