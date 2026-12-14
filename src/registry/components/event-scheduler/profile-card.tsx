"use client";

import { CalendarPlus, MapPin, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { COVER_IMAGE, USER_IMAGE } from "./constants";

type ProfileCardProps = {
  isOpen: boolean;
  onClose: () => void;
  onScheduleDay?: () => void;
};

export function ProfileCard({
  isOpen,
  onClose,
  onScheduleDay,
}: ProfileCardProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-3">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/22 backdrop-blur-[3px]"
          />

          {/* Compact Concentric Tactile Inner Card (p-[3px] bezel) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.95, y: -4, filter: "blur(4px)" }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[308px] rounded-[14px] border border-black/[0.085] bg-[#f2f2f4] p-[3px] shadow-[0_24px_60px_-18px_rgba(15,23,42,0.25),0_2px_8px_rgba(15,23,42,0.06)] dark:border-white/[0.1] dark:bg-[#0e0e12] dark:shadow-[0_28px_64px_-16px_rgba(0,0,0,0.82)]"
          >
            {/* Top Identity Header */}
            <div className="flex items-center justify-between gap-2 px-2 py-1.5">
              <div className="flex items-center gap-2">
                <div className="size-7 shrink-0 overflow-hidden rounded-full ring-1 ring-black/[0.08] dark:ring-white/[0.14]">
                  <img
                    src={USER_IMAGE}
                    alt="Vikas Yadav"
                    className="size-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-[12px] font-medium leading-tight text-foreground">
                    Vikas Yadav
                  </h3>
                  <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <MapPin className="size-2.5 shrink-0 opacity-70" />
                    <span className="truncate">Designer · Dehradun</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close milestone"
                onClick={onClose}
                className="grid size-5.5 shrink-0 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.055] hover:text-foreground dark:hover:bg-white/[0.08]"
              >
                <X className="size-3.5" />
              </button>
            </div>

            {/* Elevated Pure-White Inner Card (concentric R=11px) */}
            <div className="overflow-hidden rounded-[11px] border border-black/[0.07] bg-white p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.045),0_6px_16px_-6px_rgba(15,23,42,0.08)] dark:border-white/[0.08] dark:bg-[#16161c] dark:shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
              <div className="relative h-24 overflow-hidden rounded-[8px]">
                <img
                  src={COVER_IMAGE}
                  alt="Dehradun Hills"
                  className="size-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                <span className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-[5px] bg-white/90 px-2 py-0.5 text-[10px] font-medium text-neutral-900 backdrop-blur-sm">
                  <span className="size-1.5 rounded-full bg-[#2563eb]" />
                  Milestone · Day 15
                </span>
              </div>

              <div className="px-2 pb-1.5 pt-2">
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  Portfolio review and design milestone celebration with the
                  Fade UI studio team.
                </p>

                {onScheduleDay && (
                  <button
                    type="button"
                    onClick={onScheduleDay}
                    className="mt-2.5 flex h-7.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[7px] border border-black/[0.08] bg-[#f8f8fa] text-[11px] font-medium text-foreground transition-colors hover:bg-black/[0.04] dark:border-white/[0.1] dark:bg-white/[0.05] dark:hover:bg-white/[0.09]"
                  >
                    <CalendarPlus className="size-3 text-muted-foreground" />
                    <span>Schedule on this day</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
