import React, { useId } from "react";
import type { LedgerBrandId } from "./types";

/** Authentic Organization Brand Marks on Clean Light Surfaces with Original Brand Colors */
export function CompanyLogo({
  brand,
  className = "size-7",
}: {
  brand: LedgerBrandId;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const tileClass = `${className} grid shrink-0 place-items-center rounded-[7px] bg-[#f4f4f6] p-1.5 ring-1 ring-black/[0.06] dark:bg-[#222230] dark:ring-white/[0.08]`;

  if (brand === "linear") {
    return (
      <span className={tileClass}>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 100 100" className="size-full" aria-hidden="true">
          <path
            fill="#5E6AD2"
            d="M1.225 61.523c-.222-.949.908-1.546 1.597-.857l36.512 36.512c.69.69.092 1.82-.857 1.597-18.425-4.323-32.93-18.827-37.252-37.252ZM.002 46.889a.99.99 0 0 0 .29.76L52.35 99.71c.201.2.478.307.76.29 2.37-.149 4.695-.46 6.963-.927.765-.157 1.03-1.096.478-1.648L2.576 39.448c-.552-.551-1.491-.286-1.648.479a50.067 50.067 0 0 0-.926 6.962ZM4.21 29.705a.988.988 0 0 0 .208 1.1l64.776 64.776c.289.29.726.375 1.1.208a49.908 49.908 0 0 0 5.185-2.684.981.981 0 0 0 .183-1.54L8.436 24.336a.981.981 0 0 0-1.541.183 49.896 49.896 0 0 0-2.684 5.185Zm8.448-11.631a.986.986 0 0 1-.045-1.354C21.78 6.46 35.111 0 49.952 0 77.592 0 100 22.407 100 50.048c0 14.84-6.46 28.172-16.72 37.338a.986.986 0 0 1-1.354-.045L12.659 18.074Z"
          />
        </svg>
      </span>
    );
  }
  if (brand === "raycast") {
    return (
      <span className={tileClass}>
        <svg viewBox="0 0 28 28" fill="none" className="size-full" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M7 18.079V21L0 14L1.46 12.54L7 18.081V18.079ZM9.921 21H7L14 28L15.46 26.54L9.921 21ZM26.535 15.462L27.996 14L13.996 0L12.538 1.466L18.077 7.004H14.73L10.864 3.146L9.404 4.606L11.809 7.01H10.129V17.876H20.994V16.196L23.399 18.6L24.859 17.14L20.994 13.274V9.927L26.535 15.462ZM7.73 6.276L6.265 7.738L7.833 9.304L9.294 7.844L7.73 6.276ZM20.162 18.708L18.702 20.17L20.268 21.738L21.73 20.276L20.162 18.708ZM4.596 9.41L3.134 10.872L7 14.738V11.815L4.596 9.41ZM16.192 21.006H13.268L17.134 24.872L18.596 23.41L16.192 21.006Z"
            fill="#FF6363"
          />
        </svg>
      </span>
    );
  }
  if (brand === "vercel") {
    return (
      <span className={tileClass}>
        <svg viewBox="0 0 512 512" fillRule="evenodd" clipRule="evenodd" className="size-full text-[#141416] dark:text-white" aria-hidden="true">
          <path d="M255.998 48.152L496 463.848H16L255.998 48.152z" fill="currentColor" fillRule="nonzero" />
        </svg>
      </span>
    );
  }
  if (brand === "supabase") {
    return (
      <span className={tileClass}>
        <svg viewBox="0 0 109 113" fill="none" className="size-full" aria-hidden="true">
          <path
            d="M63.7076 110.284C60.8481 113.885 55.0502 111.912 54.9813 107.314L53.9738 40.0627L99.1935 40.0627C107.384 40.0627 111.952 49.5228 106.859 55.9374L63.7076 110.284Z"
            fill={`url(#pdt-sb0-${uid})`}
          />
          <path
            d="M63.7076 110.284C60.8481 113.885 55.0502 111.912 54.9813 107.314L53.9738 40.0627L99.1935 40.0627C107.384 40.0627 111.952 49.5228 106.859 55.9374L63.7076 110.284Z"
            fill={`url(#pdt-sb1-${uid})`}
            fillOpacity="0.2"
          />
          <path
            d="M45.317 2.07103C48.1765 -1.53037 53.9745 0.442937 54.0434 5.041L54.4849 72.2922H9.83113C1.64038 72.2922 -2.92775 62.8321 2.1655 56.4175L45.317 2.07103Z"
            fill="#3ECF8E"
          />
          <defs>
            <linearGradient id={`pdt-sb0-${uid}`} x1="53.9738" y1="54.974" x2="94.1635" y2="71.8295" gradientUnits="userSpaceOnUse">
              <stop stopColor="#249361" />
              <stop offset="1" stopColor="#3ECF8E" />
            </linearGradient>
            <linearGradient id={`pdt-sb1-${uid}`} x1="36.1558" y1="30.578" x2="54.4844" y2="65.0806" gradientUnits="userSpaceOnUse">
              <stop />
              <stop offset="1" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </span>
    );
  }
  if (brand === "cursor") {
    return (
      <svg fill="none" viewBox="0 0 512 512" className={`${className} shrink-0 rounded-[7px]`} aria-hidden="true">
        <defs>
          <linearGradient id={`pdt-cur0-${uid}`} x1="255.428" y1="256" x2="255.428" y2="423" gradientUnits="userSpaceOnUse">
            <stop offset=".16" stopColor="#fff" stopOpacity=".39" />
            <stop offset=".658" stopColor="#fff" stopOpacity=".8" />
          </linearGradient>
          <linearGradient id={`pdt-cur1-${uid}`} x1="404.419" y1="173.015" x2="257.482" y2="261.497" gradientUnits="userSpaceOnUse">
            <stop offset=".182" stopColor="#fff" stopOpacity=".31" />
            <stop offset=".715" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`pdt-cur2-${uid}`} x1="255.428" y1="89" x2="112.292" y2="342.802" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fff" stopOpacity=".6" />
            <stop offset=".667" stopColor="#fff" stopOpacity=".22" />
          </linearGradient>
        </defs>
        <rect width="512" height="512" rx="122" fill="#000" />
        <path d="M255.428 423l148.991-83.5L255.428 256l-148.99 83.5 148.99 83.5z" fill={`url(#pdt-cur0-${uid})`} />
        <path d="M404.419 339.5v-167L255.428 89v167l148.991 83.5z" fill={`url(#pdt-cur1-${uid})`} />
        <path d="M255.428 89l-148.99 83.5v167l148.99-83.5V89z" fill={`url(#pdt-cur2-${uid})`} />
        <path d="M404.419 172.5L255.428 423V256l148.991-83.5z" fill="#E4E4E4" />
        <path d="M404.419 172.5L255.428 256l-148.99-83.5h297.981z" fill="#fff" />
      </svg>
    );
  }
  if (brand === "resend") {
    return (
      <span className={tileClass}>
        <svg viewBox="0 0 1800 1800" fill="none" className="size-full text-[#141416] dark:text-[#FDFDFD]" aria-hidden="true">
          <path
            d="M1000.46 450C1174.77 450 1278.43 553.669 1278.43 691.282C1278.43 828.896 1174.77 932.563 1000.46 932.563H912.382L1350 1350H1040.82L707.794 1033.48C683.944 1011.47 672.936 985.781 672.935 963.765C672.935 932.572 694.959 905.049 737.161 893.122L908.712 847.244C973.85 829.812 1018.81 779.353 1018.81 713.298C1018.8 632.567 952.745 585.78 871.095 585.78H450V450H1000.46Z"
            fill="currentColor"
          />
        </svg>
      </span>
    );
  }
  // prisma
  return (
    <span className={tileClass}>
      <svg fill="none" viewBox="0 0 263 264" className="size-full" aria-hidden="true">
        <path fill="#04D5E7" fillRule="evenodd" d="M57.336 92.5 0 149.94v.091z" clipRule="evenodd" />
        <path fill="#FEBE29" fillRule="evenodd" d="M263.001 113.861v.173L156.453 220.773z" clipRule="evenodd" />
        <path fill="#04D5E7" d="M57.336 92.5 0 149.94V53.5L53.21.104V0h96.314z" />
        <path fill="#FE4352" d="M263 91.745 91.054 264H0v-91.771L171.92 0H263z" />
        <path fill="#FEBE29" d="M209.686 264h-96.313l43.08-43.227 106.548-106.739V210.5z" />
      </svg>
    </span>
  );
}

/** Crisp Official Payment Card Network Emblems with Uniform Rounded Frame */
export function CardNetworkBadge({
  brand,
  className = "h-[24px] w-[38px]",
}: {
  brand: "Visa" | "Mastercard" | "Apple Pay";
  className?: string;
}) {
  if (brand === "Visa") {
    return (
      <span
        className={`${className} grid shrink-0 place-items-center overflow-hidden rounded-[5px] border border-black/[0.16] bg-white px-1.5 py-0.5 dark:border-white/[0.18]`}
      >
        <svg viewBox="0 0 460 155" className="h-full w-full" aria-hidden="true">
          <path
            fill="#1434CB"
            d="M276.6 12.2c-22.2 0-42 11.5-42 32.7 0 24.4 35.1 26 35.1 38.3 0 5.2-5.9 9.8-16 9.8-14.3 0-25-6.5-25-6.5L224.2 108s12.3 5.4 28.7 5.4c24.2 0 43.3-12.1 43.3-33.7 0-25.7-35.3-27.4-35.3-38.7 0-4 4.8-8.5 14.9-8.5 11.3 0 20.6 4.7 20.6 4.7l4.5-20.7s-10.1-4.3-24.3-4.3zm-202.9 1.6-.5 3.1s9.3 1.7 17.7 5.1c10.8 3.9 11.6 6.2 13.4 13.2L124.2 112h26.6l41-98h-26.5L139 80.5 128.2 24c-1-6.5-6-10.2-12.1-10.2H73.7zm128.8 0L181.7 112H207l20.8-98h-25.3zm141.3 0c-6.1 0-9.4 3.3-11.7 9l-37.1 89h26.6l5.1-14.9h32.4l3.1 14.9h23.4L365.1 13.8h-21.3zm3.4 26.5 7.9 36.8H334l13.2-36.8z"
          />
        </svg>
      </span>
    );
  }
  if (brand === "Mastercard") {
    return (
      <span
        className={`${className} grid shrink-0 place-items-center overflow-hidden rounded-[5px] border border-black/[0.16] bg-white px-1.5 py-0.5 dark:border-white/[0.18]`}
      >
        <svg viewBox="0 0 152 94" className="h-full w-full" aria-hidden="true">
          <circle cx="49" cy="47" r="42" fill="#EB001B" />
          <circle cx="103" cy="47" r="42" fill="#F79E1B" fillOpacity="0.92" />
          <path
            d="M76 14.8a42 42 0 0 0 0 64.4 42 42 0 0 0 0-64.4Z"
            fill="#FF5F00"
          />
        </svg>
      </span>
    );
  }
  // Apple Pay
  return (
    <span
      className={`${className} grid shrink-0 place-items-center overflow-hidden rounded-[5px] border border-black/[0.16] bg-white px-1.5 py-0.5 dark:border-white/[0.18]`}
    >
      <svg viewBox="0 0 210 100" className="h-full w-full" aria-hidden="true">
        <path
          fill="#141416"
          d="M44.5 28.4c2-2.5 3.4-5.9 3-9.3-2.9.1-6.5 1.9-8.6 4.4-1.8 2.1-3.5 5.6-3.1 8.9 3.3.3 6.6-1.6 8.7-4Zm3 4.7c-4.8-.3-8.8 2.7-11.1 2.7-2.3 0-5.8-2.6-9.5-2.5-4.9.1-9.5 2.9-12 7.3-5.1 8.8-1.4 22 3.6 29.2 2.4 3.6 5.3 7.5 9.2 7.3 3.6-.1 5.1-2.4 9.5-2.4s5.7 2.4 9.5 2.3c4-.1 6.5-3.6 8.9-7.1 2.8-4.1 3.9-8 4-8.2-.1-.1-7.7-3-7.8-11.8-.1-7.3 6-10.8 6.3-11-3.4-5.1-8.8-5.7-10.6-5.8Zm41.6-9.9c10.4 0 17.6 7.2 17.6 17.6 0 10.5-7.4 17.6-17.9 17.6H77.3v18.3H69V23.2h20.1ZM77.3 51.4h9.5c7.2 0 11.3-3.9 11.3-10.6 0-6.7-4.1-10.6-11.3-10.6h-9.5v21.2Zm31.5 14.2c0-6.8 5.2-11 14.5-11.5l10.7-.6v-3c0-4.3-2.9-6.9-7.8-6.9-4.6 0-7.5 2.2-8.2 5.7h-7.6c.4-7 6.4-12.2 16.1-12.2 9.5 0 15.5 5 15.5 12.8v26.9h-7.7v-6.4h-.2c-2.3 4.3-7.2 7.1-12.3 7.1-7.6 0-13-4.7-13-11.9Zm25.2-3.5V59l-9.6.6c-4.8.3-7.5 2.4-7.5 5.8 0 3.4 2.8 5.6 7.1 5.6 5.6 0 10-3.9 10-8.9Zm14.9 29.1v-6.5c.6.1 1.9.1 2.6.1 3.7 0 5.7-1.6 6.9-5.6l.7-2.4-14.1-39h8.7l9.9 31.7h.1l9.9-31.7h8.5l-14.6 41c-3.3 9.5-7.2 12.5-15.3 12.5-.7 0-2.7-.1-3.3-.1Z"
        />
      </svg>
    </span>
  );
}
