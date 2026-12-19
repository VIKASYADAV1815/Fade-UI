"use client";

import React, { useCallback, useEffect, useRef } from "react";
import * as THREE from "three";
import { useReducedMotion } from "framer-motion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface OceanSwellProps {
  /** Editorial image frames crossfaded through the GLSL ocean swell shader */
  images?: string[];
  /** Liquid wave distortion intensity */
  waveIntensity?: number;
  /** Wave vertical frequency */
  waveFrequency?: number;
  /** Wave oscillation speed */
  waveSpeed?: number;
  soundEnabled?: boolean;
  compact?: boolean;
  className?: string;
}

export const DEFAULT_OCEAN_SWELL_IMAGES = [
  "/images/slate/ky2/ky-09.jpg",
  "/images/slate/ky2/ky-10.jpg",
  "/images/slate/ky2/ky-01.webp",
  "/images/slate/ky2/ky-02.webp",
  "/images/slate/ky2/ky-03.webp",
  "/images/slate/ky2/ky-04.webp",
  "/images/slate/ky2/ky-05.webp",
  "/images/slate/ky2/ky-06.webp",
  "/images/slate/ky2/ky-07.webp",
  "/images/slate/ky2/ky-08.webp",
];

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uTexture1;
  uniform sampler2D uTexture2;
  uniform vec2 uPlaneAspect;
  uniform vec2 uTexAspect1;
  uniform vec2 uTexAspect2;
  uniform float uProgress;
  uniform float uTime;
  uniform float uWaveIntensity;
  uniform float uWaveFrequency;
  uniform float uWaveSpeed;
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

  void main() {
    vec2 uv = vUv;
    float swell = sin(uv.y * uWaveFrequency + uTime * uWaveSpeed) * uWaveIntensity * sin(uProgress * 3.14159265);
    vec2 distortedUV1 = clamp(uv + vec2(swell * (1.0 - uProgress), 0.0), 0.001, 0.999);
    vec2 distortedUV2 = clamp(uv - vec2(swell * uProgress, 0.0), 0.001, 0.999);

    vec4 tex1 = texture2D(uTexture1, coverUv(distortedUV1, uPlaneAspect.x, uTexAspect1.x));
    vec4 tex2 = texture2D(uTexture2, coverUv(distortedUV2, uPlaneAspect.x, uTexAspect2.x));

    gl_FragColor = mix(tex1, tex2, uProgress);
    #include <colorspace_fragment>
  }
`;

export function OceanSwell({
  images = DEFAULT_OCEAN_SWELL_IMAGES,
  waveIntensity = 0.055,
  waveFrequency = 10.0,
  waveSpeed = 4.2,
  soundEnabled = true,
  compact = false,
  className,
}: OceanSwellProps) {
  const prefersReduced = useReducedMotion();
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const stepTriggerRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = canvasWrapRef.current;
    if (!container) return;

    const w = compact ? 200 : 296;
    const h = compact ? 250 : 370;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(
      -w / 2,
      w / 2,
      h / 2,
      -h / 2,
      0.1,
      100
    );
    camera.position.set(0, 0, 10);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");

    const aspects = new Array<number>(images.length).fill(w / h);
    let curIdx = 0;
    let nextIdx = images.length > 1 ? 1 : 0;

    const textures = images.map((url, idx) => {
      const tex = loader.load(url, (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.minFilter = THREE.LinearFilter;
        loaded.magFilter = THREE.LinearFilter;
        const img = loaded.image as { width?: number; height?: number } | undefined;
        if (img?.width && img?.height) {
          aspects[idx] = img.width / img.height;
          if (idx === curIdx) material.uniforms.uTexAspect1.value.set(aspects[idx], 1);
          if (idx === nextIdx) material.uniforms.uTexAspect2.value.set(aspects[idx], 1);
        }
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    });

    const geometry = new THREE.PlaneGeometry(w, h, 32, 32);
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uTexture1: { value: textures[curIdx] },
        uTexture2: { value: textures[nextIdx] },
        uPlaneAspect: { value: new THREE.Vector2(w / h, 1) },
        uTexAspect1: { value: new THREE.Vector2(aspects[curIdx], 1) },
        uTexAspect2: { value: new THREE.Vector2(aspects[nextIdx], 1) },
        uWaveIntensity: { value: waveIntensity },
        uWaveFrequency: { value: waveFrequency },
        uWaveSpeed: { value: waveSpeed },
      },
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let holdTimer = 0;
    let transitioning = false;
    let progress = 0;
    const holdDuration = 1.9;
    const swellDuration = 0.85;

    const beginNext = () => {
      if (textures.length <= 1) return;
      if (transitioning) {
        curIdx = nextIdx;
        material.uniforms.uTexture1.value = textures[curIdx];
        material.uniforms.uTexAspect1.value.set(aspects[curIdx], 1);
      }
      nextIdx = (curIdx + 1) % textures.length;
      material.uniforms.uTexture2.value = textures[nextIdx];
      material.uniforms.uTexAspect2.value.set(aspects[nextIdx], 1);
      transitioning = true;
      progress = 0;
      holdTimer = 0;
    };

    stepTriggerRef.current = beginNext;

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      material.uniforms.uTime.value += dt;

      if (transitioning) {
        progress += prefersReduced ? 1 : dt / swellDuration;
        if (progress >= 1) {
          curIdx = nextIdx;
          material.uniforms.uTexture1.value = textures[curIdx];
          material.uniforms.uTexAspect1.value.set(aspects[curIdx], 1);
          material.uniforms.uProgress.value = 0;
          transitioning = false;
          progress = 0;
        } else {
          const smooth = progress * progress * (3 - 2 * progress);
          material.uniforms.uProgress.value = smooth;
        }
      } else if (!prefersReduced) {
        holdTimer += dt;
        if (holdTimer >= holdDuration) {
          beginNext();
        }
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      stepTriggerRef.current = null;
      geometry.dispose();
      material.dispose();
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      container.innerHTML = "";
    };
  }, [compact, images, prefersReduced, waveFrequency, waveIntensity, waveSpeed]);

  const handleClick = useCallback(() => {
    if (compact) return;
    if (soundEnabled) playSound("tick");
    stepTriggerRef.current?.();
  }, [compact, soundEnabled]);

  return (
    <div
      className={cn(
        "relative mx-auto flex items-center justify-center select-none",
        className
      )}
    >
      <div
        ref={canvasWrapRef}
        onClick={handleClick}
        className={cn(
          "overflow-hidden bg-transparent",
          compact ? "h-[250px] w-[200px]" : "h-[370px] w-[296px] cursor-pointer"
        )}
      />
    </div>
  );
}

export default OceanSwell;
