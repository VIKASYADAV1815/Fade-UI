import type { ResearchTopic } from "./types";

export const RESEARCH_TOPICS: ResearchTopic[] = [
  {
    id: "fade-install",
    shortLabel: "Fade UI setup",
    query: "How does Fade UI install components into a Next.js app?",
    durationSec: 1.8,
    totalSources: 12,
    scanStages: [
      "Searching Fade UI docs & GitHub...",
      "Reading CLI & Tailwind v4 guides...",
      "Writing a simple summary...",
    ],
    sources: [
      {
        id: "f-gh",
        index: 1,
        brand: "github",
        name: "GitHub",
        domain: "github.com/fade-ui",
        title: "Fade UI Registry CLI — Copy & Own Source",
        snippet: "Run a single npx shadcn command to drop clean TypeScript files right into your codebase.",
      },
      {
        id: "f-yt",
        index: 2,
        brand: "youtube",
        name: "YouTube",
        domain: "youtube.com",
        title: "5-Minute Walkthrough: Installing Fade UI in Next.js",
        snippet: "Zero heavy runtime packages — every animation, sound, and theme token stays editable.",
      },
      {
        id: "f-mdn",
        index: 3,
        brand: "mdn",
        name: "MDN Docs",
        domain: "developer.mozilla.org",
        title: "Web Audio & Canvas 2D Browser Support",
        snippet: "Built-in micro-acoustics and pixel-fade effects work natively across modern browsers.",
      },
    ],
    briefSegments: [
      {
        tokens: [
          { text: "Fade UI installs directly via " },
          { text: "one CLI command", highlight: "blue" },
          { text: ", dropping clean React & Tailwind files straight into your project with " },
          { text: "zero lock-in", highlight: "emerald" },
          { text: "." },
        ],
        citationIndex: 1,
      },
      {
        tokens: [
          { text: "Every component ships with built-in " },
          { text: "spring physics", highlight: "violet" },
          { text: " and optional subtle sound effects that you can tweak anytime." },
        ],
        citationIndex: 2,
      },
      {
        tokens: [
          { text: "Everything runs on native browser APIs, keeping your bundle " },
          { text: "fast & lightweight", highlight: "amber" },
          { text: "." },
        ],
        citationIndex: 3,
      },
    ],
    stats: [
      { label: "Install time", value: "~8 sec", tone: "blue" },
      { label: "Components", value: "90+ ready", tone: "emerald" },
      { label: "Lock-in", value: "Zero", tone: "violet" },
    ],
    followUps: [
      {
        label: "Explain simpler",
        answer: [
          { text: "Think of it like copying a finished component straight into your folder — " },
          { text: "one command", highlight: "blue" },
          { text: " sets up the code, animations, and styles automatically." },
        ],
      },
      {
        label: "Does it work with dark mode?",
        answer: [
          { text: "Yes — every component adapts smoothly to " },
          { text: "Light & Dark mode", highlight: "emerald" },
          { text: " out of the box using matte tonal elevation." },
        ],
      },
    ],
  },
  {
    id: "best-laptop",
    shortLabel: "Best dev laptop",
    query: "What is the best laptop for coding & UI design right now?",
    durationSec: 2.1,
    totalSources: 16,
    scanStages: [
      "Scanning YouTube & Reddit reviews...",
      "Comparing battery, thermals & displays...",
      "Summarizing top picks...",
    ],
    sources: [
      {
        id: "l-yt",
        index: 1,
        brand: "youtube",
        name: "YouTube",
        domain: "youtube.com",
        title: "M4 MacBook Pro vs ThinkPad X1 — Real Dev Benchmarks",
        snippet: "14-inch M4 Pro stays whisper-quiet during Next.js builds with 17+ hours of battery.",
      },
      {
        id: "l-rd",
        index: 2,
        brand: "reddit",
        name: "Reddit",
        domain: "reddit.com/r/webdev",
        title: "2026 Developer Laptop Megathread (420 replies)",
        snippet: "24GB–36GB RAM is the sweet spot for running Docker, Figma, and local dev servers together.",
      },
      {
        id: "l-wk",
        index: 3,
        brand: "wikipedia",
        name: "Wikipedia",
        domain: "en.wikipedia.org",
        title: "Mini-LED vs OLED Laptop Displays for Design",
        snippet: "120Hz P3 displays offer crisp subpixel text rendering and accurate color grading.",
      },
    ],
    briefSegments: [
      {
        tokens: [
          { text: "For most designers and developers, the " },
          { text: "14-inch MacBook Pro (M4 Pro)", highlight: "blue" },
          { text: " leads with silent thermals and " },
          { text: "17+ hours of battery", highlight: "emerald" },
          { text: "." },
        ],
        citationIndex: 1,
      },
      {
        tokens: [
          { text: "Aim for at least " },
          { text: "24GB unified memory", highlight: "amber" },
          { text: " if you keep Figma, Chrome, and Next.js running side by side." },
        ],
        citationIndex: 2,
      },
      {
        tokens: [
          { text: "On Windows/Linux, the " },
          { text: "ThinkPad X1 Carbon", highlight: "violet" },
          { text: " remains the top lightweight pick with a great keyboard." },
        ],
        citationIndex: 3,
      },
    ],
    stats: [
      { label: "Top pick", value: "MBP 14\" M4", tone: "blue" },
      { label: "Sweet-spot RAM", value: "24–36 GB", tone: "amber" },
      { label: "Battery", value: "17+ hrs", tone: "emerald" },
    ],
    followUps: [
      {
        label: "Best budget option?",
        answer: [
          { text: "The " },
          { text: "MacBook Air M4 (16–24GB)", highlight: "emerald" },
          { text: " handles React, Tailwind, and Figma effortlessly at nearly half the price." },
        ],
      },
      {
        label: "14-inch vs 16-inch?",
        answer: [
          { text: "Pick " },
          { text: "14-inch", highlight: "blue" },
          { text: " if you travel or dock to an external monitor; pick " },
          { text: "16-inch", highlight: "violet" },
          { text: " if you work mostly on the laptop screen." },
        ],
      },
    ],
  },
  {
    id: "micro-motion",
    shortLabel: "Why motion feels fast",
    query: "Why do apps with subtle animations actually feel faster?",
    durationSec: 1.6,
    totalSources: 10,
    scanStages: [
      "Searching UX research & Chrome articles...",
      "Reading perceived performance studies...",
      "Writing a concise takeaway...",
    ],
    sources: [
      {
        id: "m-cr",
        index: 1,
        brand: "chromium",
        name: "Web.dev",
        domain: "web.dev",
        title: "Perceived Performance & 150ms Response Budgets",
        snippet: "Instant visual feedback within 100ms makes interfaces feel direct and effortless.",
      },
      {
        id: "m-wk",
        index: 2,
        brand: "wikipedia",
        name: "Wikipedia",
        domain: "en.wikipedia.org",
        title: "Doherty Threshold in Human-Computer Interaction",
        snippet: "Keeping feedback under 400ms keeps users in flow and reduces perceived waiting time.",
      },
      {
        id: "m-yt",
        index: 3,
        brand: "youtube",
        name: "YouTube",
        domain: "youtube.com",
        title: "Spring Physics vs Linear Easing in Modern UI",
        snippet: "Interruptible springs match real-world momentum so taps never feel stiff or delayed.",
      },
    ],
    briefSegments: [
      {
        tokens: [
          { text: "When a button responds within " },
          { text: "100–150ms", highlight: "emerald" },
          { text: ", your brain perceives the app as instant — even while data loads in the background." },
        ],
        citationIndex: 1,
      },
      {
        tokens: [
          { text: "Smooth transitions guide your eye between states, avoiding the " },
          { text: "jarring snap", highlight: "rose" },
          { text: " of sudden layout jumps." },
        ],
        citationIndex: 2,
      },
      {
        tokens: [
          { text: "Using " },
          { text: "interruptible springs", highlight: "violet" },
          { text: " instead of stiff timers makes every tap feel natural and responsive." },
        ],
        citationIndex: 3,
      },
    ],
    stats: [
      { label: "Ideal response", value: "< 150ms", tone: "emerald" },
      { label: "Sweet duration", value: "180–260ms", tone: "blue" },
      { label: "Best curve", value: "Spring", tone: "violet" },
    ],
    followUps: [
      {
        label: "When is animation too much?",
        answer: [
          { text: "Anything slower than " },
          { text: "350ms", highlight: "rose" },
          { text: " or blocking user clicks starts feeling sluggish — keep motion fast and interruptible." },
        ],
      },
      {
        label: "What about sound?",
        answer: [
          { text: "Quiet, " },
          { text: "sub-20ms tactile ticks", highlight: "amber" },
          { text: " reinforce physical switches without ever feeling noisy." },
        ],
      },
    ],
  },
];
