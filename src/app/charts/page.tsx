import { Suspense } from "react";
import { LibraryCatalogClient } from "@/components/library/LibraryCatalogClient";

export const metadata = {
  title: "Charts & Graphs · Fade UI",
  description:
    "Minimal, physics-driven 2D and 3D React charts, spatial graphs, and data visualizations with magnetic scrubbing and tactile micro-acoustics.",
};

export default function ChartsPage() {
  return (
    <Suspense fallback={null}>
      <LibraryCatalogClient lockedPillar="charts" />
    </Suspense>
  );
}
