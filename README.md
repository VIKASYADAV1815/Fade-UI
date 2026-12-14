# Fade-UI

An independent React 19 + Tailwind CSS v4 + Framer Motion UI component, workflow, and SaaS block library crafted with fading-first motion, HiDPI canvas pixel dispersion, borderless 3-tone matte dark elevation, and subtle Web Audio micro-acoustics.

## Project structure

```
src/
  app/                  Next.js routes (the docs site)
  components/           Site UI (not shipped to users)
    ui/                 Small shared pieces that registry items may import
  lib/                  Shared helpers that registry items may import
  registry/             Everything users can install
    components/<slug>/  <slug>.tsx is the entry, siblings are its parts
    workflows/<slug>/
    blocks/<slug>/
    index.ts            Barrel used by the docs site
    manifest.ts         Catalog: name, summary, tier, category
scripts/
  build-registry.mjs    Builds the installable JSON from src/registry
  check-registry.mjs    Installs every item into a blank layout and typechecks it
```

### Adding an item

1. Create `src/registry/<category>/<slug>/<slug>.tsx`.
2. Import only from the item folder, `@/lib/*`, `@/components/ui/*` and npm packages.
3. Add its entry to `manifest.ts` and export it from `index.ts`.
4. Run `npm run registry:check`.

Users receive files under `components/fade-ui/<slug>/` and `lib/fade-ui/`.

