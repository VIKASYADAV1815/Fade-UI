# Contributing to Fade UI

## Setup

```bash
npm install
npm run dev        # http://localhost:3005
```

## Where things go

```
src/registry/components/<slug>/   single pieces of UI
src/registry/workflows/<slug>/    multi-step and agent flows
src/registry/blocks/<slug>/       full screens
```

Inside an item folder:

| File | Holds |
| --- | --- |
| `<slug>.tsx` | the component users import |
| `parts.tsx` | smaller components used only here |
| `icons.tsx` | inline SVG marks |
| `constants.ts` | data and config |
| `types.ts` | TypeScript types |

## Rules

- Import only from the item folder, `@/lib/*`, `@/components/ui/*` and npm packages.
- Use container queries (`@min-[700px]:`), not viewport breakpoints, so items adapt to their box.
- Touch must work: never make an action hover-only.
- Keep files focused; split before a file passes about 600 lines.

## Before opening a pull request

```bash
npm run typecheck
npm run registry:check
npm run build
```
