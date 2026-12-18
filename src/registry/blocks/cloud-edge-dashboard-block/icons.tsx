import React from "react";
import type { RuntimeKind } from "./types";

export function FadeCloudMark({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
      <rect x="3.5" y="5.5" width="10.5" height="10.5" rx="3.2" fill="currentColor" opacity="0.34" />
      <rect x="10" y="8" width="10.5" height="10.5" rx="3.2" fill="currentColor" />
    </svg>
  );
}

/** Authentic minimalist runtime & edge marks */
export function RuntimeBrandIcon({
  runtime,
  className = "size-3.5",
}: {
  runtime: RuntimeKind;
  className?: string;
}) {
  if (runtime === "nextjs") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="currentColor" />
        <path
          d="M8.8 15.8V8.5l7.9 9.7M15.2 8.5v4.6"
          stroke="white"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="dark:stroke-[#0d0d11]"
        />
      </svg>
    );
  }
  if (runtime === "worker") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <path
          d="M17.2 14.8a3.2 3.2 0 0 0 .4-6.3A5.2 5.2 0 0 0 7.4 7.8a3.8 3.8 0 0 0-.6 7.5h10.4Z"
          fill="#F97316"
          fillOpacity="0.92"
        />
        <path d="M13 10.5 10.5 14h3l-1.5 3.5" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (runtime === "edge") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
        <path d="M12 3.5 21 19H3L12 3.5Z" fill="#2563EB" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
      <path
        d="M12 2.8 19.8 7.3v9.4L12 21.2l-7.8-4.5V7.3L12 2.8Z"
        fill="#10B981"
        fillOpacity="0.18"
        stroke="#10B981"
        strokeWidth="1.7"
      />
      <circle cx="12" cy="12" r="2.6" fill="#10B981" />
    </svg>
  );
}
