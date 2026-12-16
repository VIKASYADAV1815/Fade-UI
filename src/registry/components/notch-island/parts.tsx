"use client";

import { AnimatePresence, motion } from "framer-motion";

const CELLS = [
  { color: "#FBBF24", delay: 0, opacity: [1, 0.45, 0.85, 1] },
  { color: "#FDE68A", delay: 0.35, opacity: [0.55, 1, 0.45, 0.55] },
  { color: "#B45309", delay: 0.7, opacity: [0.35, 0.7, 1, 0.35] },
  { color: "#FCD34D", delay: 1.05, opacity: [0.85, 0.4, 0.95, 0.85] },
];

/** Glowing 2x2 amber pixel grid */
export function WarmGridIcon({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <span
      aria-hidden
      className="inline-grid shrink-0 grid-cols-2 gap-[2px]"
      style={{ filter: "drop-shadow(0 0 6px rgba(251, 191, 36, 0.5))" }}
    >
      {CELLS.map((cell) => (
        <motion.span
          key={cell.color}
          className="size-[4px] rounded-[1px]"
          style={{ backgroundColor: cell.color }}
          animate={reduceMotion ? undefined : { opacity: cell.opacity }}
          transition={
            reduceMotion
              ? undefined
              : { duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: cell.delay }
          }
        />
      ))}
    </span>
  );
}

export function RollingDigit({ digit, reduceMotion }: { digit: string; reduceMotion: boolean }) {
  if (reduceMotion) return <span className="inline-block w-[5.8px] text-center">{digit}</span>;
  return (
    <span className="relative inline-flex h-[12px] w-[5.8px] justify-center overflow-hidden align-middle">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={digit}
          initial={{ y: 8, opacity: 0, filter: "blur(1px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: -8, opacity: 0, filter: "blur(1px)" }}
          transition={{ type: "spring", stiffness: 460, damping: 30, mass: 0.55 }}
          className="leading-[12px]"
        >
          {digit}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
