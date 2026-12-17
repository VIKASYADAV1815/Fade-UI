"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Pin, Rotate3d, RotateCcw } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { SCATTER_DATASETS, SCATTER_TABS } from "./constants";
import type {
  NodeBrandId,
  ScatterConstellationChartProps,
  ScatterDatasetId,
  ScatterNode,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };

const CAMERA_MODES = [
  { id: "iso", label: "Iso", yaw: -32, pitch: 24 },
  { id: "front", label: "Front", yaw: 0, pitch: 8 },
  { id: "top", label: "Top", yaw: -36, pitch: 74 },
] as const;

type CameraModeId = (typeof CAMERA_MODES)[number]["id"];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Per-digit rolling odometer with feathered top/bottom mist fade & preserved whitespace */
function RollingMetric({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center leading-none tabular-nums">
      {value.split("").map((char, idx) => {
        const isDigit = char >= "0" && char <= "9";
        if (!isDigit) {
          return (
            <span key={`s-${idx}-${char}`} className="inline-block leading-none">
              {char === " " ? "\u00A0" : char}
            </span>
          );
        }
        const digit = Number(char);
        return (
          <span
            key={`d-${idx}`}
            className="relative inline-block h-[1.42em] w-[0.62em] overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, black 28%, black 72%, rgba(0,0,0,0.45) 86%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, black 28%, black 72%, rgba(0,0,0,0.45) 86%, transparent 100%)",
            }}
          >
            <motion.span
              animate={{ y: `${-digit * 10}%` }}
              transition={{ type: "spring", stiffness: 210, damping: 26, mass: 0.85 }}
              className="absolute left-0 top-0 flex flex-col"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <span
                  key={n}
                  className="flex h-[1.42em] items-center justify-center leading-none"
                >
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

/** Official Brand SVG Marks rendered directly inside 3D SVG node tiles (0..24 coordinate space) */
function SvgBrandMark({ brand, uid }: { brand: NodeBrandId; uid: string }) {
  if (brand === "claude") {
    return (
      <path
        d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"
        fill="#D97757"
      />
    );
  }
  if (brand === "gemini") {
    return (
      <path
        d="M12 0.8C12.35 6.85 17.15 11.65 23.2 12C17.15 12.35 12.35 17.15 12 23.2C11.65 17.15 6.85 12.35 0.8 12C6.85 11.65 11.65 6.85 12 0.8Z"
        fill={`url(#${uid}-gem)`}
      />
    );
  }
  if (brand === "openai") {
    return (
      <path
        d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"
        fill="currentColor"
      />
    );
  }
  if (brand === "grok") {
    return (
      <path
        d="M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815"
        fill="currentColor"
      />
    );
  }
  if (brand === "meta") {
    return (
      <path
        d="M5.4 17.6c-2 0-3.4-1.8-3.4-4.4 0-3.7 2.2-6.8 5-6.8 1.9 0 3.3 1.2 5 3.9 1.7-2.7 3.1-3.9 5-3.9 2.8 0 5 3.1 5 6.8 0 2.6-1.4 4.4-3.4 4.4-1.7 0-2.9-1.2-4.6-4l-2-3.2-2 3.2c-1.7 2.8-2.9 4-4.6 4Z"
        fill="none"
        stroke="#0668E1"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }
  if (brand === "deepseek") {
    return (
      <g>
        <circle cx="12" cy="12" r="9.2" fill="#4D6BFE" fillOpacity="0.14" />
        <path
          d="M5.8 13.8c1.6 3 4.8 4.4 8.2 3.4 2.8-.8 4.6-3.2 4.6-5.8 0-1.6-.7-2.8-1.8-3.4-.5 1.2-1.6 1.8-2.8 1.8-1.4 0-2.3-.9-3.6-1.9-1.2-.9-2.7-1.1-4.1-.2.8 1.1.9 2.4.1 3.7-.7 1-.9 1.7-.6 2.4Z"
          fill="#4D6BFE"
        />
      </g>
    );
  }
  if (brand === "mistral") {
    return (
      <g>
        <rect x="3" y="4" width="4" height="4" fill="#F7D046" />
        <rect x="17" y="4" width="4" height="4" fill="#F7D046" />
        <rect x="3" y="8" width="8" height="4" fill="#F2A73B" />
        <rect x="13" y="8" width="8" height="4" fill="#F2A73B" />
        <rect x="3" y="12" width="18" height="4" fill="#EE792F" />
        <rect x="3" y="16" width="4" height="4" fill="#EA4C23" />
        <rect x="10" y="16" width="4" height="4" fill="#EA4C23" />
        <rect x="17" y="16" width="4" height="4" fill="#EA4C23" />
      </g>
    );
  }
  // Official Fade UI Overlapping-Tile Logo Mark
  return (
    <g>
      <path
        d="M12.2 2.4H18.4C20.2 2.4 21.6 3.8 21.6 5.6V11.8C21.6 14.3 19.6 16.3 17.1 16.3H11.4C9.5 16.3 8 14.8 8 12.9V6.6C8 4.3 9.9 2.4 12.2 2.4Z"
        fill="currentColor"
        fillOpacity="0.34"
      />
      <path
        d="M6.8 7.5H12.9C14.7 7.5 16.2 9 16.2 10.8V17C16.2 19.5 14.2 21.6 11.7 21.6H5.6C3.8 21.6 2.4 20.2 2.4 18.4V11.9C2.4 9.5 4.4 7.5 6.8 7.5Z"
        fill="currentColor"
        fillOpacity="0.9"
      />
    </g>
  );
}

interface ProjectedNode {
  node: ScatterNode;
  x: number;
  y: number;
  depth: number;
  scale: number;
  floorX: number;
  floorY: number;
  backX: number;
  backY: number;
  color: string;
}

export default function ScatterConstellationChart({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  compact = false,
}: ScatterConstellationChartProps) {
  const uid = useId();
  const [datasetId, setDatasetId] = useState<ScatterDatasetId>("models");
  const [cameraMode, setCameraMode] = useState<CameraModeId | null>("iso");
  const [activeCluster, setActiveCluster] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  const [cam, setCam] = useState({ yaw: -32, pitch: 24 });
  const curCamRef = useRef({ yaw: -32, pitch: 24 });
  const tgtCamRef = useRef({ yaw: -32, pitch: 24 });
  const dragRef = useRef<{
    startX: number;
    startY: number;
    startYaw: number;
    startPitch: number;
    moved: boolean;
  } | null>(null);

  const dataset = useMemo(() => SCATTER_DATASETS[datasetId], [datasetId]);

  const clusters = useMemo(
    () =>
      dataset.clusters.map((c, i) => ({
        ...c,
        color: i === 0 ? accent : c.color,
      })),
    [accent, dataset.clusters]
  );

  // Smooth rAF camera orbit loop
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const cc = curCamRef.current;
      const tc = tgtCamRef.current;
      if (Math.abs(tc.yaw - cc.yaw) > 0.05 || Math.abs(tc.pitch - cc.pitch) > 0.05) {
        cc.yaw = lerp(cc.yaw, tc.yaw, 0.16);
        cc.pitch = lerp(cc.pitch, tc.pitch, 0.16);
        setCam({ yaw: cc.yaw, pitch: cc.pitch });
        raf = window.requestAnimationFrame(tick);
      } else if (dragRef.current) {
        raf = window.requestAnimationFrame(tick);
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [cam.yaw, cam.pitch, cameraMode]);

  const wake = useCallback(() => {
    setCam((c) => ({ ...c, yaw: c.yaw + 0.0001 }));
  }, []);

  const handleSelectCamera = useCallback(
    (m: (typeof CAMERA_MODES)[number]) => {
      setCameraMode(m.id);
      tgtCamRef.current = { yaw: m.yaw, pitch: m.pitch };
      wake();
      if (soundEnabled) playSound("morph");
    },
    [soundEnabled, wake]
  );

  const handlePointerDown = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startYaw: tgtCamRef.current.yaw,
      startPitch: tgtCamRef.current.pitch,
      moved: false,
    };
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (Math.hypot(dx, dy) > 4) {
        dragRef.current.moved = true;
        setCameraMode(null);
      }
      tgtCamRef.current.yaw = Math.max(
        -75,
        Math.min(35, dragRef.current.startYaw + dx * 0.35)
      );
      tgtCamRef.current.pitch = Math.max(
        4,
        Math.min(78, dragRef.current.startPitch + dy * 0.3)
      );
      wake();
    },
    [wake]
  );

  const handlePointerUp = useCallback(() => {
    dragRef.current = null;
  }, []);

  const svgW = 560;
  const svgH = 312;
  const cx = svgW / 2;
  const cy = 148;
  const cube = 166;
  const half = cube / 2;

  const project = useCallback(
    (gx: number, gy: number, gz: number) => {
      const yawRad = (cam.yaw * Math.PI) / 180;
      const pitchRad = (cam.pitch * Math.PI) / 180;

      const x1 = gx * Math.cos(yawRad) - gz * Math.sin(yawRad);
      const z1 = gx * Math.sin(yawRad) + gz * Math.cos(yawRad);

      const y2 = gy * Math.cos(pitchRad) - z1 * Math.sin(pitchRad);
      const z2 = gy * Math.sin(pitchRad) + z1 * Math.cos(pitchRad);

      const persp = 740 / (740 + z2);
      return {
        x: cx + x1 * persp,
        y: cy - y2 * persp,
        depth: z2,
        persp,
      };
    },
    [cam.pitch, cam.yaw, cx]
  );

  const {
    floorPoly,
    plinthLeftPoly,
    plinthRightPoly,
    floorGridLines,
    backWallEdges,
    axisLabels,
    projectedNodes,
  } = useMemo(() => {
    const f0 = project(-half, -half, -half);
    const f1 = project(half, -half, -half);
    const f2 = project(half, -half, half);
    const f3 = project(-half, -half, half);
    const fp = `${f0.x.toFixed(1)},${f0.y.toFixed(1)} ${f1.x.toFixed(1)},${f1.y.toFixed(1)} ${f2.x.toFixed(1)},${f2.y.toFixed(1)} ${f3.x.toFixed(1)},${f3.y.toFixed(1)}`;

    // Subtle 7px architectural extruded plinth thickness below the front edges
    const plinthDrop = 7;
    const b0 = project(-half, -half - plinthDrop, -half);
    const b1 = project(half, -half - plinthDrop, -half);
    const b2 = project(half, -half - plinthDrop, half);
    const b3 = project(-half, -half - plinthDrop, half);

    const pLeft = `${f0.x.toFixed(1)},${f0.y.toFixed(1)} ${f3.x.toFixed(1)},${f3.y.toFixed(1)} ${b3.x.toFixed(1)},${b3.y.toFixed(1)} ${b0.x.toFixed(1)},${b0.y.toFixed(1)}`;
    const pRight = `${f3.x.toFixed(1)},${f3.y.toFixed(1)} ${f2.x.toFixed(1)},${f2.y.toFixed(1)} ${b2.x.toFixed(1)},${b2.y.toFixed(1)} ${b3.x.toFixed(1)},${b3.y.toFixed(1)}`;
    void b1;

    // 4x4 perspective floor coordinate grid lines
    const gridLines: { x1: number; y1: number; x2: number; y2: number }[] = [];
    for (let i = 1; i <= 3; i++) {
      const offset = -half + (i / 4) * cube;
      const gxA = project(offset, -half, -half);
      const gxB = project(offset, -half, half);
      gridLines.push({ x1: gxA.x, y1: gxA.y, x2: gxB.x, y2: gxB.y });

      const gzA = project(-half, -half, offset);
      const gzB = project(half, -half, offset);
      gridLines.push({ x1: gzA.x, y1: gzA.y, x2: gzB.x, y2: gzB.y });
    }

    const t0 = project(-half, half, -half);
    const t1 = project(half, half, -half);
    const t3 = project(-half, half, half);

    const walls = [
      { x1: f0.x, y1: f0.y, x2: t0.x, y2: t0.y },
      { x1: t0.x, y1: t0.y, x2: t1.x, y2: t1.y },
      { x1: t0.x, y1: t0.y, x2: t3.x, y2: t3.y },
      { x1: f1.x, y1: f1.y, x2: t1.x, y2: t1.y },
      { x1: f3.x, y1: f3.y, x2: t3.x, y2: t3.y },
    ];

    // Screen-space outward axis label positioning so labels never touch edges or dots in Iso, Front, or Top
    const xLbl = {
      x: (b2.x + b3.x) / 2,
      y: (b2.y + b3.y) / 2 + 18,
    };
    const zLbl = {
      x: (b0.x + b3.x) / 2 - 14,
      y: (b0.y + b3.y) / 2 + 14,
    };
    const yLbl = {
      x: (f0.x + t0.x) / 2 - 14,
      y: (f0.y + t0.y) / 2,
    };

    const colorByCluster = new Map(clusters.map((c) => [c.id, c.color]));

    const nodes: ProjectedNode[] = dataset.nodes.map((n) => {
      const gx = -half + (n.x / 100) * cube;
      const gy = -half + (n.y / 100) * cube;
      const gz = -half + (n.z / 100) * cube;

      const p = project(gx, gy, gz);
      const flr = project(gx, -half, gz);
      const bck = project(gx, gy, -half);

      return {
        node: n,
        x: p.x,
        y: p.y,
        depth: p.depth,
        scale: p.persp,
        floorX: flr.x,
        floorY: flr.y,
        backX: bck.x,
        backY: bck.y,
        color: colorByCluster.get(n.cluster) ?? n.color,
      };
    });

    nodes.sort((a, b) => b.depth - a.depth);

    return {
      floorPoly: fp,
      plinthLeftPoly: pLeft,
      plinthRightPoly: pRight,
      floorGridLines: gridLines,
      backWallEdges: walls,
      axisLabels: { x: xLbl, y: yLbl, z: zLbl },
      projectedNodes: nodes,
    };
  }, [clusters, cube, dataset.nodes, half, project]);

  const focusId = hoveredId ?? pinnedId;
  const activeProj = useMemo(
    () => projectedNodes.find((p) => p.node.id === focusId) ?? null,
    [focusId, projectedNodes]
  );

  const displayHeadline = activeProj ? activeProj.node.metricLabel : dataset.headline;

  return (
    <div
      className={cn(
        "relative w-full max-w-[644px] select-none rounded-[20px] bg-black/[0.03] p-[5px] ring-1 ring-black/[0.055] dark:bg-[#0c0c10] dark:ring-0",
        className
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-[15px] bg-white p-5 text-[#141416] shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:bg-[#14141b] dark:text-[#f2f2f5] dark:shadow-none",
          compact && "p-4"
        )}
      >
        {/* Top Bar: Dataset Tabs + Unpin + Camera Presets */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
            {SCATTER_TABS.map((t) => {
              const active = t.id === datasetId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setDatasetId(t.id);
                    setActiveCluster(null);
                    setHoveredId(null);
                    setPinnedId(null);
                    if (soundEnabled) playSound("morph");
                  }}
                  className={cn(
                    "relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                    active
                      ? "text-[#141416] dark:text-[#f4f4f7]"
                      : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`scatter-tab-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10">{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            {pinnedId && (
              <button
                type="button"
                onClick={() => {
                  setPinnedId(null);
                  if (soundEnabled) playSound("tick");
                }}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-sky-500/[0.11] px-2 text-[10.5px] font-medium text-sky-700 transition-colors hover:bg-sky-500/[0.18] dark:bg-sky-400/[0.15] dark:text-sky-300"
              >
                <Pin className="size-3" strokeWidth={2} />
                <span>Unpin</span>
              </button>
            )}

            <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-0.5 dark:bg-[#1b1b24]">
              {CAMERA_MODES.map((m) => {
                const active = cameraMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectCamera(m)}
                    className={cn(
                      "relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors",
                      active
                        ? "text-[#141416] dark:text-[#f4f4f7]"
                        : "text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`scatter-cam-${uid}`}
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-[6px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#252532] dark:shadow-none"
                      />
                    )}
                    <span className="relative z-10">{m.label}</span>
                  </button>
                );
              })}
              {cameraMode === null && (
                <button
                  type="button"
                  onClick={() => handleSelectCamera(CAMERA_MODES[0])}
                  title="Reset 3D angle"
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[5px] text-black/50 hover:text-black/90 dark:text-white/50 dark:hover:text-white"
                >
                  <RotateCcw className="size-3" strokeWidth={2} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Rolling Odometer KPI Header */}
        <div className="mt-3.5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-[28px] font-medium leading-none tracking-[-0.032em] text-[#141416] dark:text-[#f6f6f9]">
                <RollingMetric value={displayHeadline} />
              </span>
              <span className="rounded-[5px] bg-emerald-500/[0.11] px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400">
                {activeProj ? activeProj.node.label : dataset.deltaLabel}
              </span>
            </div>
            <p className="mt-1 text-[11.5px] text-black/45 dark:text-white/45">
              {activeProj
                ? `${activeProj.node.detailLabel}${pinnedId && !hoveredId ? " · pinned" : " · click badge to pin"}`
                : "Drag to orbit 3D space · hover any model icon for metrics"}
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-black/[0.045] px-2 py-1 text-[10px] font-medium tabular-nums text-black/60 dark:bg-[#1a1a24] dark:text-white/60">
            <Rotate3d className="size-3 shrink-0" strokeWidth={1.9} />
            <span>360° Drag · {Math.round(cam.yaw)}°/{Math.round(cam.pitch)}°</span>
          </span>
        </div>

        {/* Interactive 3D Spatial Model Constellation SVG */}
        <div
          className="relative mt-1 w-full"
          onMouseLeave={() => setHoveredId(null)}
        >
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="h-auto w-full cursor-grab touch-none overflow-visible active:cursor-grabbing"
            role="img"
            aria-label="3D Scatter Constellation Graph"
          >
            <defs>
              <radialGradient id={`${uid}-gem`} cx="22%" cy="20%" r="88%">
                <stop offset="0%" stopColor="#1BA1E3" />
                <stop offset="44%" stopColor="#5489D6" />
                <stop offset="76%" stopColor="#9B72CB" />
                <stop offset="100%" stopColor="#D96570" />
              </radialGradient>
              <filter id={`${uid}-tile-shadow`} x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000000" floodOpacity="0.12" />
              </filter>
            </defs>

            {/* Sculpted Architectural 3D Plinth Base + 4x4 Floor Coordinate Grid */}
            <g className="pointer-events-none">
              <polygon
                points={plinthLeftPoly}
                fill="currentColor"
                fillOpacity={0.07}
              />
              <polygon
                points={plinthRightPoly}
                fill="currentColor"
                fillOpacity={0.045}
              />
              <polygon
                points={floorPoly}
                fill="currentColor"
                fillOpacity={0.032}
                stroke="currentColor"
                strokeOpacity={0.14}
                strokeWidth={1}
              />
              {floorGridLines.map((gl, idx) => (
                <line
                  key={`fg-${idx}`}
                  x1={gl.x1}
                  y1={gl.y1}
                  x2={gl.x2}
                  y2={gl.y2}
                  stroke="currentColor"
                  strokeOpacity={0.065}
                  strokeWidth={0.85}
                />
              ))}
            </g>

            {/* Subtle 3D Bounding Box Back Edges */}
            <g className="pointer-events-none">
              {backWallEdges.map((e, i) => (
                <line
                  key={i}
                  x1={e.x1}
                  y1={e.y1}
                  x2={e.x2}
                  y2={e.y2}
                  stroke="currentColor"
                  strokeOpacity={0.08}
                  strokeWidth={1}
                />
              ))}
            </g>

            {/* 3D Axis Dimension Labels — smartly spaced & fade out when edge-on */}
            <text
              x={axisLabels.x.x}
              y={axisLabels.x.y}
              textAnchor="middle"
              className="pointer-events-none fill-current text-[10px] font-medium opacity-45"
            >
              {dataset.xAxisLabel} →
            </text>
            {!(Math.abs(cam.yaw) < 10 && cam.pitch < 16) && (
              <text
                x={axisLabels.z.x}
                y={axisLabels.z.y}
                textAnchor="end"
                className="pointer-events-none fill-current text-[10px] font-medium opacity-45"
              >
                {dataset.zAxisLabel}
              </text>
            )}
            {cam.pitch < 62 && (
              <text
                x={axisLabels.y.x}
                y={axisLabels.y.y}
                textAnchor="end"
                className="pointer-events-none fill-current text-[10px] font-medium opacity-45"
              >
                {dataset.yAxisLabel} ↑
              </text>
            )}

            {/* Orthogonal 3D Projection Drop-Lines for Active / Pinned Model */}
            {activeProj && (
              <g className="pointer-events-none">
                <line
                  x1={activeProj.x}
                  y1={activeProj.y}
                  x2={activeProj.floorX}
                  y2={activeProj.floorY}
                  stroke={activeProj.color}
                  strokeOpacity={0.6}
                  strokeWidth={1.2}
                  strokeDasharray="2.5 2.5"
                />
                <line
                  x1={activeProj.x}
                  y1={activeProj.y}
                  x2={activeProj.backX}
                  y2={activeProj.backY}
                  stroke={activeProj.color}
                  strokeOpacity={0.35}
                  strokeWidth={1}
                  strokeDasharray="2.5 2.5"
                />
                <circle
                  cx={activeProj.floorX}
                  cy={activeProj.floorY}
                  r={3}
                  fill={activeProj.color}
                  fillOpacity={0.5}
                />
              </g>
            )}

            {/* Painter-Sorted Floating 3D Brand Logo Tiles */}
            {projectedNodes.map((p) => {
              const isFocus = focusId === p.node.id;
              const isClusterOut =
                activeCluster !== null && p.node.cluster !== activeCluster;
              const isDim = isClusterOut || (focusId !== null && !isFocus);
              const tileSize = (isFocus ? 28 : 23) * p.scale;
              const halfTile = tileSize / 2;
              const iconScale = (tileSize * 0.58) / 24;

              return (
                <g
                  key={p.node.id}
                  onMouseEnter={() => {
                    setHoveredId((prev) => {
                      if (prev !== p.node.id && soundEnabled) playSound("tick");
                      return p.node.id;
                    });
                  }}
                  onClick={() => {
                    if (dragRef.current?.moved) return;
                    setPinnedId((prev) => (prev === p.node.id ? null : p.node.id));
                    if (soundEnabled) playSound("toggleOn");
                  }}
                  style={{
                    opacity: isDim ? 0.22 : 1,
                    transition: "opacity 180ms ease",
                  }}
                  className="cursor-pointer"
                >
                  {/* Precision Concentric Floor Anchor Ring */}
                  <circle
                    cx={p.floorX}
                    cy={p.floorY}
                    r={4.2 * p.scale}
                    fill="none"
                    stroke={p.color}
                    strokeOpacity={isFocus ? 0.55 : 0.22}
                    strokeWidth={0.9}
                  />
                  <circle
                    cx={p.floorX}
                    cy={p.floorY}
                    r={1.7 * p.scale}
                    fill={p.color}
                    fillOpacity={isFocus ? 0.85 : 0.45}
                  />

                  {/* Subtle Vertical Stem Hairline */}
                  <line
                    x1={p.x}
                    y1={p.y + halfTile}
                    x2={p.floorX}
                    y2={p.floorY}
                    stroke="currentColor"
                    strokeOpacity={isFocus ? 0 : 0.09}
                    strokeWidth={0.9}
                  />

                  {/* Floating 3D Brand Tile */}
                  <g
                    transform={`translate(${p.x}, ${p.y})`}
                    filter={`url(#${uid}-tile-shadow)`}
                  >
                    <rect
                      x={-halfTile}
                      y={-halfTile}
                      width={tileSize}
                      height={tileSize}
                      rx={tileSize * 0.3}
                      className="fill-white stroke-black/[0.08] dark:fill-[#1d1d27] dark:stroke-transparent"
                      strokeWidth={isFocus ? 1.5 : 1}
                      style={isFocus ? { stroke: p.color } : undefined}
                    />
                    <g
                      transform={`translate(${-12 * iconScale}, ${-12 * iconScale}) scale(${iconScale})`}
                    >
                      <SvgBrandMark brand={p.node.brand} uid={uid} />
                    </g>
                  </g>
                </g>
              );
            })}

            {/* Floating Rich Model Readout Pill on Hover / Pin */}
            {activeProj && (
              <g
                className="pointer-events-none"
                transform={`translate(${activeProj.x}, ${Math.max(
                  24,
                  activeProj.y - 26 * activeProj.scale
                )})`}
              >
                <rect
                  x={-76}
                  y={-12}
                  width={152}
                  height={23}
                  rx={7}
                  className="fill-[#141416] dark:fill-[#f2f2f5]"
                />
                <text
                  x={0}
                  y={2.5}
                  textAnchor="middle"
                  className="fill-white text-[10px] font-medium tabular-nums dark:fill-[#0d0d11]"
                >
                  {activeProj.node.label} · {activeProj.node.shortStat}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Bottom Clean Cluster Filter Bar */}
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.055] pt-3 dark:border-transparent">
          <div className="flex flex-wrap items-center gap-1.5">
            {clusters.map((c) => {
              const isSelected = activeCluster === c.id;
              const isDim = activeCluster !== null && !isSelected;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setActiveCluster((prev) => (prev === c.id ? null : c.id));
                    if (soundEnabled) playSound("tick");
                  }}
                  className={cn(
                    "inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-[6px] px-2 text-[11px] font-medium transition-all",
                    isSelected
                      ? "bg-black/[0.07] text-[#141416] dark:bg-[#242432] dark:text-white"
                      : "text-black/60 hover:bg-black/[0.04] dark:text-white/60 dark:hover:bg-[#1c1c26]",
                    isDim && "opacity-40"
                  )}
                >
                  <span
                    style={{ backgroundColor: c.color }}
                    className="size-2 rounded-full"
                  />
                  <span>{c.label}</span>
                </button>
              );
            })}
          </div>

          {activeCluster && (
            <button
              type="button"
              onClick={() => {
                setActiveCluster(null);
                if (soundEnabled) playSound("tick");
              }}
              className="cursor-pointer text-[10.5px] font-medium text-black/45 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
            >
              Show all
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
