/**
 * Installs every built registry item into a blank project layout and
 * typechecks it, so a missing file or broken import fails here, not for a user.
 * Run `npm run registry:build` first (or use `npm run registry:check`).
 */
import { readFileSync, readdirSync } from "node:fs";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const ts = createRequire(import.meta.url)("typescript");
const ROOT = process.cwd();
// inside node_modules so packages resolve and nothing shows up in git
const WORK = path.join(ROOT, "node_modules", ".cache", "registry-check");
const UTILS = `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`;

const items = [path.join("public", "r"), path.join(".registry", "pro")].flatMap((dir) =>
  readdirSync(path.join(ROOT, dir))
    .filter((f) => f.endsWith(".json") && f !== "registry.json")
    .map((f) => JSON.parse(readFileSync(path.join(ROOT, dir, f), "utf8")))
);

let failed = 0;
await rm(WORK, { recursive: true, force: true });

for (const item of items) {
  const dir = path.join(WORK, item.name);
  const written = [];
  for (const file of [...item.files, { target: "lib/utils.ts", content: UTILS }]) {
    const out = path.join(dir, file.target);
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(out, file.content);
    written.push(out);
  }

  const program = ts.createProgram(written, {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    jsx: ts.JsxEmit.ReactJSX,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    lib: ["lib.dom.d.ts", "lib.dom.iterable.d.ts", "lib.es2022.d.ts"],
    baseUrl: dir,
    paths: { "@/*": ["./*"] },
  });
  const errors = ts.getPreEmitDiagnostics(program);
  if (errors.length) {
    failed++;
    console.log(`FAIL ${item.name}`);
    for (const e of errors.slice(0, 3)) {
      console.log("  ", e.file ? path.relative(dir, e.file.fileName) : "", ts.flattenDiagnosticMessageText(e.messageText, " "));
    }
  }
}

await rm(WORK, { recursive: true, force: true });
console.log(`${items.length - failed}/${items.length} items typecheck when installed`);
process.exit(failed ? 1 : 0);
