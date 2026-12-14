import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const outDir = path.join(process.cwd(), "public", "r");

async function main() {
  await mkdir(outDir, { recursive: true });
  const indexPayload = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "fade-ui",
    homepage: "https://fadeui.com",
    items: [],
  };
  await writeFile(
    path.join(outDir, "registry.json"),
    JSON.stringify(indexPayload, null, 2) + "\n",
    "utf8"
  );
  console.log("Built registry index at public/r/registry.json");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
