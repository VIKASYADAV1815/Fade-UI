import type { ReactNode } from "react";

/**
 * Full-width edge-to-edge architectural frame with Fade UI's
 * double-bordered stitched diagonal straps pinned to the very outer left & right edges.
 */
export function PageRailFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen w-full bg-background text-foreground">
      <div className="grid min-h-screen w-full grid-cols-1 md:grid-cols-[14px_minmax(0,1fr)_14px] lg:grid-cols-[18px_minmax(0,1fr)_18px]">
        {/* Left Edge Double-Bordered Stitched Rail */}
        <div aria-hidden="true" className="edge-rail-left hidden md:block" />

        {/* Full-Width Center Stage */}
        <div className="min-w-0 flex flex-col">{children}</div>

        {/* Right Edge Double-Bordered Stitched Rail */}
        <div aria-hidden="true" className="edge-rail-right hidden md:block" />
      </div>
    </div>
  );
}
