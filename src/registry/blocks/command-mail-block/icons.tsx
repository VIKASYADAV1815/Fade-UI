"use client";

import React, { useEffect, useId, useState } from "react";
import { FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BrandSenderId, CommandMailPerson } from "./types";

export function FadeCommandMark({ className = "size-4" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn(className, "shrink-0")} aria-hidden="true">
      <defs>
        <linearGradient id={`cm-r-${uid}`} x1="9" y1="2" x2="22" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.48" />
          <stop offset="0.55" stopColor="currentColor" stopOpacity="0.18" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={`cm-f-${uid}`} x1="2" y1="7" x2="17" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.96" />
          <stop offset="0.58" stopColor="currentColor" stopOpacity="0.66" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <path
        d="M12.2 2.4H18.4C20.2 2.4 21.6 3.8 21.6 5.6V11.8C21.6 14.3 19.6 16.3 17.1 16.3H11.4C9.5 16.3 8 14.8 8 12.9V6.6C8 4.3 9.9 2.4 12.2 2.4Z"
        fill={`url(#cm-r-${uid})`}
      />
      <path
        d="M6.8 7.5H12.9C14.7 7.5 16.2 9 16.2 10.8V17C16.2 19.5 14.2 21.6 11.7 21.6H5.6C3.8 21.6 2.4 20.2 2.4 18.4V11.9C2.4 9.5 4.4 7.5 6.8 7.5Z"
        fill={`url(#cm-f-${uid})`}
      />
    </svg>
  );
}

export function BrandSenderIcon({
  brand,
  className = "size-3.5",
}: {
  brand: BrandSenderId;
  className?: string;
}) {
  if (brand === "stripe") {
    return (
      <svg viewBox="0 0 24 24" className={cn(className, "shrink-0")} aria-hidden="true">
        <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#635BFF" />
        <path
          d="M11.6 9.8c0-.65.54-.95 1.42-.95 1.24 0 2.74.38 3.88 1.02V6.65C15.65 6.18 14.38 6 13.02 6 9.95 6 8 7.56 8 10.12c0 3.92 5.38 3.28 5.38 4.97 0 .77-.67 1.02-1.6 1.02-1.38 0-3.04-.55-4.26-1.26v3.26c1.38.58 2.86.88 4.26.88 3.16 0 5.22-1.5 5.22-4.12 0-4.22-5.4-3.48-5.4-5.07Z"
          fill="#ffffff"
        />
      </svg>
    );
  }
  if (brand === "linear") {
    return (
      <svg viewBox="0 0 100 100" fill="none" className={cn(className, "shrink-0")} aria-hidden="true">
        <path
          fill="#5E6AD2"
          d="M1.225 61.523c-.222-.949.908-1.546 1.597-.857l36.512 36.512c.69.69.092 1.82-.857 1.597-18.425-4.323-32.93-18.827-37.252-37.252ZM.002 46.889a.99.99 0 0 0 .29.76L52.35 99.71c.201.2.478.307.76.29 2.37-.149 4.695-.46 6.963-.927.765-.157 1.03-1.096.478-1.648L2.576 39.448c-.552-.551-1.491-.286-1.648.479a50.067 50.067 0 0 0-.926 6.962ZM4.21 29.705a.988.988 0 0 0 .208 1.1l64.776 64.776c.289.29.726.375 1.1.208a49.908 49.908 0 0 0 5.185-2.684.981.981 0 0 0 .183-1.54L8.436 24.336a.981.981 0 0 0-1.541.183 49.896 49.896 0 0 0-2.684 5.185Zm8.448-11.631a.986.986 0 0 1-.045-1.354C21.78 6.46 35.111 0 49.952 0 77.592 0 100 22.407 100 50.048c0 14.84-6.46 28.172-16.72 37.338a.986.986 0 0 1-1.354-.045L12.659 18.074Z"
        />
      </svg>
    );
  }
  if (brand === "vercel") {
    return (
      <svg viewBox="0 0 24 24" className={cn(className, "shrink-0")} aria-hidden="true">
        <path d="M12 3.5L21.5 20H2.5L12 3.5Z" fill="currentColor" />
      </svg>
    );
  }
  if (brand === "figma") {
    return (
      <svg viewBox="0 0 54 80" fill="none" className={cn(className, "shrink-0")} aria-hidden="true">
        <path d="M13.3333 80C20.6933 80 26.6667 74.0267 26.6667 66.6667V53.3333H13.3333C5.97333 53.3333 0 59.3067 0 66.6667C0 74.0267 5.97333 80 13.3333 80Z" fill="#0ACF83" />
        <path d="M0 40C0 32.64 5.97333 26.6667 13.3333 26.6667H26.6667V53.3333H13.3333C5.97333 53.3333 0 47.36 0 40Z" fill="#A259FF" />
        <path d="M0 13.3333C0 5.97333 5.97333 0 13.3333 0H26.6667V26.6667H13.3333C5.97333 26.6667 0 20.6933 0 13.3333Z" fill="#F24E1E" />
        <path d="M26.6667 0H40C47.36 0 53.3333 5.97333 53.3333 13.3333C53.3333 20.6933 47.36 26.6667 40 26.6667H26.6667V0Z" fill="#FF7262" />
        <path d="M53.3333 40C53.3333 47.36 47.36 53.3333 40 53.3333C32.64 53.3333 26.6667 47.36 26.6667 40C26.6667 32.64 32.64 26.6667 40 26.6667C47.36 26.6667 53.3333 32.64 53.3333 40Z" fill="#1ABCFE" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={cn(className, "shrink-0")} aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1-.02-1.96-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.05 11.05 0 015.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.51 11.51 0 0023.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

export function PersonAvatar({
  person,
  size = "sm",
  className,
}: {
  person: CommandMailPerson;
  size?: "xs" | "sm" | "md";
  className?: string;
}) {
  const [err, setErr] = useState(false);

  useEffect(() => {
    setErr(false);
  }, [person.avatarUrl]);

  const dim =
    size === "xs"
      ? "size-5.5 text-[9px]"
      : size === "md"
        ? "size-8 text-[11px]"
        : "size-7 text-[10px]";

  if (person.brand) {
    return (
      <span
        className={cn(
          dim,
          "grid shrink-0 place-items-center rounded-[8px] bg-black/[0.045] text-[#18181b] dark:bg-[#23232c] dark:text-[#f4f4f5]",
          className
        )}
      >
        <BrandSenderIcon brand={person.brand} className={size === "xs" ? "size-3" : "size-3.5"} />
      </span>
    );
  }

  if (person.avatarUrl && !err) {
    return (
      <img
        src={person.avatarUrl}
        alt={person.name}
        onError={() => setErr(true)}
        className={cn(
          dim,
          "shrink-0 rounded-full bg-[#e4e4e7] object-cover dark:bg-[#23232c]",
          className
        )}
      />
    );
  }

  return (
    <span
      style={{ backgroundColor: person.color }}
      className={cn(
        dim,
        "grid shrink-0 place-items-center rounded-full font-medium text-white",
        className
      )}
    >
      {person.initials}
    </span>
  );
}

export function FileBadge({ ext, brand }: { ext: string; brand?: BrandSenderId }) {
  if (brand) {
    return (
      <span className="grid size-6.5 shrink-0 place-items-center rounded-[6px] bg-black/[0.045] text-[#18181b] dark:bg-[#23232c] dark:text-[#f4f4f5]">
        <BrandSenderIcon brand={brand} className="size-3.5" />
      </span>
    );
  }
  const clean = ext.toUpperCase().slice(0, 4);
  return (
    <span className="grid size-6.5 shrink-0 place-items-center rounded-[6px] bg-black/[0.05] text-[9px] font-medium text-zinc-600 dark:bg-[#23232c] dark:text-zinc-300">
      {clean === "FILE" ? <FileText className="size-3.5" strokeWidth={1.8} /> : clean}
    </span>
  );
}
