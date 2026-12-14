"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Eye, EyeOff, KeyRound, Plus, Trash2, X } from "lucide-react";
import {
  triggerPixelCoalescence,
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { SCOPE_META, SILK_EASE, SPRING_SOFT } from "./constants";
import type { ApiKeyItem, ApiKeyScope } from "./types";

interface ApiKeysPanelProps {
  keys: ApiKeyItem[];
  justAddedId: string | null;
  accentColor: string;
  soundEnabled: boolean;
  interactive: boolean;
  onCreateKey: (name: string, scope: ApiKeyScope) => void;
  onRevokeKey: (item: ApiKeyItem) => void;
}

const SCOPES: ApiKeyScope[] = ["Read + Write", "Read-only", "MCP"];

function ApiKeyRow({
  item,
  isJustAdded,
  accentColor,
  soundEnabled,
  interactive,
  onRevoke,
}: {
  item: ApiKeyItem;
  isJustAdded: boolean;
  accentColor: string;
  soundEnabled: boolean;
  interactive: boolean;
  onRevoke: (item: ApiKeyItem) => void;
}) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const coalescedRef = useRef<boolean>(false);
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const scopeMeta = SCOPE_META[item.scope];

  useEffect(() => {
    if (!isJustAdded || coalescedRef.current || !rowRef.current) return;
    coalescedRef.current = true;
    const raf = window.requestAnimationFrame(() => {
      if (!rowRef.current) return;
      triggerPixelCoalescence({
        element: rowRef.current,
        label: item.name,
        subtitle: item.prefix,
        accent: accentColor,
        direction: "up-right",
        intensity: "subtle",
        durationScale: 0.85,
        maxParticles: 760,
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isJustAdded, item.name, item.prefix, accentColor]);

  const handleCopy = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!interactive) return;
    if (soundEnabled) playSound("copy");
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(item.fullToken).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const handleRevoke = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!interactive) return;
    if (rowRef.current) {
      triggerPixelDispersion({
        element: rowRef.current,
        label: item.name,
        subtitle: `${item.prefix}••••${item.secretTail}`,
        accent: accentColor,
        direction: "up-right",
        intensity: "normal",
        durationScale: 1.0,
        maxParticles: 960,
      });
    }
    onRevoke(item);
  };

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: -5, filter: "blur(3px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{
        opacity: 0,
        height: 0,
        marginBottom: 0,
        overflow: "hidden",
        transition: {
          opacity: { duration: 0.035 },
          height: { duration: 0.22, delay: 0.14, ease: SILK_EASE },
        },
      }}
      transition={{ layout: SPRING_SOFT, duration: 0.2, ease: SILK_EASE }}
    >
      <div
        ref={rowRef}
        className="group relative overflow-hidden rounded-[9.5px] bg-[#f6f7fa] px-2.5 py-2 transition-colors hover:bg-[#eff1f6] dark:bg-[#1c1c24] dark:hover:bg-[#22222c]"
      >
        {/* Crisp 2px Scope Accent Tick (zero cage border!) */}
        <span
          aria-hidden="true"
          style={{ backgroundColor: scopeMeta.dot }}
          className="pointer-events-none absolute left-0 top-2.5 bottom-2.5 w-[2px] rounded-r-full opacity-75 transition-opacity group-hover:opacity-100"
        />

        <div className="flex items-center justify-between gap-2 pl-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-[11px] font-medium tracking-[-0.012em] text-foreground">
              {item.name}
            </span>
            <span
              className={cn(
                "shrink-0 rounded-[4.5px] px-1.5 py-[0.5px] text-[8.5px] font-medium",
                scopeMeta.badgeClass
              )}
            >
              {item.scope}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              title={revealed ? "Mask key" : "Reveal key"}
              onClick={() => {
                if (!interactive) return;
                if (soundEnabled) playSound("tick");
                setRevealed((r) => !r);
              }}
              className="grid size-5.5 cursor-pointer place-items-center rounded-[5.5px] text-muted-foreground transition-colors hover:bg-black/[0.055] hover:text-foreground dark:hover:bg-white/[0.08]"
            >
              {revealed ? (
                <EyeOff className="size-3" strokeWidth={1.85} />
              ) : (
                <Eye className="size-3" strokeWidth={1.85} />
              )}
            </button>
            <button
              type="button"
              title="Copy API key"
              onClick={handleCopy}
              className="grid size-5.5 cursor-pointer place-items-center rounded-[5.5px] text-muted-foreground transition-colors hover:bg-black/[0.055] hover:text-foreground dark:hover:bg-white/[0.08]"
            >
              {copied ? (
                <Check className="size-3 text-emerald-600 dark:text-emerald-400" strokeWidth={2.4} />
              ) : (
                <Copy className="size-3" strokeWidth={1.85} />
              )}
            </button>
            <button
              type="button"
              title="Revoke & dissolve key"
              aria-label={`Revoke ${item.name}`}
              onClick={handleRevoke}
              className="grid size-5.5 cursor-pointer place-items-center rounded-[5.5px] text-muted-foreground/75 transition-colors hover:bg-rose-500/12 hover:text-rose-600 dark:hover:text-rose-400"
            >
              <Trash2 className="size-3" strokeWidth={1.85} />
            </button>
          </div>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2 pl-1 text-[9.5px] text-muted-foreground tabular-nums">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={revealed ? "open" : "masked"}
              initial={{ opacity: 0, filter: "blur(2px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(2px)" }}
              transition={{ duration: 0.14 }}
              className="truncate text-foreground/75"
            >
              {revealed
                ? item.fullToken
                : `${item.prefix}••••••••${item.secretTail}`}
            </motion.span>
          </AnimatePresence>

          <div className="flex shrink-0 items-center gap-2">
            {/* 5-Bar Mini Traffic Activity Equalizer */}
            <span
              aria-hidden="true"
              className="hidden h-2.5 items-end gap-[1.5px] @min-[640px]:inline-flex"
            >
              {[0.38, 0.72, 0.55, 0.94, 0.66].map((h, i) => (
                <span
                  key={i}
                  style={{
                    height: `${Math.round(h * 100)}%`,
                    backgroundColor: scopeMeta.dot,
                    opacity: 0.35 + h * 0.5,
                  }}
                  className="w-[2px] rounded-full"
                />
              ))}
            </span>
            <span className="text-[9px] text-muted-foreground/75">
              {item.requests24h} req · {item.lastUsed}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function ApiKeysPanel({
  keys,
  justAddedId,
  accentColor,
  soundEnabled,
  interactive,
  onCreateKey,
  onRevokeKey,
}: ApiKeysPanelProps) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [keyName, setKeyName] = useState("");
  const [scope, setScope] = useState<ApiKeyScope>("Read + Write");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!interactive || !keyName.trim()) return;
    onCreateKey(keyName.trim(), scope);
    setKeyName("");
    setComposerOpen(false);
  };

  return (
    <div className="flex h-[322px] flex-col overflow-hidden rounded-[12px] bg-white px-3.5 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:bg-[#16161d] dark:shadow-none">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <KeyRound className="size-3.5 text-muted-foreground" strokeWidth={1.8} />
          <h4 className="text-[12px] font-medium tracking-[-0.014em] text-foreground">
            API Keys Vault
          </h4>
          <span className="rounded-[5px] bg-[#f1f2f6] px-1.5 py-[0.5px] text-[9.5px] font-medium text-muted-foreground tabular-nums dark:bg-white/[0.06]">
            {keys.length}
          </span>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            if (!interactive) return;
            if (soundEnabled) playSound("tick");
            setComposerOpen((o) => !o);
          }}
          className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6.5px] bg-[#f3f4f7] px-2 text-[10px] font-medium text-foreground transition-colors hover:bg-[#e7e9ef] dark:bg-[#23232e] dark:hover:bg-[#2c2c3a]"
        >
          {composerOpen ? (
            <>
              <X className="size-2.5" strokeWidth={2.2} />
              <span>Close</span>
            </>
          ) : (
            <>
              <Plus className="size-2.5" strokeWidth={2.3} />
              <span>New key</span>
            </>
          )}
        </motion.button>
      </div>

      {/* Inline Collapsible Key Mint Composer */}
      <AnimatePresence initial={false}>
        {composerOpen && (
          <motion.form
            onSubmit={handleSubmit}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: SILK_EASE }}
            className="shrink-0 overflow-hidden"
          >
            <div className="mt-2.5 space-y-2 rounded-[10px] bg-[#f3f4f8] p-2.5 dark:bg-[#1c1c26]">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={keyName}
                  onChange={(e) => setKeyName(e.target.value)}
                  placeholder="Key label (e.g. Vercel Deploy)"
                  autoFocus
                  className="h-7.5 flex-1 rounded-[7px] bg-white px-2.5 text-[11px] text-foreground placeholder:text-muted-foreground/55 outline-none dark:bg-[#13131a]"
                />
                <button
                  type="submit"
                  disabled={!keyName.trim()}
                  style={keyName.trim() ? { backgroundColor: accentColor } : undefined}
                  className={cn(
                    "h-7.5 shrink-0 cursor-pointer rounded-[7px] px-2.5 text-[10.5px] font-medium transition-colors",
                    keyName.trim()
                      ? "text-white"
                      : "cursor-not-allowed bg-black/[0.06] text-muted-foreground dark:bg-white/[0.07]"
                  )}
                >
                  Mint
                </button>
              </div>
              <div className="flex items-center gap-1">
                {SCOPES.map((sc) => {
                  const active = scope === sc;
                  return (
                    <button
                      key={sc}
                      type="button"
                      onClick={() => setScope(sc)}
                      className={cn(
                        "cursor-pointer rounded-[5.5px] px-2 py-[2px] text-[9.5px] font-medium transition-colors",
                        active
                          ? "bg-white text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#2a2a38] dark:shadow-none"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {sc}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Scrollable Keys List with Soft Bottom Fade Mask */}
      <div
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, black 0%, black 86%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, black 0%, black 86%, transparent 100%)",
        }}
        className="no-scrollbar mt-2.5 min-h-0 flex-1 space-y-1.5 overflow-y-auto pb-5"
      >
        <AnimatePresence initial={false}>
          {keys.map((item) => (
            <ApiKeyRow
              key={item.id}
              item={item}
              isJustAdded={justAddedId === item.id}
              accentColor={accentColor}
              soundEnabled={soundEnabled}
              interactive={interactive}
              onRevoke={onRevokeKey}
            />
          ))}
        </AnimatePresence>

        {keys.length === 0 && (
          <div className="flex h-28 items-center justify-center rounded-[10px] bg-[#f6f7fa] text-[10.5px] text-muted-foreground/75 dark:bg-[#1a1a22]">
            All API keys revoked — mint a new token above.
          </div>
        )}
      </div>
    </div>
  );
}
