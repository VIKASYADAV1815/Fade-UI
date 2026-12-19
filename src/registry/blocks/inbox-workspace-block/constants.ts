import type { InboxStreamId, InboxThread, ReplyModeId } from "./types";

export const OWNER_NAME = "Vikas";

export const OWNER_EMAIL = "vikas@fadeui.com";

export const OWNER_AVATAR =
  "https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg";

export const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 460,
  damping: 34,
};

export const STREAMS: {
  id: InboxStreamId;
  label: string;
  shortcut: string;
  dot: string;
}[] = [
  { id: "engineering", label: "Engineering", shortcut: "⌘1", dot: "#2563eb" },
  { id: "deployments", label: "Deployments", shortcut: "⌘2", dot: "#10b981" },
  { id: "billing", label: "Billing Ops", shortcut: "⌘3", dot: "#d97706" },
];

export const REPLY_MODES: Record<
  ReplyModeId,
  { label: string; placeholder: string; hint: string }
> = {
  reply: {
    label: "Reply",
    placeholder: "Reply to thread or press / for macros...",
    hint: "Public reply",
  },
  note: {
    label: "Note",
    placeholder: "Add private internal note for team...",
    hint: "Internal only",
  },
  action: {
    label: "Assign",
    placeholder: "Attach follow-up action or owner...",
    hint: "Auto-triage",
  },
};

export const SLASH_MACROS: {
  id: string;
  cmd: string;
  description: string;
  text: string;
}[] = [
  {
    id: "ship",
    cmd: "Approve & ship",
    description: "Send greenlight reply and keep canary gate armed",
    text: "Verified telemetry on both Light and Dark stages — approved to merge and promote.",
  },
  {
    id: "investigate",
    cmd: "Inspect trace",
    description: "Acknowledge alert and pull regional p99 snapshot",
    text: "Pulling fra1 edge traces now — will post updated p99 baseline in 5 minutes.",
  },
  {
    id: "receipt",
    cmd: "Confirm settlement",
    description: "Acknowledge verified invoice and seat activation",
    text: "Confirmed 3DS2 settlement and verified all 12 registry seats are active.",
  },
];

export const INITIAL_THREADS: InboxThread[] = [
  {
    id: "thr-dither",
    code: "PR-842",
    stream: "engineering",
    streamDot: "#2563eb",
    status: "open",
    unread: true,
    sender: "Rohan Kapoor",
    senderInitials: "AM",
    senderTint: "#2563eb",
    title: "Bayer dither wave optimization",
    preview: "0.14ms/frame on 120Hz ProMotion — approved to merge",
    timeAgo: "2m",
    branch: "perf/bayer-wave",
    commitHash: "9f2a4c",
    slaLabel: "Ready to merge",
    participants: [
      { name: "Vikas", initials: "VK", tint: "#2563eb", avatar: OWNER_AVATAR },
      { name: "Rohan Kapoor", initials: "RK", tint: "#2563eb" },
      { name: "Elena Rostova", initials: "ER", tint: "#059669" },
    ],
    messages: [
      {
        id: "m-1a",
        author: "Rohan Kapoor",
        handle: "@aarav",
        initials: "AM",
        tint: "#2563eb",
        timeAgo: "14m ago",
        body: "Profiled the 4x4 Bayer ordered dither wave across 120Hz displays. Keeping the lightweight canvas permanently mounted eliminated the first-click race and balanced full-width symmetry.",
        highlights: [
          { label: "Frame budget", value: "0.14ms", tone: "emerald" },
          { label: "Diff scope", value: "+118 −46" },
          { label: "DPR scale", value: "2x HiDPI", tone: "emerald" },
        ],
        codeSnippet: {
          file: "src/components/ui/DitherTopAura.tsx",
          lines: [
            "const arch = 0.78 + 0.22 * Math.sin(u * Math.PI);",
            "const reachPx = Math.max(6, (30 * bounceOsc + silkRipple) * arch);",
            "if (density > BAYER_4X4[r & 3][c & 3]) {",
            "  ctx.fillRect(x, py, 1.1, 1.1);",
            "}",
          ],
        },
      },
      {
        id: "m-1b",
        author: "Vikas",
        handle: "@vikas",
        initials: "VK",
        tint: "#2563eb",
        avatar: OWNER_AVATAR,
        isOwner: true,
        timeAgo: "5m ago",
        body: "Looks razor sharp — confirmed left plan card fires smoothly on every toggle with zero idle overhead.",
      },
    ],
  },
  {
    id: "thr-canary",
    code: "DEP-251",
    stream: "deployments",
    streamDot: "#10b981",
    status: "open",
    unread: true,
    sender: "Edge Pipeline",
    senderInitials: "EP",
    senderTint: "#10b981",
    title: "Canary v2.5.0 promoted globally",
    preview: "38 edge PoPs live · 29ms global p99 · 99.6% cache hit",
    timeAgo: "11m",
    branch: "release/v2.5.0",
    commitHash: "4b81e0",
    slaLabel: "Healthy · 100%",
    participants: [
      { name: "Vikas", initials: "VK", tint: "#2563eb", avatar: OWNER_AVATAR },
      { name: "Edge Pipeline", initials: "EP", tint: "#10b981" },
    ],
    messages: [
      {
        id: "m-2a",
        author: "Edge Pipeline",
        handle: "@edge-bot",
        initials: "EP",
        tint: "#10b981",
        timeAgo: "11m ago",
        body: "Canary rollout completed across Virginia, Frankfurt, Mumbai, and Tokyo edge PoPs. All 48 synthetic checks passed with zero 5xx responses and sub-30ms global median latency.",
        highlights: [
          { label: "Global p99", value: "29ms", tone: "emerald" },
          { label: "Cache hit", value: "99.6%", tone: "emerald" },
          { label: "Active PoPs", value: "38 nodes" },
        ],
      },
    ],
  },
  {
    id: "thr-tokens",
    code: "DS-109",
    stream: "engineering",
    streamDot: "#2563eb",
    status: "open",
    unread: true,
    sender: "Elena Rostova",
    senderInitials: "ER",
    senderTint: "#7c3aed",
    title: "Matte dark elevation audit",
    preview: "@vikas verified borderless 3-tone luminance across all blocks",
    timeAgo: "28m",
    branch: "design/matte-dark",
    commitHash: "7c03d9",
    slaLabel: "Needs review",
    participants: [
      { name: "Vikas", initials: "VK", tint: "#2563eb", avatar: OWNER_AVATAR },
      { name: "Elena Rostova", initials: "ER", tint: "#7c3aed" },
    ],
    messages: [
      {
        id: "m-3a",
        author: "Elena Rostova",
        handle: "@elena",
        initials: "ER",
        tint: "#7c3aed",
        timeAgo: "28m ago",
        body: "@vikas audited all dark-mode surfaces: recessed #0d0d10 rail paired with #16161b floating sheets and #1b1b21 soft-dock composers hits AAA readability with zero noisy borders.",
        highlights: [
          { label: "Base rail", value: "#0d0d10" },
          { label: "Main sheet", value: "#16161b" },
          { label: "Contrast", value: "AAA pass", tone: "emerald" },
        ],
      },
    ],
  },
  {
    id: "thr-billing",
    code: "INV-904",
    stream: "billing",
    streamDot: "#d97706",
    status: "open",
    unread: false,
    sender: "Stripe Ops",
    senderInitials: "SO",
    senderTint: "#d97706",
    title: "Studio License · Meridian Labs",
    preview: "$490 annual cleared · 12 seats & MCP token unlocked",
    timeAgo: "1h",
    branch: "billing/stripe",
    commitHash: "1e54a2",
    slaLabel: "Settled",
    participants: [
      { name: "Vikas", initials: "VK", tint: "#2563eb", avatar: OWNER_AVATAR },
      { name: "Stripe Ops", initials: "SO", tint: "#d97706" },
    ],
    messages: [
      {
        id: "m-4a",
        author: "Stripe Ops",
        handle: "@stripe",
        initials: "SO",
        tint: "#d97706",
        timeAgo: "1h ago",
        body: "Annual Studio Team subscription settled via Visa •••• 4242 with 3DS2 verification. Twelve engineering seats and scoped CLI/MCP access were provisioned immediately.",
        highlights: [
          { label: "Net settled", value: "+$490", tone: "emerald" },
          { label: "Seats", value: "12 active" },
          { label: "Verification", value: "3DS2 OK", tone: "emerald" },
        ],
      },
    ],
  },
];

export const SIMULATED_PINGS: Omit<InboxThread, "id">[] = [
  {
    code: "PR-849",
    stream: "engineering",
    streamDot: "#2563eb",
    status: "open",
    unread: true,
    sender: "Mira Chen",
    senderInitials: "MC",
    senderTint: "#2563eb",
    title: "CLI Registry v2 manifest check",
    preview: "@vikas all 34 registry schemas passed strict validation",
    timeAgo: "Now",
    branch: "feat/registry-v2",
    commitHash: "e41b09",
    slaLabel: "CI green",
    participants: [
      { name: "Vikas", initials: "VK", tint: "#2563eb", avatar: OWNER_AVATAR },
      { name: "Mira Chen", initials: "MC", tint: "#2563eb" },
    ],
    messages: [
      {
        id: "m-sim-1",
        author: "Mira Chen",
        handle: "@mira",
        initials: "MC",
        tint: "#2563eb",
        timeAgo: "Just now",
        body: "@vikas manifest build passed with zero warnings across all components, workflows, and blocks. Ready to publish @fade/inbox-workspace-block.",
        highlights: [
          { label: "Schemas", value: "34 / 34", tone: "emerald" },
          { label: "Bundle", value: "11.4 kB" },
          { label: "Status", value: "Ready", tone: "emerald" },
        ],
      },
    ],
  },
  {
    code: "DEP-254",
    stream: "deployments",
    streamDot: "#10b981",
    status: "open",
    unread: true,
    sender: "Edge Pipeline",
    senderInitials: "EP",
    senderTint: "#10b981",
    title: "Frankfurt KV cache warmed",
    preview: "TTFB dropped to 19ms across EU-West edge cluster",
    timeAgo: "Now",
    branch: "ops/fra1-kv",
    commitHash: "c82f11",
    slaLabel: "Nominal",
    participants: [
      { name: "Vikas", initials: "VK", tint: "#2563eb", avatar: OWNER_AVATAR },
      { name: "Edge Pipeline", initials: "EP", tint: "#10b981" },
    ],
    messages: [
      {
        id: "m-sim-2",
        author: "Edge Pipeline",
        handle: "@edge-bot",
        initials: "EP",
        tint: "#10b981",
        timeAgo: "Just now",
        body: "Replicated registry metadata digest to 14 EU-West peers in 140ms. Zero stale reads observed.",
        highlights: [
          { label: "EU-West TTFB", value: "19ms", tone: "emerald" },
          { label: "Hit ratio", value: "99.8%", tone: "emerald" },
          { label: "Retries", value: "0" },
        ],
      },
    ],
  },
];
