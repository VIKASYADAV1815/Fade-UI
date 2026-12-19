"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Lock, Unlock } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface PocketWalletProps {
  className?: string;
  soundEnabled?: boolean;
}

type CardId = "wise" | "paypal" | "stripe";

interface WalletCardInfo {
  id: CardId;
  label: string;
  balance: number;
  last4: string;
  fullNumber: string;
  expiry: string;
  currency: string;
  delta: string;
  monthlyLimit: string;
}

const CARDS: WalletCardInfo[] = [
  {
    id: "wise",
    label: "Wise Multi-Currency",
    balance: 248400,
    last4: "4092",
    fullNumber: "4532 8910 3318 4092",
    expiry: "09/28",
    currency: "EUR · USD",
    delta: "+$4,280 this mo",
    monthlyLimit: "$42k / $80k",
  },
  {
    id: "paypal",
    label: "PayPal Business",
    balance: 142169,
    last4: "8821",
    fullNumber: "5412 7500 9104 8821",
    expiry: "04/27",
    currency: "USD",
    delta: "+$1,920 this mo",
    monthlyLimit: "$18k / $50k",
  },
  {
    id: "stripe",
    label: "Stripe Treasury",
    balance: 306400,
    last4: "1234",
    fullNumber: "4242 4242 8810 1234",
    expiry: "11/29",
    currency: "USD",
    delta: "+$12,640 this mo",
    monthlyLimit: "$64k / $150k",
  },
];

const TOTAL_BALANCE = CARDS.reduce((sum, c) => sum + c.balance, 0);

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Vertical rolling odometer digit with feathered top & bottom blend fade */
function RollingDigit({ digit }: { digit: number }) {
  return (
    <span
      className="relative inline-block h-[1.08em] w-[0.62em] overflow-hidden align-top"
      style={{
        maskImage:
          "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
      }}
    >
      <motion.span
        aria-hidden="true"
        animate={{ y: `${-digit * 10}%` }}
        transition={{
          type: "spring",
          stiffness: 240,
          damping: 26,
          mass: 0.9,
        }}
        className="flex flex-col items-center leading-[1.08em]"
      >
        {DIGITS.map((d) => (
          <span key={d} className="block h-[1.08em]">
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/** Formats currency amount with independent rolling digits + feathered vertical fade */
function RollingCurrency({ amount }: { amount: number }) {
  const formatted = `$${amount.toLocaleString("en-US")}`;
  return (
    <span
      aria-label={formatted}
      className="inline-flex items-baseline tabular-nums"
    >
      {formatted.split("").map((ch, idx) => {
        const isNum = ch >= "0" && ch <= "9";
        if (!isNum) {
          return (
            <span key={`sep-${idx}-${ch}`} className="leading-[1.08em]">
              {ch}
            </span>
          );
        }
        return <RollingDigit key={`pos-${formatted.length - idx}`} digit={Number(ch)} />;
      })}
    </span>
  );
}

function EmvChip({ dark = false }: { dark?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block h-[22px] w-[30px] rounded-[5px]",
        dark
          ? "bg-gradient-to-br from-[#163300]/25 via-[#163300]/12 to-[#163300]/28"
          : "bg-gradient-to-br from-white/45 via-white/20 to-white/40"
      )}
    />
  );
}

export default function PocketWallet({
  className,
  soundEnabled = true,
}: PocketWalletProps) {
  const uid = useId();
  const [pocketHovered, setPocketHovered] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<CardId | null>(null);
  const [pinnedCard, setPinnedCard] = useState<CardId | null>(null);
  const [frozenMap, setFrozenMap] = useState<Record<CardId, boolean>>({
    wise: false,
    paypal: false,
    stripe: false,
  });
  const [copiedId, setCopiedId] = useState<CardId | null>(null);

  const springConfig = {
    type: "spring" as const,
    stiffness: 350,
    damping: 27,
    mass: 0.92,
  };

  // Hover previews card live; clicking pins it open for copy/freeze actions!
  const focusedCardId = hoveredCard ?? pinnedCard;
  const focusedCard = CARDS.find((c) => c.id === focusedCardId) ?? null;

  const displayAmount = focusedCard ? focusedCard.balance : TOTAL_BALANCE;
  const displayLabel = focusedCard
    ? frozenMap[focusedCard.id]
      ? `${focusedCard.label} · Frozen`
      : focusedCard.label
    : "Total Balance";

  const handleCardSelect = (id: CardId) => {
    if (soundEnabled) playSound("tick");
    setPinnedCard((prev) => (prev === id ? null : id));
  };

  const handleCopyNumber = (e: React.MouseEvent, card: WalletCardInfo) => {
    e.stopPropagation();
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(card.fullNumber).catch(() => {});
    }
    if (soundEnabled) playSound("copy");
    setCopiedId(card.id);
    window.setTimeout(() => {
      setCopiedId((curr) => (curr === card.id ? null : curr));
    }, 1500);
  };

  const handleToggleFreeze = (e: React.MouseEvent, id: CardId) => {
    e.stopPropagation();
    if (soundEnabled) playSound("morph");
    setFrozenMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div
      className={cn(
        "relative flex w-full flex-col items-center justify-center bg-transparent py-8 font-sans [perspective:1200px]",
        className
      )}
    >
      {/* Outer Machined Hardware Bezel */}
      <div className="relative mt-8 h-[364px] w-[360px] origin-center scale-[0.82] rounded-[50px] bg-gradient-to-b from-[#8ca590] to-[#2a3a30] p-[1.5px] shadow-[0_28px_64px_-20px_rgba(0,0,0,0.28)] sm:scale-[0.9] md:scale-100 dark:from-[#5a705e] dark:to-[#121a14] dark:shadow-[0_34px_76px_-14px_rgba(0,0,0,0.68)]">
        {/* Thick Glossy Forest Bezel */}
        <div className="relative size-full rounded-[48.5px] bg-gradient-to-br from-[#3a4f40] via-[#1a261e] to-[#0d140f] p-[7px] shadow-[inset_0_2px_5px_rgba(255,255,255,0.2),inset_0_-4px_12px_rgba(0,0,0,0.9)] dark:from-[#2a3a30] dark:via-[#0d140f] dark:to-[#050806]">
          {/* Inner Recess Rim */}
          <div className="relative size-full rounded-[40px] bg-black p-[1px] shadow-[0_1px_3px_rgba(255,255,255,0.18)]">
            {/* Open Card Slot (overflow visible for pop-out) */}
            <div
              className="relative flex size-full items-end justify-center rounded-[39px]"
              onMouseEnter={() => setPocketHovered(true)}
              onMouseLeave={() => {
                setPocketHovered(false);
                setHoveredCard(null);
              }}
            >
              {/* Recessed Well Background */}
              <div className="absolute inset-0 z-0 overflow-hidden rounded-[39px] bg-gradient-to-b from-[#0a120d] to-[#040806] shadow-[inset_0_20px_40px_rgba(0,0,0,0.8)]">
                <div className="pointer-events-none absolute left-1/2 top-0 h-1/2 w-3/4 -translate-x-1/2 bg-[#2a4533] opacity-30 blur-[56px]" />
              </div>

              {/* Interactive Card Stack */}
              <div className="absolute bottom-[18px] left-1/2 z-10 h-[218px] w-[312px] -translate-x-1/2">
                {CARDS.map((card, idx) => {
                  const isPinned = pinnedCard === card.id;
                  const isCardHover = hoveredCard === card.id;
                  const isFrozen = frozenMap[card.id];

                  // Hovering the wallet fans ALL 3 cards cleanly upward together!
                  // Clicking lifts ONLY the chosen card high into full focus!
                  const restY = idx === 0 ? -98 : idx === 1 ? -58 : -18;
                  const fanY = idx === 0 ? -142 : idx === 1 ? -94 : -44;
                  const clickLiftY = idx === 0 ? -174 : idx === 1 ? -142 : -104;

                  const targetY = isPinned
                    ? clickLiftY
                    : pocketHovered || pinnedCard
                      ? fanY
                      : restY;

                  const isWise = card.id === "wise";
                  const isPaypal = card.id === "paypal";

                  return (
                    <motion.div
                      key={card.id}
                      role="button"
                      tabIndex={0}
                      onMouseEnter={() => {
                        if (hoveredCard !== card.id) {
                          setHoveredCard(card.id);
                          if (soundEnabled) playSound("tick");
                        }
                      }}
                      onClick={() => handleCardSelect(card.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleCardSelect(card.id);
                        }
                      }}
                      animate={{
                        y: targetY,
                        scale: isPinned ? 1.025 : isCardHover ? 1.008 : 1,
                      }}
                      transition={springConfig}
                      style={{
                        zIndex: isPinned ? 38 : 31 + idx,
                      }}
                      className={cn(
                        "group absolute bottom-0 left-0 size-full origin-bottom cursor-pointer overflow-hidden rounded-[22px] text-left outline-none",
                        isWise &&
                          "bg-[#B9E947] text-[#163300] shadow-[0_-5px_15px_rgba(0,0,0,0.14),0_10px_22px_rgba(0,0,0,0.4)]",
                        isPaypal &&
                          "bg-[#F8FAFC] text-slate-800 shadow-[0_-5px_15px_rgba(0,0,0,0.1),0_10px_24px_rgba(0,0,0,0.45)]",
                        card.id === "stripe" &&
                          "bg-[#5469D4] text-white shadow-[0_-5px_15px_rgba(0,0,0,0.2),0_14px_28px_rgba(0,0,0,0.52)]"
                      )}
                    >
                      {/* Frozen frost veil when card is locked */}
                      {isFrozen && (
                        <div className="pointer-events-none absolute inset-0 z-10 bg-sky-200/35 backdrop-blur-[2px]" />
                      )}

                      {/* Top Row: EMV Chip + Brand Mark */}
                      <div className="relative z-20 flex items-center justify-between px-5 pt-4">
                        <div className="flex items-center gap-2">
                          <EmvChip dark={isWise || isPaypal} />
                          <span
                            className={cn(
                              "text-[10px] font-medium tracking-[0.06em] uppercase opacity-60",
                              isWise
                                ? "text-[#163300]"
                                : isPaypal
                                  ? "text-slate-500"
                                  : "text-white/80"
                            )}
                          >
                            {card.currency}
                          </span>
                        </div>

                        {isWise && (
                          <div className="flex items-center gap-1.5 opacity-90">
                            <svg
                              width="17"
                              height="17"
                              viewBox="0 0 512 512"
                              fillRule="evenodd"
                              clipRule="evenodd"
                              aria-hidden="true"
                            >
                              <path
                                d="M201.572 211.062L137.5 286.264h114.399l12.86-35.467h-49.016l29.958-34.786.095-.93-19.483-33.665h87.617l-67.923 187.708h46.478L374.5 142.878H162.606l38.947 68.184h.02z"
                                fill="#163300"
                              />
                            </svg>
                            <span className="text-[15px] font-semibold italic tracking-tight text-[#163300]">
                              WISE
                            </span>
                          </div>
                        )}

                        {isPaypal && (
                          <img
                            src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg"
                            alt="PayPal"
                            className="h-4.5 object-contain opacity-90"
                          />
                        )}

                        {card.id === "stripe" && (
                          <img
                            src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg"
                            alt="Stripe"
                            className="h-5.5 object-contain brightness-0 invert"
                          />
                        )}
                      </div>

                      {/* Middle Action Strip (visible cleanly when card is clicked/pinned!) */}
                      <motion.div
                        animate={{ opacity: isPinned ? 1 : 0 }}
                        transition={{ duration: 0.18 }}
                        className={cn(
                          "relative z-20 mt-4 flex items-center justify-between px-5",
                          !isPinned && "pointer-events-none"
                        )}
                      >
                        <div>
                          <div className="text-[13px] font-semibold tracking-[0.12em] tabular-nums opacity-85">
                            •••• {card.last4}
                          </div>
                          <div className="mt-0.5 text-[10px] font-medium opacity-60 tabular-nums">
                            EXP {card.expiry} · {card.monthlyLimit}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            title="Copy card number"
                            onClick={(e) => handleCopyNumber(e, card)}
                            className={cn(
                              "inline-flex h-6.5 items-center gap-1 rounded-full px-2 text-[10px] font-medium transition-colors",
                              isWise
                                ? "bg-[#163300]/12 text-[#163300] hover:bg-[#163300]/20"
                                : isPaypal
                                  ? "bg-slate-900/[0.07] text-slate-700 hover:bg-slate-900/[0.12]"
                                  : "bg-white/18 text-white hover:bg-white/28"
                            )}
                          >
                            {copiedId === card.id ? (
                              <>
                                <Check className="size-2.5" strokeWidth={2.4} />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="size-2.5" strokeWidth={2} />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            title={isFrozen ? "Unfreeze card" : "Freeze card"}
                            onClick={(e) => handleToggleFreeze(e, card.id)}
                            className={cn(
                              "inline-flex h-6.5 items-center gap-1 rounded-full px-2 text-[10px] font-medium transition-colors",
                              isWise
                                ? "bg-[#163300]/12 text-[#163300] hover:bg-[#163300]/20"
                                : isPaypal
                                  ? "bg-slate-900/[0.07] text-slate-700 hover:bg-slate-900/[0.12]"
                                  : "bg-white/18 text-white hover:bg-white/28"
                            )}
                          >
                            {isFrozen ? (
                              <>
                                <Unlock className="size-2.5" strokeWidth={2} />
                                <span>Unfreeze</span>
                              </>
                            ) : (
                              <>
                                <Lock className="size-2.5" strokeWidth={2} />
                                <span>Freeze</span>
                              </>
                            )}
                          </button>
                        </div>
                      </motion.div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Stitched Leather Front Pocket */}
              <div
                className="pointer-events-none absolute inset-0 z-40 overflow-hidden rounded-[39px]"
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

                  {/* Dynamic Pocket Balance Readout with Rolling Fade Digits */}
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center pt-[54px]">
                    <h2
                      className="text-[2.45rem] font-medium leading-none tracking-[-0.03em] text-[#f4f4f4]"
                      style={{ textShadow: "0 2px 10px rgba(0,0,0,0.45)" }}
                    >
                      <RollingCurrency amount={displayAmount} />
                    </h2>

                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={displayLabel}
                        initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0, y: -4, filter: "blur(2px)" }}
                        transition={{ duration: 0.18 }}
                        className="mt-1.5 flex flex-col items-center gap-0.5"
                      >
                        <p className="text-[10.5px] font-medium tracking-[0.14em] uppercase text-[#a8b5ac]">
                          {displayLabel}
                        </p>
                        <p className="text-[10.5px] font-normal tabular-nums text-[#728c7b]">
                          {focusedCard
                            ? focusedCard.delta
                            : "Hover to fan · Click card to inspect"}
                        </p>
                      </motion.div>
                    </AnimatePresence>

                    <div className="mt-auto mb-7">
                      <p className="text-[11.5px] font-semibold tracking-[0.16em] uppercase text-[#7b8b80]">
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
