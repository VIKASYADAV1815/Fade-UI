"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { BrandMark } from "@/components/ui/BrandMark";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface EcosystemFlowerGridProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
}

type TileId =
  | "hub"
  | "claude"
  | "gemini"
  | "openai"
  | "cursor"
  | "vercel"
  | "supabase"
  | "stripe"
  | "github"
  | "react"
  | "tailwind"
  | "nextjs"
  | "figma";

interface TileSpec {
  id: TileId;
  name: string;
  isEdge?: boolean;
  isCenter?: boolean;
}

/**
 * Staggered 4-5-4 interlocking brick rows:
 * Each tile nestles tightly between 2 tiles above & below (non-parallel offset),
 * with outer side tiles softly feathered into the stage.
 */
const ROWS: TileSpec[][] = [
  [
    { id: "react", name: "React 19", isEdge: true },
    { id: "claude", name: "Claude" },
    { id: "gemini", name: "Gemini" },
    { id: "figma", name: "Figma", isEdge: true },
  ],
  [
    { id: "github", name: "GitHub", isEdge: true },
    { id: "vercel", name: "Vercel" },
    { id: "hub", name: "Fade UI", isCenter: true },
    { id: "supabase", name: "Supabase" },
    { id: "tailwind", name: "Tailwind v4", isEdge: true },
  ],
  [
    { id: "nextjs", name: "Next.js", isEdge: true },
    { id: "openai", name: "OpenAI" },
    { id: "stripe", name: "Stripe" },
    { id: "cursor", name: "Cursor", isEdge: true },
  ],
];

function EcosystemGlyph({ id }: { id: TileId }) {
  const uid = useId().replace(/:/g, "");

  switch (id) {
    case "hub":
      return <BrandMark className="size-5 text-foreground" />;
    case "claude":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden="true">
          <path
            d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"
            fill="#D97757"
          />
        </svg>
      );
    case "gemini": {
      const d =
        "M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z";
      return (
        <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden="true">
          <path d={d} fill="#3186FF" />
          <path d={d} fill={`url(#${uid}-g0)`} />
          <path d={d} fill={`url(#${uid}-g1)`} />
          <defs>
            <linearGradient id={`${uid}-g0`} x1="6" y1="15.5" x2="12" y2="11" gradientUnits="userSpaceOnUse">
              <stop stopColor="#08B962" />
              <stop offset="1" stopColor="#08B962" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${uid}-g1`} x1="8" y1="5" x2="12" y2="11" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F94543" />
              <stop offset="1" stopColor="#F94543" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      );
    }
    case "openai":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-5 text-foreground" aria-hidden="true">
          <path d="M22.282 9.821a5.985 5.985 0 00-.516-4.91 6.046 6.046 0 00-6.51-2.9A6.065 6.065 0 004.981 4.18a5.985 5.985 0 00-3.998 2.9 6.046 6.046 0 00.743 7.097 5.98 5.98 0 00.51 4.911 6.051 6.051 0 006.515 2.9A5.985 5.985 0 0013.26 24a6.056 6.056 0 005.772-4.206 5.99 5.99 0 003.997-2.9 6.056 6.056 0 00-.747-7.073zM13.26 22.43a4.476 4.476 0 01-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 00.392-.681v-6.737l2.02 1.168a.071.071 0 01.038.052v5.583a4.504 4.504 0 01-4.494 4.494zM3.6 18.304a4.47 4.47 0 01-.535-3.014l.142.085 4.783 2.759a.771.771 0 00.78 0l5.843-3.369v2.332a.08.08 0 01-.033.062L9.74 19.95a4.5 4.5 0 01-6.14-1.646zM2.34 7.896a4.485 4.485 0 012.366-1.973V11.6a.766.766 0 00.388.676l5.815 3.355-2.02 1.168a.076.076 0 01-.071 0l-4.83-2.786A4.504 4.504 0 012.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 01.071 0l4.83 2.791a4.494 4.494 0 01-.676 8.105v-5.678a.79.79 0 00-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 00-.785 0L9.409 9.23V6.897a.066.066 0 01.028-.061l4.83-2.787a4.5 4.5 0 016.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 01-.038-.057V6.075a4.5 4.5 0 017.375-3.453l-.142.08L8.704 5.46a.795.795 0 00-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
        </svg>
      );
    case "cursor":
      return (
        <svg fill="none" viewBox="0 0 512 512" className="size-5 rounded-[4.5px]" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-cur0`} x1="255.428" y1="256" x2="255.428" y2="423" gradientUnits="userSpaceOnUse">
              <stop offset=".16" stopColor="#fff" stopOpacity=".39" />
              <stop offset=".658" stopColor="#fff" stopOpacity=".8" />
            </linearGradient>
            <linearGradient id={`${uid}-cur1`} x1="404.419" y1="173.015" x2="257.482" y2="261.497" gradientUnits="userSpaceOnUse">
              <stop offset=".182" stopColor="#fff" stopOpacity=".31" />
              <stop offset=".715" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${uid}-cur2`} x1="255.428" y1="89" x2="112.292" y2="342.802" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fff" stopOpacity=".6" />
              <stop offset=".667" stopColor="#fff" stopOpacity=".22" />
            </linearGradient>
          </defs>
          <rect width="512" height="512" rx="122" fill="#000" />
          <path d="M255.428 423l148.991-83.5L255.428 256l-148.99 83.5 148.99 83.5z" fill={`url(#${uid}-cur0)`} />
          <path d="M404.419 339.5v-167L255.428 89v167l148.991 83.5z" fill={`url(#${uid}-cur1)`} />
          <path d="M255.428 89l-148.99 83.5v167l148.99-83.5V89z" fill={`url(#${uid}-cur2)`} />
          <path d="M404.419 172.5L255.428 423V256l148.991-83.5z" fill="#E4E4E4" />
          <path d="M404.419 172.5L255.428 256l-148.99-83.5h297.981z" fill="#fff" />
        </svg>
      );
    case "vercel":
      return (
        <svg viewBox="0 0 512 512" className="size-4 fill-foreground" aria-hidden="true">
          <path d="M255.998 48.152L496 463.848H16L255.998 48.152z" fillRule="nonzero" />
        </svg>
      );
    case "supabase":
      return (
        <svg viewBox="0 0 109 113" className="size-5" fill="none" aria-hidden="true">
          <path d="M63.7076 110.284C60.8481 113.885 55.0502 111.912 54.9813 107.314L53.9738 40.0627L99.1935 40.0627C107.384 40.0627 111.952 49.5228 106.859 55.9374L63.7076 110.284Z" fill={`url(#${uid}-sb0)`} />
          <path d="M63.7076 110.284C60.8481 113.885 55.0502 111.912 54.9813 107.314L53.9738 40.0627L99.1935 40.0627C107.384 40.0627 111.952 49.5228 106.859 55.9374L63.7076 110.284Z" fill={`url(#${uid}-sb1)`} fillOpacity="0.2" />
          <path d="M45.317 2.07103C48.1765 -1.53037 53.9745 0.442937 54.0434 5.041L54.4849 72.2922H9.83113C1.64038 72.2922 -2.92775 62.8321 2.1655 56.4175L45.317 2.07103Z" fill="#3ECF8E" />
          <defs>
            <linearGradient id={`${uid}-sb0`} x1="53.9738" y1="54.974" x2="94.1635" y2="71.8295" gradientUnits="userSpaceOnUse">
              <stop stopColor="#249361" />
              <stop offset="1" stopColor="#3ECF8E" />
            </linearGradient>
            <linearGradient id={`${uid}-sb1`} x1="36.1558" y1="30.578" x2="54.4844" y2="65.0806" gradientUnits="userSpaceOnUse">
              <stop />
              <stop offset="1" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      );
    case "stripe":
      return (
        <svg viewBox="0 0 512 512" fillRule="evenodd" clipRule="evenodd" className="size-4.5 rounded-[4.5px]" aria-hidden="true">
          <path d="M506 116v280c0 60.71-49.29 110-110 110H116C55.29 506 6 456.71 6 396V116C6 55.289 55.29 6 116 6h280c60.71 0 110 49.289 110 110z" fill="#635bff" />
          <path d="M237.458 204.11c0-10.998 9.198-15.228 24.435-15.228 21.848 0 49.446 6.486 71.293 18.048v-66.272c-23.86-9.307-47.433-12.973-71.293-12.973-58.358 0-97.167 29.893-97.167 79.81 0 77.834 109.24 65.426 109.24 98.985 0 12.973-11.499 17.202-27.597 17.202-23.86 0-54.334-9.587-78.48-22.56v67.119c26.734 11.28 53.757 16.074 78.48 16.074 59.796 0 100.905-29.047 100.905-79.526-.288-84.04-109.816-69.093-109.816-100.679z" fill="#fff" />
        </svg>
      );
    case "github":
      return (
        <svg viewBox="0 0 24 24" className="size-5 fill-foreground" aria-hidden="true">
          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.69 1.24 3.34.95.1-.74.4-1.24.73-1.53-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.98 10.98 0 015.76 0c2.19-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.68.8.56A11.51 11.51 0 0023.5 12C23.5 5.65 18.35.5 12 .5z" />
        </svg>
      );
    case "react":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="size-5 text-[#087EA4] dark:text-[#58C4DC]" aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="currentColor" strokeWidth="1.4" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="currentColor" strokeWidth="1.4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="currentColor" strokeWidth="1.4" transform="rotate(120 12 12)" />
        </svg>
      );
    case "tailwind":
      return (
        <svg viewBox="0 0 24 24" className="size-5 fill-[#38BDF8]" aria-hidden="true">
          <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.47 6 12 6zM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.47 12 7 12z" />
        </svg>
      );
    case "nextjs":
      return (
        <svg viewBox="0 0 24 24" className="size-5 fill-foreground" aria-hidden="true">
          <path d="M12 2a10 10 0 1010 10A10 10 0 0012 2zm3.8 14.8l-5.7-7.4v6.1H8.7V8h1.5l5.4 7V8h1.4v8.8z" />
        </svg>
      );
    case "figma":
      return (
        <svg viewBox="0 0 54 80" fill="none" className="h-4.5 w-auto" aria-hidden="true">
          <path d="M13.3333 80.0002C20.6933 80.0002 26.6667 74.0268 26.6667 66.6668V53.3335H13.3333C5.97333 53.3335 0 59.3068 0 66.6668C0 74.0268 5.97333 80.0002 13.3333 80.0002Z" fill="#0ACF83" />
          <path d="M0 39.9998C0 32.6398 5.97333 26.6665 13.3333 26.6665H26.6667V53.3332H13.3333C5.97333 53.3332 0 47.3598 0 39.9998Z" fill="#A259FF" />
          <path d="M0 13.3333C0 5.97333 5.97333 0 13.3333 0H26.6667V26.6667H13.3333C5.97333 26.6667 0 20.6933 0 13.3333Z" fill="#F24E1E" />
          <path d="M26.6667 0H40.0001C47.3601 0 53.3334 5.97333 53.3334 13.3333C53.3334 20.6933 47.3601 26.6667 40.0001 26.6667H26.6667V0Z" fill="#FF7262" />
          <path d="M53.3334 39.9998C53.3334 47.3598 47.3601 53.3332 40.0001 53.3332C32.6401 53.3332 26.6667 47.3598 26.6667 39.9998C26.6667 32.6398 32.6401 26.6665 40.0001 26.6665C47.3601 26.6665 53.3334 32.6398 53.3334 39.9998Z" fill="#1ABCFE" />
        </svg>
      );
  }
}

export default function EcosystemFlowerGrid({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: EcosystemFlowerGridProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";
  const [hoveredId, setHoveredId] = useState<TileId | null>(null);

  const flatTiles = ROWS.flat();
  const activeTile = flatTiles.find((t) => t.id === hoveredId);

  const handleHover = (id: TileId) => {
    if (!interactive || id === hoveredId) return;
    setHoveredId(id);
    if (soundEnabled) playSound("tick");
  };

  return (
    /* STAGGERED 4-5-4 INTERLOCKING ECOSYSTEM MATRIX WITH SIDE FEATHER FADE (ZERO BG DOTS) */
    <div
      onMouseLeave={() => setHoveredId(null)}
      className={cn(
        "relative mx-auto flex w-[348px] max-w-full flex-col items-center justify-center py-3 font-sans select-none",
        className
      )}
    >
      {/* TIGHT INTERLOCKING STAGGERED ROWS WITH LEFT/RIGHT + BOTTOM FEATHER FADE */}
      <div
        style={{
          maskImage:
            "linear-gradient(to bottom, #000 0%, #000 68%, rgba(0,0,0,0.18) 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, #000 0%, #000 68%, rgba(0,0,0,0.18) 100%)",
        }}
      >
        <div
          className="flex flex-col items-center gap-[5px] px-3 py-1.5"
          style={{
            maskImage:
              "linear-gradient(to right, transparent 0%, #000 18%, #000 82%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, #000 18%, #000 82%, transparent 100%)",
          }}
        >
          {ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="flex items-center justify-center gap-[5px]">
              {row.map((tile) => {
                const isHovered = hoveredId === tile.id;
                return (
                  <motion.button
                    key={tile.id}
                    type="button"
                    aria-label={tile.name}
                    onMouseEnter={() => handleHover(tile.id)}
                    onClick={() => handleHover(tile.id)}
                    animate={{
                      y: isHovered ? -2.5 : 0,
                      scale: isHovered ? 1.06 : 1,
                    }}
                    transition={{ type: "spring", stiffness: 440, damping: 28 }}
                    style={
                      tile.isCenter
                        ? {
                            boxShadow: `0 0 0 1px ${primaryColor}38, 0 10px 24px -10px ${primaryColor}45`,
                          }
                        : undefined
                    }
                    className={cn(
                      "grid size-[52px] shrink-0 place-items-center rounded-[12px] bg-white p-[3.5px] ring-1 ring-black/[0.065] transition-opacity duration-200 focus:outline-none dark:bg-[#141416] dark:ring-0",
                      interactive ? "cursor-pointer" : "cursor-default",
                      tile.isCenter
                        ? "shadow-[0_12px_26px_-10px_rgba(15,23,42,0.18)]"
                        : "shadow-[0_6px_16px_-8px_rgba(15,23,42,0.11)] dark:shadow-none",
                      tile.isEdge && !isHovered && "opacity-75"
                    )}
                  >
                    <span className="grid size-full place-items-center rounded-[8.5px] bg-[#f7f7f9] dark:bg-[#1b1b21]">
                      <EcosystemGlyph id={tile.id} />
                    </span>
                  </motion.button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* SUBTLE RECTANGULAR CAPTION CHIP WITH SHIMMER TEXT */}
      <div className="relative z-10 -mt-2 inline-flex items-center rounded-[7px] bg-white px-2.5 py-1 text-[10.5px] font-medium tracking-[-0.01em] shadow-[0_4px_14px_-6px_rgba(15,23,42,0.12),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-black/[0.06] dark:bg-[#141416] dark:shadow-none dark:ring-0">
        {activeTile ? (
          <span className="text-foreground">{activeTile.name}</span>
        ) : (
          <span className="text-shimmer" style={{ animationDuration: "2.8s" }}>
            Connects across your stack
          </span>
        )}
      </div>
    </div>
  );
}
