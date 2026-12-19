"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useReducedMotion } from "framer-motion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface CurvedPanoramaProps {
  /** Image URLs wrapped around the 3D cylinder */
  images?: string[];
  /** Playback mode */
  defaultMode?: "step_pause" | "continuous";
  /** Cylinder pitch tilt in degrees */
  tilt?: number;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

export const DEFAULT_PANORAMA_IMAGES = [
  "/images/slate/products/prod-1.png",
  "/images/slate/products/prod-2.webp",
  "/images/slate/products/prod-3.png",
  "/images/slate/products/prod-4.webp",
  "/images/slate/products/prod-5.jpg",
  "/images/slate/products/prod-6.png",
  "/images/slate/products/prod-7.png",
  "/images/slate/products/prod-8.jpg",
];

const CARD_PLANE_SEGMENTS = 14;

const cardVertexShader = /* glsl */ `
  uniform float uRadius;
  uniform float uCardAngle;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float theta = uCardAngle + (pos.x / uRadius);
    vec3 curvedPos = vec3(
      uRadius * sin(theta),
      pos.y,
      uRadius * cos(theta) - uRadius
    );
    gl_Position = projectionMatrix * modelViewMatrix * vec4(curvedPos, 1.0);
  }
`;

const cardFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uPlaneAspect;
  uniform vec2 uTexAspect;
  uniform float uBorderRadius;
  uniform float uOpacity;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv, float planeAspect, float texAspect) {
    vec2 ratio = vec2(
      min(planeAspect / texAspect, 1.0),
      min(texAspect / planeAspect, 1.0)
    );
    return vec2(
      uv.x * ratio.x + (1.0 - ratio.x) * 0.5,
      uv.y * ratio.y + (1.0 - ratio.y) * 0.5
    );
  }

  float roundedBoxSDF(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + vec2(r);
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    float aspect = uPlaneAspect.x;
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    vec2 b = vec2(aspect, 1.0) * 0.5;
    float d = roundedBoxSDF(p, b, uBorderRadius);

    float cornerAlpha = 1.0 - smoothstep(0.0, 0.004, d);
    if (cornerAlpha <= 0.001) discard;

    vec2 uv = coverUv(vUv, uPlaneAspect.x, uTexAspect.x);
    vec4 texColor = texture2D(uTexture, uv);
    gl_FragColor = vec4(texColor.rgb, texColor.a * cornerAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function CurvedPanorama({
  images = DEFAULT_PANORAMA_IMAGES,
  defaultMode = "step_pause",
  tilt = -10,
  soundEnabled = true,
  compact = false,
  className,
}: CurvedPanoramaProps) {
  const prefersReduced = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [mode, setMode] = useState<"step_pause" | "continuous">(defaultMode);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartSlotRef = useRef(0);
  const slotPosRef = useRef(0);
  const velocityRef = useRef(0);
  const manualActiveRef = useRef(false);
  const interactedRef = useRef(false);
  const lastCrossSlotRef = useRef(-1);

  const ringImages = useMemo(() => {
    const src = images.length > 0 ? images : DEFAULT_PANORAMA_IMAGES;
    const out: string[] = [];
    for (let i = 0; i < 14; i++) out.push(src[i % src.length]);
    return out;
  }, [images]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const N = ringImages.length;
    const cardWidth = 315;
    const cardHeight = 415;
    const spacing = 64;
    const naturalRadius = (N * (cardWidth + spacing)) / (2 * Math.PI);
    const cylinderRadius = Math.max(520, naturalRadius * 1.28);
    const angleStep = (2 * Math.PI) / N;
    const normRadius = 18 / cardHeight;
    const tiltRad = (tilt * Math.PI) / 180;

    const scene = new THREE.Scene();
    const pivotGroup = new THREE.Group();
    pivotGroup.rotation.x = tiltRad;
    pivotGroup.position.set(0, 0, 0);
    scene.add(pivotGroup);

    const camera = new THREE.PerspectiveCamera(40, 16 / 9, 1, 9000);
    camera.position.set(0, 0, 1680);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setClearColor(0x000000, 0);

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(rect.width, rect.height, false);
      const asp = rect.width / rect.height;
      camera.aspect = asp;
      const comp = asp < 1.5 ? Math.min(2.1, (1.5 / asp) * 0.72 + 0.28) : 1.0;
      camera.position.set(0, 0, 1640 * comp);
      camera.updateProjectionMatrix();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");

    const cardGeom = new THREE.PlaneGeometry(
      cardWidth,
      cardHeight,
      CARD_PLANE_SEGMENTS,
      1
    );

    const cardMats: THREE.ShaderMaterial[] = [];
    const cardMeshes: THREE.Mesh[] = [];
    const textures: THREE.Texture[] = [];

    ringImages.forEach((url, i) => {
      const mat = new THREE.ShaderMaterial({
        vertexShader: cardVertexShader,
        fragmentShader: cardFragmentShader,
        uniforms: {
          uRadius: { value: cylinderRadius },
          uCardAngle: { value: i * angleStep },
          uTexture: { value: null },
          uPlaneAspect: { value: new THREE.Vector2(cardWidth / cardHeight, 1) },
          uTexAspect: { value: new THREE.Vector2(1, 1) },
          uBorderRadius: { value: normRadius },
          uOpacity: { value: 1 },
        },
        side: THREE.DoubleSide,
        transparent: true,
        depthTest: true,
        depthWrite: false,
      });

      const tex = loader.load(url, (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.minFilter = THREE.LinearFilter;
        loaded.magFilter = THREE.LinearFilter;
        const img = loaded.image as { width?: number; height?: number } | undefined;
        const ta = img?.width && img?.height ? img.width / img.height : 1;
        mat.uniforms.uTexAspect.value.set(ta, 1);
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      mat.uniforms.uTexture.value = tex;
      textures.push(tex);

      const cMesh = new THREE.Mesh(cardGeom, mat);
      cMesh.frustumCulled = false;
      pivotGroup.add(cMesh);

      cardMats.push(mat);
      cardMeshes.push(cMesh);
    });

    let rafId = 0;
    let startTime = performance.now();
    let lastTime = startTime;
    const twoPi = Math.PI * 2;

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      let slot = slotPosRef.current;

      if (prefersReduced) {
        slot = 0;
      } else if (isDraggingRef.current) {
        slot = slotPosRef.current;
      } else if (manualActiveRef.current) {
        if (Math.abs(velocityRef.current) > 0.06) {
          slotPosRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.pow(0.08, dt);
        } else {
          const snap = Math.round(slotPosRef.current);
          slotPosRef.current +=
            (snap - slotPosRef.current) * Math.min(1, dt * 8);
          if (Math.abs(snap - slotPosRef.current) < 0.002) {
            slotPosRef.current = snap;
            manualActiveRef.current = false;
            startTime = now - snap * 1850;
          }
        }
        slot = slotPosRef.current;
      } else {
        const elapsed = (now - startTime) / 1000;
        if (modeRef.current === "continuous") {
          slot = elapsed * 0.42;
        } else {
          const pauseSec = 1.05;
          const moveSec = 0.8;
          const stepSec = pauseSec + moveSec;
          const idx = Math.floor(elapsed / stepSec);
          const inStep = elapsed % stepSec;
          slot =
            inStep <= pauseSec
              ? idx
              : idx + easeInOutCubic((inStep - pauseSec) / moveSec);
        }
        slotPosRef.current = slot;
      }

      const crossIdx = Math.floor(slot + 0.5);
      if (
        soundEnabled &&
        !compact &&
        interactedRef.current &&
        lastCrossSlotRef.current !== -1 &&
        lastCrossSlotRef.current !== crossIdx
      ) {
        playSound("tick");
      }
      lastCrossSlotRef.current = crossIdx;

      const carouselAngle = -slot * angleStep;

      for (let i = 0; i < N; i++) {
        let angle = (carouselAngle + i * angleStep) % twoPi;
        while (angle > Math.PI) angle -= twoPi;
        while (angle < -Math.PI) angle += twoPi;

        const zCurved = cylinderRadius * (Math.cos(angle) - 1.0);
        const zWorld = zCurved * Math.cos(tiltRad);

        cardMats[i].uniforms.uCardAngle.value = angle;
        cardMeshes[i].renderOrder = Math.round(zWorld + 4001);
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      cardGeom.dispose();
      cardMats.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, [compact, prefersReduced, ringImages, soundEnabled, tilt]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compact) return;
    interactedRef.current = true;
    isDraggingRef.current = true;
    manualActiveRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartSlotRef.current = slotPosRef.current;
    velocityRef.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = dragStartXRef.current - e.clientX;
    const target = dragStartSlotRef.current + dx / 180;
    velocityRef.current = (target - slotPosRef.current) * 24;
    slotPosRef.current = target;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div
      className={cn(
        "relative flex w-full flex-col items-center font-sans select-none",
        className
      )}
    >
      <div
        ref={wrapRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={cn(
          "relative w-full overflow-hidden touch-none",
          compact ? "h-[210px]" : "h-[360px] cursor-grab active:cursor-grabbing"
        )}
      >
        <canvas ref={canvasRef} className="block size-full" />
      </div>

      {/* Quiet Borderless Apple Glass Controls */}
      {!compact && (
        <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[rgba(226,228,234,0.72)] p-1 backdrop-blur-[56px] dark:bg-[#191922]">
          <button
            type="button"
            onClick={() => {
              interactedRef.current = true;
              manualActiveRef.current = false;
              setMode("step_pause");
              if (soundEnabled) playSound("tick");
            }}
            className={cn(
              "h-7 cursor-pointer rounded-full px-3 text-[11.5px] font-medium transition-colors",
              mode === "step_pause"
                ? "bg-white text-zinc-900 dark:bg-[#2a2a38] dark:text-white"
                : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            )}
          >
            Step Arc
          </button>
          <button
            type="button"
            onClick={() => {
              interactedRef.current = true;
              manualActiveRef.current = false;
              setMode("continuous");
              if (soundEnabled) playSound("tick");
            }}
            className={cn(
              "h-7 cursor-pointer rounded-full px-3 text-[11.5px] font-medium transition-colors",
              mode === "continuous"
                ? "bg-white text-zinc-900 dark:bg-[#2a2a38] dark:text-white"
                : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            )}
          >
            Continuous
          </button>
        </div>
      )}
    </div>
  );
}

export default CurvedPanorama;
