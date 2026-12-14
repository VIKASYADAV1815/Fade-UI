"use client";

import React, { useId } from "react";
import { LayoutGroup, motion } from "framer-motion";
import { ChevronRight, Receipt } from "lucide-react";
import { cn } from "@/lib/utils";
import { SPRING_SNAPPY } from "./constants";
import type { InvoiceFilter, InvoiceItem } from "./types";

interface InvoicesPanelProps {
  invoices: InvoiceItem[];
  filter: InvoiceFilter;
  selectedId: string | null;
  interactive: boolean;
  onFilterChange: (filter: InvoiceFilter) => void;
  onSelectInvoice: (invoice: InvoiceItem) => void;
}

export function InvoicesPanel({
  invoices,
  filter,
  selectedId,
  interactive,
  onFilterChange,
  onSelectInvoice,
}: InvoicesPanelProps) {
  const uid = useId();

  const visible =
    filter === "all"
      ? invoices
      : invoices.filter((inv) => inv.status === filter);

  const totalShown = visible.reduce((sum, inv) => sum + inv.amount, 0);

  return (
    <div className="flex h-[322px] flex-col overflow-hidden rounded-[12px] bg-white px-3.5 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:bg-[#16161d] dark:shadow-none">
      {/* Header + Filter Switcher */}
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Receipt className="size-3.5 text-muted-foreground" strokeWidth={1.8} />
          <h4 className="text-[12px] font-medium tracking-[-0.014em] text-foreground">
            Invoices Ledger
          </h4>
          <span className="hidden rounded-[5px] bg-[#f1f2f6] px-1.5 py-[0.5px] text-[9.5px] font-medium text-muted-foreground tabular-nums @min-[640px]:inline dark:bg-white/[0.06]">
            ${totalShown.toLocaleString("en-US")}
          </span>
        </div>

        <LayoutGroup id={`${uid}-inv-filter`}>
          <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-[#f1f2f5] p-[2px] dark:bg-[#101015]">
            {(
              [
                { id: "all" as const, label: "All" },
                { id: "paid" as const, label: "Paid" },
                { id: "pending" as const, label: "Pending" },
              ] as const
            ).map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    if (interactive) onFilterChange(f.id);
                  }}
                  className={cn(
                    "relative cursor-pointer rounded-[5px] px-2 py-[2px] text-[9.5px] font-medium transition-colors",
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`${uid}-inv-pill`}
                      transition={SPRING_SNAPPY}
                      className="pointer-events-none absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#24242f] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10">{f.label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      {/* Scrollable Invoice Rows with Soft Bottom Fade Mask */}
      <div
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, black 0%, black 86%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, black 0%, black 86%, transparent 100%)",
        }}
        className="no-scrollbar mt-2.5 min-h-0 flex-1 space-y-1.5 overflow-y-auto pb-5"
      >
        {visible.map((inv) => {
          const isPaid = inv.status === "paid";
          const active = selectedId === inv.id;

          return (
            <button
              key={inv.id}
              type="button"
              onClick={() => {
                if (interactive) onSelectInvoice(inv);
              }}
              className={cn(
                "group flex w-full cursor-pointer items-center justify-between gap-2 rounded-[9.5px] px-2.5 py-2 text-left transition-colors",
                active
                  ? "bg-[#eceff6] dark:bg-[#242432]"
                  : "bg-[#f6f7fa] hover:bg-[#eff1f6] dark:bg-[#1c1c24] dark:hover:bg-[#22222c]"
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    isPaid
                      ? "bg-emerald-500 ring-[2.5px] ring-emerald-500/20"
                      : "bg-amber-500 ring-[2.5px] ring-amber-500/20"
                  )}
                />
                <div className="min-w-0 leading-[1.25]">
                  <p className="truncate text-[11px] font-medium text-foreground tabular-nums">
                    {inv.code}
                  </p>
                  <p className="truncate text-[9.5px] text-muted-foreground">
                    {inv.period}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 tabular-nums">
                <span
                  className={cn(
                    "rounded-[4.5px] px-1.5 py-[1px] text-[8.5px] font-medium capitalize",
                    isPaid
                      ? "bg-emerald-500/[0.1] text-emerald-700 dark:bg-emerald-400/[0.13] dark:text-emerald-300"
                      : "bg-amber-500/[0.12] text-amber-700 dark:bg-amber-400/[0.14] dark:text-amber-300"
                  )}
                >
                  {inv.status}
                </span>

                <span className="w-[46px] text-right text-[11px] font-medium text-foreground">
                  ${inv.amount}
                </span>

                <ChevronRight
                  className="size-3 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                  strokeWidth={2}
                />
              </div>
            </button>
          );
        })}

        {visible.length === 0 && (
          <div className="flex h-28 items-center justify-center rounded-[10px] bg-[#f6f7fa] text-[10.5px] text-muted-foreground/75 dark:bg-[#1a1a22]">
            No invoices match this filter.
          </div>
        )}
      </div>
    </div>
  );
}
