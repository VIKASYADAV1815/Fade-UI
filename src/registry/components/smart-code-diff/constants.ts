import type { DiffFileSpec, MistMote } from "./types";

export const SILK_EASE = [0.25, 0.8, 0.25, 1] as const;

/** 52 ultra-fine microscopic mist motes for evaporating rejected/replaced diff hunks */
export const HUNK_MOTES: MistMote[] = Array.from({ length: 52 }, (_, i) => {
  const row = i % 4;
  const col = Math.floor(i / 4);
  const leftPct = Math.min(97, Math.max(3, Math.round(3 + (col / 12.5) * 94)));
  const topPct = row === 0 ? 18 : row === 1 ? 42 : row === 2 ? 66 : 86;
  const dx = (i % 2 === 0 ? 1 : -1) * (2 + ((i * 7) % 14));
  const dy = -(16 + ((i * 11) % 28));
  const size = i % 5 === 0 ? 1.35 : i % 2 === 0 ? 1.05 : 0.8;
  const delay = Number(((i % 10) * 0.018).toFixed(3));
  const duration = Number((0.76 + ((i * 5) % 7) * 0.045).toFixed(3));
  return { leftPct, topPct, dx, dy, size, delay, duration };
});

export const DIFF_FILES: DiffFileSpec[] = [
  {
    id: "file-tree.tsx",
    name: "file-tree.tsx",
    folder: "file-tree",
    stickyHeader: {
      oldNum: 406,
      newNum: 342,
      text: "export default function InteractiveFileTree({",
    },
    addedCount: 8,
    removedCount: 6,
    lines: [
      {
        id: "ft-1",
        oldNum: 409,
        newNum: 598,
        kind: "context",
        spans: [{ text: "      </div>", tone: "tag" }],
      },
      {
        id: "ft-2",
        oldNum: 410,
        newNum: 599,
        kind: "context",
        spans: [{ text: " " }],
      },
      {
        id: "ft-3",
        oldNum: 411,
        kind: "removed",
        spans: [
          { text: "      " },
          { text: "{/* Quiet Bottom Path Bar */}", tone: "comment", emphasis: true },
        ],
      },
      {
        id: "ft-4",
        oldNum: 412,
        kind: "removed",
        spans: [
          { text: "      <" },
          { text: "div", tone: "tag" },
          { text: " " },
          { text: "className", tone: "prop" },
          { text: "=" },
          {
            text: '"flex items-center justify-between gap-2 px-2.5 py-1.5"',
            tone: "string",
            emphasis: true,
          },
          { text: ">" },
        ],
      },
      {
        id: "ft-5",
        oldNum: 413,
        kind: "removed",
        spans: [
          { text: "        <" },
          { text: "span", tone: "tag" },
          { text: " " },
          { text: "className", tone: "prop" },
          { text: "=" },
          { text: '"truncate"', tone: "string" },
          { text: ">" },
        ],
      },
      {
        id: "ft-6",
        oldNum: 414,
        kind: "removed",
        spans: [
          { text: "          {" },
          { text: "copiedPath", tone: "plain", emphasis: true },
          { text: " ? " },
          { text: "`Copied ${copiedPath}`", tone: "string", emphasis: true },
          { text: " : activeEntry?.path}" },
        ],
      },
      {
        id: "ft-7",
        oldNum: 415,
        kind: "removed",
        spans: [{ text: "        </span>", tone: "tag" }],
      },
      {
        id: "ft-8",
        oldNum: 416,
        kind: "removed",
        spans: [
          { text: "        {activeEntry?.node.lines && " },
          { text: "!copiedPath", tone: "plain", emphasis: true },
          { text: " && <span>{activeEntry.node.lines} lines</span>}" },
        ],
      },
      {
        id: "ft-10",
        newNum: 600,
        kind: "added",
        spans: [
          { text: "      " },
          { text: "{/* Subtle Morphing Status Footer */}", tone: "comment", emphasis: true },
        ],
      },
      {
        id: "ft-11",
        newNum: 601,
        kind: "added",
        spans: [
          { text: "      <" },
          { text: "div", tone: "tag" },
          { text: " " },
          { text: "className", tone: "prop" },
          { text: "=" },
          {
            text: '"flex h-8 items-center justify-between gap-2 border-t px-3"',
            tone: "string",
            emphasis: true,
          },
          { text: ">" },
        ],
      },
      {
        id: "ft-12",
        newNum: 602,
        kind: "added",
        spans: [
          { text: "        <" },
          { text: "AnimatePresence", tone: "type", emphasis: true },
          { text: " " },
          { text: "mode", tone: "prop" },
          { text: "=" },
          { text: '"wait"', tone: "string" },
          { text: " " },
          { text: "initial", tone: "prop" },
          { text: "={false}>" },
        ],
      },
      {
        id: "ft-13",
        newNum: 603,
        kind: "added",
        spans: [
          { text: "          <" },
          { text: "motion.span", tone: "type", emphasis: true },
          { text: " " },
          { text: "key", tone: "prop" },
          { text: "={statusMsg ?? activeEntry?.path}" },
        ],
      },
      {
        id: "ft-14",
        newNum: 604,
        kind: "added",
        spans: [
          { text: "            " },
          { text: "initial", tone: "prop" },
          { text: "={{ opacity: 0, y: 3 }} " },
          { text: "animate", tone: "prop" },
          { text: "={{ opacity: 1, y: 0 }}" },
        ],
      },
      {
        id: "ft-15",
        newNum: 605,
        kind: "added",
        spans: [
          { text: "            " },
          { text: "transition", tone: "prop" },
          { text: "={{ duration: 0.18 }}>{" },
          { text: "statusMsg", tone: "plain", emphasis: true },
          { text: " ?? activeEntry?.path}</" },
          { text: "motion.span", tone: "type" },
          { text: ">" },
        ],
      },
      {
        id: "ft-16",
        newNum: 606,
        kind: "added",
        spans: [
          { text: "        </" },
          { text: "AnimatePresence", tone: "type", emphasis: true },
          { text: ">" },
        ],
      },
      {
        id: "ft-17",
        newNum: 607,
        kind: "added",
        spans: [
          { text: "        {activeEntry?.node.lines && " },
          { text: "!statusMsg", tone: "plain", emphasis: true },
          { text: " && <span>{activeEntry.node.lines} ln</span>}" },
        ],
      },
      {
        id: "ft-19",
        oldNum: 421,
        newNum: 617,
        kind: "context",
        spans: [{ text: "      </div>", tone: "tag" }],
      },
      {
        id: "ft-20",
        oldNum: 422,
        newNum: 618,
        kind: "context",
        spans: [{ text: "  );" }],
      },
    ],
    rawPatched: `      {/* Subtle Morphing Status Footer */}\n      <div className="flex h-8 items-center justify-between gap-2 border-t px-3">\n        <AnimatePresence mode="wait" initial={false}>\n          <motion.span key={statusMsg ?? activeEntry?.path} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}>\n            {statusMsg ?? activeEntry?.path}\n          </motion.span>\n        </AnimatePresence>\n        {activeEntry?.node.lines && !statusMsg && <span>{activeEntry.node.lines} ln</span>}\n      </div>`,
  },
  {
    id: "kv-edge.ts",
    name: "kv-edge.ts",
    folder: "cache",
    stickyHeader: {
      oldNum: 78,
      newNum: 78,
      text: "export async function writeEdgeSnapshot(key: string, payload: unknown) {",
    },
    addedCount: 4,
    removedCount: 3,
    lines: [
      {
        id: "kv-1",
        oldNum: 80,
        newNum: 80,
        kind: "context",
        spans: [
          { text: "  " },
          { text: "const", tone: "keyword" },
          { text: " serialized = JSON.stringify(payload);" },
        ],
      },
      {
        id: "kv-2",
        oldNum: 81,
        kind: "removed",
        spans: [
          { text: "  " },
          { text: "const", tone: "keyword" },
          { text: " ttl = " },
          { text: "Number(process.env.CACHE_WINDOW ?? 0)", tone: "plain", emphasis: true },
          { text: ";" },
        ],
      },
      {
        id: "kv-3",
        oldNum: 82,
        kind: "removed",
        spans: [
          { text: "  " },
          { text: "// Warning: 0 evicts edge entries immediately", tone: "comment", emphasis: true },
        ],
      },
      {
        id: "kv-4",
        oldNum: 83,
        kind: "removed",
        spans: [
          { text: "  " },
          { text: "return", tone: "keyword" },
          { text: " kv.put(key, serialized, { " },
          { text: "ttl", tone: "prop", emphasis: true },
          { text: " });" },
        ],
      },
      {
        id: "kv-5",
        newNum: 81,
        kind: "added",
        spans: [
          { text: "  " },
          { text: "const", tone: "keyword" },
          { text: " rawWindow = Number(process.env.CACHE_WINDOW);" },
        ],
      },
      {
        id: "kv-6",
        newNum: 82,
        kind: "added",
        spans: [
          { text: "  " },
          { text: "const", tone: "keyword" },
          { text: " safeTtl = " },
          { text: "Number.isFinite(rawWindow) && rawWindow > 0 ? rawWindow : 300", tone: "plain", emphasis: true },
          { text: ";" },
        ],
      },
      {
        id: "kv-7",
        newNum: 83,
        kind: "added",
        spans: [
          { text: "  " },
          { text: "// Clamp to 300s default to prevent cold edge hydration", tone: "comment", emphasis: true },
        ],
      },
      {
        id: "kv-8",
        newNum: 84,
        kind: "added",
        spans: [
          { text: "  " },
          { text: "return", tone: "keyword" },
          { text: " kv.put(key, serialized, { " },
          { text: "expirationTtl: safeTtl", tone: "prop", emphasis: true },
          { text: " });" },
        ],
      },
      {
        id: "kv-9",
        oldNum: 84,
        newNum: 85,
        kind: "context",
        spans: [{ text: "}" }],
      },
    ],
    rawPatched: `export async function writeEdgeSnapshot(key: string, payload: unknown) {\n  const serialized = JSON.stringify(payload);\n  const rawWindow = Number(process.env.CACHE_WINDOW);\n  const safeTtl = Number.isFinite(rawWindow) && rawWindow > 0 ? rawWindow : 300;\n  return kv.put(key, serialized, { expirationTtl: safeTtl });\n}`,
  },
];
