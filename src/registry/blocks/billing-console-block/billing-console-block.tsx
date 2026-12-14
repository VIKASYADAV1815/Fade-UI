"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Download, RotateCcw, ShieldCheck } from "lucide-react";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { ApiKeysPanel } from "./api-keys-panel";
import {
  generateApiKey,
  INITIAL_API_KEYS,
  INITIAL_INVOICES,
  SILK_EASE,
} from "./constants";
import { InvoicesPanel } from "./invoices-panel";
import { PlanUsageStrip } from "./plan-usage-strip";
import { ReceiptDrawer } from "./receipt-drawer";
import type {
  ApiKeyItem,
  ApiKeyScope,
  BillingConsoleBlockProps,
  BillingCycle,
  InvoiceFilter,
  InvoiceItem,
  PlanId,
} from "./types";

/**
 * Fade UI — Billing, Usage & API Keys Console Block:
 * - Double-bezel Active Plan card with authentic `.badge-pro` pill, gliding cycle toggle, rolling monthly price & live seat stepper
 * - Borderless Metered Quota card with 3 notched precision progress tracks & logical shimmer revalidation
 * - API Keys Vault with inline mint composer (reverse Fade coalescence), blur-fade mask/reveal, copy, and Fade pixel dispersion on Revoke + Undo
 * - Filterable Invoices Ledger opening a sleek slide-over Receipt Drawer with live settlement
 */
export default function BillingConsoleBlock({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
}: BillingConsoleBlockProps) {
  const primaryColor = accent && accent !== "#141416" ? accent : "#2563eb";

  const [planId, setPlanId] = useState<PlanId>("pro");
  const [cycle, setCycle] = useState<BillingCycle>("annual");
  const [seats, setSeats] = useState<number>(12);
  const [auraStamp, setAuraStamp] = useState<number>(0);
  const [isRecalculating, setIsRecalculating] = useState<boolean>(false);

  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>(INITIAL_API_KEYS);
  const [justAddedKeyId, setJustAddedKeyId] = useState<string | null>(null);
  const [lastRevoked, setLastRevoked] = useState<ApiKeyItem | null>(null);

  const [invoices, setInvoices] = useState<InvoiceItem[]>(INITIAL_INVOICES);
  const [invoiceFilter, setInvoiceFilter] = useState<InvoiceFilter>("all");
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [exported, setExported] = useState<boolean>(false);

  const recalcTimerRef = useRef<number | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const addTimerRef = useRef<number | null>(null);
  const exportTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (recalcTimerRef.current) window.clearTimeout(recalcTimerRef.current);
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      if (addTimerRef.current) window.clearTimeout(addTimerRef.current);
      if (exportTimerRef.current) window.clearTimeout(exportTimerRef.current);
    };
  }, []);

  const triggerLogicalRecalc = () => {
    setIsRecalculating(true);
    if (recalcTimerRef.current) window.clearTimeout(recalcTimerRef.current);
    recalcTimerRef.current = window.setTimeout(() => {
      setIsRecalculating(false);
    }, 260);
  };

  const selectedInvoice = useMemo(
    () => invoices.find((inv) => inv.id === selectedInvoiceId) ?? null,
    [invoices, selectedInvoiceId]
  );

  const pendingCount = invoices.filter((i) => i.status === "pending").length;

  const handleTogglePlan = () => {
    if (soundEnabled) playSound("tick");
    setPlanId((p) => (p === "pro" ? "studio" : "pro"));
    setAuraStamp((n) => n + 1);
    triggerLogicalRecalc();
  };

  const handleChangeCycle = (next: BillingCycle) => {
    if (soundEnabled) playSound("tick");
    setCycle(next);
    setAuraStamp((n) => n + 1);
  };

  const handleChangeSeats = (delta: number) => {
    if (soundEnabled) playSound("tick");
    setSeats((s) => Math.max(2, Math.min(25, s + delta)));
    setAuraStamp((n) => n + 1);
    triggerLogicalRecalc();
  };

  const handleCreateKey = (name: string, scope: ApiKeyScope) => {
    if (soundEnabled) playSound("copy");
    const created = generateApiKey(name, scope);
    setApiKeys((prev) => [created, ...prev]);
    setJustAddedKeyId(created.id);
    if (addTimerRef.current) window.clearTimeout(addTimerRef.current);
    addTimerRef.current = window.setTimeout(() => setJustAddedKeyId(null), 950);
  };

  const handleRevokeKey = (item: ApiKeyItem) => {
    if (soundEnabled) playSound("morph");
    setApiKeys((prev) => prev.filter((k) => k.id !== item.id));
    setLastRevoked(item);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setLastRevoked(null), 4000);
  };

  const handleUndoRevoke = () => {
    if (!lastRevoked) return;
    if (soundEnabled) playSound("tick");
    setApiKeys((prev) => [lastRevoked, ...prev]);
    setJustAddedKeyId(lastRevoked.id);
    if (addTimerRef.current) window.clearTimeout(addTimerRef.current);
    addTimerRef.current = window.setTimeout(() => setJustAddedKeyId(null), 950);
    setLastRevoked(null);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  };

  const handleMarkInvoicePaid = (invoiceId: string) => {
    if (soundEnabled) playSound("copy");
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId ? { ...inv, status: "paid" } : inv
      )
    );
  };

  const handleExportLedger = () => {
    if (!interactive) return;
    if (soundEnabled) playSound("copy");
    const rows = [
      "code,period,status,amount",
      ...invoices.map((i) => `${i.code},"${i.period}",${i.status},${i.amount}`),
    ].join("\n");
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(rows).catch(() => {});
    }
    setExported(true);
    if (exportTimerRef.current) window.clearTimeout(exportTimerRef.current);
    exportTimerRef.current = window.setTimeout(() => setExported(false), 1800);
  };

  return (
    <div className="@container w-full">
      <div
        className={cn(
          "relative flex h-[580px] w-full flex-col overflow-hidden bg-[#f1f2f5] font-sans select-none dark:bg-[#0f0f12]",
          className
        )}
      >
        {/* TOP WORKSPACE HEADER */}
        <header className="flex h-[48px] shrink-0 items-center justify-between gap-2 bg-white px-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] @min-[640px]:px-4 dark:bg-[#141419] dark:shadow-none">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="leading-[1.2]">
              <h3 className="truncate text-[12.5px] font-medium tracking-[-0.016em] text-foreground">
                Billing &amp; API Access
              </h3>
              <span className="block text-[9.5px] text-muted-foreground tabular-nums">
                {pendingCount > 0
                  ? `${pendingCount} upcoming invoice · Auto-pay enabled`
                  : "All invoices settled · Good standing"}
              </span>
            </div>

            <span className="hidden items-center gap-1 rounded-[6px] bg-emerald-500/[0.09] px-2 py-0.5 text-[9.5px] font-medium text-emerald-700 @min-[640px]:inline-flex dark:bg-emerald-400/[0.12] dark:text-emerald-300">
              <ShieldCheck className="size-3" strokeWidth={2} />
              <span>Active</span>
            </span>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={handleExportLedger}
            className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#2a2d36] px-2.5 text-[10.5px] font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.08)] transition-colors hover:bg-[#1f222a] dark:bg-[#eceef2] dark:text-[#141416] dark:hover:bg-white"
          >
            {exported ? (
              <>
                <Check className="size-3 text-emerald-400 dark:text-emerald-600" strokeWidth={2.4} />
                <span>Copied CSV</span>
              </>
            ) : (
              <>
                <Download className="size-3" strokeWidth={2} />
                <span>Export ledger</span>
              </>
            )}
          </motion.button>
        </header>

        {/* MAIN CONSOLE STAGE */}
        <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2.5 @min-[740px]:overflow-hidden">
          {/* Row 1: Double-Bezel Active Plan Card + Borderless Metered Quota Card */}
          <PlanUsageStrip
            planId={planId}
            cycle={cycle}
            seats={seats}
            auraStamp={auraStamp}
            isRecalculating={isRecalculating}
            accentColor={primaryColor}
            interactive={interactive}
            onTogglePlan={handleTogglePlan}
            onChangeCycle={handleChangeCycle}
            onChangeSeats={handleChangeSeats}
          />

          {/* Row 2: API Keys Vault + Invoices Ledger */}
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 @min-[740px]:grid-cols-12">
            <div className="@min-[740px]:col-span-6">
              <ApiKeysPanel
                keys={apiKeys}
                justAddedId={justAddedKeyId}
                accentColor={primaryColor}
                soundEnabled={soundEnabled}
                interactive={interactive}
                onCreateKey={handleCreateKey}
                onRevokeKey={handleRevokeKey}
              />
            </div>

            <div className="@min-[740px]:col-span-6">
              <InvoicesPanel
                invoices={invoices}
                filter={invoiceFilter}
                selectedId={selectedInvoiceId}
                interactive={interactive}
                onFilterChange={(f) => {
                  if (soundEnabled) playSound("tick");
                  setInvoiceFilter(f);
                }}
                onSelectInvoice={(inv) => {
                  if (soundEnabled) playSound("tick");
                  setSelectedInvoiceId(inv.id);
                }}
              />
            </div>
          </div>
        </div>

        {/* SLIDE-OVER RECEIPT DRAWER */}
        <ReceiptDrawer
          invoice={selectedInvoice}
          soundEnabled={soundEnabled}
          onClose={() => setSelectedInvoiceId(null)}
          onMarkPaid={handleMarkInvoicePaid}
        />

        {/* FLOATING UNDO TOAST FOR REVOKED API KEYS */}
        <AnimatePresence>
          {lastRevoked && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 8, scale: 0.96, filter: "blur(3px)" }}
              transition={{ duration: 0.2, ease: SILK_EASE }}
              className="absolute bottom-3.5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2.5 rounded-[10px] bg-white px-3 py-1.5 text-[11px] shadow-[0_12px_28px_-10px_rgba(15,23,42,0.2),0_1px_3px_rgba(15,23,42,0.08)] dark:bg-[#23232e] dark:shadow-none"
            >
              <span className="max-w-[195px] truncate text-muted-foreground">
                Revoked{" "}
                <span className="font-medium text-foreground">
                  {lastRevoked.name}
                </span>
              </span>
              <button
                type="button"
                onClick={handleUndoRevoke}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-[#f3f4f6] px-2 py-0.5 text-[10.5px] font-medium text-foreground transition-colors hover:bg-[#e7e9ee] dark:bg-white/[0.1] dark:hover:bg-white/[0.16]"
              >
                <RotateCcw className="size-2.5" strokeWidth={2.1} />
                <span>Undo</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
