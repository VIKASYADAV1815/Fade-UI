import { Suspense } from "react";
import { LibraryCatalogClient } from "@/components/library/LibraryCatalogClient";

export const metadata = {
  title: "Workflows · Fade UI",
  description:
    "Interactive node canvases, branching fallback graphs, and physics-tuned SVG signal traces.",
};

export default function WorkflowsPage() {
  return (
    <Suspense fallback={null}>
      <LibraryCatalogClient lockedPillar="workflows" />
    </Suspense>
  );
}
