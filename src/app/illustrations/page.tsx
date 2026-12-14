import { Suspense } from "react";
import { LibraryCatalogClient } from "@/components/library/LibraryCatalogClient";

export const metadata = {
  title: "Illustrations · Fade UI",
  description:
    "Lightweight, code-driven animated React and SVG product illustrations with zero heavy media files.",
};

export default function IllustrationsPage() {
  return (
    <Suspense fallback={null}>
      <LibraryCatalogClient lockedPillar="illustrations" />
    </Suspense>
  );
}
