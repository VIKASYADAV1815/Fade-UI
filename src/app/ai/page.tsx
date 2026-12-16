import { Suspense } from "react";
import { LibraryCatalogClient } from "@/components/library/LibraryCatalogClient";

export const metadata = {
  title: "AI · Fade UI",
  description:
    "Prompt composers, model switchers, streaming inputs, agent workflows, and AI chat surfaces built for React and Tailwind CSS.",
};

export default function AiPage() {
  return (
    <Suspense fallback={null}>
      <LibraryCatalogClient lockedPillar="ai" />
    </Suspense>
  );
}
