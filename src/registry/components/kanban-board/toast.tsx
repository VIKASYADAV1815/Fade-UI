"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

export function KanbanToast({ message }: { message: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.94, filter: "blur(3px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: 8, scale: 0.94, filter: "blur(3px)" }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none absolute bottom-3 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-black/[0.08] bg-foreground px-3.5 py-1.5 text-[11.5px] font-medium text-background shadow-[0_10px_28px_-10px_rgba(15,23,42,0.35)] dark:border-white/[0.12]"
    >
      <CheckCircle2 className="size-3.5 text-emerald-400 dark:text-emerald-600" />
      <span>{message}</span>
    </motion.div>
  );
}
