import type { GroundedSentence, GroundingModelId, GroundingModelOption } from "./types";

export const GROUNDING_MODELS: GroundingModelOption[] = [
  { id: "gpt", label: "GPT 5.2", tagline: "Balanced web & doc synthesis" },
  { id: "claude", label: "Claude 3.7", tagline: "Precise long-form citations" },
  { id: "gemini", label: "Gemini 2.5", tagline: "Fast multimodal grounding" },
];

export const GROUNDED_PASSAGES: Record<GroundingModelId, GroundedSentence[]> = {
  gpt: [
    {
      id: "s1",
      before:
        "Modern product teams are rapidly shifting away from black-box UI packages toward copy-and-own component registries",
      citation: {
        id: "c-web",
        kind: "web",
        count: 2,
        excerpts: [
          {
            id: "ex-1",
            title: "Frontend Architecture Report",
            quoteBefore: "“",
            matchedPhrase: "Copy-and-own registries are rapidly reshaping how software teams ship interfaces.",
            quoteAfter:
              " Instead of fighting opaque package overrides, engineers bring clean, editable components directly into their codebase...”",
            locationLabel: "Page 14",
            confidence: 98,
            domain: "fadeui.com/report",
          },
          {
            id: "ex-2",
            title: "State of Design Systems 2026",
            quoteBefore: "“Teams adopting local registry primitives report ",
            matchedPhrase: "3x faster design polish cycles",
            quoteAfter:
              " because motion curves, sound cues, and dark-mode tokens live right alongside product code.”",
            locationLabel: "Page 29",
            confidence: 96,
            domain: "designsystems.dev",
          },
        ],
      },
      after: "across SaaS platforms.",
    },
    {
      id: "s2",
      before:
        "Engineers increasingly integrate tactile spring physics, subtle micro-acoustics, and matte dark surfaces directly into their apps instead of relying on rigid templates.",
      after: "",
    },
    {
      id: "s3",
      before: "This shift creates unmistakable product character",
      citation: {
        id: "c-yt",
        kind: "youtube",
        excerpts: [
          {
            id: "ex-yt-1",
            title: "Designing Tactile Web Interfaces",
            quoteBefore: "“",
            matchedPhrase: "Subtle 180ms spring transitions and quiet tonal elevation",
            quoteAfter:
              " make web apps feel noticeably faster and more intentional without adding visual clutter.”",
            locationLabel: "04:18",
            confidence: 95,
            domain: "youtube.com",
          },
        ],
      },
      after:
        "across onboarding, AI flows, and billing while keeping 100% ownership of the code.",
    },
  ],
  claude: [
    {
      id: "s1",
      before:
        "High-craft engineering teams prefer owning component source directly rather than locking their UI behind versioned npm wrappers",
      citation: {
        id: "c-web",
        kind: "web",
        count: 2,
        excerpts: [
          {
            id: "ex-c1",
            title: "Frontend Architecture Report",
            quoteBefore: "“When every component lives inside your repository as plain TypeScript, ",
            matchedPhrase: "iterating on spacing and dark surfaces takes minutes",
            quoteAfter: " instead of maintaining upstream package forks.”",
            locationLabel: "Page 14",
            confidence: 99,
            domain: "fadeui.com/report",
          },
          {
            id: "ex-c2",
            title: "Fade UI Craft Principles",
            quoteBefore: "“",
            matchedPhrase: "Quiet matte elevation and calibrated spring motion",
            quoteAfter:
              " let the user's content lead while every tap responds with physical clarity.”",
            locationLabel: "Page 6",
            confidence: 97,
            domain: "fadeui.com/docs",
          },
        ],
      },
      after: "in production apps.",
    },
    {
      id: "s2",
      before:
        "By combining borderless dark elevation with interruptible motion primitives, interfaces stay calm even during dense AI streaming.",
      after: "",
    },
    {
      id: "s3",
      before: "Teams ship cohesive AI workspaces",
      citation: {
        id: "c-yt",
        kind: "youtube",
        excerpts: [
          {
            id: "ex-c3",
            title: "Building Calm AI Interfaces",
            quoteBefore: "“",
            matchedPhrase: "Grounded inline citations with instant excerpt previews",
            quoteAfter:
              " build immediate user trust without forcing people to leave the page.”",
            locationLabel: "07:42",
            confidence: 96,
            domain: "youtube.com",
          },
        ],
      },
      after: "without sacrificing bundle speed or visual restraint.",
    },
  ],
  gemini: [
    {
      id: "s1",
      before:
        "Lightweight UI registries are replacing monolithic component kits by delivering tree-shaken, Tailwind v4-native primitives",
      citation: {
        id: "c-web",
        kind: "web",
        count: 2,
        excerpts: [
          {
            id: "ex-g1",
            title: "Web Performance Benchmark",
            quoteBefore: "“Inlining only the exact interactive primitives a screen uses ",
            matchedPhrase: "trims client JavaScript by up to 62%",
            quoteAfter: " while preserving 60fps spring animations.”",
            locationLabel: "Page 11",
            confidence: 98,
            domain: "web.dev/benchmarks",
          },
          {
            id: "ex-g2",
            title: "Fade UI Registry Spec",
            quoteBefore: "“Every registry item installs cleanly via CLI with ",
            matchedPhrase: "zero runtime CSS-in-JS overhead",
            quoteAfter: " and full TypeScript definitions.”",
            locationLabel: "Page 4",
            confidence: 99,
            domain: "fadeui.com/cli",
          },
        ],
      },
      after: "straight into Next.js.",
    },
    {
      id: "s2",
      before:
        "This lets teams pair GPU-composited transitions with native Web Audio micro-feedback while keeping Lighthouse scores high.",
      after: "",
    },
    {
      id: "s3",
      before: "The result is an interface that feels instant",
      citation: {
        id: "c-yt",
        kind: "youtube",
        excerpts: [
          {
            id: "ex-g3",
            title: "60fps Motion on Mobile Web",
            quoteBefore: "“Sticking to transform and opacity with calibrated springs ",
            matchedPhrase: "keeps frame times under 16ms",
            quoteAfter: " across both desktop and mobile Safari.”",
            locationLabel: "03:05",
            confidence: 97,
            domain: "youtube.com",
          },
        ],
      },
      after: "from the first click to complex multi-step AI flows.",
    },
  ],
};
