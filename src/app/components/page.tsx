import { Suspense } from "react";
import { LibraryCatalogClient } from "@/components/library/LibraryCatalogClient";

export const metadata = {
  title: "Components · Fade UI",
  description:
    "Apple-grade interactive React components, silky fade transitions, vapor dissolve, and micro-widgets.",
};

export default function ComponentsPage() {
  return (
    <Suspense fallback={null}>
      <LibraryCatalogClient lockedPillar="components" />
    </Suspense>
  );
}
