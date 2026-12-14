import fs from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import { ComponentDetailClient } from "@/components/detail/ComponentDetailClient";
import { REGISTRY_MANIFEST } from "@/registry/manifest";

function readComponentSource(file?: string): string | undefined {
  if (!file) return undefined;
  try {
    return fs.readFileSync(path.join(process.cwd(), file), "utf8");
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

  const sourceCode = readComponentSource(item.files[0]);

  return <ComponentDetailClient item={item} sourceCode={sourceCode} />;
}
