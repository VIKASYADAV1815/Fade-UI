"use client";

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

/** Scaled previews are inert thumbnails unless a parent says otherwise */
export const FitInteractiveContext = createContext(false);

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * True while the element is on (or near) screen. Uses the workspace scroll
 * container as the observer root when there is one, so `margin` really pre-loads.
 */
export function useNearViewport(ref: RefObject<HTMLElement | null>, margin = 240): boolean {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => setNear(entries[entries.length - 1]?.isIntersecting ?? true),
      { root: el.closest("#workspace-scroll-container"), rootMargin: `${margin}px 0px` }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);

  return near;
}

/**
 * Renders a component at its real design width and scales it down to the space
 * available. Height follows the measured content, so nothing gets cropped, and
 * the component is only mounted while it is near the viewport.
 */
export function FitPreview({
  naturalWidth,
  naturalHeight,
  maxScale = 1,
  lazy = true,
  lazyMargin = 240,
  children,
}: {
  naturalWidth: number;
  /** Estimate used until the content has been measured. */
  naturalHeight: number;
  maxScale?: number;
  /** false = the parent decides when to mount, and nothing unmounts on scroll. */
  lazy?: boolean;
  lazyMargin?: number;
  children: ReactNode;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const nearViewport = useNearViewport(hostRef, lazyMargin);
  const near = lazy ? nearViewport : true;
  const interactive = useContext(FitInteractiveContext);
  const [hostWidth, setHostWidth] = useState(0);
  const [contentHeight, setContentHeight] = useState(naturalHeight);

  // Measured before paint, so content is never drawn off-centre while waiting
  useBrowserLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (host.clientWidth > 0) setHostWidth(host.clientWidth);
    const ro = new ResizeObserver(() => {
      if (host.clientWidth > 0) setHostWidth(host.clientWidth);
    });
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const content = contentRef.current;
    if (!near || !content) return;
    // offsetHeight ignores transforms, so this is the unscaled height
    const ro = new ResizeObserver(() => {
      const h = content.offsetHeight;
      if (h > 0) setContentHeight(h);
    });
    ro.observe(content);
    return () => ro.disconnect();
  }, [near, hostWidth > 0]);

  const scale = Math.min(maxScale, (hostWidth || 300) / naturalWidth);

  return (
    <div
      ref={hostRef}
      style={{ height: Math.ceil(contentHeight * scale) }}
      className={`relative w-full select-none overflow-hidden ${
        interactive ? "" : "pointer-events-none"
      }`}
    >
      {near && hostWidth > 0 && (
        <div
          ref={contentRef}
          style={{
            width: naturalWidth,
            left: (hostWidth - naturalWidth * scale) / 2,
            transform: `scale(${scale})`,
          }}
          className="absolute top-0 flex origin-top-left items-center justify-center"
        >
          {children}
        </div>
      )}
    </div>
  );
}
