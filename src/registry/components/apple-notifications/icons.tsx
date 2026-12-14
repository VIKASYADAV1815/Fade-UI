"use client";

import { useId } from "react";

/* ==========================================================================
   CRISP BRAND SQUIRCLE ICONS (Unique SVG IDs per instance — Zero Collisions)
   ========================================================================== */

export function InstagramIcon() {
  const uid = useId();
  return (
    <svg viewBox="0 0 132 132" className="size-full" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-a`} cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect width="132" height="132" rx="30" fill={`url(#${uid}-a)`} />
      <rect
        x="26"
        y="26"
        width="80"
        height="80"
        rx="22"
        fill="none"
        stroke="#fff"
        strokeWidth="9.5"
      />
      <circle
        cx="66"
        cy="66"
        r="19"
        fill="none"
        stroke="#fff"
        strokeWidth="9.5"
      />
      <circle cx="91.5" cy="40.5" r="5.5" fill="#fff" />
    </svg>
  );
}

export function WhatsAppIcon() {
  const uid = useId();
  return (
    <svg viewBox="0 0 512 512" className="size-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-wa`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#5ef778" />
          <stop offset="100%" stopColor="#22b638" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="116" fill={`url(#${uid}-wa)`} />
      <path
        fill="#fff"
        fillRule="evenodd"
        d="M379.56 131.67A172.4 172.4 0 0 0 256.67 80.73C161 80.73 83.05 158.64 83.05 254.42a173.47 173.47 0 0 0 23.05 86.66l-24.52 89.53 91.56-24a173.23 173.23 0 0 0 83.53 21.5h.07c95.63 0 173.6-77.93 173.64-173.71a172.6 172.6 0 0 0-50.78-122.73ZM256.74 400.1a144.15 144.15 0 0 1-73.45-20.09l-5.26-3.13-54.58 14.31 14.56-53.19-3.42-5.45a144.37 144.37 0 0 1-22.13-77.12c0-79.67 64.84-144.5 144.55-144.5s144.5 64.84 144.54 144.52-64.82 144.53-144.81 144.65Zm79.31-108.31c-4.34-2.17-25.69-12.67-29.68-14.12s-6.87-2.17-9.76 2.17c-2.9 4.34-11.22 14.12-13.75 17s-5.06 3.25-9.4 1.09-18.35-6.77-34.95-21.57c-13-11.6-21.77-25.92-24.31-30.26s-.27-6.69 1.9-8.85c2-1.94 4.34-5.06 6.51-7.59s3.08-4.16 4.52-7.05.72-5.42-.36-7.59-9.76-23.51-13.38-32.18c-3.52-8.45-7.1-7.31-9.76-7.44s-5.43-.13-8.32-.13-7.6 1.09-11.57 5.42-15.19 14.83-15.19 36.16 15.55 42 17.72 44.85 30.6 46.73 74.15 65.52c30.29 13.07 36.46 10.45 43.14 9.81s21.71-8.85 24.79-17.39 3.08-15.91 2.17-17.39c-.91-1.48-3.26-2.31-7.6-4.48Z"
      />
    </svg>
  );
}

export function GmailIcon() {
  return (
    <div className="flex size-full items-center justify-center bg-white p-2">
      <svg viewBox="0 0 122.88 92.12" className="size-full" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M8.36 92.12h19.54V44.67L0 23.76v60.08C0 88.42 3.78 92.12 8.36 92.12z"
        />
        <path
          fill="#34A853"
          d="M94.97 92.12h19.54c4.67 0 8.36-3.78 8.36-8.36v-60L94.97 44.67V92.12z"
        />
        <path
          fill="#FBBC04"
          d="M94.97 8.4v36.27l27.91-20.91V12.58c0-10.37-11.82-16.25-20.11-10.05L94.97 8.4z"
        />
        <polygon
          fill="#EA4335"
          points="27.9 44.67 27.9 8.4 61.44 33.57 94.97 8.4 94.97 44.67 61.44 69.76 27.9 44.67"
        />
        <path
          fill="#C5221F"
          d="M0 12.58v11.18l27.91 20.91V8.4l-7.8-5.87C11.82-3.66 0 2.29 0 12.58z"
        />
      </svg>
    </div>
  );
}

export function AppleCalendarIcon() {
  const now = new Date();
  const month = now.toLocaleDateString("en-US", { month: "short" });
  const day = now.getDate();
  return (
    <div className="flex size-full flex-col overflow-hidden bg-white">
      <div className="bg-[#ff3b30] py-[2px] text-center text-[7px] font-semibold uppercase tracking-[0.06em] text-white">
        {month}
      </div>
      <div className="flex flex-1 items-center justify-center text-[15px] font-semibold leading-none tracking-[-0.03em] text-neutral-900 tabular-nums">
        {day}
      </div>
    </div>
  );
}

export function MessagesIcon() {
  const uid = useId();
  return (
    <svg viewBox="0 0 100 100" className="size-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-msg`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#66f77b" />
          <stop offset="100%" stopColor="#26c43e" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="22" fill={`url(#${uid}-msg)`} />
      <path
        fill="#fff"
        d="M50 23c-17.6 0-31.8 11.4-31.8 25.5 0 7.7 4.3 14.6 11.1 19.3-.8 4.4-2.8 8.3-5.2 10.6 5.9-.5 11.7-2.6 15.8-5.5 3.1.8 6.5 1.2 10.1 1.2 17.6 0 31.8-11.4 31.8-25.6C81.8 34.4 67.6 23 50 23z"
      />
    </svg>
  );
}
