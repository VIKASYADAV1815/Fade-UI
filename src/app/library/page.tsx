import { Suspense } from "react";
import { LibraryCatalogClient } from "@/components/library/LibraryCatalogClient";

export const metadata = {
  title: "Library · Fade UI",
  description:
    "Browse Apple-grade React components, branching workflows, dithered charts, illustrations, and full screens.",
};

export default function LibraryPage() {
  return (
    <Suspense fallback={null}>
      <LibraryCatalogClient />
    </Suspense>
  );
}
