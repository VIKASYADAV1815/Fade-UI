"use client";

import { useState, type CSSProperties, type MouseEvent } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, Info, MapPin, Plus } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const DATA = [
  {
    id: 1,
    title: "Summer Test Series",
    subtitle: "The Pavilion",
    location: "Lord's, London",
    desc: "Five days of patient craft, seam movement, and classic matchday atmosphere under bright London skies.",
    url: "https://images.unsplash.com/photo-1565787113569-be8aa6f5da41?q=80&w=765&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    stats: { Matches: "Unlimited", Players: "11", Origin: "England" },
    users: [
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&h=160&auto=format&fit=crop&crop=faces&q=80",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&h=160&auto=format&fit=crop&crop=faces&q=80",
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160&h=160&auto=format&fit=crop&crop=faces&q=80",
    ],
  },
  {
    id: 2,
    title: "Court Open Finals",
    subtitle: "Indoor Arena",
    location: "Tokyo, Japan",
    desc: "Split-second rallies, pinpoint net drops, and explosive footwork inside a quiet championship arena.",
    url: "https://images.unsplash.com/photo-1687597778602-624a9438fe0b?q=80&w=735&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    stats: { Speed: "493km/h", Players: "Singles/Doubles", Origin: "India" },
    users: [
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&h=160&auto=format&fit=crop&crop=faces&q=80",
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=160&h=160&auto=format&fit=crop&crop=faces&q=80",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=160&h=160&auto=format&fit=crop&crop=faces&q=80",
    ],
  },
  {
    id: 3,
    title: "Matchday Under Lights",
    subtitle: "Evening Kickoff",
    location: "Wembley, London",
    desc: "Floodlit turf, razor-sharp passing lanes, and ninety minutes of electric stadium energy.",
    url: "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?q=80&w=749&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    stats: { Fans: "3.5B", Players: "11", Origin: "Global" },
    users: [
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&h=160&auto=format&fit=crop&crop=faces&q=80",
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&h=160&auto=format&fit=crop&crop=faces&q=80",
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&h=160&auto=format&fit=crop&crop=faces&q=80",
    ],
  },
];

export const StackCarousel = ({
  className,
  stackWidth,
  accent,
  soundEnabled = true,
}: {
  className?: string;
  stackWidth?: string;
  accent?: string;
  soundEnabled?: boolean;
}) => {
  const [cards, setCards] = useState(DATA);
  const activeCard = cards[0];

  const handleNext = () => {
    if (soundEnabled) playSound("morph");
    setCards((prev) => {
      const [first, ...rest] = prev;
      return [...rest, first];
    });
  };

  return (
    <div
      className={cn(
        "flex h-full min-h-[420px] w-full select-none items-center justify-center overflow-hidden bg-transparent px-6 py-8 font-sans text-zinc-900 transition-colors duration-300 dark:text-zinc-100",
        className
      )}
    >
      <div className="flex w-full max-w-4xl flex-col items-center justify-center gap-10 md:flex-row md:items-start">
        {/* LEFT STACK */}
        <div className={cn("relative h-[400px] w-full", stackWidth || "max-w-[300px]")}>
          <AnimatePresence mode="popLayout">
            {cards.map((card, index) => (
              <SwipeCard
                key={card.id}
                card={card}
                index={index}
                onSwipe={handleNext}
                total={cards.length}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* RIGHT DETAIL CARD */}
        <div className="w-full max-w-[288px] pt-3">
          <AnimatePresence mode="wait">
            <DetailCard
              key={activeCard.id}
              card={activeCard}
              accent={accent}
              soundEnabled={soundEnabled}
            />
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const SMOOTH_SPRING = {
  type: "spring" as const,
  stiffness: 190,
  damping: 26,
  mass: 0.95,
};

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

function buildTactileButtonAccent(accent?: string): CSSProperties | undefined {
  if (!accent || accent === "#2563eb" || accent === "#ea580c") return undefined;
  return {
    background: `linear-gradient(180deg, color-mix(in srgb, ${accent} 86%, white) 0%, ${accent} 52%, color-mix(in srgb, ${accent} 82%, black) 100%)`,
    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -1.5px 0 rgba(0,0,0,0.24), 0 0 0 1px color-mix(in srgb, ${accent} 80%, black), 0 1px 2px rgba(15,23,42,0.16), 0 6px 14px -6px color-mix(in srgb, ${accent} 50%, transparent)`,
  };
}

const DetailCard = ({
  card,
  accent,
  soundEnabled = true,
}: {
  card: (typeof DATA)[0];
  accent?: string;
  soundEnabled?: boolean;
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleBtnMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--btn-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--btn-y", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 14, scale: 0.985, filter: "blur(3px)" }}
      animate={{
        opacity: 1,
        x: 0,
        scale: 1,
        y: isHovered ? -3 : 0,
        filter: "blur(0px)",
      }}
      exit={{ opacity: 0, x: -10, scale: 0.985, filter: "blur(3px)" }}
      transition={SMOOTH_SPRING}
      onMouseEnter={() => {
        setIsHovered(true);
        if (soundEnabled) playSound("tick");
      }}
      onMouseLeave={() => setIsHovered(false)}
      className="rounded-[19px] border border-black/[0.08] bg-[#eff0f2]/90 p-[5px] transition-[border-color,background-color] duration-300 hover:border-black/[0.13] hover:bg-[#e8eaee]/95 dark:border-white/[0.08] dark:bg-[#0d0d10] dark:hover:border-white/[0.14] dark:hover:bg-[#101014]"
    >
      <motion.div
        layout
        transition={SMOOTH_SPRING}
        className="relative flex flex-col overflow-hidden rounded-[14px] border border-black/[0.06] bg-white p-5 transition-[border-color,box-shadow] duration-300 dark:border-white/[0.08] dark:bg-[#17171c]"
        style={{
          boxShadow: isHovered
            ? "0 12px 28px -14px rgba(15, 23, 42, 0.14)"
            : "0 2px 6px -4px rgba(15, 23, 42, 0.05)",
        }}
      >
        <motion.div layout="position" transition={SMOOTH_SPRING} className="mb-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Info size={12} strokeWidth={1.8} />
              <span className="text-[10.5px] font-medium tracking-[-0.01em]">
                {card.subtitle}
              </span>
            </div>
            <span className="text-[10px] font-medium text-muted-foreground/60 tabular-nums">
              0{card.id} / 0{DATA.length}
            </span>
          </div>
          <h3 className="mt-1.5 text-[19px] font-medium leading-[1.18] tracking-[-0.028em] text-foreground">
            {card.title}
          </h3>
        </motion.div>

        <div className="relative flex-1">
          <motion.p
            layout="position"
            transition={SMOOTH_SPRING}
            className="text-[12px] leading-[1.6] text-muted-foreground transition-colors duration-300"
            style={{ opacity: isHovered ? 0.96 : 0.78 }}
          >
            {card.desc}
          </motion.p>

          <AnimatePresence initial={false}>
            {isHovered && (
              <motion.div
                key="expanded-content"
                initial={{ opacity: 0, height: 0, filter: "blur(4px)" }}
                animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
                exit={{ opacity: 0, height: 0, filter: "blur(3px)" }}
                transition={{
                  height: SMOOTH_SPRING,
                  opacity: { duration: 0.28, ease: REVEAL_EASE },
                  filter: { duration: 0.28, ease: REVEAL_EASE },
                }}
                className="overflow-hidden"
              >
                <div className="space-y-3.5 pt-4">
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 3 }}
                    transition={{ duration: 0.28, delay: 0.04, ease: REVEAL_EASE }}
                    className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"
                  >
                    <MapPin
                      size={12.5}
                      strokeWidth={1.9}
                      style={{
                        color:
                          accent && accent !== "#ea580c" ? accent : "#2563eb",
                      }}
                    />
                    <span>{card.location}</span>
                  </motion.div>

                  {/* Tactile Keycap Detent Button */}
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 3 }}
                    transition={{ duration: 0.3, delay: 0.08, ease: REVEAL_EASE }}
                    onMouseMove={handleBtnMove}
                    onClick={() => {
                      if (soundEnabled) playSound("tap");
                    }}
                    style={buildTactileButtonAccent(accent)}
                    className={cn(
                      "group relative isolate inline-flex h-[38px] w-full cursor-pointer select-none items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-[10px] px-4 text-[12.5px] font-medium leading-none tracking-[-0.015em] text-white",
                      "transition-[transform,box-shadow,filter] duration-150 ease-out",
                      "bg-gradient-to-b from-[#3374f6] via-[#2563eb] to-[#1d54d8]",
                      "shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1.5px_0_rgba(0,0,0,0.24),0_0_0_1px_rgba(24,69,190,0.88),0_1px_2px_rgba(15,23,42,0.16),0_6px_14px_-6px_rgba(37,99,235,0.45)]",
                      "hover:brightness-[1.035] active:translate-y-[1px] active:brightness-[0.98]"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                      style={{
                        background:
                          "radial-gradient(100px circle at var(--btn-x, 50%) var(--btn-y, 0%), rgba(255,255,255,0.22), transparent 68%)",
                      }}
                    />
                    <span className="relative z-10 inline-flex items-center gap-2">
                      <span>View details</span>
                      <span
                        aria-hidden="true"
                        className="relative inline-grid size-3.5 shrink-0 place-items-center overflow-hidden"
                      >
                        <ArrowRight
                          className="size-3.5 opacity-90 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-3.5 group-hover:opacity-0"
                          strokeWidth={1.9}
                        />
                        <ArrowRight
                          className="absolute size-3.5 -translate-x-3.5 opacity-0 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:opacity-100"
                          strokeWidth={1.9}
                        />
                      </span>
                    </span>
                  </motion.button>

                  {/* Portrait Avatar Stack — Smooth Staggered Reveal */}
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 2 }}
                    transition={{ duration: 0.3, delay: 0.12, ease: REVEAL_EASE }}
                    className="flex items-center justify-between border-t border-black/[0.06] pt-3.5 dark:border-white/[0.07]"
                  >
                    <div className="flex -space-x-2">
                      {card.users.map((url, i) => (
                        <img
                          key={i}
                          src={url}
                          className="size-7 rounded-full border-2 border-white object-cover dark:border-[#17171c]"
                          alt="Member portrait"
                        />
                      ))}
                      <div className="flex size-7 items-center justify-center rounded-full border-2 border-white bg-black/[0.05] text-muted-foreground dark:border-[#17171c] dark:bg-white/[0.08]">
                        <Plus size={11} strokeWidth={2} />
                      </div>
                    </div>
                    <span className="text-[10.5px] font-medium text-muted-foreground">
                      Members pass
                    </span>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
};

const SwipeCard = ({
  card,
  index,
  onSwipe,
  total,
}: {
  card: (typeof DATA)[0];
  index: number;
  onSwipe: () => void;
  total: number;
}) => {
  const x = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 230, damping: 28, mass: 0.85 });
  const rotate = useTransform(springX, [-160, 160], [-22, 22]);
  const isTop = index === 0;

  return (
    <motion.div
      style={{
        x: springX,
        rotate: isTop ? rotate : 0,
        zIndex: total - index,
        willChange: "transform",
      }}
      drag={isTop ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.65}
      whileDrag={{ scale: 1.02 }}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 105 || Math.abs(info.velocity.x) > 520) {
          onSwipe();
        }
      }}
      animate={{
        y: index * -20,
        x: index * 10,
        rotate: index * -2.8,
        scale: 1 - index * 0.048,
        opacity: index > 3 ? 0 : 1 - index * 0.14,
      }}
      transition={{ type: "spring", stiffness: 240, damping: 24, mass: 0.9 }}
      exit={{
        x: x.get() < 0 ? -520 : 520,
        opacity: 0,
        rotate: x.get() < 0 ? -36 : 36,
        transition: { duration: 0.38, ease: REVEAL_EASE },
      }}
      className={cn(
        "absolute inset-0 cursor-grab overflow-hidden rounded-[2rem] border border-black/[0.08] bg-white shadow-[0_18px_38px_-14px_rgba(15,23,42,0.24)] ring-1 ring-inset ring-white/15 transition-shadow duration-300 active:cursor-grabbing dark:border-white/10 dark:bg-zinc-900 dark:shadow-[0_22px_44px_-14px_rgba(0,0,0,0.7)]"
      )}
    >
      <div className="relative size-full overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${card.url})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-55" />
        {isTop && (
          <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] font-medium text-white/85">
            <span className="rounded-full bg-black/30 px-2.5 py-1 backdrop-blur-md">
              {card.location}
            </span>
            <span className="rounded-full bg-black/30 px-2.5 py-1 text-[10px] text-white/75 backdrop-blur-md">
              Drag card
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default StackCarousel;
