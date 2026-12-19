"use client";

import React, { useId } from "react";

export type ModelBrandId = "claude" | "gemini" | "openai" | "cursor" | "grok";

export interface SilkModelOption {
  value: string;
  brand: ModelBrandId;
  label: string;
  provider: string;
  capability: string;
  context: string;
  latency: string;
  accent: string;
  badge?: string;
}

export const DEFAULT_MODEL_OPTIONS: SilkModelOption[] = [
  {
    value: "claude-3-7-sonnet",
    brand: "claude",
    label: "Claude 3.7 Sonnet",
    provider: "Anthropic",
    capability: "Deep reasoning",
    context: "200k",
    latency: "180ms",
    accent: "#D97757",
    badge: "Best",
  },
  {
    value: "gemini-2-5-pro",
    brand: "gemini",
    label: "Gemini 2.5 Pro",
    provider: "Google",
    capability: "Multimodal",
    context: "1M",
    latency: "140ms",
    accent: "#3186FF",
  },
  {
    value: "gpt-4o",
    brand: "openai",
    label: "GPT-4o",
    provider: "OpenAI",
    capability: "General & vision",
    context: "128k",
    latency: "210ms",
    accent: "#10A37F",
  },
  {
    value: "cursor-fast",
    brand: "cursor",
    label: "Cursor Tab",
    provider: "Cursor",
    capability: "Instant edits",
    context: "64k",
    latency: "65ms",
    accent: "#71717a",
    badge: "Fast",
  },
  {
    value: "grok-3",
    brand: "grok",
    label: "Grok 3",
    provider: "xAI",
    capability: "Live search",
    context: "128k",
    latency: "160ms",
    accent: "#52525b",
  },
];

// Official crisp vector paths (24x24 viewBox except Cursor 512x512)
const CLAUDE_PATH =
  "M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z";

const GEMINI_PATH =
  "M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z";

const OPENAI_PATH =
  "M22.282 9.821a5.985 5.985 0 00-.516-4.91 6.046 6.046 0 00-6.51-2.9A6.065 6.065 0 004.981 4.18a5.985 5.985 0 00-3.998 2.9 6.046 6.046 0 00.743 7.097 5.98 5.98 0 00.51 4.911 6.051 6.051 0 006.515 2.9A5.985 5.985 0 0013.26 24a6.056 6.056 0 005.772-4.206 5.99 5.99 0 003.997-2.9 6.056 6.056 0 00-.747-7.073zM13.26 22.43a4.476 4.476 0 01-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 00.392-.681v-6.737l2.02 1.168a.071.071 0 01.038.052v5.583a4.504 4.504 0 01-4.494 4.494zM3.6 18.304a4.47 4.47 0 01-.535-3.014l.142.085 4.783 2.759a.771.771 0 00.78 0l5.843-3.369v2.332a.08.08 0 01-.033.062L9.74 19.95a4.5 4.5 0 01-6.14-1.646zM2.34 7.896a4.485 4.485 0 012.366-1.973V11.6a.766.766 0 00.388.676l5.815 3.355-2.02 1.168a.076.076 0 01-.071 0l-4.83-2.786A4.504 4.504 0 012.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 01.071 0l4.83 2.791a4.494 4.494 0 01-.676 8.105v-5.678a.79.79 0 00-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 00-.785 0L9.409 9.23V6.897a.066.066 0 01.028-.061l4.83-2.787a4.5 4.5 0 016.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 01-.038-.057V6.075a4.5 4.5 0 017.375-3.453l-.142.08L8.704 5.46a.795.795 0 00-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z";

const GROK_SLASH_PATH =
  "M18.9 3.6L5.1 20.4h2.5L21.4 3.6h-2.5z";
const GROK_RING_PATH =
  "M12 3.2A8.8 8.8 0 1 0 20.8 12h-2.2A6.6 6.6 0 1 1 12 5.4V3.2z";

// Cached Path2D instances for zero-allocation HiDPI canvas rendering
let cachedPaths: {
  claude: Path2D;
  gemini: Path2D;
  openai: Path2D;
  grokSlash: Path2D;
  grokRing: Path2D;
  cursorFace0: Path2D;
  cursorFace1: Path2D;
  cursorFace2: Path2D;
  cursorFace3: Path2D;
  cursorFace4: Path2D;
} | null = null;

function getPaths() {
  if (cachedPaths) return cachedPaths;
  cachedPaths = {
    claude: new Path2D(CLAUDE_PATH),
    gemini: new Path2D(GEMINI_PATH),
    openai: new Path2D(OPENAI_PATH),
    grokSlash: new Path2D(GROK_SLASH_PATH),
    grokRing: new Path2D(GROK_RING_PATH),
    cursorFace0: new Path2D(
      "M255.428 423l148.991-83.5L255.428 256l-148.99 83.5 148.99 83.5z"
    ),
    cursorFace1: new Path2D(
      "M404.419 339.5v-167L255.428 89v167l148.991 83.5z"
    ),
    cursorFace2: new Path2D(
      "M255.428 89l-148.99 83.5v167l148.99-83.5V89z"
    ),
    cursorFace3: new Path2D(
      "M404.419 172.5L255.428 423V256l148.991-83.5z"
    ),
    cursorFace4: new Path2D(
      "M404.419 172.5L255.428 256l-148.99-83.5h297.981z"
    ),
  };
  return cachedPaths;
}

/** Draws the razor-sharp official vector AI brand glyph onto the offscreen cloth texture */
export function drawModelBrandIcon(
  ctx: CanvasRenderingContext2D,
  brand: ModelBrandId,
  x: number,
  y: number,
  size: number,
  isDark: boolean
): void {
  const paths = getPaths();
  ctx.save();
  ctx.translate(x, y);

  if (brand === "claude") {
    const s = size / 24;
    ctx.scale(s, s);
    ctx.fillStyle = "#D97757";
    ctx.fill(paths.claude);
  } else if (brand === "gemini") {
    const s = size / 24;
    ctx.scale(s, s);
    ctx.fillStyle = "#3186FF";
    ctx.fill(paths.gemini);

    const g0 = ctx.createLinearGradient(7, 15.5, 11, 12);
    g0.addColorStop(0, "#08B962");
    g0.addColorStop(1, "rgba(8,185,98,0)");
    ctx.fillStyle = g0;
    ctx.fill(paths.gemini);

    const g1 = ctx.createLinearGradient(8, 5.5, 11.5, 11);
    g1.addColorStop(0, "#F94543");
    g1.addColorStop(1, "rgba(249,69,67,0)");
    ctx.fillStyle = g1;
    ctx.fill(paths.gemini);

    const g2 = ctx.createLinearGradient(3.5, 13.5, 17.5, 12);
    g2.addColorStop(0, "#FABC12");
    g2.addColorStop(0.46, "rgba(250,188,18,0)");
    ctx.fillStyle = g2;
    ctx.fill(paths.gemini);
  } else if (brand === "openai") {
    const s = size / 24;
    ctx.scale(s, s);
    ctx.fillStyle = isDark ? "#f4f4f6" : "#141416";
    ctx.fill(paths.openai);
  } else if (brand === "cursor") {
    const s = size / 512;
    ctx.scale(s, s);
    // Rounded dark cube container
    ctx.beginPath();
    ctx.roundRect(0, 0, 512, 512, 122);
    ctx.fillStyle = isDark ? "#0d0d10" : "#111114";
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.68)";
    ctx.fill(paths.cursorFace0);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fill(paths.cursorFace1);
    ctx.fillStyle = "rgba(255,255,255,0.42)";
    ctx.fill(paths.cursorFace2);
    ctx.fillStyle = "#E4E4E4";
    ctx.fill(paths.cursorFace3);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill(paths.cursorFace4);
  } else {
    const s = size / 24;
    ctx.scale(s, s);
    ctx.fillStyle = isDark ? "#e4e4e7" : "#18181b";
    ctx.fill(paths.grokRing);
    ctx.fill(paths.grokSlash);
  }

  ctx.restore();
}

/** React SVG brand icon for the sculpted trigger pill */
export function ModelBrandIcon({
  brand,
  className = "size-4",
}: {
  brand: ModelBrandId;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");

  if (brand === "claude") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d={CLAUDE_PATH} fill="#D97757" />
      </svg>
    );
  }

  if (brand === "gemini") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d={GEMINI_PATH} fill="#3186FF" />
        <path d={GEMINI_PATH} fill={`url(#${uid}-g0)`} />
        <path d={GEMINI_PATH} fill={`url(#${uid}-g1)`} />
        <path d={GEMINI_PATH} fill={`url(#${uid}-g2)`} />
        <defs>
          <linearGradient id={`${uid}-g0`} gradientUnits="userSpaceOnUse" x1="7" x2="11" y1="15.5" y2="12">
            <stop stopColor="#08B962" />
            <stop offset="1" stopColor="#08B962" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-g1`} gradientUnits="userSpaceOnUse" x1="8" x2="11.5" y1="5.5" y2="11">
            <stop stopColor="#F94543" />
            <stop offset="1" stopColor="#F94543" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-g2`} gradientUnits="userSpaceOnUse" x1="3.5" x2="17.5" y1="13.5" y2="12">
            <stop stopColor="#FABC12" />
            <stop offset="0.46" stopColor="#FABC12" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  if (brand === "openai") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={`${className} text-zinc-900 dark:text-zinc-100`}
        aria-hidden="true"
      >
        <path d={OPENAI_PATH} />
      </svg>
    );
  }

  if (brand === "cursor") {
    return (
      <svg
        fill="none"
        viewBox="0 0 512 512"
        className={`${className} rounded-[3.5px]`}
        aria-hidden="true"
      >
        <rect width="512" height="512" rx="122" fill="#111114" />
        <path
          d="M255.428 423l148.991-83.5L255.428 256l-148.99 83.5 148.99 83.5z"
          fill="rgba(255,255,255,0.68)"
        />
        <path
          d="M404.419 339.5v-167L255.428 89v167l148.991 83.5z"
          fill="rgba(255,255,255,0.22)"
        />
        <path
          d="M255.428 89l-148.99 83.5v167l148.99-83.5V89z"
          fill="rgba(255,255,255,0.42)"
        />
        <path
          d="M404.419 172.5L255.428 423V256l148.991-83.5z"
          fill="#E4E4E4"
        />
        <path
          d="M404.419 172.5L255.428 256l-148.99-83.5h297.981z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`${className} text-zinc-900 dark:text-zinc-100`}
      aria-hidden="true"
    >
      <path d={GROK_RING_PATH} />
      <path d={GROK_SLASH_PATH} />
    </svg>
  );
}
