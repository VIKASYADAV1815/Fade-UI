import type { RegionKey, FrameworkKey, RegionTelemetry } from "./types";

export const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

/* Latency curves trend DOWNWARD (faster after edge optimization, well below the 40ms SLA ceiling) */
export const REGIONS: Record<RegionKey, RegionTelemetry> = {
  "us-east": {
    label: "US East",
    code: "iad1",
    city: "Ashburn",
    p99: "18ms",
    delta: "−42%",
    hitRate: "99.4%",
    points: [
      { x: 16, y: 42, ms: 34, time: "00:00" },
      { x: 96, y: 54, ms: 29, time: "04:00" },
      { x: 176, y: 48, ms: 31, time: "08:00" },
      { x: 256, y: 74, ms: 23, time: "12:00" },
      { x: 336, y: 84, ms: 20, time: "16:00" },
      { x: 416, y: 92, ms: 18, time: "Now" },
    ],
    lineD:
      "M 16 42 C 52 44, 68 54, 96 54 C 128 54, 146 46, 176 48 C 210 51, 224 72, 256 74 C 288 76, 304 82, 336 84 C 368 86, 388 90, 416 92",
    areaD:
      "M 16 42 C 52 44, 68 54, 96 54 C 128 54, 146 46, 176 48 C 210 51, 224 72, 256 74 C 288 76, 304 82, 336 84 C 368 86, 388 90, 416 92 L 416 124 L 16 124 Z",
  },
  "eu-central": {
    label: "EU Central",
    code: "fra1",
    city: "Frankfurt",
    p99: "24ms",
    delta: "−36%",
    hitRate: "98.9%",
    points: [
      { x: 16, y: 34, ms: 38, time: "00:00" },
      { x: 96, y: 46, ms: 33, time: "04:00" },
      { x: 176, y: 40, ms: 35, time: "08:00" },
      { x: 256, y: 62, ms: 27, time: "12:00" },
      { x: 336, y: 70, ms: 25, time: "16:00" },
      { x: 416, y: 76, ms: 24, time: "Now" },
    ],
    lineD:
      "M 16 34 C 52 36, 68 46, 96 46 C 128 46, 146 39, 176 40 C 210 42, 224 60, 256 62 C 288 64, 304 69, 336 70 C 368 71, 388 75, 416 76",
    areaD:
      "M 16 34 C 52 36, 68 46, 96 46 C 128 46, 146 39, 176 40 C 210 42, 224 60, 256 62 C 288 64, 304 69, 336 70 C 368 71, 388 75, 416 76 L 416 124 L 16 124 Z",
  },
  "ap-south": {
    label: "AP South",
    code: "bom1",
    city: "Mumbai",
    p99: "31ms",
    delta: "−29%",
    hitRate: "98.2%",
    points: [
      { x: 16, y: 26, ms: 43, time: "00:00" },
      { x: 96, y: 36, ms: 39, time: "04:00" },
      { x: 176, y: 44, ms: 36, time: "08:00" },
      { x: 256, y: 50, ms: 34, time: "12:00" },
      { x: 336, y: 56, ms: 32, time: "16:00" },
      { x: 416, y: 60, ms: 31, time: "Now" },
    ],
    lineD:
      "M 16 26 C 52 28, 68 36, 96 36 C 128 36, 146 42, 176 44 C 210 46, 224 49, 256 50 C 288 51, 304 55, 336 56 C 368 57, 388 59, 416 60",
    areaD:
      "M 16 26 C 52 28, 68 36, 96 36 C 128 36, 146 42, 176 44 C 210 46, 224 49, 256 50 C 288 51, 304 55, 336 56 C 368 57, 388 59, 416 60 L 416 124 L 16 124 Z",
  },
};

export const FRAMEWORKS: Record<
  FrameworkKey,
  { label: string; file: string; cmd: string; lines: { num: string; text: string; added?: boolean }[] }
> = {
  next: {
    label: "Next.js",
    file: "app/page.tsx",
    cmd: "npx shadcn@latest add @fade/editorial-bento",
    lines: [
      { num: "01", text: "import { EditorialBento } from '@/components/blocks/bento';" },
      { num: "02", text: "export default function HomePage() {" },
      { num: "03", text: "  return (" },
      { num: "04", text: "    <EditorialBento accent='#2563eb' soundEnabled />", added: true },
      { num: "05", text: "  );" },
      { num: "06", text: "}" },
    ],
  },
  astro: {
    label: "Astro",
    file: "src/pages/index.astro",
    cmd: "npx shadcn@latest add @fade/editorial-bento --astro",
    lines: [
      { num: "01", text: "---" },
      { num: "02", text: "import EditorialBento from '../components/bento.tsx';" },
      { num: "03", text: "---" },
      { num: "04", text: "<EditorialBento client:visible accent='#2563eb' />", added: true },
      { num: "05", text: "<!-- Zero client JS outside hydrated island -->" },
      { num: "06", text: "" },
    ],
  },
  remix: {
    label: "Remix",
    file: "app/routes/_index.tsx",
    cmd: "npx shadcn@latest add @fade/editorial-bento --cwd app",
    lines: [
      { num: "01", text: "import { EditorialBento } from '~/components/bento';" },
      { num: "02", text: "export default function IndexRoute() {" },
      { num: "03", text: "  return (" },
      { num: "04", text: "    <EditorialBento accent='#2563eb' soundEnabled />", added: true },
      { num: "05", text: "  );" },
      { num: "06", text: "}" },
    ],
  },
};

export const INITIAL_POLICIES = [
  {
    id: "ddl",
    title: "Zero-Lock DDL Guard",
    meta: "sessions.sql · additive only",
    badge: "0ms lock",
    on: true,
  },
  {
    id: "csp",
    title: "Strict CSP Nonce",
    meta: "SHA-256 · per-request header",
    badge: "Enforced",
    on: true,
  },
  {
    id: "pin",
    title: "Regional Read Pinning",
    meta: "34 edge POPs · warm KV",
    badge: "Active",
    on: true,
  },
];

export const ARCHITECTURE_LAYERS = [
  {
    id: "physics",
    tag: "Layer 01",
    title: "Spring Physics Engine",
    spec: "stiffness 380 · damping 28 · 120 fps",
    metric: "120 fps",
  },
  {
    id: "tokens",
    tag: "Layer 02",
    title: "Zero-Lock Design Tokens",
    spec: "Inter · tabular-nums · 3-tone dark #141416",
    metric: "4.2 kB",
  },
  {
    id: "audio",
    tag: "Layer 03",
    title: "Synthesized Micro-Acoustics",
    spec: "Web Audio API detents · zero MP3 assets",
    metric: "0 kB audio",
  },
] as const;
