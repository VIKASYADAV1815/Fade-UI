"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface PocketWalletProps {
  className?: string;
  soundEnabled?: boolean;
}

type CardId = "wise" | "paypal" | "stripe";

const CARD_META: Record<
  CardId,
  { label: string; balance: string; last4: string }
> = {
  wise: { label: "Wise Balance", balance: "$248,400", last4: "4092" },
  paypal: { label: "PayPal Balance", balance: "$142,169", last4: "8821" },
  stripe: { label: "Stripe Treasury", balance: "$306,400", last4: "1234" },
};

export default function PocketWallet({
  className,
  soundEnabled = true,
}: PocketWalletProps) {
  const uid = useId();
  const [isHovered, setIsHovered] = useState(false);
  const [activeCard, setActiveCard] = useState<CardId | null>(null);

  const springConfig = {
    type: "spring" as const,
    stiffness: 360,
    damping: 26,
    mass: 0.95,
  };

  const handleCardSelect = (id: CardId) => {
    if (soundEnabled) playSound("tick");
    setActiveCard((prev) => (prev === id ? null : id));
  };

  const displayAmount = activeCard ? CARD_META[activeCard].balance : "$696,969";
  const displayLabel = activeCard ? CARD_META[activeCard].label : "Total Balance";

  return (
    <div
      className={cn(
        "relative flex w-full items-center justify-center bg-transparent py-10 font-sans [perspective:1200px]",
        className
      )}
    >
      {/* Outer Machined Hardware Bezel */}
      <div className="relative mt-10 h-[360px] w-[360px] origin-center scale-[0.82] rounded-[50px] bg-gradient-to-b from-[#8ca590] to-[#2a3a30] p-[1.5px] shadow-[0_32px_70px_-18px_rgba(0,0,0,0.32)] sm:scale-[0.9] md:scale-100 dark:from-[#5a705e] dark:to-[#121a14] dark:shadow-[0_36px_80px_-14px_rgba(0,0,0,0.68)]">
        {/* Thick Glossy Forest Bezel */}
        <div className="relative size-full rounded-[48.5px] bg-gradient-to-br from-[#3a4f40] via-[#1a261e] to-[#0d140f] p-[7px] shadow-[inset_0_2px_5px_rgba(255,255,255,0.2),inset_0_-4px_12px_rgba(0,0,0,0.9)] dark:from-[#2a3a30] dark:via-[#0d140f] dark:to-[#050806]">
          {/* Inner Recess Rim */}
          <div className="relative size-full rounded-[40px] bg-black p-[1px] shadow-[0_1px_3px_rgba(255,255,255,0.18)]">
            {/* Open Card Slot (overflow visible for pop-out) */}
            <div
              className="relative flex size-full items-end justify-center rounded-[39px]"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              {/* Recessed Well Background */}
              <div className="absolute inset-0 z-0 overflow-hidden rounded-[39px] bg-gradient-to-b from-[#0a120d] to-[#040806] shadow-[inset_0_20px_40px_rgba(0,0,0,0.8)]">
                <div className="pointer-events-none absolute left-1/2 top-0 h-1/2 w-3/4 -translate-x-1/2 bg-[#2a4533] opacity-30 blur-[56px]" />
              </div>

              {/* Interactive Card Stack */}
              <div className="absolute bottom-[18px] left-1/2 z-10 h-[218px] w-[312px] -translate-x-1/2">
                {/* Card 1: Wise (Back) */}
                <motion.button
                  type="button"
                  onClick={() => handleCardSelect("wise")}
                  className="group absolute bottom-0 left-0 size-full origin-bottom cursor-pointer overflow-hidden rounded-[22px] border border-white/30 bg-[#B9E947] text-left shadow-[0_-5px_15px_rgba(0,0,0,0.15),0_10px_20px_rgba(0,0,0,0.4)]"
                  animate={{
                    y: activeCard === "wise" ? -162 : isHovered ? -134 : -96,
                    scale: activeCard === "wise" ? 1.02 : 1,
                  }}
                  transition={springConfig}
                  style={{ zIndex: activeCard === "wise" ? 35 : 31 }}
                >
                  <div className="absolute top-4 right-5 flex items-center gap-1.5 opacity-90">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 512 512"
                      xmlns="http://www.w3.org/2000/svg"
                      fillRule="evenodd"
                      clipRule="evenodd"
                      aria-hidden="true"
                    >
                      <path
                        d="M201.572 211.062L137.5 286.264h114.399l12.86-35.467h-49.016l29.958-34.786.095-.93-19.483-33.665h87.617l-67.923 187.708h46.478L374.5 142.878H162.606l38.947 68.184h.02z"
                        fill="#163300"
                      />
                    </svg>
                    <span className="text-[16px] font-black italic tracking-tighter text-[#163300]">
                      WISE
                    </span>
                  </div>

                  <motion.div
                    className="absolute bottom-5 left-5 text-[15px] font-semibold tracking-[0.14em] text-[#163300]/70 tabular-nums"
                    animate={{
                      opacity: isHovered || activeCard === "wise" ? 1 : 0,
                    }}
                    transition={{ duration: 0.2 }}
                  >
                    •••• 4092
                  </motion.div>
                </motion.button>

                {/* Card 2: PayPal (Middle) */}
                <motion.button
                  type="button"
                  onClick={() => handleCardSelect("paypal")}
                  className="group absolute bottom-0 left-0 size-full origin-bottom cursor-pointer overflow-hidden rounded-[22px] border border-slate-200 bg-[#F8FAFC] text-left shadow-[0_-5px_15px_rgba(0,0,0,0.1),0_10px_25px_rgba(0,0,0,0.45)]"
                  animate={{
                    y: activeCard === "paypal" ? -124 : isHovered ? -76 : -56,
                    scale: activeCard === "paypal" ? 1.02 : 1,
                  }}
                  transition={springConfig}
                  style={{ zIndex: activeCard === "paypal" ? 35 : 32 }}
                >
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg"
                    alt="PayPal"
                    className="absolute right-5 top-4.5 h-4.5 object-contain opacity-90"
                  />

                  <motion.div
                    className="absolute bottom-5 left-5 text-[15px] font-semibold tracking-[0.14em] text-slate-400 tabular-nums"
                    animate={{
                      opacity: isHovered || activeCard === "paypal" ? 1 : 0,
                    }}
                    transition={{ duration: 0.2 }}
                  >
                    •••• 8821
                  </motion.div>
                </motion.button>

                {/* Card 3: Stripe (Front) */}
                <motion.button
                  type="button"
                  onClick={() => handleCardSelect("stripe")}
                  className="group absolute bottom-0 left-0 size-full origin-bottom cursor-pointer overflow-hidden rounded-[22px] border border-white/20 bg-[#5469D4] text-left shadow-[0_-5px_15px_rgba(0,0,0,0.2),0_15px_30px_rgba(0,0,0,0.55)]"
                  animate={{
                    y: activeCard === "stripe" ? -78 : isHovered ? -28 : -18,
                    scale: activeCard === "stripe" ? 1.02 : 1,
                  }}
                  transition={springConfig}
                  style={{ zIndex: activeCard === "stripe" ? 35 : 33 }}
                >
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg"
                    alt="Stripe"
                    className="absolute right-5 top-4 h-6 object-contain brightness-0 invert"
                  />

                  <motion.div
                    className="absolute bottom-5 left-5 text-[15px] font-semibold tracking-[0.14em] text-white/80 tabular-nums"
                    animate={{
                      opacity: isHovered || activeCard === "stripe" ? 1 : 0,
                    }}
                    transition={{ duration: 0.2 }}
                  >
                    •••• 1234
                  </motion.div>
                </motion.button>
              </div>

              {/* Stitched Leather Front Pocket */}
              <div
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[39px]"
                style={{
                  WebkitMaskImage: "-webkit-radial-gradient(white, black)",
                }}
              >
                <div className="absolute bottom-0 left-0 h-[220px] w-full drop-shadow-[0_-15px_25px_rgba(0,0,0,0.6)]">
                  <svg
                    width="100%"
                    height="220"
                    viewBox="0 0 356 230"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="absolute inset-0"
                    aria-hidden="true"
                  >
                    <defs>
                      <pattern
                        id={`${uid}-noise`}
                        viewBox="0 0 200 200"
                        width="200"
                        height="200"
                        patternUnits="userSpaceOnUse"
                      >
                        <filter id={`${uid}-n`}>
                          <feTurbulence
                            type="fractalNoise"
                            baseFrequency="0.7"
                            numOctaves="3"
                            stitchTiles="stitch"
                          />
                        </filter>
                        <rect
                          width="100%"
                          height="100%"
                          filter={`url(#${uid}-n)`}
                        />
                      </pattern>

                      <linearGradient
                        id={`${uid}-puff`}
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="0%"
                      >
                        <stop offset="0%" stopColor="#08140a" />
                        <stop offset="15%" stopColor="#162e1e" />
                        <stop offset="50%" stopColor="#24452f" />
                        <stop offset="85%" stopColor="#162e1e" />
                        <stop offset="100%" stopColor="#08140a" />
                      </linearGradient>

                      <linearGradient
                        id={`${uid}-puff-v`}
                        x1="0%"
                        y1="0%"
                        x2="0%"
                        y2="100%"
                      >
                        <stop offset="0%" stopColor="rgba(255,255,255,0.3)" />
                        <stop offset="10%" stopColor="rgba(255,255,255,0.05)" />
                        <stop offset="70%" stopColor="rgba(0,0,0,0.15)" />
                        <stop offset="100%" stopColor="rgba(0,0,0,0.9)" />
                      </linearGradient>

                      <linearGradient
                        id={`${uid}-edge`}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="230"
                      >
                        <stop offset="0%" stopColor="rgba(255,255,255,0.5)" />
                        <stop offset="20%" stopColor="rgba(255,255,255,0.05)" />
                        <stop offset="100%" stopColor="rgba(0,0,0,0.8)" />
                      </linearGradient>
                    </defs>

                    <path
                      d="M -10,240 L -10,95 Q -10,75 15,68 L 40,55 Q 60,45 75,20 L 281,20 Q 296,45 316,55 L 341,68 Q 366,75 366,95 L 366,240 Z"
                      fill={`url(#${uid}-puff)`}
                    />
                    <path
                      d="M -10,240 L -10,95 Q -10,75 15,68 L 40,55 Q 60,45 75,20 L 281,20 Q 296,45 316,55 L 341,68 Q 366,75 366,95 L 366,240 Z"
                      fill={`url(#${uid}-puff-v)`}
                      style={{ mixBlendMode: "overlay" }}
                    />
                    <path
                      d="M -10,240 L -10,95 Q -10,75 15,68 L 40,55 Q 60,45 75,20 L 281,20 Q 296,45 316,55 L 341,68 Q 366,75 366,95 L 366,240 Z"
                      stroke={`url(#${uid}-edge)`}
                      strokeWidth="1.5"
                      fill="none"
                    />
                    <path
                      d="M -10,240 L -10,95 Q -10,75 15,68 L 40,55 Q 60,45 75,20 L 281,20 Q 296,45 316,55 L 341,68 Q 366,75 366,95 L 366,240 Z"
                      fill={`url(#${uid}-noise)`}
                      style={{ mixBlendMode: "overlay", opacity: 0.35 }}
                    />
                    <path
                      d="M 12,191 L 12,98 Q 12,82 25,75 L 50,62 Q 70,52 82,32 L 274,32 Q 286,52 306,62 L 331,75 Q 344,82 344,98 L 344,191 A 27 27 0 0 1 317 218 L 39 218 A 27 27 0 0 1 12 191 Z"
                      stroke="rgba(255,255,255,0.16)"
                      strokeWidth="1.5"
                      strokeDasharray="5 5"
                      fill="none"
                    />
                  </svg>

                  {/* Dynamic Pocket Balance Readout */}
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center pt-[60px]">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={displayAmount}
                        initial={{ opacity: 0, y: 5, filter: "blur(3px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0, y: -5, filter: "blur(3px)" }}
                        transition={{ duration: 0.22 }}
                        className="flex flex-col items-center"
                      >
                        <h2
                          className="mb-1 text-[2.5rem] font-medium leading-none tracking-[-0.03em] text-[#f4f4f4] tabular-nums"
                          style={{ textShadow: "0 2px 10px rgba(0,0,0,0.45)" }}
                        >
                          {displayAmount}
                        </h2>
                        <p className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#a0a8a3]">
                          {displayLabel}
                        </p>
                      </motion.div>
                    </AnimatePresence>

                    <div className="mt-auto mb-9">
                      <p className="text-[12px] font-semibold tracking-[0.16em] uppercase text-[#7b8b80]">
                        Vikas Yadav
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
