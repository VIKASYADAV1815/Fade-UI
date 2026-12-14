"use client";

import type { DiffSpan } from "./types";

export function toneClass(tone?: DiffSpan["tone"]) {
  switch (tone) {
    case "keyword":
      return "text-[#af00db] dark:text-[#c586c0]";
    case "tag":
      return "text-[#0b7285] dark:text-[#569cd6]";
    case "type":
      return "text-[#0f766e] dark:text-[#4ec9b0]";
    case "prop":
      return "text-[#0284c7] dark:text-[#9cdcfe]";
    case "string":
      return "text-[#b45309] dark:text-[#ce9178]";
    case "comment":
      return "text-[#15803d]/80 dark:text-[#6a9955]";
    default:
      return "text-[#1f2328] dark:text-[#d4d4d4]";
  }
}
