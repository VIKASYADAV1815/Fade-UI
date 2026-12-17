import type { ReviewBranch, ReviewerModelOption } from "./types";

export const REVIEWER_MODELS: ReviewerModelOption[] = [
  {
    id: "claude",
    label: "Opus",
    fullName: "Claude Opus",
    tagline: "Deep edge-case & Safari trace",
  },
  {
    id: "codex",
    label: "Codex",
    fullName: "OpenAI Codex",
    tagline: "Strict GLSL & static type checks",
  },
  {
    id: "gemini",
    label: "Gemini 2.5",
    fullName: "Gemini 2.5 Pro",
    tagline: "60fps paint & full-repo audit",
  },
];

export const REVIEW_BRANCHES: ReviewBranch[] = [
  {
    id: "fade-vh",
    branchName: "fix/fade-dispersion-vh",
    meta: "New review · 1m ago",
    addedCount: 11,
    removedCount: 4,
    statusDot: "rose",
    userPrompt: "Review fade-dispersion.ts for the mobile Safari downward particle offset.",
    thinkingSummary:
      "Inspecting DispersionStage.ensureCanvas in src/lib/fade-dispersion.ts. CSS height: 100vh stretches past window.innerHeight on mobile address bars.",
    grepQuery: "100vh",
    grepMatches: 2,
    readLines: 184,
    filePath: "src/lib/fade-dispersion.ts",
    shortFile: "fade-dispersion.ts",
    analysisText:
      "On mobile browsers, CSS 100vh exceeds window.innerHeight while the canvas buffer uses innerHeight, stretching particles downward below the text. Syncing explicit pixel dimensions and capping mobile DPR at 1.5 fixes alignment and 60fps smoothness.",
    diffRows: [
      { oldNo: 361, newNo: 361, kind: "ctx", code: 'c.style.position = "fixed";' },
      { oldNo: 362, newNo: 362, kind: "ctx", code: 'c.style.left = "0px"; c.style.top = "0px";' },
      { oldNo: 363, kind: "del", code: 'c.style.width = "100vw";' },
      { oldNo: 364, kind: "del", code: 'c.style.height = "100vh";' },
      { newNo: 363, kind: "add", code: "const maxDpr = vw < 768 ? 1.5 : 2;" },
      { newNo: 364, kind: "add", code: "c.style.width = `${vw}px`; c.style.height = `${vh}px`;" },
      { oldNo: 365, newNo: 365, kind: "ctx", code: "ctx.setTransform(dpr, 0, 0, dpr, 0, 0);" },
    ],
    terminalLines: [
      "$ npm run registry:build",
      "✓ Registry built: 39 free, 51 pro",
      "$ tsc --noEmit --pretty false",
      "✓ src/lib/fade-dispersion.ts · 0 errors",
      "✓ Mobile Safari 1:1 viewport alignment OK",
    ],
    prNumber: "PR #184",
  },
  {
    id: "orb-glsl",
    branchName: "fix/orb-shader-clamp",
    meta: "PR #182 open · 4m ago",
    addedCount: 8,
    removedCount: 5,
    statusDot: "amber",
    userPrompt: "Audit orb-shader.ts for WebGL ES 1.0 smoothstep edge clipping.",
    thinkingSummary:
      "Checking smoothstep(edge0, edge1, x) calls in src/registry/ai/ai-voice-orb/orb-shader.ts. Inverted edges cause undefined GPU output on Windows ANGLE.",
    grepQuery: "smoothstep(",
    grepMatches: 6,
    readLines: 196,
    filePath: "src/registry/ai/ai-voice-orb/orb-shader.ts",
    shortFile: "orb-shader.ts",
    analysisText:
      "Calling smoothstep with edge0 > edge1 is undefined in WebGL ES 1.0 and can clip the outer aura into a square box. Flipping to 1.0 - smoothstep(lo, hi, dist) guarantees a clean feathered gradient perimeter.",
    diffRows: [
      { oldNo: 68, newNo: 68, kind: "ctx", code: "float radius = 0.72 + 0.010 * u_active;" },
      { oldNo: 69, kind: "del", code: "float mask = smoothstep(radius + aa, radius - aa, dist);" },
      { oldNo: 70, kind: "del", code: "float edgeGuard = smoothstep(0.97, radius + 0.01, dist);" },
      { newNo: 69, kind: "add", code: "float mask = 1.0 - smoothstep(radius - 0.052, radius + 0.032, dist);" },
      { newNo: 70, kind: "add", code: "float edgeGuard = 1.0 - smoothstep(radius + 0.01, 0.96, dist);" },
      { oldNo: 71, newNo: 71, kind: "ctx", code: "float finalAlpha = clamp(max(mask, aura), 0.0, 1.0);" },
    ],
    terminalLines: [
      "$ npm run registry:build",
      "✓ Bundled @fade/ai-voice-orb (orb-shader.ts)",
      "✓ GLSL ES 1.00 edge0 < edge1 verified",
      "✓ Zero canvas box clipping at r >= 0.96",
    ],
    prNumber: "PR #182",
  },
  {
    id: "bayer-aura",
    branchName: "feat/bayer-dither-aura",
    meta: "Ready · 9m ago",
    addedCount: 16,
    removedCount: 2,
    statusDot: "blue",
    userPrompt: "Verify DitherTopAura canvas teardown and 1.1px Bayer threshold loop.",
    thinkingSummary:
      "Reviewing requestAnimationFrame lifecycle in src/components/ui/DitherTopAura.tsx. Ensuring canvas clears cleanly on unmount and stamp === 0 stays silent.",
    grepQuery: "BAYER_4X4",
    grepMatches: 3,
    readLines: 201,
    filePath: "src/components/ui/DitherTopAura.tsx",
    shortFile: "DitherTopAura.tsx",
    analysisText:
      "DitherTopAura stays 100% transparent at stamp === 0 and cancels its animation frame on unmount. Added ctx.clearRect in cleanup so rapid tab switches leave zero ghost pixels.",
    diffRows: [
      { oldNo: 185, newNo: 185, kind: "ctx", code: "rafId = window.requestAnimationFrame(renderFrame);" },
      { oldNo: 186, newNo: 186, kind: "ctx", code: "return () => {" },
      { oldNo: 187, newNo: 187, kind: "ctx", code: "  window.cancelAnimationFrame(rafId);" },
      { newNo: 188, kind: "add", code: "  ctx.clearRect(0, 0, w, h);" },
      { oldNo: 188, newNo: 189, kind: "ctx", code: "};" },
    ],
    terminalLines: [
      "$ tsc --noEmit --pretty false",
      "✓ src/components/ui/DitherTopAura.tsx · 0 errors",
      "✓ Zero idle RAF ticks at stamp === 0",
      "✓ Clean unmount teardown verified",
    ],
    prNumber: "PR #179",
  },
];
