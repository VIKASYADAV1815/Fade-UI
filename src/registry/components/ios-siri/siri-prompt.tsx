"use client";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const easeOutQuart = (v: number) => 1 - Math.pow(1 - clamp(v), 4);

function Word({ text, progress }: { text: string; progress: number }) {
  const eased = easeOutQuart(progress);
  return (
    <span
      className="mr-[0.26em] inline-block"
      style={{
        opacity: eased,
        transform: `translateY(${(1 - eased) * 4}px) scale(${0.96 + 0.04 * eased})`,
      }}
    >
      {text}
    </span>
  );
}

/** "Hey Siri, ..." line, timed to the screen animation */
export function SiriPrompt({
  time,
  speed,
  question,
}: {
  time: number;
  speed: number;
  question: string;
}) {
  const s = Math.max(0.2, speed);
  const t = (time % (10 / s)) * s;
  const words = question.trim().split(/\s+/).filter(Boolean);
  const interval = Math.min(0.22, Math.max(0.11, 1.85 / Math.max(1, words.length)));
  const out = clamp((t - 4.95) / 0.28);

  return (
    <p
      className="min-h-[2.6em] max-w-[340px] text-balance text-center text-[17px] leading-[1.3] tracking-[-0.022em] text-current"
      style={{
        opacity: 1 - out,
        filter: out > 0.02 ? `blur(${out * 4}px)` : undefined,
        transform: `translateY(${-out * 8}px)`,
      }}
    >
      <Word text="Hey Siri," progress={(t - 0.9) / 0.4} />
      {words.map((word, i) => (
        <Word key={`${word}-${i}`} text={word} progress={(t - 2.5 - i * interval) / 0.28} />
      ))}
    </p>
  );
}
