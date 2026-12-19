"use client";

import React, { useId } from "react";

export interface DustbinRenderProps {
  /** Hinged lid angle in degrees (negative = open backward on right hinge, 0 = shut) */
  lidAngle: number;
  /** Body tilt in degrees from impact recoil */
  binTilt: number;
  /** Vertical squash scale around bottom center (1 = neutral) */
  binSquash: number;
  /** Dark mode flag */
  isDark: boolean;
}

/**
 * Layer 1 (Back — z-10): Whisper-soft studio floor shadow + 3D dark interior + sculpted hinged lid.
 */
export function DustbinBackLayer({
  lidAngle,
  binTilt,
  binSquash,
  isDark,
}: DustbinRenderProps) {
  const uid = useId().replace(/:/g, "");
  const scaleX = 1 + (1 - binSquash) * 0.42;

  return (
    <svg
      width="86"
      height="84"
      viewBox="0 0 86 84"
      fill="none"
      aria-hidden="true"
      className="overflow-visible"
    >
      <defs>
        {/* Ultra-soft, natural studio floor shadow (never harsh or dark!) */}
        <radialGradient id={`${uid}-sh`} cx="50%" cy="50%" r="50%">
          <stop
            offset="0%"
            stopColor={isDark ? "rgba(0,0,0,0.34)" : "rgba(24,24,32,0.095)"}
          />
          <stop
            offset="52%"
            stopColor={isDark ? "rgba(0,0,0,0.14)" : "rgba(24,24,32,0.038)"}
          />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>

        {/* Cylindrical metallic/matte lid gradient */}
        <linearGradient id={`${uid}-lid`} x1="18" y1="14" x2="68" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isDark ? "#2d2d39" : "#f6f6fa"} />
          <stop offset="34%" stopColor={isDark ? "#3b3b4b" : "#ffffff"} />
          <stop offset="76%" stopColor={isDark ? "#282833" : "#ececf2"} />
          <stop offset="100%" stopColor={isDark ? "#202029" : "#dcdce4"} />
        </linearGradient>

        {/* Deep matte interior cavity gradient */}
        <linearGradient id={`${uid}-cav`} x1="22" y1="23" x2="64" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isDark ? "#08080c" : "#2d2f3a"} />
          <stop offset="50%" stopColor={isDark ? "#111117" : "#444756"} />
          <stop offset="100%" stopColor={isDark ? "#07070a" : "#252730"} />
        </linearGradient>
      </defs>

      {/* Soft Feathered Ambient Shadow */}
      <ellipse
        cx="43"
        cy="73"
        rx={30 * scaleX}
        ry={7}
        fill={`url(#${uid}-sh)`}
      />
      {/* Subtle Contact Core */}
      <ellipse
        cx="43"
        cy="71.6"
        rx={15.5 * scaleX}
        ry={1.9}
        fill={isDark ? "rgba(0,0,0,0.32)" : "rgba(24,24,32,0.065)"}
      />

      {/* Coupled Bin Body Transform (Bottom-Center Pivot at 43, 71) */}
      <g
        transform={`translate(43 71) rotate(${binTilt.toFixed(2)}) scale(${scaleX.toFixed(3)} ${binSquash.toFixed(3)}) translate(-43 -71)`}
      >
        {/* Back Interior Cavity Mouth */}
        <ellipse
          cx="43"
          cy="24"
          rx="20.2"
          ry="4.6"
          fill={`url(#${uid}-cav)`}
        />

        {/* Rear Inner Rim Edge Catchlight */}
        <path
          d="M23.5 23.6 C25.5 20.6 33.4 19.6 43 19.6 C52.6 19.6 60.5 20.6 62.5 23.6"
          stroke={isDark ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.65)"}
          strokeWidth="0.9"
          fill="none"
        />

        {/* Inner Back Wall */}
        <path
          d="M23 24 L26 61.5 C26.4 66 30.8 69.5 43 69.5 C55.2 69.5 59.6 66 60 61.5 L63 24 Z"
          fill={isDark ? "#0b0b10" : "#343642"}
          opacity="0.92"
        />

        {/* Sculpted Hinged Lid (Right Hinge Knuckle Pivot at 64.2, 22) */}
        <g
          transform={`translate(64.2 22) rotate(${(-lidAngle).toFixed(2)}) translate(-64.2 -22)`}
        >
          {/* Matte Recessed Top Handle */}
          <path
            d="M36 16.5 C36 13.1 38.4 11.4 43 11.4 C47.6 11.4 50 13.1 50 16.5"
            stroke={isDark ? "#4a4a5c" : "#9898a6"}
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
          />
          {/* Beveled Lid Dome Cap */}
          <path
            d="M20.5 18.4 C20.5 16.3 22.2 15.2 24.4 15.2 H61.6 C63.8 15.2 65.5 16.3 65.5 18.4 V20.8 C65.5 21.8 64.7 22.5 63.6 22.5 H22.4 C21.3 22.5 20.5 21.8 20.5 20.8 V18.4 Z"
            fill={`url(#${uid}-lid)`}
            stroke={isDark ? "none" : "rgba(20,20,28,0.12)"}
            strokeWidth="0.9"
          />
          {/* Lid Top Specular Keylight */}
          <line
            x1="24.5"
            y1="16.5"
            x2="61.5"
            y2="16.5"
            stroke={isDark ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.95)"}
            strokeWidth="1"
            strokeLinecap="round"
          />
          {/* Underside Lid Bevel Shadow */}
          <line
            x1="22.5"
            y1="21.5"
            x2="63.5"
            y2="21.5"
            stroke={isDark ? "rgba(0,0,0,0.45)" : "rgba(20,20,28,0.1)"}
            strokeWidth="0.9"
          />
          {/* Metallic Hinge Knuckle */}
          <circle
            cx="64.2"
            cy="21.8"
            r="2.1"
            fill={isDark ? "#3f3f4e" : "#d4d4dc"}
            stroke={isDark ? "none" : "rgba(20,20,28,0.16)"}
            strokeWidth="0.7"
          />
          <circle
            cx="64.2"
            cy="21.8"
            r="0.85"
            fill={isDark ? "#66667a" : "#71717a"}
          />
        </g>
      </g>
    </svg>
  );
}

/**
 * Layer 2 (Front — z-30): Industrial 3D-shaded cylindrical tapered bin shell + embossed flutes + base plinth.
 */
export function DustbinFrontLayer({
  binTilt,
  binSquash,
  isDark,
}: Omit<DustbinRenderProps, "lidAngle">) {
  const uid = useId().replace(/:/g, "");
  const scaleX = 1 + (1 - binSquash) * 0.42;

  return (
    <svg
      width="86"
      height="84"
      viewBox="0 0 86 84"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none overflow-visible"
    >
      <defs>
        {/* True 3D Cylindrical Horizontal Studio Shading (Rim Light -> Highlight -> Mid -> Core Shadow -> Bounce) */}
        <linearGradient id={`${uid}-cyl`} x1="22" y1="44" x2="64" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isDark ? "#23232d" : "#ebebf1"} />
          <stop offset="28%" stopColor={isDark ? "#323240" : "#ffffff"} />
          <stop offset="56%" stopColor={isDark ? "#24242f" : "#f3f3f7"} />
          <stop offset="86%" stopColor={isDark ? "#1a1a22" : "#e2e2ea"} />
          <stop offset="100%" stopColor={isDark ? "#21212b" : "#d8d8e2"} />
        </linearGradient>

        {/* Collar Band Gradient */}
        <linearGradient id={`${uid}-collar`} x1="21" y1="26" x2="65" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isDark ? "#2c2c38" : "#f2f2f7"} />
          <stop offset="32%" stopColor={isDark ? "#3d3d4d" : "#ffffff"} />
          <stop offset="85%" stopColor={isDark ? "#21212b" : "#e3e3ec"} />
          <stop offset="100%" stopColor={isDark ? "#282834" : "#dadbe4"} />
        </linearGradient>
      </defs>

      <g
        transform={`translate(43 71) rotate(${binTilt.toFixed(2)}) scale(${scaleX.toFixed(3)} ${binSquash.toFixed(3)}) translate(-43 -71)`}
      >
        {/* Tapered Cylindrical Front Body */}
        <path
          d="M22.5 24.4 C22.5 27.3 31.6 28.8 43 28.8 C54.4 28.8 63.5 27.3 63.5 24.4 L59.8 62.5 C59.4 66.8 55.6 69.8 50.6 69.8 H35.4 C30.4 69.8 26.6 66.8 26.2 62.5 L22.5 24.4 Z"
          fill={`url(#${uid}-cyl)`}
          stroke={isDark ? "none" : "rgba(20,20,28,0.11)"}
          strokeWidth="0.9"
        />

        {/* Stepped Upper Collar Ring */}
        <path
          d="M22 24.2 C22 27.2 31.4 28.8 43 28.8 C54.6 28.8 64 27.2 64 24.2 L63.5 28.2 C63.5 31 54.3 32.5 43 32.5 C31.7 32.5 22.5 31 22.5 28.2 L22 24.2 Z"
          fill={`url(#${uid}-collar)`}
          stroke={isDark ? "none" : "rgba(20,20,28,0.08)"}
          strokeWidth="0.7"
        />

        {/* Crisp Front Rim Top Highlight */}
        <path
          d="M22.8 24.6 C24.2 27.2 32.4 28.6 43 28.6 C53.6 28.6 61.8 27.2 63.2 24.6"
          stroke={isDark ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.95)"}
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Dual-Tone Embossed Vertical Flutes (Dark Groove + Bright Catchlight) */}
        {[
          { x1: 33.4, x2: 34.8 },
          { x1: 43, x2: 43 },
          { x1: 52.6, x2: 51.2 },
        ].map((f, idx) => (
          <g key={idx}>
            <line
              x1={f.x1}
              y1="36.5"
              x2={f.x2}
              y2="61"
              stroke={isDark ? "rgba(0,0,0,0.38)" : "rgba(20,20,28,0.11)"}
              strokeWidth="1.45"
              strokeLinecap="round"
            />
            <line
              x1={f.x1 + 1.2}
              y1="36.8"
              x2={f.x2 + 1.2}
              y2="61"
              stroke={isDark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.85)"}
              strokeWidth="0.95"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Subtle Recessed Matte Base Plinth / Foot Pedal Lip */}
        <path
          d="M36.5 67.2 H49.5 C50.3 67.2 51 67.9 51 68.7 V69.8 H35 V68.7 C35 67.9 35.7 67.2 36.5 67.2 Z"
          fill={isDark ? "#2d2d38" : "#d4d4de"}
        />
      </g>
    </svg>
  );
}
