import { Suspense } from "react";
import { LibraryCatalogClient } from "@/components/library/LibraryCatalogClient";

export const metadata = {
  title: "Blocks · Fade UI",
  description:
    "Editorial hero sections, product showcases, and high-craft marketing blocks for React and Tailwind CSS.",
};

export default function BlocksPage() {
  return (
    <Suspense fallback={null}>
      <LibraryCatalogClient lockedPillar="blocks" />
    </Suspense>
  );
}
