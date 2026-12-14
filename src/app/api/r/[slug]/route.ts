import { NextResponse } from "next/server";
import { REGISTRY_MANIFEST } from "@/registry/manifest";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const cleanSlug = slug.replace(/\.json$/, "");
  const item = REGISTRY_MANIFEST.find((entry) => entry.slug === cleanSlug);

  if (!item) {
    return NextResponse.json({ error: "Registry item not found" }, { status: 404 });
  }

  if (item.tier === "pro") {
    const auth = request.headers.get("authorization");
    const validToken = process.env.TACTILE_PRO_DEV_TOKEN;
    if (!auth || !validToken || auth !== `Bearer ${validToken}`) {
      return NextResponse.json(
        {
          error: "Pro license token required. Set Authorization: Bearer <license_key>.",
          slug: item.slug,
          tier: item.tier,
        },
        { status: 401 }
      );
    }
  }

  return NextResponse.json({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: item.slug,
    type: "registry:component",
    title: item.name,
    description: item.summary,
    dependencies: item.dependencies ?? [],
    meta: {
      pillar: item.pillar,
      domains: item.domains,
      tier: item.tier,
      hasSound: Boolean(item.hasSound),
      hasPhysics: Boolean(item.hasPhysics),
    },
    files: item.files.map((path) => ({
      path,
      type: "registry:component",
    })),
  });
}
