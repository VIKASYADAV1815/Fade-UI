import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { REGISTRY_MANIFEST } from "@/registry/manifest";

/**
 * Serves the items built by scripts/build-registry.mjs.
 * Free items are public; pro items need `Authorization: Bearer <key>`.
 */
export async function GET(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const cleanSlug = slug.replace(/\.json$/, "");
  const item = REGISTRY_MANIFEST.find((entry) => entry.slug === cleanSlug);

  if (!item) {
    return NextResponse.json({ error: "Registry item not found" }, { status: 404 });
  }

  if (item.tier === "pro") {
    const validToken = process.env.TACTILE_PRO_DEV_TOKEN;
    if (!validToken || request.headers.get("authorization") !== `Bearer ${validToken}`) {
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

  const file =
    item.tier === "pro"
      ? path.join(process.cwd(), ".registry", "pro", `${item.slug}.json`)
      : path.join(process.cwd(), "public", "r", `${item.slug}.json`);

  return new NextResponse(await readFile(file, "utf8"), {
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}
