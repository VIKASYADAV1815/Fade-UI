"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { TAG_DOTS, TAG_STYLES } from "./constants";
import type { TaskTag } from "./types";

type AddTaskModalProps = {
  isOpen: boolean;
  columnTitle: string;
  accentStyle?: React.CSSProperties;
  onClose: () => void;
  onSubmit: (data: { content: string; tag: TaskTag; image?: string }) => void;
};

export function AddTaskModal({
  isOpen,
  columnTitle,
  accentStyle,
  onClose,
  onSubmit,
}: AddTaskModalProps) {
  const [content, setContent] = useState("");
  const [tag, setTag] = useState<TaskTag>("Design");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setContent("");
    setTag("Design");
    setImagePreview(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onSubmit({ content: content.trim(), tag, image: imagePreview ?? undefined });
    reset();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-3 @max-[560px]:items-end @max-[560px]:p-1.5">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={handleClose}
            className="absolute inset-0 rounded-[14px] bg-black/22 backdrop-blur-[3px]"
          />

          {/* Compact Concentric Tactile Modal (p-[3px] bezel) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.95, y: -4, filter: "blur(4px)" }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[330px] @max-[560px]:max-w-none rounded-[14px] border border-black/[0.085] bg-[#f2f2f4] p-[3px] shadow-[0_24px_60px_-18px_rgba(15,23,42,0.25),0_2px_8px_rgba(15,23,42,0.06)] dark:border-white/[0.1] dark:bg-[#0e0e12] dark:shadow-[0_28px_64px_-16px_rgba(0,0,0,0.82)]"
          >
            {/* Top Header Strip */}
            <div className="flex items-center justify-between px-2.5 py-1.5">
              <div className="flex items-baseline gap-2">
                <h3 className="text-[12px] font-medium tracking-[-0.015em] text-foreground">
                  New task
                </h3>
                <span className="text-[10.5px] text-muted-foreground/75">
                  {columnTitle}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={handleClose}
                className="grid size-5.5 cursor-pointer place-items-center rounded-[6px] text-muted-foreground transition-colors hover:bg-black/[0.055] hover:text-foreground dark:hover:bg-white/[0.08]"
              >
                <X className="size-3.5" />
              </button>
            </div>

            {/* Elevated Pure-White Form Card */}
            <form
              onSubmit={handleSubmit}
              className="space-y-3 rounded-[11px] border border-black/[0.07] bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.045),0_6px_16px_-6px_rgba(15,23,42,0.08)] dark:border-white/[0.08] dark:bg-[#16161c]"
            >
              <div>
                <label className="mb-1 block text-[10.5px] font-medium text-muted-foreground">
                  Task title
                </label>
                <input
                  autoFocus
                  enterKeyHint="done"
                  type="text"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="What needs to be shipped?"
                  className="h-8.5 w-full rounded-[8px] border border-black/[0.08] bg-[#fafafa] px-2.5 text-[12px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-black/[0.22] focus:bg-white dark:border-white/[0.1] dark:bg-[#111116] dark:focus:border-white/[0.22]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[10.5px] font-medium text-muted-foreground">
                  Tag
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["Design", "Dev", "Marketing"] as const).map((t) => {
                    const active = tag === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTag(t)}
                        className={cn(
                          "flex h-7.5 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] border text-[11px] font-medium transition-all",
                          active
                            ? TAG_STYLES[t]
                            : "border-black/[0.07] bg-[#f8f8fa] text-muted-foreground hover:text-foreground dark:border-white/[0.08] dark:bg-[#111116]"
                        )}
                      >
                        <span
                          className={cn("size-1.5 rounded-full", TAG_DOTS[t])}
                        />
                        <span>{t}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10.5px] font-medium text-muted-foreground">
                  Cover image (optional)
                </label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex h-8.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border border-dashed border-black/[0.12] text-[11.5px] text-muted-foreground transition-colors hover:border-black/[0.22] hover:text-foreground dark:border-white/[0.14]"
                >
                  <ImagePlus className="size-3.5" />
                  <span>{imagePreview ? "Change image" : "Upload image"}</span>
                </button>
                {imagePreview && (
                  <div className="mt-2 h-14 w-full overflow-hidden rounded-[7px] border border-black/[0.07] dark:border-white/[0.08]">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="size-full object-cover"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={!content.trim()}
                style={accentStyle}
                className="tactile-btn tactile-btn-primary h-8.5 w-full text-[12px] disabled:cursor-not-allowed disabled:opacity-45"
              >
                Create task
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
