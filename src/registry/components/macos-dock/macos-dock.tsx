"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface MacosDockItem {
  id: string;
  label: string;
  /** Image URL, or any React node (an SVG, a lucide icon, ...) */
  icon: string | ReactNode;
  href?: string;
  onClick?: () => void;
  /** Shows the running indicator dot under the icon */
  active?: boolean;
  dividerBefore?: boolean;
}

export interface MacosDockProps {
  items?: MacosDockItem[];
  /** Resting icon size in px */
  size?: number;
  magnification?: boolean;
  soundEnabled?: boolean;
  className?: string;
}

const ICONS = "https://fadeui.com/images/dock";

const DEFAULT_ITEMS: MacosDockItem[] = [
  { id: "settings", label: "System Settings", icon: `${ICONS}/system.png` },
  { id: "linkedin", label: "LinkedIn", icon: `${ICONS}/linkedin.png` },
  { id: "instagram", label: "Instagram", icon: `${ICONS}/insta.png` },
  { id: "x", label: "X", icon: `${ICONS}/x.svg` },
  { id: "support", label: "Support", icon: `${ICONS}/tea.png`, dividerBefore: true },
];

const SPRING = { mass: 0.1, stiffness: 185, damping: 14 };
const RANGE = [-145, -72, 0, 72, 145];

function DockIcon({
  item,
  mouseX,
  size,
  magnification,
  onSelect,
  onHover,
}: {
  item: MacosDockItem;
  mouseX: MotionValue<number>;
  size: number;
  magnification: boolean;
  onSelect: () => void;
  onHover: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseX, (x) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return x - bounds.x - bounds.width / 2;
  });

  const max = magnification ? 1.46 : 1.05;
  const mid = magnification ? 1.2 : 1.02;
  const width = useSpring(
    useTransform(distance, RANGE, [size, size * mid, size * max, size * mid, size]),
    SPRING
  );
  const y = useSpring(
    useTransform(
      distance,
      RANGE,
      magnification ? [0, -size * 0.14, -size * 0.28, -size * 0.14, 0] : [0, -2, -4, -2, 0]
    ),
    SPRING
  );

  return (
    <motion.button
      ref={ref}
      type="button"
      aria-label={item.label}
      onClick={onSelect}
      onHoverStart={() => {
        setHovered(true);
        onHover();
      }}
      onHoverEnd={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      style={{ width }}
      whileTap={{ scale: 0.9 }}
      className="relative flex origin-bottom flex-col items-center justify-end rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60"
    >
      <AnimatePresence>
        {hovered && (
          <motion.span
            initial={{ opacity: 0, y: 4, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 3, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 480, damping: 30 }}
            className="pointer-events-none absolute -top-10 z-50 whitespace-nowrap rounded-[6px] bg-[rgba(236,236,240,0.88)] px-2 py-[3px] text-[10.5px] font-medium text-[#1d1d1f] backdrop-blur-[36px] backdrop-saturate-[1.9] dark:bg-[rgba(22,22,26,0.88)] dark:text-white/90"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>

      <motion.span
        className="relative flex items-end justify-center"
        style={{ width, height: width, y }}
      >
        {typeof item.icon === "string" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.icon} alt="" draggable={false} className="size-full select-none object-contain" />
        ) : (
          <span className="grid size-full place-items-center [&>svg]:size-full">{item.icon}</span>
        )}
        {item.active && (
          <span className="absolute -bottom-[7px] left-1/2 size-[4.5px] -translate-x-1/2 rounded-full bg-black/65 dark:bg-white/85" />
        )}
      </motion.span>
    </motion.button>
  );
}

export function MacosDock({
  items = DEFAULT_ITEMS,
  size = 52,
  magnification = true,
  soundEnabled = true,
  className,
}: MacosDockProps) {
  const mouseX = useMotionValue(Infinity);
  const reduceMotion = useReducedMotion();
  const [small, setSmall] = useState(false);

  useEffect(() => {
    const check = () => setSmall(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const select = (item: MacosDockItem) => {
    if (soundEnabled) playSound("tap");
    item.onClick?.();
    if (item.href) window.open(item.href, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      onMouseMove={(e) => !small && mouseX.set(e.clientX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className={cn(
        "inline-flex h-[56px] max-w-full items-end justify-center gap-0 rounded-[18px] bg-[rgba(226,228,234,0.76)] p-1.5 backdrop-blur-[76px] backdrop-saturate-[1.65] dark:bg-[rgba(18,18,22,0.8)] sm:h-[66px] sm:gap-[1px] sm:rounded-[20px] sm:px-2",
        className
      )}
    >
      {items.map((item) => (
        <Fragment key={item.id}>
          {item.dividerBefore && (
            <span className="mx-0.5 h-8 w-px self-center bg-black/15 dark:bg-white/12 sm:mx-1" />
          )}
          <DockIcon
            item={item}
            mouseX={mouseX}
            size={small ? Math.min(size, 42) : size}
            magnification={magnification && !small && !reduceMotion}
            onSelect={() => select(item)}
            onHover={() => soundEnabled && playSound("tick")}
          />
        </Fragment>
      ))}
    </div>
  );
}

export default MacosDock;
