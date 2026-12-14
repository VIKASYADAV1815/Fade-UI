/**
 * Turns src/registry into installable shadcn registry items.
 *
 *   free items -> public/r/<slug>.json      (served as static files)
 *   pro items  -> .registry/pro/<slug>.json, plus .registry/pro.json which
 *                 /api/r/<slug> bundles and serves with a licence key
 *
 * Everything is derived from the source: the file list from the item's folder and
 * its imports, npm dependencies from the imports, styles from the class names.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const ROOT = process.cwd();
const SRC = path.join(ROOT, "src");
const PUBLIC_DIR = path.join(ROOT, "public", "r");
const PRO_DIR = path.join(ROOT, ".registry", "pro");
const HOMEPAGE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://fade-ui.fade-ui.workers.dev";

/** Provided by the framework or by `shadcn init` */
const PEER = new Set(["react", "react-dom", "next"]);
const EXTENSIONS = [".tsx", ".ts", "/index.tsx", "/index.ts"];
const THEME_TOKENS = [
  "brand",
  "brand-hover",
  "tile",
  "tile-hover",
  "surface",
  "surface-header",
  "surface-track",
  "surface-elevated",
  "faint-foreground",
  "border-strong",
];
const CUSTOM_CLASSES = ["no-scrollbar", "badge-pro", "badge-free", "tactile-btn"];

const posix = (p) => p.split(path.sep).join("/");

function loadManifest() {
  const source = readFileSync(path.join(SRC, "registry", "manifest.ts"), "utf8");
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  new Function("exports", "require", "module", js)(mod.exports, () => ({}), mod);
  return mod.exports.REGISTRY_MANIFEST;
}

function resolveFile(base) {
  if (/\.(tsx|ts)$/.test(base) && existsSync(base)) return base;
  const hit = EXTENSIONS.map((ext) => base + ext).find((candidate) => existsSync(candidate));
  if (!hit) throw new Error(`Cannot resolve ${base}`);
  return hit;
}

/** Where a source file lands in the user's project */
function targetFor(file, itemDir, slug) {
  const rel = posix(path.relative(SRC, file));
  if (file.startsWith(itemDir + path.sep)) {
    return `components/fade-ui/${slug}/${posix(path.relative(itemDir, file))}`;
  }
  if (rel.startsWith("lib/")) return `lib/fade-ui/${rel.slice(4)}`;
  if (rel.startsWith("components/ui/")) return `components/fade-ui/shared/${rel.slice(14)}`;
  throw new Error(`${slug}: ${rel} is outside the item folder, lib/ and components/ui/`);
}

function collectItem(item) {
  const itemDir = path.join(SRC, "registry", item.pillar, item.slug);
  const queue = readdirSync(itemDir)
    .filter((f) => /\.tsx?$/.test(f))
    .sort((a, b) => Number(b === `${item.slug}.tsx`) - Number(a === `${item.slug}.tsx`))
    .map((f) => path.join(itemDir, f));
  const seen = new Set(queue);
  const dependencies = new Set();
  const files = [];

  for (let i = 0; i < queue.length; i++) {
    const file = queue[i];
    let content = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
    // the compiler's scanner finds real imports, not ones quoted inside strings
    const imports = ts.preProcessFile(content, true, true).importedFiles.map((f) => f.fileName);

    for (const spec of new Set(imports)) {
      if (spec === "@/lib/utils") {
        dependencies.add("clsx").add("tailwind-merge");
        continue;
      }
      if (spec.startsWith(".") || spec.startsWith("@/")) {
        const base = spec.startsWith("@/")
          ? path.join(SRC, spec.slice(2))
          : path.resolve(path.dirname(file), spec);
        const resolved = resolveFile(base);
        if (!seen.has(resolved)) {
          seen.add(resolved);
          queue.push(resolved);
        }
        const moved = "@/" + targetFor(resolved, itemDir, item.slug).replace(/\.(tsx|ts)$/, "");
        if (spec.startsWith("@/")) {
          content = content.replaceAll(`"${spec}"`, `"${moved}"`).replaceAll(`'${spec}'`, `'${moved}'`);
        }
        continue;
      }
      const parts = spec.split("/");
      const name = spec.startsWith("@") ? `${parts[0]}/${parts[1]}` : parts[0];
      if (!PEER.has(name)) dependencies.add(name);
    }

    const target = targetFor(file, itemDir, item.slug);
    files.push({ path: target, target, type: "registry:component", content });
  }

  return { files, dependencies: [...dependencies].sort() };
}

/* ---- styles ------------------------------------------------------------- */

/** Splits CSS into [header, body] blocks at one nesting level */
function blocks(css) {
  const out = [];
  let depth = 0;
  let start = 0;
  let open = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === "{") {
      if (depth++ === 0) open = i;
    } else if (css[i] === "}") {
      if (--depth === 0) {
        out.push([css.slice(start, open).split(";").pop().trim(), css.slice(open + 1, i)]);
        start = i + 1;
      }
    }
  }
  return out;
}

function declarations(body) {
  const out = {};
  for (const line of body.split(";")) {
    const at = line.indexOf(":");
    if (at < 0 || line.includes("{")) continue;
    out[line.slice(0, at).trim()] = line.slice(at + 1).replace(/\s+/g, " ").trim();
  }
  return out;
}

const globals = readFileSync(path.join(SRC, "app", "globals.css"), "utf8").replace(
  /\/\*[\s\S]*?\*\//g,
  ""
);
const topLevel = blocks(globals);
const rules = topLevel.flatMap(([selector, body]) =>
  selector.startsWith("@layer components") ? blocks(body) : [[selector, body]]
);
const vars = Object.fromEntries(
  [":root", ".dark"].map((s) => [s, declarations(topLevel.find(([sel]) => sel === s)[1])])
);

function stylesFor(code) {
  const css = {};
  for (const [selector, body] of rules) {
    if (selector.startsWith("@")) continue;
    const used = CUSTOM_CLASSES.some(
      (name) =>
        selector.includes(`.${name}`) &&
        [...selector.matchAll(/\.([a-z][a-z0-9-]*)/g)].some(
          ([, cls]) => cls !== "dark" && new RegExp(`\\b${cls}\\b`).test(code)
        )
    );
    if (used) css[selector.replace(/\s+/g, " ")] = declarations(body);
  }

  const everything = code + JSON.stringify(css);
  const tokens = THEME_TOKENS.filter((t) =>
    new RegExp(`(?:bg|text|border|ring|from|via|to|fill|stroke|divide|outline|shadow)-${t}(?![a-z-])|var\\(--${t}\\)`).test(
      everything
    )
  );
  const pick = (scope) => Object.fromEntries(tokens.map((t) => [t, vars[scope][`--${t}`]]));

  return {
    ...(tokens.length && { cssVars: { light: pick(":root"), dark: pick(".dark") } }),
    ...(Object.keys(css).length && { css: { "@layer components": css } }),
  };
}

/* ---- output ------------------------------------------------------------- */

async function main() {
  const manifest = loadManifest();
  await Promise.all([PUBLIC_DIR, PRO_DIR].map((d) => rm(d, { recursive: true, force: true })));
  await Promise.all([PUBLIC_DIR, PRO_DIR].map((d) => mkdir(d, { recursive: true })));

  const index = [];
  const proItems = {};
  for (const item of manifest) {
    const { files, dependencies } = collectItem(item);
    const type = item.pillar === "blocks" ? "registry:block" : "registry:component";
    const json = {
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: item.slug,
      type,
      title: item.name,
      description: item.summary,
      dependencies,
      ...stylesFor(files.map((f) => f.content).join("\n")),
      files,
      meta: { category: item.pillar, tier: item.tier },
    };
    const dir = item.tier === "pro" ? PRO_DIR : PUBLIC_DIR;
    if (item.tier === "pro") proItems[item.slug] = json;
    await writeFile(path.join(dir, `${item.slug}.json`), JSON.stringify(json, null, 2) + "\n");
    index.push({ name: item.slug, type, title: item.name, description: item.summary, meta: json.meta });
  }

  // imported by /api/r/[slug]
  await writeFile(path.join(ROOT, ".registry", "pro.json"), JSON.stringify(proItems));

  await writeFile(
    path.join(PUBLIC_DIR, "registry.json"),
    JSON.stringify(
      { $schema: "https://ui.shadcn.com/schema/registry.json", name: "fade-ui", homepage: HOMEPAGE, items: index },
      null,
      2
    ) + "\n"
  );
  const pro = manifest.filter((i) => i.tier === "pro").length;
  console.log(`Registry built: ${manifest.length - pro} free, ${pro} pro`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
