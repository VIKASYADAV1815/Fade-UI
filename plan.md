# Tactile UI (`tactile-ui`) — Master Product & Engineering Plan

> **Vision**: Apple-grade tactile React components, interactive workflows, dithered charts, living UI illustrations, and complete app screens — delivered via `shadcn` CLI and an authenticated MCP server for Cursor, Claude Code, and Antigravity.

## Clean-Room Originality & IP Rule
- **100% Original Authored Code**: Zero copied CSS gradients, JSX blocks, SVG artwork, or third-party physics/chart libraries from Tailark, Affect UI, FabricKit, `designs.here`, or any commercial UI kit.
- **Permissive Foundations Only**: React 19, Tailwind CSS v4, Motion, Lucide, `Inter` (OFL), `Geist Mono` (MIT).

## Design Principles
1. **Optical Medium-Weight Typography**: `Inter` (`400, 500, 600`) + `Geist Mono` (`400, 500`), **`font-medium` (500) headings**, tight negative tracking (`-0.034em` H1, `-0.026em` H2), `text-balance`, two-tone `foreground` / `muted-foreground` phrasing, and crisp `8%` whisper hairlines.
2. **Dual-Mode Elevation & Keycap Craft**: Clean paper-white light surfaces (`#f6f6f8` / `#ffffff`) + **borderless 3-tone dark depth stack** (`#101012` → `#18181b` → `#242429`), paired with our original Keycap Detent buttons (`.tactile-btn`), interactive workflows, pure-SVG dither charts, and living code-driven illustrations.
3. **Apple / iOS Micro-Primitives (`os-portfolio`)**: Elastic multi-state `Dynamic Island`, `apple-glass` & `apple-spatial-glass` vibrancy surfaces, double-bordered `.squircle-frame` frames, `Spotlight ⌘K`, and tactile Web Audio micro-acoustics (`src/lib/sound.ts`).
4. **Affect UI Commercial Structure**: 5 clean asset pillars (`Components`, `Workflows`, `Blocks`, `Illustrations`, `Screens`) + one-time lifetime tiers (`Free` / `Pro` / `Complete` / `Team`) + `shadcn` CLI + MCP Server.

---

## 3-Layer Smart Filtration Architecture
Every item in `src/registry/manifest.ts` is tagged orthogonally so users can slice by **Asset Pillar × Domain Collection × Capability/Tier**:

- **Layer 1 — Asset Pillar**: `components` | `workflows` | `blocks` | `illustrations` | `screens`
- **Layer 2 — Domain Collection**:
  - `ios` — Apple & iOS primitives (Dynamic Island, Spatial Glass, Frosted Dock, Spotlight `⌘K`, Squircle Frames, Weather Widgets)
  - `agents` — AI & Agents (Run Traces, Tool-Call Approval Cards, Citation Dissector, Multi-Engine Orbit, Prompt Bar)
  - `workflows` — Workflows & Node Flows (Interactive Pan/Zoom Canvas, DAG Nodes, TaperedCometBeam Circuits, Git-Graph Timeline)
  - `charts` — Data & Charts (Dithered Area/Line Charts, Crosshair Milestone Plots, Spring Tick Meter, KPI Strips, Heatmaps)
  - `hardware` — Hardware & Tactile (Machined Brushed Plates, Corner Screws, Chrome Rim Buttons, Magnetic Housings, Web Audio SFX)
  - `marketing` — SaaS & Marketing (Editorial Heroes, Living Bento Grids, Spring Pricing Tables, Auth Shells, Dither Footers)
- **Layer 3 — Capability & Tier**: `free` | `pro`, `hasSound`, `hasPhysics`, plus instant `⌘K` search and live stage **Theme / Accent / SFX / Viewport** controls.

---

## Build Sequence (Section-by-Section Discipline)
- [x] **Phase 0 — Setup**: Project scaffold, Tailark/CiteMerit/Apple `globals.css` tokens, `StudioProvider` (theme, accent, SFX, `⌘K`), mobile-safe `sound.ts`, typed `registry/manifest.ts`, `.agents/skills/ui-craft-system/SKILL.md`, and `scripts/build-registry.mjs`.
- [ ] **Phase 1 — Navbar + Hero Section ONLY**: Floating architectural navbar + Tailark-scale Hero + live interactive 4-tab Workbench centerpiece (`iOS Dynamic Island`, `Workflow Circuit`, `Dither Chart`, `Agent Approval`).
- [ ] **Phase 2 — Domain Filtration Showcase Strip**: Interactive `iOS / Agents / Workflows / Charts / Hardware / SaaS` explorer right on the landing page.
- [ ] **Phase 3 — Living Bento & Craft Highlights**: Interactive code-driven product illustrations + machined hardware showcase.
- [ ] **Phase 4 — CLI + MCP Developer Experience Section**: `npx shadcn` + Cursor/Claude/Antigravity MCP demo.
- [ ] **Phase 5 — Pricing, FAQ & Atmospheric Footer**.
- [ ] **Phase 6 — Full `/library` Catalog, `/library/[slug]` Playgrounds & `/api/r/[slug]` Token-Gated Registry**.
