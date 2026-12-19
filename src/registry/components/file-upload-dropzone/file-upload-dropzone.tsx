"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileArchive,
  FileText,
  Film,
  Image as ImageIcon,
  Pause,
  Play,
  Plus,
  X,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { cn } from "@/lib/utils";
import {
  playFileDrop,
  playFileRemove,
  playQueueTap,
  playUploadComplete,
} from "./audio";

export interface FileUploadDropzoneProps {
  className?: string;
  /** Accent color for active upload liquid fill & focus highlight */
  accent?: string;
  /** Enables tactile folder & upload Web Audio SFX */
  soundEnabled?: boolean;
  /** Enables HiDPI Fade pixel dispersion when removing files */
  fadeEnabled?: boolean;
  /** Compact mode for catalog previews */
  compact?: boolean;
  /** Fired when native files are dropped or picked */
  onFilesAdded?: (files: File[]) => void;
}

type FileKind = "pdf" | "image" | "video" | "archive" | "doc";
type UploadStatus = "uploading" | "paused" | "complete";

interface FolderAsset {
  id: string;
  name: string;
  sizeBytes: number;
  kind: FileKind;
  progress: number;
  status: UploadStatus;
  previewUrl?: string;
}

const SAMPLE_POOL: {
  name: string;
  sizeBytes: number;
  kind: FileKind;
  previewUrl?: string;
}[] = [
  { name: "Lookbook.mp4", sizeBytes: 14_200_000, kind: "video" },
  { name: "Brand-Deck.pdf", sizeBytes: 5_400_000, kind: "pdf" },
  {
    name: "Portrait-02.webp",
    sizeBytes: 3_800_000,
    kind: "image",
    previewUrl: "/testimonials/vikas.webp",
  },
  { name: "Assets.zip", sizeBytes: 9_600_000, kind: "archive" },
];

const INITIAL_ASSETS: FolderAsset[] = [
  {
    id: "asset-pdf",
    name: "Editorial.pdf",
    sizeBytes: 3_420_000,
    kind: "pdf",
    progress: 100,
    status: "complete",
  },
  {
    id: "asset-photo",
    name: "Portrait.webp",
    sizeBytes: 4_180_000,
    kind: "image",
    progress: 100,
    status: "complete",
    previewUrl: "/images/vikas-portrait.webp",
  },
  {
    id: "asset-video",
    name: "Launch-Cut.mp4",
    sizeBytes: 8_640_000,
    kind: "video",
    progress: 100,
    status: "complete",
  },
  {
    id: "asset-studio",
    name: "Studio-02.webp",
    sizeBytes: 3_150_000,
    kind: "image",
    progress: 100,
    status: "complete",
    previewUrl: "/testimonials/vikas.webp",
  },
  {
    id: "asset-zip",
    name: "Press-Kit.zip",
    sizeBytes: 9_400_000,
    kind: "archive",
    progress: 100,
    status: "complete",
  },
];

// Precision 256x152 S-curve front frosted acrylic sleeve (masked backdrop-blur = zero rectangle bleed)
const FRONT_FLAP_SVG_PATH =
  "M 0,20 C 0,9 9,0 20,0 L 86,0 C 99,0 107,6 115,15 C 123,23 131,28 144,28 L 236,28 C 247,28 256,37 256,48 L 256,132 C 256,143 247,152 236,152 L 20,152 C 9,152 0,143 0,132 Z";

const FRONT_RIM_SVG_PATH =
  "M 0.8,20 C 0.8,9.4 9.4,0.8 20,0.8 L 86,0.8 C 98.6,0.8 106.4,6.5 114.3,15.3 C 122.4,23.5 130.6,28.8 144,28.8 L 236,28.8 C 246.6,28.8 255.2,37.4 255.2,48 L 255.2,132 C 255.2,142.6 246.6,151.2 236,151.2 L 20,151.2 C 9.4,151.2 0.8,142.6 0.8,132 Z";

const FRONT_MASK_URI = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 256 152'><path d='${FRONT_FLAP_SVG_PATH}' fill='black'/></svg>`
)}")`;

// Clean matte neutral rear folder silhouette (NO image plastered on the folder backplate!)
const BACK_FLAP_SVG_PATH =
  "M 0,40 C 0,29 9,20 20,20 L 118,20 C 131,20 139,15 147,7 C 155,1 163,0 176,0 L 236,0 C 247,0 256,9 256,20 L 256,166 C 256,177 247,186 236,186 L 20,186 C 9,186 0,177 0,166 Z";

function detectKind(name: string, mime?: string): FileKind {
  const lower = name.toLowerCase();
  if (mime?.startsWith("image/") || /\.(png|jpe?g|webp|gif|avif|svg)$/.test(lower)) {
    return "image";
  }
  if (mime?.startsWith("video/") || /\.(mp4|mov|webm|mkv)$/.test(lower)) {
    return "video";
  }
  if (lower.endsWith(".pdf") || mime === "application/pdf") return "pdf";
  if (/\.(zip|tar|gz|rar|7z)$/.test(lower)) return "archive";
  return "doc";
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function kindColor(kind: FileKind): string {
  if (kind === "pdf") return "#e11d48";
  if (kind === "image") return "#2563eb";
  if (kind === "video") return "#d97706";
  if (kind === "archive") return "#7c3aed";
  return "#64748b";
}

function kindTag(kind: FileKind): string {
  if (kind === "pdf") return "PDF";
  if (kind === "image") return "IMG";
  if (kind === "video") return "MP4";
  if (kind === "archive") return "ZIP";
  return "DOC";
}

export default function FileUploadDropzone({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  fadeEnabled = true,
  compact = false,
  onFilesAdded,
}: FileUploadDropzoneProps) {
  const uid = useId().replace(/:/g, "");

  const [items, setItems] = useState<FolderAsset[]>(INITIAL_ASSETS);
  const [fannedOpen, setFannedOpen] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [catchPulse, setCatchPulse] = useState(0);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const sampleIdxRef = useRef(0);
  const soundRef = useRef(soundEnabled);
  const fadeRef = useRef(fadeEnabled);
  const objectUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    fadeRef.current = fadeEnabled;
  }, [fadeEnabled]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  // Smoothly settle back into folder on Escape OR clicking/tapping anywhere outside!
  useEffect(() => {
    if (!fannedOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFannedOpen(false);
        setFocusedId(null);
        if (soundRef.current) playQueueTap(540);
      }
    };
    const onPointerDownOutside = (e: PointerEvent) => {
      const root = rootRef.current;
      if (root && !root.contains(e.target as Node)) {
        setFannedOpen(false);
        setFocusedId(null);
        if (soundRef.current) playQueueTap(540);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDownOutside);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDownOutside);
    };
  }, [fannedOpen]);

  // 60fps smooth liquid upload progression directly inside popped-out asset cards
  useEffect(() => {
    const hasUploading = items.some((it) => it.status === "uploading");
    if (!hasUploading) return;

    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      let finishedNow = false;
      setItems((prev) =>
        prev.map((it) => {
          if (it.status !== "uploading") return it;
          const sizeScale = Math.max(
            0.55,
            Math.min(1.4, 5_000_000 / Math.max(1_000_000, it.sizeBytes))
          );
          const speed = (24 + Math.sin(it.progress * 0.14) * 5) * sizeScale;
          const next = Math.min(100, it.progress + dt * speed);
          if (next >= 100) {
            finishedNow = true;
            return { ...it, progress: 100, status: "complete" };
          }
          return { ...it, progress: next };
        })
      );

      if (finishedNow && soundRef.current) playUploadComplete();
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [items]);

  const enqueueRealFiles = useCallback(
    (fileList: FileList | File[]) => {
      const arr = Array.from(fileList);
      if (arr.length === 0) return;

      const added: FolderAsset[] = arr.slice(0, 4).map((file, i) => {
        const kind = detectKind(file.name, file.type);
        let previewUrl: string | undefined;
        if (kind === "image") {
          previewUrl = URL.createObjectURL(file);
          objectUrlsRef.current.push(previewUrl);
        }
        return {
          id: `file-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          sizeBytes: Math.max(12_000, file.size),
          kind,
          progress: 4,
          status: "uploading",
          previewUrl,
        };
      });

      setCatchPulse((p) => p + 1);
      setItems((prev) => [...prev, ...added].slice(-7));
      if (!compact) setFannedOpen(true);
      if (soundRef.current) playFileDrop();
      onFilesAdded?.(arr);
    },
    [compact, onFilesAdded]
  );

  const enqueueSampleFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    const sample = SAMPLE_POOL[sampleIdxRef.current % SAMPLE_POOL.length];
    sampleIdxRef.current += 1;

    const nextItem: FolderAsset = {
      id: `sample-${Date.now()}-${sampleIdxRef.current}`,
      name: sample.name,
      sizeBytes: sample.sizeBytes,
      kind: sample.kind,
      progress: 4,
      status: "uploading",
      previewUrl: sample.previewUrl,
    };

    setCatchPulse((p) => p + 1);
    setItems((prev) => [...prev, nextItem].slice(-7));
    if (!compact) setFannedOpen(true);
    if (soundRef.current) playFileDrop();
  };

  const togglePause = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== id || it.status === "complete") return it;
        const nextStatus: UploadStatus =
          it.status === "uploading" ? "paused" : "uploading";
        if (soundRef.current) playQueueTap(nextStatus === "uploading" ? 740 : 560);
        return { ...it, status: nextStatus };
      })
    );
  };

  const removeItem = (e: React.MouseEvent, item: FolderAsset) => {
    e.stopPropagation();
    if (soundRef.current) playFileRemove();
    const cardEl = cardRefs.current.get(item.id);
    if (fadeRef.current && cardEl) {
      triggerPixelDispersion({
        element: cardEl,
        label: item.name,
        direction: "up-right",
        intensity: "normal",
        durationScale: 0.84,
        maxParticles: 760,
      });
    }
    if (focusedId === item.id) setFocusedId(null);
    setItems((prev) => prev.filter((it) => it.id !== item.id));
  };

  const activeAccent = accent && accent !== "#141416" ? accent : "#2563eb";
  const totalBytes = items.reduce((acc, it) => acc + it.sizeBytes, 0);
  const uploadingCount = items.filter((i) => i.status === "uploading").length;
  const visibleAssets = items.slice(-7);

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative mx-auto flex w-full max-w-[460px] flex-col items-center justify-end font-sans select-none",
        compact ? "pt-6 pb-2" : "pt-[128px] pb-3",
        className
      )}
    >
      {/* Native OS Multi-File Picker */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) enqueueRealFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {/* === SCULPTED MATTE BACKPLATE + TUCKED / FANNED ASSET CARDS + FROSTED ACRYLIC FRONT SLEEVE === */}
      <motion.div
        animate={{
          y: catchPulse > 0 ? 0 : 0,
        }}
        role="button"
        tabIndex={0}
        aria-label="Click folder to fan out uploaded assets or drop files to upload"
        onClick={() => {
          if (compact) return;
          setFannedOpen((o) => {
            if (o) setFocusedId(null);
            return !o;
          });
          if (soundRef.current) playQueueTap(fannedOpen ? 560 : 760);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFannedOpen((o) => !o);
          }
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onDragOver={(e) => {
          e.preventDefault();
          if (!dragOver) setDragOver(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setDragOver(false);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files?.length) {
            enqueueRealFiles(e.dataTransfer.files);
          }
        }}
        style={{ perspective: "960px", transformOrigin: "50% 100%" }}
        className="relative h-[186px] w-[256px] cursor-pointer outline-none"
      >
        {/* Subtle Floor Contact Shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 -bottom-1.5 h-6 rounded-full bg-black/[0.15] blur-xl dark:bg-black/75"
        />

        {/* 1. CLEAN SOLID MATTE NEUTRAL FOLDER BACKPLATE */}
        <svg
          viewBox="0 0 256 186"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full"
        >
          <defs>
            <linearGradient id={`shell-l-${uid}`} x1="0" y1="0" x2="0" y2="186" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#d9dde6" />
              <stop offset="100%" stopColor="#c7cdd9" />
            </linearGradient>
            <linearGradient id={`shell-d-${uid}`} x1="0" y1="0" x2="0" y2="186" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#20212a" />
              <stop offset="100%" stopColor="#121319" />
            </linearGradient>
          </defs>
          <path d={BACK_FLAP_SVG_PATH} className="dark:hidden" fill={`url(#shell-l-${uid})`} />
          <path d={BACK_FLAP_SVG_PATH} className="hidden dark:block" fill={`url(#shell-d-${uid})`} />
        </svg>

        {/* 2. TUCKED & POP-UP FANNED ASSET CARDS (ZERO SCALE, ADAPTIVE GAP, SILKY LERP-BOUNCE SETTLE) */}
        <div className="pointer-events-none absolute inset-0 z-10 flex items-end justify-center">
          <AnimatePresence initial={false}>
            {visibleAssets.map((item, idx) => {
              const count = visibleAssets.length;
              const offset = idx - (count - 1) / 2;
              const isFocused = fannedOpen && focusedId === item.id;
              const isPaused = item.status === "paused";
              const isComplete = item.status === "complete";
              const color = kindColor(item.kind);

              // Adaptive horizontal spacing tightens smoothly as more files are added!
              const tuckedGap = count <= 1 ? 0 : Math.min(28, 96 / (count - 1));
              const openGap =
                count <= 1
                  ? 0
                  : count === 2
                    ? 112
                    : count === 3
                      ? 94
                      : count === 4
                        ? 76
                        : count === 5
                          ? 64
                          : count === 6
                            ? 54
                            : 46;
              const maxFanRot = count <= 1 ? 0 : Math.min(7.5, 22 / (count - 1));
              const maxTuckRot = count <= 1 ? 0 : Math.min(5, 14 / (count - 1));

              // Closed resting tuck: top ~40% peeks cleanly above the frosted lip while bottom ~60% blurs softly through glass!
              const tuckedX = offset * tuckedGap;
              const tuckedY = -52 + Math.abs(offset) * 5;
              const tuckedRot = offset * maxTuckRot;

              // Hover / drag lift: peeks smoothly higher and fans subtly wider, bounces softly back on leave
              const hoverY = dragOver ? tuckedY - 34 : tuckedY - 22;
              const hoverX = offset * (tuckedGap * 1.24);
              const hoverRot = offset * (maxTuckRot * 1.45);

              // Clicked Pop-Up Fan: full tilted arc above the open folder (adaptive gap, ZERO scale!)
              const openX = offset * openGap;
              const openY = -152 + Math.abs(offset) * Math.min(13, 28 / Math.max(1, count - 1));
              const openRot = offset * maxFanRot;

              const targetX = isFocused
                ? openX * 0.85
                : fannedOpen
                  ? openX
                  : hovered || dragOver
                    ? hoverX
                    : tuckedX;
              const targetY = isFocused
                ? openY - 24
                : fannedOpen
                  ? openY
                  : hovered || dragOver
                    ? hoverY
                    : tuckedY;
              const targetRot = isFocused
                ? 0
                : fannedOpen
                  ? openRot
                  : hovered || dragOver
                    ? hoverRot
                    : tuckedRot;

              // Gentle cascade stagger on open/close, crisp immediate elastic bounce on hover/unhover
              const staggerDelay = fannedOpen
                ? idx * 0.025
                : hovered || dragOver
                  ? idx * 0.015
                  : (count - 1 - idx) * 0.018;

              return (
                <motion.div
                  key={item.id}
                  ref={(el) => {
                    if (el) cardRefs.current.set(item.id, el);
                    else cardRefs.current.delete(item.id);
                  }}
                  initial={{ opacity: 0, y: -185, x: openX * 0.5, rotate: -4 }}
                  animate={{
                    opacity: 1,
                    x: targetX,
                    y: targetY,
                    rotate: targetRot,
                  }}
                  exit={{
                    opacity: 0,
                    y: targetY - 12,
                    filter: fadeEnabled ? "blur(0px)" : "blur(5px)",
                    transition: { duration: fadeEnabled ? 0.03 : 0.2 },
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 225,
                    damping: 16.5,
                    mass: 0.9,
                    delay: staggerDelay,
                  }}
                  onClick={(e) => {
                    if (!fannedOpen) return;
                    e.stopPropagation();
                    setFocusedId((curr) => (curr === item.id ? null : item.id));
                    if (soundRef.current) playQueueTap(780);
                  }}
                  style={{
                    zIndex: isFocused ? 45 : fannedOpen ? 30 + idx : 10 + idx,
                  }}
                  className={cn(
                    "group/card absolute bottom-0 flex h-[126px] w-[108px] flex-col justify-between overflow-hidden rounded-[13px] shadow-[0_12px_26px_-10px_rgba(15,23,42,0.22)] ring-1 ring-black/[0.07] dark:shadow-[0_14px_30px_-10px_rgba(0,0,0,0.75)] dark:ring-white/[0.08]",
                    item.previewUrl
                      ? "bg-[#16171d] p-0"
                      : "bg-white p-2.5 dark:bg-[#1e1f28]",
                    fannedOpen ? "pointer-events-auto cursor-pointer" : "pointer-events-none"
                  )}
                >
                  {/* SEAMLESS DUAL-WAVE WATER FILL (ONE UNIFIED SVG PER WAVE = ZERO STRAIGHT SEAM LINE, DARKER AT TOP CREST -> LIGHTER AT BOTTOM!) */}
                  {!isComplete && (
                    <div
                      aria-hidden="true"
                      style={{
                        height: `${Math.max(12, item.progress).toFixed(1)}%`,
                      }}
                      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 overflow-visible transition-[height] duration-100 ease-linear"
                    >
                      {/* Rear unified water body + flowing crest */}
                      <motion.svg
                        viewBox="0 0 216 140"
                        preserveAspectRatio="none"
                        animate={isPaused ? { x: 0 } : { x: ["-50%", "0%"] }}
                        transition={{
                          duration: 2.6,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                        className="absolute -top-[10px] left-0 h-[calc(100%+10px)] w-[200%]"
                      >
                        <defs>
                          <linearGradient
                            id={`water-back-${uid}-${item.id}`}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor={isPaused ? "#94a3b8" : activeAccent}
                              stopOpacity="0.28"
                            />
                            <stop
                              offset="100%"
                              stopColor={isPaused ? "#94a3b8" : activeAccent}
                              stopOpacity="0.03"
                            />
                          </linearGradient>
                        </defs>
                        <path
                          d="M0,7 Q18,1 36,7 T72,7 T108,7 T144,7 T180,7 T216,7 L216,140 L0,140 Z"
                          fill={`url(#water-back-${uid}-${item.id})`}
                        />
                      </motion.svg>

                      {/* Front unified water body + richer darker top meniscus fading smoothly lighter toward bottom */}
                      <motion.svg
                        viewBox="0 0 216 140"
                        preserveAspectRatio="none"
                        animate={isPaused ? { x: 0 } : { x: ["0%", "-50%"] }}
                        transition={{
                          duration: 1.8,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                        className="absolute -top-[8px] left-0 h-[calc(100%+8px)] w-[200%]"
                      >
                        <defs>
                          <linearGradient
                            id={`water-front-${uid}-${item.id}`}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor={isPaused ? "#64748b" : activeAccent}
                              stopOpacity="0.54"
                            />
                            <stop
                              offset="38%"
                              stopColor={isPaused ? "#94a3b8" : activeAccent}
                              stopOpacity="0.24"
                            />
                            <stop
                              offset="100%"
                              stopColor={isPaused ? "#94a3b8" : activeAccent}
                              stopOpacity="0.05"
                            />
                          </linearGradient>
                        </defs>
                        <path
                          d="M0,6 Q18,12 36,6 T72,6 T108,6 T144,6 T180,6 T216,6 L216,140 L0,140 Z"
                          fill={`url(#water-front-${uid}-${item.id})`}
                        />
                      </motion.svg>
                    </div>
                  )}

                  {/* REMOVE BUTTON ON POPPED-OUT CARDS */}
                  {fannedOpen && (
                    <button
                      type="button"
                      title={`Remove ${item.name}`}
                      onClick={(e) => removeItem(e, item)}
                      className={cn(
                        "absolute top-1.5 right-1.5 z-30 grid size-5 cursor-pointer place-items-center rounded-full transition-opacity",
                        item.previewUrl
                          ? "bg-black/55 text-white backdrop-blur-xs hover:bg-black/80"
                          : "bg-black/[0.07] text-foreground/70 hover:bg-black/[0.14] hover:text-foreground dark:bg-white/[0.1] dark:text-white/80 dark:hover:bg-white/[0.2]"
                      )}
                    >
                      <X className="size-2.5" strokeWidth={2.4} />
                    </button>
                  )}

                  {/* ASSET CONTENT: FULL-BLEED PHOTO OR CLEAN DOCUMENT/MEDIA MINI-CARD */}
                  {item.previewUrl ? (
                    <>
                      <img
                        src={item.previewUrl}
                        alt={item.name}
                        draggable={false}
                        className="absolute inset-0 size-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/78 via-black/30 to-transparent"
                      />
                      <div className="relative z-20 mt-auto p-2 text-left">
                        <div className="truncate text-[10px] font-medium leading-tight text-white">
                          {item.name}
                        </div>
                        <div className="text-[8.5px] text-white/75 tabular-nums">
                          {isComplete
                            ? formatBytes(item.sizeBytes)
                            : `${Math.round(item.progress)}%`}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="relative z-20 flex items-center justify-between pr-5">
                        <span
                          style={{ backgroundColor: `${color}18`, color }}
                          className="inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[2px] text-[8px] font-semibold tracking-wide"
                        >
                          {item.kind === "pdf" && <FileText className="size-2.5" strokeWidth={2} />}
                          {item.kind === "image" && <ImageIcon className="size-2.5" strokeWidth={2} />}
                          {item.kind === "video" && <Film className="size-2.5" strokeWidth={2} />}
                          {item.kind === "archive" && <FileArchive className="size-2.5" strokeWidth={2} />}
                          <span>{kindTag(item.kind)}</span>
                        </span>
                      </div>

                      {/* Subtle visual middle accent lines */}
                      <div className="relative z-20 space-y-1.5 py-1">
                        <span className="block h-[3px] w-full rounded-full bg-black/[0.06] dark:bg-white/[0.08]" />
                        <span className="block h-[3px] w-4/5 rounded-full bg-black/[0.045] dark:bg-white/[0.06]" />
                      </div>

                      <div className="relative z-20 flex items-end justify-between gap-1 text-left">
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[10px] font-medium leading-tight text-foreground">
                            {item.name}
                          </div>
                          <div className="text-[8.5px] text-muted-foreground tabular-nums">
                            {isComplete
                              ? formatBytes(item.sizeBytes)
                              : isPaused
                                ? `Paused · ${Math.round(item.progress)}%`
                                : `${Math.round(item.progress)}%`}
                          </div>
                        </div>

                        {!isComplete && fannedOpen && (
                          <button
                            type="button"
                            onClick={(e) => togglePause(e, item.id)}
                            className="grid size-5 shrink-0 cursor-pointer place-items-center rounded-[5px] bg-black/[0.07] text-foreground dark:bg-white/[0.12]"
                          >
                            {isPaused ? (
                              <Play className="size-2.5 fill-current" />
                            ) : (
                              <Pause className="size-2.5 fill-current" />
                            )}
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* 3. FRONT HINGED TRANSLUCENT FROSTED ACRYLIC SLEEVE (MATCHED ELASTIC LERP-BOUNCE!) */}
        <motion.div
          animate={{
            rotateX: dragOver ? -24 : fannedOpen ? -18 : hovered ? -9 : 0,
          }}
          transition={{ type: "spring", stiffness: 220, damping: 18, mass: 0.9 }}
          style={{ transformOrigin: "50% 100%" }}
          className="absolute inset-x-0 bottom-0 z-20 h-[152px]"
        >
          <div
            style={{
              maskImage: FRONT_MASK_URI,
              WebkitMaskImage: FRONT_MASK_URI,
              maskSize: "100% 100%",
              WebkitMaskSize: "100% 100%",
              maskRepeat: "no-repeat",
              WebkitMaskRepeat: "no-repeat",
            }}
            className="relative flex size-full flex-col justify-end bg-white/36 px-4 pb-3.5 backdrop-blur-[8px] backdrop-saturate-140 transition-colors duration-200 dark:bg-[#14151c]/42"
          >
            {/* Subtle optical glass sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/24 via-white/[0.05] to-white/20 dark:from-white/[0.08] dark:via-white/[0.01] dark:to-black/26"
            />

            <div className="relative z-10 flex items-end justify-between gap-2">
              <div className="space-y-0.5 text-left">
                <div className="text-[13.5px] font-medium leading-tight tracking-[-0.018em] text-[#111114] dark:text-white">
                  {dragOver ? "Drop to add" : "My Files"}
                </div>
                <div className="text-[10.5px] font-normal text-[#111114]/65 tabular-nums dark:text-white/60">
                  {uploadingCount > 0
                    ? `Uploading ${uploadingCount}...`
                    : `${items.length} ${items.length === 1 ? "file" : "files"} · ${formatBytes(totalBytes)}`}
                </div>
              </div>

              {/* Machined Tactile '+' Upload Button */}
              <button
                type="button"
                title="Upload files"
                aria-label="Upload files"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-[11px] bg-[#141418] text-white shadow-[0_8px_18px_-6px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.2)] transition-transform duration-150 active:translate-y-[1px] dark:bg-white dark:text-[#111114]"
              >
                <Plus className="size-4" strokeWidth={2.2} />
              </button>
            </div>
          </div>

          {/* Crisp Specular Glass S-Curve Rim Highlight */}
          <svg
            viewBox="0 0 256 152"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full"
          >
            <defs>
              <linearGradient id={`rim-${uid}`} x1="0" y1="0" x2="256" y2="152" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
                <stop offset="48%" stopColor="#ffffff" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.7" />
              </linearGradient>
            </defs>
            <path
              d={FRONT_RIM_SVG_PATH}
              stroke={dragOver ? activeAccent : `url(#rim-${uid})`}
              strokeWidth={dragOver ? "1.8" : "1.2"}
            />
          </svg>
        </motion.div>
      </motion.div>

      {/* Fixed-height reserved slot below folder so stage canvas NEVER shifts/scales vertically! */}
      {!compact && (
        <div className="mt-4 flex h-7 items-center justify-center">
          <AnimatePresence initial={false}>
            {fannedOpen && (
              <motion.button
                key="upload-sample-btn"
                type="button"
                onClick={enqueueSampleFile}
                initial={{ opacity: 0, y: 4, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: 3, filter: "blur(3px)" }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[8px] bg-black/[0.05] px-2.5 text-[11px] font-medium text-foreground transition-colors hover:bg-black/[0.09] dark:bg-white/[0.08] dark:hover:bg-white/[0.14]"
              >
                <Plus className="size-3" strokeWidth={2} />
                <span>Upload sample</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
