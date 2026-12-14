import { Suspense } from "react";
import { LibraryCatalogClient } from "@/components/library/LibraryCatalogClient";

export const metadata = {
  title: "Templates · Fade UI",
  description:
    "Complete multi-pane application shells and studio templates crafted with consistent elevation and motion.",
};

export default function TemplatesPage() {
  return (
    <Suspense fallback={null}>
      <LibraryCatalogClient lockedPillar="screens" />
    </Suspense>
  );
}
