"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronRight,
  Columns3,
  Copy,
  Download,
  FileText,
  Globe,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Send,
  Trash2,
  X,
} from "lucide-react";
import {
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { CardNetworkBadge, CompanyLogo } from "./company-icons";
import {
  EXTRA_CUSTOMERS,
  INITIAL_LEDGER_ROWS,
  OPTIONAL_COLUMNS,
  STATUS_META,
  STATUS_TABS,
} from "./constants";
import type {
  LedgerRow,
  LedgerStatus,
  OptionalColumnKey,
  PrecisionDataTableProps,
  SortDir,
  SortField,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SPRING_DOCK = { type: "spring" as const, stiffness: 380, damping: 30, mass: 0.8 };
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const STATUS_ORDER: Record<LedgerStatus, number> = {
  active: 0,
  trialing: 1,
  past_due: 2,
};

function RowSparkline({ values, positive }: { values: number[]; positive: boolean }) {
  const gradId = useId().replace(/:/g, "");
  if (values.length < 2) return null;
  const w = 44;
  const h = 18;
  const padY = 2.5;
  const min = Math.min(...values);
  const span = Math.max(1e-6, Math.max(...values) - min);
  const pts = values.map((v, i) => ({
    x: 1.5 + (i / (values.length - 1)) * (w - 4),
    y: h - padY - ((v - min) / span) * (h - padY * 2),
  }));
  // Smooth cubic Bezier path
  let line = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const mx = (p0.x + p1.x) / 2;
    line += ` C${mx.toFixed(1)},${p0.y.toFixed(1)} ${mx.toFixed(1)},${p1.y.toFixed(1)} ${p1.x.toFixed(1)},${p1.y.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  const area = `${line} L${last.x.toFixed(1)},${h} L${pts[0].x.toFixed(1)},${h} Z`;
  const stroke = positive ? "#10b981" : "#f43f5e";

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-[18px] w-[44px] shrink-0 overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`spk-${gradId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#spk-${gradId})`} />
      <path d={line} fill="none" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx={last.x} cy={last.y} r="1.9" fill={stroke} />
    </svg>
  );
}

export default function PrecisionDataTable({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  compact = false,
}: PrecisionDataTableProps) {
  const uid = useId();
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const colMenuRef = useRef<HTMLDivElement | null>(null);
  const statusMenuRef = useRef<HTMLDivElement | null>(null);
  const addCursor = useRef(0);

  const primaryAccent = accent && accent !== "#141416" ? accent : "#2563eb";

  const [rows, setRows] = useState<LedgerRow[]>(INITIAL_LEDGER_ROWS);
  const [query, setQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<"all" | LedgerStatus>("all");
  const [sortField, setSortField] = useState<SortField>("mrr");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>("cus_91a4f");
  const [openStatusRowId, setOpenStatusRowId] = useState<string | null>(null);
  const [colMenuOpen, setColMenuOpen] = useState<boolean>(false);
  const [visibleCols, setVisibleCols] = useState<Record<OptionalColumnKey, boolean>>({
    plan: true,
    status: true,
    seats: true,
    payment: true,
    mrr: true,
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [receiptSentId, setReceiptSentId] = useState<string | null>(null);
  const [exported, setExported] = useState<boolean>(false);

  // Close popovers cleanly on outside click or Escape
  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (colMenuRef.current && !colMenuRef.current.contains(e.target as Node)) {
        setColMenuOpen(false);
      }
      if (statusMenuRef.current && !statusMenuRef.current.contains(e.target as Node)) {
        setOpenStatusRowId(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setColMenuOpen(false);
        setOpenStatusRowId(null);
      }
    };
    window.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // Derived filtered + sorted dataset
  const visibleRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = rows.filter((r) => {
      const mStatus = statusFilter === "all" || r.status === statusFilter;
      const mQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.domain.toLowerCase().includes(q) ||
        r.plan.toLowerCase().includes(q);
      return mStatus && mQuery;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === "name") cmp = a.name.localeCompare(b.name);
      else if (sortField === "plan") cmp = a.plan.localeCompare(b.plan);
      else if (sortField === "status") cmp = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      else if (sortField === "seats") {
        cmp = a.seatsUsed / Math.max(1, a.seatsTotal) - b.seatsUsed / Math.max(1, b.seatsTotal);
      } else cmp = a.mrr - b.mrr;
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [query, rows, sortDir, sortField, statusFilter]);

  const statusCounts = useMemo(() => {
    return {
      all: rows.length,
      active: rows.filter((r) => r.status === "active").length,
      trialing: rows.filter((r) => r.status === "trialing").length,
      past_due: rows.filter((r) => r.status === "past_due").length,
    };
  }, [rows]);

  const visibleIdSet = useMemo(() => new Set(visibleRows.map((r) => r.id)), [visibleRows]);
  const selectedVisibleCount = useMemo(
    () => selectedIds.filter((id) => visibleIdSet.has(id)).length,
    [selectedIds, visibleIdSet]
  );
  const allVisibleSelected =
    visibleRows.length > 0 && selectedVisibleCount === visibleRows.length;
  const someVisibleSelected =
    selectedVisibleCount > 0 && selectedVisibleCount < visibleRows.length;

  const totalVisibleMrr = useMemo(
    () => visibleRows.reduce((s, r) => s + r.mrr, 0),
    [visibleRows]
  );
  const totalSeatsUsed = useMemo(
    () => visibleRows.reduce((s, r) => s + r.seatsUsed, 0),
    [visibleRows]
  );

  const toggleSort = (field: SortField) => {
    if (soundEnabled) playSound("tick");
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "name" ? "asc" : "desc");
    }
  };

  const toggleSelectAll = () => {
    if (soundEnabled) playSound("tick");
    if (allVisibleSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIdSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...visibleRows.map((r) => r.id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleSelectRow = (id: string) => {
    if (soundEnabled) playSound("tick");
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleStatusChange = (rowId: string, nextStatus: LedgerStatus) => {
    setRows((prev) =>
      prev.map((r) => (r.id === rowId ? { ...r, status: nextStatus } : r))
    );
    setOpenStatusRowId(null);
    if (soundEnabled) playSound("morph");
  };

  const handleDissolveRow = (row: LedgerRow) => {
    const el = rowRefs.current[row.id];
    if (el && !compact) {
      triggerPixelDispersion({
        element: el,
        label: row.name,
        subtitle: `$${row.mrr}/mo · ${row.plan}`,
        accent: primaryAccent,
        direction: "up-right",
        durationScale: 0.85,
        intensity: "normal",
        maxParticles: 640,
      });
    }
    if (soundEnabled) playSound("morph");
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    setSelectedIds((prev) => prev.filter((id) => id !== row.id));
    if (expandedId === row.id) setExpandedId(null);
  };

  const handleBulkDissolve = () => {
    const targets = rows.filter((r) => selectedIds.includes(r.id));
    if (targets.length === 0) return;
    targets.forEach((row, idx) => {
      const el = rowRefs.current[row.id];
      if (el && !compact) {
        triggerPixelDispersion({
          element: el,
          label: row.name,
          accent: primaryAccent,
          direction: "up-right",
          staggerMs: idx * 45,
          durationScale: 0.8,
          intensity: "normal",
          maxParticles: 520,
        });
      }
    });
    if (soundEnabled) playSound("morph");
    const rmSet = new Set(selectedIds);
    setRows((prev) => prev.filter((r) => !rmSet.has(r.id)));
    setSelectedIds([]);
    if (expandedId && rmSet.has(expandedId)) setExpandedId(null);
  };

  const handleBulkActivate = () => {
    if (selectedIds.length === 0) return;
    const activeSet = new Set(selectedIds);
    setRows((prev) =>
      prev.map((r) => (activeSet.has(r.id) ? { ...r, status: "active" } : r))
    );
    if (soundEnabled) playSound("copy");
  };

  const handleAddCustomer = () => {
    const tpl = EXTRA_CUSTOMERS[addCursor.current % EXTRA_CUSTOMERS.length];
    addCursor.current += 1;
    const newId = `cus_live_${Date.now()}`;
    const created: LedgerRow = { ...tpl, id: newId };
    setRows((prev) => [created, ...prev]);
    setExpandedId(newId);
    if (soundEnabled) playSound("copy");
  };

  const handleExportCsv = (onlySelected = false) => {
    const source = onlySelected
      ? rows.filter((r) => selectedIds.includes(r.id))
      : visibleRows;
    const header = ["ID", "Customer", "Domain", "Plan", "Status", "Seats", "MRR"];
    const csv =
      "data:text/csv;charset=utf-8," +
      [header.join(",")]
        .concat(
          source.map((r) =>
            [
              r.id,
              `"${r.name}"`,
              r.domain,
              r.plan,
              r.status,
              `${r.seatsUsed}/${r.seatsTotal}`,
              r.mrr,
            ].join(",")
          )
        )
        .join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csv);
    link.download = "fade-ledger.csv";
    link.click();
    setExported(true);
    if (soundEnabled) playSound("copy");
    window.setTimeout(() => setExported(false), 1400);
  };

  const handleCopyId = (id: string) => {
    navigator.clipboard?.writeText(id).catch(() => {});
    setCopiedId(id);
    if (soundEnabled) playSound("tap");
    window.setTimeout(() => setCopiedId(null), 1300);
  };

  const handleSendReceipt = (row: LedgerRow) => {
    if (row.status === "past_due") {
      setRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, status: "active", nextInvoice: "Jan 18" } : r))
      );
    }
    setReceiptSentId(row.id);
    if (soundEnabled) playSound("copy");
    window.setTimeout(() => setReceiptSentId(null), 1600);
  };

  // Dynamic CSS grid template matching currently visible optional columns
  const gridTemplate = useMemo(() => {
    const parts = ["30px", "minmax(185px, 1.55fr)"];
    if (visibleCols.plan) parts.push("88px");
    if (visibleCols.status) parts.push("94px");
    if (visibleCols.seats) parts.push("104px");
    if (visibleCols.payment) parts.push("106px");
    if (visibleCols.mrr) parts.push("118px");
    parts.push("30px");
    return parts.join(" ");
  }, [visibleCols]);

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="size-2.5 opacity-35" />;
    return sortDir === "asc" ? (
      <ArrowUp className="size-2.5 text-[#2563eb]" />
    ) : (
      <ArrowDown className="size-2.5 text-[#2563eb]" />
    );
  };

  return (
    <div
      className={cn(
        "@container relative w-full max-w-[920px] select-none rounded-[22px] bg-[#f4f4f6] p-[5px] text-[#141416] dark:bg-[#101016] dark:text-[#f2f2f5]",
        className
      )}
    >
      {/* Top Bezel Bar: Title, Live Totals, Search & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-[12.5px] font-medium tracking-[-0.015em] text-[#141416] dark:text-[#f4f4f7]">
            Customer Billing Ledger
          </h3>
          <span className="rounded-[5px] bg-white px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-black/60 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1a1a24] dark:text-white/60 dark:shadow-none">
            {visibleRows.length} orgs · ${totalVisibleMrr.toLocaleString()}/mo
          </span>
          {statusCounts.past_due > 0 && statusFilter !== "past_due" && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter("past_due");
                if (soundEnabled) playSound("tick");
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] bg-rose-500/[0.11] px-1.5 py-0.5 text-[9.5px] font-medium text-rose-600 transition-opacity hover:opacity-85 dark:bg-rose-500/[0.18] dark:text-rose-400"
            >
              <span className="size-1.5 rounded-full bg-rose-500" />
              <span>{statusCounts.past_due} past due</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {rows.length < INITIAL_LEDGER_ROWS.length && (
            <button
              type="button"
              onClick={() => {
                setRows(INITIAL_LEDGER_ROWS);
                setSelectedIds([]);
                if (soundEnabled) playSound("tick");
              }}
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-white px-2 text-[10.5px] font-medium text-black/65 shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:text-black dark:bg-[#1b1b25] dark:text-white/70 dark:shadow-none"
            >
              <RotateCcw className="size-3" />
              <span>Restore</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleExportCsv(false)}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-white px-2.5 text-[10.5px] font-medium text-black/70 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:text-[#141416] dark:bg-[#1b1b25] dark:text-white/75 dark:shadow-none"
          >
            {exported ? (
              <Check className="size-3 text-emerald-500" />
            ) : (
              <Download className="size-3" />
            )}
            <span>{exported ? "Exported" : "CSV"}</span>
          </button>
          <button
            type="button"
            onClick={handleAddCustomer}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-[#141416] px-2.5 text-[10.5px] font-medium text-white transition-opacity hover:opacity-90 dark:bg-[#f2f2f5] dark:text-[#0d0d11]"
          >
            <Plus className="size-3" />
            <span>Add Org</span>
          </button>
        </div>
      </div>

      {/* Elevated Inner White / Obsidian Grid Surface */}
      <div className="relative overflow-hidden rounded-[17px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.035)] dark:bg-[#15151e] dark:shadow-none">
        {/* Toolbar: Status Segmented Filter + Search + Column Visibility Popover */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.055] px-3.5 py-2.5 dark:border-white/[0.055]">
          <div className="inline-flex flex-wrap items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-[3px] dark:bg-[#1d1d28]">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setStatusFilter(tab.id);
                    if (soundEnabled) playSound("tick");
                  }}
                  className={cn(
                    "relative inline-flex cursor-pointer items-center gap-1.5 rounded-[5.5px] px-2.5 py-1 text-[10.5px] font-medium transition-colors",
                    active
                      ? "text-[#141416] dark:text-[#f4f4f7]"
                      : "text-black/50 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`tbl-st-${uid}`}
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-[5.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#272736] dark:shadow-none"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <span>{tab.label}</span>
                    <span className="text-[9.5px] tabular-nums opacity-50">
                      {statusCounts[tab.id]}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            {/* Inline Search Input */}
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-2.5 size-3 text-black/40 dark:text-white/40" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter orgs..."
                className="h-7 w-[158px] rounded-[7px] bg-[#f6f6f8] pl-7 pr-6 text-[11px] text-[#141416] outline-none transition-colors placeholder:text-black/35 focus:bg-[#efeff2] dark:bg-[#1c1c27] dark:text-[#f2f2f5] dark:placeholder:text-white/35 dark:focus:bg-[#222230]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-1.5 grid size-4 cursor-pointer place-items-center rounded text-black/40 hover:text-black dark:text-white/40"
                >
                  <X className="size-2.5" />
                </button>
              )}
            </div>

            {/* Columns Visibility Dropdown */}
            <div ref={colMenuRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setColMenuOpen((v) => !v);
                  if (soundEnabled) playSound("tick");
                }}
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] bg-[#f6f6f8] px-2.5 text-[10.5px] font-medium text-black/65 transition-colors hover:text-[#141416] dark:bg-[#1c1c27] dark:text-white/65 dark:hover:text-white"
              >
                <Columns3 className="size-3" />
                <span>Columns</span>
              </button>

              <AnimatePresence>
                {colMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 4, scale: 0.96, filter: "blur(3px)" }}
                    animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: 3, scale: 0.97, filter: "blur(3px)" }}
                    transition={{ duration: 0.16, ease: SILK_EASE }}
                    className="absolute right-0 top-[calc(100%+6px)] z-40 w-[144px] rounded-[11px] bg-[#f4f4f6] p-[3px] shadow-[0_14px_32px_-8px_rgba(15,23,42,0.22)] dark:bg-[#0d0d13] dark:shadow-[0_18px_36px_-8px_rgba(0,0,0,0.8)]"
                  >
                    <div className="space-y-0.5 rounded-[8px] bg-white p-1 dark:bg-[#1a1a24]">
                      {OPTIONAL_COLUMNS.map((c) => {
                        const checked = visibleCols[c.key];
                        return (
                          <button
                            key={c.key}
                            type="button"
                            onClick={() => {
                              setVisibleCols((prev) => ({
                                ...prev,
                                [c.key]: !prev[c.key],
                              }));
                              if (soundEnabled) playSound("tick");
                            }}
                            className="flex w-full cursor-pointer items-center justify-between rounded-[6px] px-2 py-1 text-[11px] text-[#141416] transition-colors hover:bg-black/[0.04] dark:text-[#f2f2f5] dark:hover:bg-white/[0.06]"
                          >
                            <span>{c.label}</span>
                            <span
                              className={cn(
                                "grid size-3.5 place-items-center rounded-[4px] border transition-colors",
                                checked
                                  ? "border-[#2563eb] bg-[#2563eb] text-white"
                                  : "border-black/20 dark:border-white/20"
                              )}
                            >
                              {checked && <Check className="size-2.5" strokeWidth={2.6} />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Horizontal Scrollable Precision Table Container */}
        <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="min-w-[620px]">
            {/* Sortable Header Row */}
            <div
              style={{ gridTemplateColumns: gridTemplate }}
              className="grid items-center gap-2 border-b border-black/[0.05] bg-[#fafafa] px-3.5 py-2 text-[10px] font-medium text-black/45 dark:border-white/[0.05] dark:bg-[#181822] dark:text-white/45"
            >
              {/* Master Select Checkbox */}
              <div className="flex items-center justify-center">
                <button
                  type="button"
                  aria-label="Select all visible rows"
                  onClick={toggleSelectAll}
                  className={cn(
                    "grid size-4 cursor-pointer place-items-center rounded-[4.5px] border transition-colors",
                    allVisibleSelected || someVisibleSelected
                      ? "border-[#2563eb] bg-[#2563eb] text-white"
                      : "border-black/20 bg-white dark:border-white/20 dark:bg-[#14141c]"
                  )}
                >
                  {allVisibleSelected ? (
                    <Check className="size-2.5" strokeWidth={2.8} />
                  ) : someVisibleSelected ? (
                    <Minus className="size-2.5" strokeWidth={2.8} />
                  ) : null}
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleSort("name")}
                className="flex cursor-pointer items-center gap-1 text-left transition-colors hover:text-[#141416] dark:hover:text-white"
              >
                <span>Customer</span>
                <SortIcon field="name" />
              </button>

              {visibleCols.plan && (
                <button
                  type="button"
                  onClick={() => toggleSort("plan")}
                  className="flex cursor-pointer items-center gap-1 text-left transition-colors hover:text-[#141416] dark:hover:text-white"
                >
                  <span>Plan</span>
                  <SortIcon field="plan" />
                </button>
              )}

              {visibleCols.status && (
                <button
                  type="button"
                  onClick={() => toggleSort("status")}
                  className="flex cursor-pointer items-center gap-1 text-left transition-colors hover:text-[#141416] dark:hover:text-white"
                >
                  <span>Status</span>
                  <SortIcon field="status" />
                </button>
              )}

              {visibleCols.seats && (
                <button
                  type="button"
                  onClick={() => toggleSort("seats")}
                  className="flex cursor-pointer items-center gap-1 text-left transition-colors hover:text-[#141416] dark:hover:text-white"
                >
                  <span>Seats</span>
                  <SortIcon field="seats" />
                </button>
              )}

              {visibleCols.payment && (
                <span className="text-left">Method</span>
              )}

              {visibleCols.mrr && (
                <button
                  type="button"
                  onClick={() => toggleSort("mrr")}
                  className="flex cursor-pointer items-center justify-end gap-1 text-right transition-colors hover:text-[#141416] dark:hover:text-white"
                >
                  <span>MRR</span>
                  <SortIcon field="mrr" />
                </button>
              )}

              <span />
            </div>

            {/* Data Rows Body (Full crisp opacity without extra fade masks) */}
            <div className="max-h-[346px] divide-y divide-black/[0.045] overflow-y-auto py-1 dark:divide-white/[0.05] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <AnimatePresence initial={false}>
                {visibleRows.map((row) => {
                  const isSelected = selectedIds.includes(row.id);
                  const isExpanded = expandedId === row.id;
                  const seatPct = Math.round((row.seatsUsed / Math.max(1, row.seatsTotal)) * 100);
                  const statusMeta = STATUS_META[row.status];

                  return (
                    <motion.div
                      key={row.id}
                      layout="position"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: SILK_EASE }}
                      ref={(el) => {
                        rowRefs.current[row.id] = el;
                      }}
                      className={cn(
                        "group relative transition-colors",
                        isSelected
                          ? "bg-blue-500/[0.045] dark:bg-blue-500/[0.08]"
                          : "hover:bg-[#fafafa] dark:hover:bg-[#191924]"
                      )}
                    >
                      {/* Main Row */}
                      <div
                        style={{ gridTemplateColumns: gridTemplate }}
                        className="grid items-center gap-2 px-3.5 py-2.5 text-[11.5px] tabular-nums"
                      >
                        {/* Row Checkbox */}
                        <div className="flex items-center justify-center">
                          <button
                            type="button"
                            aria-label={`Select ${row.name}`}
                            onClick={() => toggleSelectRow(row.id)}
                            className={cn(
                              "grid size-4 cursor-pointer place-items-center rounded-[4.5px] border transition-colors",
                              isSelected
                                ? "border-[#2563eb] bg-[#2563eb] text-white"
                                : "border-black/20 bg-white group-hover:border-black/35 dark:border-white/20 dark:bg-[#15151e]"
                            )}
                          >
                            {isSelected && <Check className="size-2.5" strokeWidth={2.8} />}
                          </button>
                        </div>

                        {/* Customer Identity + Expand Trigger */}
                        <button
                          type="button"
                          onClick={() => {
                            setExpandedId(isExpanded ? null : row.id);
                            if (soundEnabled) playSound("tick");
                          }}
                          className="flex min-w-0 cursor-pointer items-center gap-2.5 text-left"
                        >
                          <CompanyLogo brand={row.brand} className="size-7" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1">
                              <span className="truncate font-medium text-[#141416] dark:text-[#f4f4f7]">
                                {row.name}
                              </span>
                              <ChevronRight
                                className={cn(
                                  "size-3 shrink-0 text-black/30 transition-transform duration-200 dark:text-white/30",
                                  isExpanded && "rotate-90 text-black/65 dark:text-white/65"
                                )}
                              />
                            </div>
                            <div className="flex items-center gap-1.5 truncate text-[10px] text-black/45 dark:text-white/45">
                              <span className="truncate">{row.domain}</span>
                              <span className="shrink-0 rounded-[4px] bg-black/[0.045] px-1 py-px text-[9px] text-black/55 dark:bg-white/[0.07] dark:text-white/55">
                                {row.region}
                              </span>
                            </div>
                          </div>
                        </button>

                        {/* Plan Pill */}
                        {visibleCols.plan && (
                          <div>
                            <span
                              className={cn(
                                "inline-flex items-center rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium",
                                row.plan === "Enterprise"
                                  ? "bg-violet-500/[0.1] text-violet-600 dark:bg-violet-500/[0.18] dark:text-violet-300"
                                  : "bg-black/[0.045] text-black/65 dark:bg-white/[0.07] dark:text-white/70"
                              )}
                            >
                              {row.plan}
                            </span>
                          </div>
                        )}

                        {/* Inline Interactive Status Switcher Popover */}
                        {visibleCols.status && (
                          <div
                            ref={openStatusRowId === row.id ? statusMenuRef : null}
                            className="relative"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenStatusRowId(openStatusRowId === row.id ? null : row.id);
                                if (soundEnabled) playSound("tick");
                              }}
                              className={cn(
                                "inline-flex cursor-pointer items-center gap-1.5 rounded-[5.5px] px-2 py-0.5 text-[10px] font-medium transition-opacity hover:opacity-85",
                                statusMeta.badgeClass
                              )}
                            >
                              <span className={cn("size-1.5 rounded-full", statusMeta.dot)} />
                              <span>{statusMeta.label}</span>
                              <ChevronDown className="size-2.5 opacity-60" />
                            </button>

                            <AnimatePresence>
                              {openStatusRowId === row.id && (
                                <motion.div
                                  initial={{ opacity: 0, y: 4, scale: 0.96, filter: "blur(3px)" }}
                                  animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                                  exit={{ opacity: 0, y: 2, scale: 0.97, filter: "blur(3px)" }}
                                  transition={{ duration: 0.14, ease: SILK_EASE }}
                                  className="absolute left-0 top-[calc(100%+5px)] z-40 w-[118px] rounded-[10px] bg-[#f4f4f6] p-[3px] shadow-[0_14px_30px_-8px_rgba(15,23,42,0.22)] dark:bg-[#0d0d13] dark:shadow-[0_18px_36px_-8px_rgba(0,0,0,0.8)]"
                                >
                                  <div className="space-y-0.5 rounded-[7px] bg-white p-1 dark:bg-[#1a1a24]">
                                    {(["active", "trialing", "past_due"] as const).map((st) => {
                                      const meta = STATUS_META[st];
                                      return (
                                        <button
                                          key={st}
                                          type="button"
                                          onClick={() => handleStatusChange(row.id, st)}
                                          className="flex w-full cursor-pointer items-center justify-between rounded-[5px] px-2 py-1 text-[10.5px] font-medium text-[#141416] hover:bg-black/[0.04] dark:text-[#f2f2f5] dark:hover:bg-white/[0.06]"
                                        >
                                          <span className="inline-flex items-center gap-1.5">
                                            <span className={cn("size-1.5 rounded-full", meta.dot)} />
                                            <span>{meta.label}</span>
                                          </span>
                                          {row.status === st && (
                                            <Check className="size-2.5 text-[#2563eb]" />
                                          )}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )}

                        {/* Seat Utilization Meter */}
                        {visibleCols.seats && (
                          <div>
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                                {row.seatsUsed}/{row.seatsTotal}
                              </span>
                              <span
                                className={cn(
                                  "text-[9.5px] font-medium",
                                  seatPct >= 90
                                    ? "text-amber-600 dark:text-amber-400"
                                    : "text-black/40 dark:text-white/40"
                                )}
                              >
                                {seatPct}%
                              </span>
                            </div>
                            <div className="mt-1 h-[4px] w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
                              <div
                                style={{
                                  width: `${seatPct}%`,
                                  backgroundColor:
                                    seatPct >= 90
                                      ? "#f59e0b"
                                      : row.status === "past_due"
                                        ? "#f43f5e"
                                        : primaryAccent,
                                }}
                                className="h-full rounded-full transition-all duration-300"
                              />
                            </div>
                          </div>
                        )}

                        {/* Payment Method Network Badge */}
                        {visibleCols.payment && (
                          <div className="flex items-center gap-1.5 text-[10.5px] text-black/65 dark:text-white/70">
                            <CardNetworkBadge brand={row.cardBrand} />
                            <span className="tabular-nums">••{row.cardLast4}</span>
                          </div>
                        )}

                        {/* Monthly Recurring Revenue + Micro Sparkline & MoM Delta */}
                        {visibleCols.mrr && (
                          <div className="flex items-center justify-end gap-2">
                            <RowSparkline values={row.trend} positive={row.momDeltaPct >= 0} />
                            <div className="text-right leading-tight">
                              <div className="font-medium text-[#141416] dark:text-[#f4f4f7]">
                                ${row.mrr.toLocaleString()}
                              </div>
                              <div
                                className={cn(
                                  "text-[9px] font-medium",
                                  row.momDeltaPct > 0
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : row.momDeltaPct < 0
                                      ? "text-rose-600 dark:text-rose-400"
                                      : "text-black/40 dark:text-white/40"
                                )}
                              >
                                {row.momDeltaPct > 0 ? `+${row.momDeltaPct}%` : `${row.momDeltaPct}%`}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Row Quick Dissolve Action */}
                        <div className="flex justify-end">
                          <button
                            type="button"
                            title="Dissolve row"
                            onClick={() => handleDissolveRow(row)}
                            className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-black/25 opacity-0 transition-all hover:bg-rose-500/10 hover:text-rose-600 group-hover:opacity-100 dark:text-white/30 dark:hover:text-rose-400"
                          >
                            <Trash2 className="size-3" />
                          </button>
                        </div>
                      </div>

                      {/* Expandable Smooth Inspector Drawer */}
                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: SILK_EASE }}
                            className="overflow-hidden"
                          >
                            <div className="mx-3.5 mb-2.5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-[#fafafa] px-3 py-2 text-[10.5px] dark:bg-[#191924]">
                              <div className="flex flex-wrap items-center gap-4 tabular-nums">
                                <div className="flex items-center gap-2">
                                  <span className="grid size-6 place-items-center rounded-full bg-black/[0.06] text-[9.5px] font-semibold text-[#141416] dark:bg-white/[0.1] dark:text-[#f2f2f5]">
                                    {row.ownerName
                                      .split(" ")
                                      .map((p) => p[0])
                                      .join("")
                                      .slice(0, 2)}
                                  </span>
                                  <div className="leading-tight">
                                    <div className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                                      {row.ownerName}
                                    </div>
                                    <div className="text-[9.5px] text-black/45 dark:text-white/45">
                                      {row.ownerRole}
                                    </div>
                                  </div>
                                </div>

                                <span className="h-5 w-px bg-black/[0.07] dark:bg-white/[0.08]" />

                                <span className="inline-flex items-center gap-1.5 text-black/65 dark:text-white/70">
                                  <FileText className="size-3 text-black/40 dark:text-white/40" />
                                  <span>{row.lastInvoiceId}</span>
                                </span>

                                <span className="inline-flex items-center gap-1.5 text-black/65 dark:text-white/70">
                                  <Activity className="size-3 text-black/40 dark:text-white/40" />
                                  <span>{row.apiCalls}</span>
                                </span>

                                <span className="inline-flex items-center gap-1 text-black/50 dark:text-white/50">
                                  <Globe className="size-3 text-black/40 dark:text-white/40" />
                                  <span>
                                    Renewal:{" "}
                                    <strong className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                                      {row.nextInvoice}
                                    </strong>
                                  </span>
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleSendReceipt(row)}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] bg-white px-2 py-0.5 text-[10px] font-medium text-black/65 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:text-[#141416] dark:bg-[#222232] dark:text-white/75 dark:shadow-none"
                                >
                                  {receiptSentId === row.id ? (
                                    <>
                                      <Check className="size-2.5 text-emerald-500" />
                                      <span>{row.status === "past_due" ? "Charged" : "Sent Receipt"}</span>
                                    </>
                                  ) : (
                                    <>
                                      <Send className="size-2.5" />
                                      <span>{row.status === "past_due" ? "Retry Charge" : "Send Receipt"}</span>
                                    </>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCopyId(row.id)}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] bg-white px-2 py-0.5 text-[10px] font-medium text-black/65 shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:text-[#141416] dark:bg-[#222232] dark:text-white/75 dark:shadow-none"
                                >
                                  {copiedId === row.id ? (
                                    <>
                                      <Check className="size-2.5 text-emerald-500" />
                                      <span>Copied ID</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="size-2.5" />
                                      <span>{row.id}</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {visibleRows.length === 0 && (
                <div className="py-10 text-center text-[11.5px] text-black/45 dark:text-white/45">
                  No customers match your filter — try clearing the search or restoring rows.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Floating Soft-Dock Bulk Action Bar (Springs up when >= 1 rows selected) */}
        <AnimatePresence>
          {selectedIds.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              transition={SPRING_DOCK}
              className="pointer-events-auto absolute bottom-11 left-1/2 z-30 -translate-x-1/2 rounded-[13px] bg-[#141416] p-[3px] text-white shadow-[0_16px_38px_-10px_rgba(0,0,0,0.45)] dark:bg-[#f2f2f5] dark:text-[#0d0d11]"
            >
              <div className="flex items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-[11px]">
                <span className="px-1 font-medium tabular-nums">
                  {selectedIds.length} selected
                </span>
                <span className="h-3.5 w-px bg-white/15 dark:bg-black/15" />
                <button
                  type="button"
                  onClick={handleBulkActivate}
                  className="cursor-pointer rounded-[6px] px-2 py-0.5 font-medium text-emerald-300 transition-colors hover:bg-white/10 dark:text-emerald-700 dark:hover:bg-black/10"
                >
                  Mark Active
                </button>
                <button
                  type="button"
                  onClick={() => handleExportCsv(true)}
                  className="cursor-pointer rounded-[6px] px-2 py-0.5 font-medium text-white/85 transition-colors hover:bg-white/10 dark:text-black/80 dark:hover:bg-black/10"
                >
                  Export
                </button>
                <button
                  type="button"
                  onClick={handleBulkDissolve}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-rose-500/20 px-2 py-0.5 font-medium text-rose-300 transition-colors hover:bg-rose-500/30 dark:text-rose-700"
                >
                  <Trash2 className="size-3" />
                  <span>Dissolve</span>
                </button>
                <button
                  type="button"
                  aria-label="Clear selection"
                  onClick={() => setSelectedIds([])}
                  className="grid size-5 cursor-pointer place-items-center rounded-[5px] text-white/60 hover:bg-white/10 hover:text-white dark:text-black/50 dark:hover:bg-black/10"
                >
                  <X className="size-3" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Clean Summary Footer Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.055] bg-[#fafafa] px-3.5 py-2 text-[10.5px] tabular-nums text-black/50 dark:border-white/[0.055] dark:bg-[#181822] dark:text-white/50">
          <span>
            Showing <strong className="font-medium text-[#141416] dark:text-[#f2f2f5]">{visibleRows.length}</strong> of {rows.length} organizations
          </span>
          <div className="flex items-center gap-4">
            <span>
              Active Seats:{" "}
              <strong className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                {totalSeatsUsed}
              </strong>
            </span>
            <span>
              Filtered MRR:{" "}
              <strong className="font-medium text-emerald-600 dark:text-emerald-400">
                ${totalVisibleMrr.toLocaleString()}
              </strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
