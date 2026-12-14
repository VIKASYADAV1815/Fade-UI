import fs from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import { ComponentDetailClient } from "@/components/detail/ComponentDetailClient";
import { REGISTRY_MANIFEST } from "@/registry/manifest";

const SLUG_SOURCE_FILES: Record<string, string> = {
  "core-stack": "src/registry/components/core-stack/core-stack.tsx",
  "confetti-button": "src/registry/components/confetti-button/btn-gradient.tsx",
  "stack-carousel": "src/registry/components/stack-carousel/stack-carousel.tsx",
  "tag-input": "src/registry/components/tag-input/tag-input.tsx",
  "event-scheduler": "src/registry/components/pro-scheduler/pro-scheduler.tsx",
  "dynamic-checkout": "src/registry/components/dynamic-checkout/dynamic-checkout.tsx",
  "smart-code-diff": "src/registry/components/smart-code-diff/smart-code-diff.tsx",
  "signature-pad": "src/registry/components/signature-pad/signature-pad.tsx",
};

function readComponentSource(slug: string, fallbackFile?: string): string | undefined {
  const rel = SLUG_SOURCE_FILES[slug] ?? fallbackFile;
  if (!rel) return undefined;
  try {
    return fs.readFileSync(path.join(process.cwd(), rel), "utf8");
  } catch {
    return undefined;
  }
}

export function generateStaticParams() {
  return REGISTRY_MANIFEST.map((item) => ({ slug: item.slug }));
}

export default async function ComponentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = REGISTRY_MANIFEST.find((entry) => entry.slug === slug);

  if (!item) {
    notFound();
  }

  const sourceCode = readComponentSource(slug, item.files[0]);

  return <ComponentDetailClient item={item} sourceCode={sourceCode} />;
}
