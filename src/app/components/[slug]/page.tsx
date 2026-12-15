import fs from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import { ComponentDetailClient } from "@/components/detail/ComponentDetailClient";
import { REGISTRY_MANIFEST } from "@/registry/manifest";

/** Every file of the item, each under a header with its file name */
function readComponentSource(files: string[]): string | undefined {
  try {
    return files
      .map((file) => {
        const code = fs.readFileSync(path.join(process.cwd(), file), "utf8");
        if (files.length === 1) return code;
        return `// ===== ${path.basename(file)} =====\n\n${code}`;
      })
      .join("\n");
  } catch {
    return undefined;
  }
}

// every slug is known at build time in production; allow new slugs live in dev without restarting
export const dynamicParams = process.env.NODE_ENV !== "production";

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

  const sourceCode = readComponentSource(item.files);

  return <ComponentDetailClient item={item} sourceCode={sourceCode} />;
}
