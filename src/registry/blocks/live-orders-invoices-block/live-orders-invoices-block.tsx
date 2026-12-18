"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Landmark,
  Pause,
  Play,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import {
  triggerPixelDispersion,
} from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { FadeLogoMark, MerchantLogo, PaymentRailBadge } from "./icons";
import {
  INITIAL_ORDERS,
  RAIL_FILTERS,
  SETTLEMENT_BANKS,
  SIMULATED_ORDER_QUEUE,
  STATUS_META,
  STATUS_TABS,
} from "./constants";
import type {
  InvoiceStatus,
  LiveOrdersInvoicesBlockProps,
  OrderInvoiceRow,
  OrderNavTab,
  OrderSortDir,
  OrderSortField,
  PaymentRail,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SPRING_DOCK = { type: "spring" as const, stiffness: 380, damping: 30, mass: 0.8 };
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const NAV_ITEMS: { id: OrderNavTab; label: string; Icon: typeof Receipt }[] = [
  { id: "orders", label: "Live Orders", Icon: Receipt },
  { id: "invoices", label: "Invoices", Icon: FileText },
  { id: "settlements", label: "Settlements", Icon: Landmark },
  { id: "disputes", label: "Refunds & Risk", Icon: ShieldCheck },
];

const STATUS_ORDER: Record<InvoiceStatus, number> = {
  paid: 0,
  processing: 1,
  pending: 2,
  refunded: 3,
};

/** Smooth per-digit rolling odometer with feathered top/bottom mist fade */
function RollingUsdTicker({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center leading-none tabular-nums">
      {value.split("").map((char, idx) => {
        const isDigit = char >= "0" && char <= "9";
        if (!isDigit) {
          return (
            <span
              key={`s-${idx}-${char}`}
              className="inline-flex h-[1.28em] shrink-0 items-center justify-center leading-none"
            >
              {char === " " ? "\u00A0" : char}
            </span>
          );
        }
        const digit = Number(char);
        return (
          <span
            key={`d-${idx}`}
            className="relative inline-block h-[1.28em] w-[0.6em] shrink-0 overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, black 28%, black 72%, rgba(0,0,0,0.45) 86%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 14%, black 28%, black 72%, rgba(0,0,0,0.45) 86%, transparent 100%)",
            }}
          >
            <motion.span
              animate={{ y: `${-digit * 10}%` }}
              transition={{ type: "spring", stiffness: 225, damping: 28, mass: 0.8 }}
              className="absolute inset-x-0 top-0 flex flex-col"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <span
                  key={n}
                  className="flex h-[1.28em] shrink-0 items-center justify-center leading-none"
                >
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

function MiniSparkline({ values, color }: { values: number[]; color: string }) {
  const uid = useId().replace(/:/g, "");
  if (values.length < 2) return null;
  const w = 88;
  const h = 32;
  const padY = 4;
  const min = Math.min(...values);
  const span = Math.max(1e-6, Math.max(...values) - min);
  const pts = values.map((v, i) => ({
    x: 2 + (i / (values.length - 1)) * (w - 6),
    y: h - padY - ((v - min) / span) * (h - padY * 2),
  }));
  let line = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const mx = (p0.x + p1.x) / 2;
    line += ` C${mx.toFixed(1)},${p0.y.toFixed(1)} ${mx.toFixed(1)},${p1.y.toFixed(1)} ${p1.x.toFixed(1)},${p1.y.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  const area = `${line} L${last.x.toFixed(1)},${h} L${pts[0].x.toFixed(1)},${h} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-8 w-[84px] shrink-0 overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`kpi-spk-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#kpi-spk-${uid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" />
      <circle cx={last.x} cy={last.y} r="4.5" fill={color} fillOpacity="0.18" />
      <circle cx={last.x} cy={last.y} r="2.2" fill={color} />
    </svg>
  );
}

export default function LiveOrdersInvoicesBlock({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
  compact = false,
}: LiveOrdersInvoicesBlockProps) {
  const uid = useId();
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const railMenuRef = useRef<HTMLDivElement | null>(null);
  const statusMenuRef = useRef<HTMLDivElement | null>(null);
  const queueCursor = useRef(0);
  const nextSeq = useRef(4099);

  const primary = accent && accent !== "#141416" ? accent : "#2563eb";

  const [navTab, setNavTab] = useState<OrderNavTab>("orders");
  const [orders, setOrders] = useState<OrderInvoiceRow[]>(INITIAL_ORDERS);
  const [statusFilter, setStatusFilter] = useState<"all" | InvoiceStatus>("all");
  const [railFilter, setRailFilter] = useState<"all" | PaymentRail>("all");
  const [railMenuOpen, setRailMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [sortField, setSortField] = useState<OrderSortField>("time");
  const [sortDir, setSortDir] = useState<OrderSortDir>("desc");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>("ord_901");
  const [openStatusRowId, setOpenStatusRowId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [exported, setExported] = useState(false);
  const [isLive, setIsLive] = useState(!compact && interactive);
  const [currency, setCurrency] = useState<"USD" | "EUR">("USD");

  const fxRate = currency === "USD" ? 1 : 0.92;
  const fxSymbol = currency === "USD" ? "$" : "€";
  const fmtMoney = (amt: number) =>
    `${fxSymbol}${Math.round(amt * fxRate).toLocaleString("en-US")}`;

  // Outside click / Escape closes popovers
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (railMenuRef.current && !railMenuRef.current.contains(e.target as Node)) {
        setRailMenuOpen(false);
      }
      if (statusMenuRef.current && !statusMenuRef.current.contains(e.target as Node)) {
        setOpenStatusRowId(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setRailMenuOpen(false);
        setOpenStatusRowId(null);
      }
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // Sync sidebar tab filter intuitively
  const effectiveStatusFilter = useMemo(() => {
    if (navTab === "disputes") return "refunded" as const;
    if (navTab === "invoices" && statusFilter === "all") return "all" as const;
    return statusFilter;
  }, [navTab, statusFilter]);

  const visibleOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = orders.filter((row) => {
      const mStatus = effectiveStatusFilter === "all" || row.status === effectiveStatusFilter;
      const mRail = railFilter === "all" || row.rail === railFilter;
      const mQuery =
        !q ||
        row.invoiceNumber.toLowerCase().includes(q) ||
        row.customer.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        row.brandTag.toLowerCase().includes(q);
      return mStatus && mRail && mQuery;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === "invoiceId") cmp = a.invoiceNumber.localeCompare(b.invoiceNumber);
      else if (sortField === "customer") cmp = a.customer.localeCompare(b.customer);
      else if (sortField === "status") cmp = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      else if (sortField === "total") cmp = a.total - b.total;
      else cmp = a.timestampOrder - b.timestampOrder;
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [effectiveStatusFilter, orders, query, railFilter, sortDir, sortField]);

  const counts = useMemo(
    () => ({
      all: orders.length,
      paid: orders.filter((o) => o.status === "paid").length,
      processing: orders.filter((o) => o.status === "processing").length,
      pending: orders.filter((o) => o.status === "pending").length,
      refunded: orders.filter((o) => o.status === "refunded").length,
    }),
    [orders]
  );

  const metrics = useMemo(() => {
    const gross = orders
      .filter((o) => o.status !== "refunded")
      .reduce((acc, o) => acc + o.total, 0);
    const pendingVal = orders
      .filter((o) => o.status === "processing" || o.status === "pending")
      .reduce((acc, o) => acc + o.total, 0);
    const paidCount = counts.paid;
    const avgTicket =
      orders.length > 0 ? Math.round(gross / Math.max(1, orders.length - counts.refunded)) : 0;
    return { gross, pendingVal, paidCount, avgTicket };
  }, [counts.paid, counts.refunded, orders]);

  const visibleIdSet = useMemo(() => new Set(visibleOrders.map((r) => r.id)), [visibleOrders]);
  const selectedVisibleCount = useMemo(
    () => selectedIds.filter((id) => visibleIdSet.has(id)).length,
    [selectedIds, visibleIdSet]
  );
  const allSelected =
    visibleOrders.length > 0 && selectedVisibleCount === visibleOrders.length;

  const simulateIncomingOrder = (auto = false) => {
    const tpl = SIMULATED_ORDER_QUEUE[queueCursor.current % SIMULATED_ORDER_QUEUE.length];
    queueCursor.current += 1;
    const seq = nextSeq.current++;
    const newId = `ord_live_${Date.now()}`;
    const created: OrderInvoiceRow = {
      ...tpl,
      id: newId,
      invoiceNumber: `INV-${seq}`,
      timeAgo: "Just now",
      timestampOrder: seq,
    };
    setOrders((prev) => [created, ...prev.slice(0, 14)]);
    if (!auto && soundEnabled) playSound("copy");
  };

  useEffect(() => {
    if (!isLive || !interactive || compact) return;
    const id = window.setInterval(() => simulateIncomingOrder(true), 8500);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compact, interactive, isLive]);

  const toggleSort = (field: OrderSortField) => {
    if (soundEnabled) playSound("tick");
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "customer" ? "asc" : "desc");
    }
  };

  const toggleSelectAll = () => {
    if (soundEnabled) playSound("tick");
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIdSet.has(id)));
    } else {
      setSelectedIds(Array.from(new Set([...selectedIds, ...visibleOrders.map((r) => r.id)])));
    }
  };

  const toggleRowSelect = (id: string) => {
    if (soundEnabled) playSound("tick");
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const updateRowStatus = (rowId: string, next: InvoiceStatus) => {
    setOrders((prev) => prev.map((r) => (r.id === rowId ? { ...r, status: next } : r)));
    setOpenStatusRowId(null);
    if (soundEnabled) playSound("morph");
  };

  const dissolveOrder = (row: OrderInvoiceRow) => {
    if (!interactive) return;
    const el = rowRefs.current[row.id];
    if (el && !compact) {
      triggerPixelDispersion({
        element: el,
        label: row.invoiceNumber,
        subtitle: `${row.customer} · ${fmtMoney(row.total)}`,
        accent: primary,
        direction: "up-right",
        durationScale: 0.86,
        intensity: "normal",
        maxParticles: 620,
      });
    }
    if (soundEnabled) playSound("morph");
    setOrders((prev) => prev.filter((r) => r.id !== row.id));
    setSelectedIds((prev) => prev.filter((id) => id !== row.id));
    if (expandedId === row.id) setExpandedId(null);
  };

  const handleBulkPaid = () => {
    if (selectedIds.length === 0) return;
    const setIds = new Set(selectedIds);
    setOrders((prev) => prev.map((r) => (setIds.has(r.id) ? { ...r, status: "paid" } : r)));
    if (soundEnabled) playSound("copy");
  };

  const handleBulkDissolve = () => {
    if (selectedIds.length === 0) return;
    const rmSet = new Set(selectedIds);
    orders
      .filter((r) => rmSet.has(r.id))
      .forEach((row, idx) => {
        const el = rowRefs.current[row.id];
        if (el && !compact) {
          triggerPixelDispersion({
            element: el,
            label: row.invoiceNumber,
            accent: "#f43f5e",
            direction: "up-right",
            staggerMs: idx * 45,
            durationScale: 0.8,
            intensity: "normal",
            maxParticles: 480,
          });
        }
      });
    if (soundEnabled) playSound("morph");
    setOrders((prev) => prev.filter((r) => !rmSet.has(r.id)));
    setSelectedIds([]);
  };

  const handleExportCsv = (onlySelected = false) => {
    const src = onlySelected ? orders.filter((r) => selectedIds.includes(r.id)) : visibleOrders;
    const header = ["Invoice", "Customer", "Email", "Status", "Rail", "Total", "Time"];
    const csv =
      "data:text/csv;charset=utf-8," +
      [header.join(",")]
        .concat(
          src.map((r) =>
            [
              r.invoiceNumber,
              `"${r.customer}"`,
              r.email,
              r.status,
              `${r.rail}-${r.cardLast4}`,
              r.total,
              r.timeAgo,
            ].join(",")
          )
        )
        .join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csv);
    link.download = "fade-orders-invoices.csv";
    link.click();
    setExported(true);
    if (soundEnabled) playSound("copy");
    window.setTimeout(() => setExported(false), 1400);
  };

  const handleCopyInvoice = (inv: string) => {
    navigator.clipboard?.writeText(inv).catch(() => {});
    setCopiedId(inv);
    if (soundEnabled) playSound("tap");
    window.setTimeout(() => setCopiedId(null), 1300);
  };

  const SortIcon = ({ field }: { field: OrderSortField }) => {
    if (sortField !== field) return <ArrowUpDown className="size-2.5 opacity-35" />;
    return sortDir === "asc" ? (
      <ArrowUp className="size-2.5 text-[#2563eb]" />
    ) : (
      <ArrowDown className="size-2.5 text-[#2563eb]" />
    );
  };

  const settlementPct = Math.round((counts.paid / Math.max(1, orders.length)) * 100);
  const currentRailLabel = RAIL_FILTERS.find((r) => r.id === railFilter)?.label ?? "All Rails";

  return (
    <div
      className={cn(
        "@container relative flex h-full w-full min-w-0 max-w-full flex-col overflow-hidden select-none bg-[#f4f4f6] text-[#141416] dark:bg-[#0b0b0f] dark:text-[#f2f2f5]",
        compact ? "min-h-[540px]" : "min-h-[620px]",
        className
      )}
    >
      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 @[880px]:grid-cols-[226px_minmax(0,1fr)]">
        {/* ================================================================
            LEFT SIDEBAR: Workspace Brand + User Profile + Nav + Settlement Box
           ================================================================ */}
        <aside className="hidden min-h-0 flex-col justify-between bg-[#f4f4f6] p-3 @[880px]:flex dark:bg-[#0b0b0f]">
          <div className="space-y-3.5">
            {/* Workspace Header (Official Fade UI Mark) */}
            <div className="flex items-center justify-between px-1.5">
              <div className="flex items-center gap-2">
                <span className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-[#141416] text-white dark:bg-[#1b1b24]">
                  <FadeLogoMark className="size-4.5" />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-medium leading-tight text-[#141416] dark:text-[#f4f4f7]">
                    Fade Treasury
                  </div>
                  <div className="flex items-center gap-1 text-[9.5px] text-black/45 dark:text-white/45">
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    <span>Merchant Ops</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCurrency((c) => (c === "USD" ? "EUR" : "USD"));
                  if (soundEnabled) playSound("tick");
                }}
                className="cursor-pointer rounded-[6px] bg-white px-1.5 py-0.5 text-[9.5px] font-medium tabular-nums text-black/65 shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:text-black dark:bg-[#181822] dark:text-white/70 dark:shadow-none"
              >
                {currency}
              </button>
            </div>

            {/* Founder Profile Card (Vikas Yadav) */}
            <div className="rounded-[12px] bg-black/[0.04] p-[3px] dark:bg-[#14141c]">
              <div className="flex items-center gap-2.5 rounded-[9px] bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#191924] dark:shadow-none">
                <div className="relative shrink-0">
                  <img
                    src="/images/vikas-portrait.webp"
                    alt="Vikas Yadav"
                    className="size-8 rounded-full object-cover"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-white bg-emerald-500 dark:border-[#191924]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[11px] font-medium text-[#141416] dark:text-[#f4f4f7]">
                    Vikas Yadav
                  </div>
                  <div className="truncate text-[9.5px] text-black/45 dark:text-white/45">
                    Founder · Treasury Admin
                  </div>
                </div>
              </div>
            </div>

            {/* Primary Navigation */}
            <nav className="space-y-0.5">
              {NAV_ITEMS.map(({ id, label, Icon }) => {
                const active = navTab === id;
                const badgeCount =
                  id === "orders"
                    ? orders.length
                    : id === "disputes"
                      ? counts.refunded
                      : id === "invoices"
                        ? counts.pending + counts.processing
                        : null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setNavTab(id);
                      if (id === "orders") setStatusFilter("all");
                      if (soundEnabled) playSound("tick");
                    }}
                    className={cn(
                      "relative flex h-8 w-full cursor-pointer items-center justify-between rounded-[8px] px-2.5 text-[11.5px] font-medium transition-colors",
                      active
                        ? "text-[#141416] dark:text-[#f4f4f7]"
                        : "text-black/55 hover:text-black/85 dark:text-white/50 dark:hover:text-white/85"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`ord-nav-${uid}`}
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-[8px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#191924] dark:shadow-none"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2">
                      <Icon className="size-3.5 shrink-0" strokeWidth={1.8} />
                      <span>{label}</span>
                    </span>
                    {badgeCount !== null && badgeCount > 0 && (
                      <span className="relative z-10 rounded-[5px] bg-black/[0.05] px-1.5 py-px text-[9.5px] tabular-nums text-black/55 dark:bg-white/[0.08] dark:text-white/60">
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Sidebar Cards Stack: Clearing Pool + Active Rails + Stripe Relay */}
          <div className="space-y-2 pb-1">
            <div className="rounded-[12px] bg-black/[0.035] p-[3px] dark:bg-[#14141c]">
              <div className="px-2 py-1 text-[9.5px] font-medium text-black/50 dark:text-white/50">
                Clearing Pool · Mercury 8841
              </div>
              <div className="space-y-1.5 rounded-[9px] bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#191924] dark:shadow-none">
                <div className="flex items-baseline justify-between">
                  <span className="text-[13.5px] font-medium tracking-[-0.02em] tabular-nums text-[#141416] dark:text-[#f6f6f9]">
                    <RollingUsdTicker value={fmtMoney(metrics.gross)} />
                  </span>
                  <span className="text-[9.5px] font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
                    {settlementPct}% settled
                  </span>
                </div>
                <div className="h-[4px] w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
                  <motion.div
                    animate={{ width: `${settlementPct}%` }}
                    transition={{ duration: 0.45, ease: SILK_EASE }}
                    className="h-full rounded-full bg-emerald-500"
                  />
                </div>
                <div className="flex items-center justify-between text-[9px] text-black/45 dark:text-white/45">
                  <span>Next payout</span>
                  <span className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                    Dec 20 · {fmtMoney(14820)}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-[12px] bg-black/[0.035] p-[3px] dark:bg-[#14141c]">
              <div className="flex items-center justify-between px-2 py-1 text-[9.5px] font-medium text-black/50 dark:text-white/50">
                <span>Active Rails</span>
                <span className="tabular-nums">4 channels</span>
              </div>
              <div className="space-y-1.5 rounded-[9px] bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#191924] dark:shadow-none">
                <div className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full">
                  <span className="w-[46%] rounded-l-full bg-[#2563eb]" />
                  <span className="w-[26%] bg-[#141416] dark:bg-white/75" />
                  <span className="w-[18%] bg-[#0f766e]" />
                  <span className="w-[10%] rounded-r-full bg-[#f59e0b]" />
                </div>
                <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[9px] text-black/55 dark:text-white/55">
                  <span className="flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-[#2563eb]" /> Visa / MC 46%
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-[#141416] dark:bg-white/75" /> Apple Pay 26%
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-[#0f766e]" /> Wire ACH 18%
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-[#f59e0b]" /> Pending 10%
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-[12px] bg-black/[0.04] p-[3px] dark:bg-[#14141c]">
              <div className="rounded-[9px] bg-white px-2.5 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#191924] dark:shadow-none">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="flex items-center gap-1.5 font-medium text-[#141416] dark:text-[#f4f4f7]">
                    <span className="relative flex size-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                    </span>
                    <span>Stripe Relay</span>
                  </span>
                  <span className="tabular-nums text-black/45 dark:text-white/45">14ms p95</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[9.5px] text-black/45 dark:text-white/45">
                  <span>Live webhooks active</span>
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">99.98%</span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* ================================================================
            MAIN FULL-HEIGHT WORKSPACE CANVAS
           ================================================================ */}
        <main className="relative flex min-h-0 min-w-0 flex-col overflow-hidden bg-white p-3.5 @[880px]:my-1.5 @[880px]:mr-1.5 @[880px]:rounded-[15px] @[880px]:p-4 dark:bg-[#121218]">
          {/* 1) Top Bar */}
          <header className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-black/[0.055] pb-2.5 dark:border-white/[0.06]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[15px] font-medium tracking-[-0.022em]">
                  {navTab === "settlements"
                    ? "Bank Settlements & Payouts"
                    : navTab === "disputes"
                      ? "Refunds & Chargeback Guard"
                      : "Live Orders & Invoices"}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/[0.1] px-1.5 py-0.5 text-[9.5px] font-medium tabular-nums text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  <RollingUsdTicker value={fmtMoney(metrics.gross)} />
                  <span>gross</span>
                </span>
              </div>
              <p className="mt-0.5 truncate text-[10.5px] text-black/45 dark:text-white/45">
                Real-time order capture, invoice receipt inspector, and multi-rail settlement ledger.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {orders.length < INITIAL_ORDERS.length && (
                <button
                  type="button"
                  onClick={() => {
                    setOrders(INITIAL_ORDERS);
                    setSelectedIds([]);
                    if (soundEnabled) playSound("tick");
                  }}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-black/[0.045] px-2 text-[10.5px] font-medium text-black/65 hover:bg-black/[0.08] dark:bg-[#1a1a24] dark:text-white/70"
                >
                  <RotateCcw className="size-3" />
                  <span>Reset</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsLive((v) => !v);
                  if (soundEnabled) playSound("tick");
                }}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2.5 text-[10.5px] font-medium transition-colors",
                  isLive
                    ? "bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400"
                    : "bg-black/[0.045] text-black/55 dark:bg-[#1a1a24] dark:text-white/55"
                )}
              >
                {isLive ? <Pause className="size-2.5" strokeWidth={2.3} /> : <Play className="size-2.5 fill-current" />}
                <span>{isLive ? "Live Stream" : "Paused"}</span>
              </button>

              <button
                type="button"
                onClick={() => handleExportCsv(false)}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-black/[0.045] px-2.5 text-[10.5px] font-medium text-black/70 transition-colors hover:bg-black/[0.08] dark:bg-[#1a1a24] dark:text-white/75"
              >
                {exported ? <Check className="size-3 text-emerald-500" /> : <Download className="size-3" />}
                <span>{exported ? "Exported" : "Export"}</span>
              </button>

              <button
                type="button"
                onClick={() => simulateIncomingOrder(false)}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-[#141416] px-2.5 text-[10.5px] font-medium text-white transition-opacity hover:opacity-90 dark:bg-[#f2f2f5] dark:text-[#0d0d11]"
              >
                <Plus className="size-3" />
                <span>Simulate Order</span>
              </button>
            </div>
          </header>

          {/* 2) Compact Double-Bezel KPI Row */}
          <div className="mb-3 grid shrink-0 grid-cols-2 gap-2 @[760px]:grid-cols-4">
            <div className="rounded-[12px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]">
              <div className="flex h-full items-center justify-between gap-2 rounded-[9px] bg-white px-3 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-[#1a1a25] dark:shadow-none">
                <div>
                  <div className="text-[10px] font-medium text-black/45 dark:text-white/45">
                    Gross Volume
                  </div>
                  <div className="mt-1 text-[19px] font-medium leading-none tracking-[-0.03em] tabular-nums">
                    <RollingUsdTicker value={fmtMoney(metrics.gross)} />
                  </div>
                </div>
                <MiniSparkline
                  values={[7800, 9400, 8600, 11200, 10400, 12900, 12100, 14100, 13400, metrics.gross]}
                  color={primary}
                />
              </div>
            </div>

            <div className="rounded-[12px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]">
              <div className="flex h-full flex-col justify-between rounded-[9px] bg-white px-3 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-[#1a1a25] dark:shadow-none">
                <div className="flex items-center justify-between text-[10px] font-medium text-black/45 dark:text-white/45">
                  <span>Settled Invoices</span>
                  <span className="rounded bg-emerald-500/[0.12] px-1 py-px text-[9px] text-emerald-700 dark:text-emerald-400">
                    {settlementPct}%
                  </span>
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-[19px] font-medium leading-none tracking-[-0.03em] tabular-nums">
                    {metrics.paidCount}
                  </span>
                  <span className="text-[9.5px] text-black/45 dark:text-white/45">
                    of {orders.length} orders
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-[12px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]">
              <div className="flex h-full flex-col justify-between rounded-[9px] bg-white px-3 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-[#1a1a25] dark:shadow-none">
                <div className="flex items-center justify-between text-[10px] font-medium text-black/45 dark:text-white/45">
                  <span>In Clearing</span>
                  <span className="rounded bg-amber-500/[0.12] px-1 py-px text-[9px] text-amber-700 dark:text-amber-400">
                    {counts.processing + counts.pending} queued
                  </span>
                </div>
                <div className="mt-1 text-[19px] font-medium leading-none tracking-[-0.03em] tabular-nums">
                  <RollingUsdTicker value={fmtMoney(metrics.pendingVal)} />
                </div>
              </div>
            </div>

            <div className="rounded-[12px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]">
              <div className="flex h-full items-center justify-between gap-2 rounded-[9px] bg-white px-3 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-[#1a1a25] dark:shadow-none">
                <div>
                  <div className="text-[10px] font-medium text-black/45 dark:text-white/45">
                    Avg Ticket
                  </div>
                  <div className="mt-1 text-[19px] font-medium leading-none tracking-[-0.03em] tabular-nums">
                    <RollingUsdTicker value={fmtMoney(metrics.avgTicket)} />
                  </div>
                </div>
                <MiniSparkline
                  values={[1180, 1520, 1390, 1740, 1620, 1980, 1840, 2120, 1960, metrics.avgTicket]}
                  color="#10b981"
                />
              </div>
            </div>
          </div>

          {/* 3) Settlements View or Full-Height Live Orders/Invoices Table */}
          {navTab === "settlements" ? (
            <div className="flex min-h-0 flex-1 flex-col rounded-[14px] bg-black/[0.035] p-[3.5px] dark:bg-[#15151d]">
              <div className="flex flex-1 flex-col rounded-[11px] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.035)] dark:bg-[#191924] dark:shadow-none">
                <h3 className="text-[12.5px] font-medium text-[#141416] dark:text-[#f4f4f7]">
                  Connected Treasury Accounts
                </h3>
                <p className="mt-0.5 text-[10.5px] text-black/45 dark:text-white/45">
                  Automated daily batch sweeps from captured invoices.
                </p>
                <div className="mt-4 divide-y divide-black/[0.05] dark:divide-white/[0.05]">
                  {SETTLEMENT_BANKS.map((b) => (
                    <div key={b.id} className="flex items-center justify-between py-3 text-[11.5px]">
                      <div className="flex items-center gap-3">
                        <span className="grid size-8 place-items-center rounded-[9px] bg-black/[0.045] text-black/65 dark:bg-white/[0.07] dark:text-white/75">
                          <Landmark className="size-4" />
                        </span>
                        <div>
                          <div className="font-medium">{b.bank}</div>
                          <div className="text-[10px] text-black/45 dark:text-white/45">ETA {b.eta}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 tabular-nums">
                        <span className="rounded-[5px] bg-black/[0.05] px-2 py-0.5 text-[10px] font-medium dark:bg-white/[0.08]">
                          {b.status}
                        </span>
                        <span className="w-20 text-right font-medium">{fmtMoney(b.amount)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="relative flex min-h-0 flex-1 flex-col rounded-[14px] bg-black/[0.035] p-[3.5px] dark:bg-[#15151d]">
              <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[11px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.035)] dark:bg-[#191924] dark:shadow-none">
                {/* Table Toolbar */}
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-black/[0.055] px-3.5 py-2 dark:border-white/[0.06]">
                  <div className="inline-flex flex-wrap items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-[3px] dark:bg-[#1d1d29]">
                    {STATUS_TABS.map((tab) => {
                      const active = effectiveStatusFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            if (navTab === "disputes" && tab.id !== "refunded") setNavTab("orders");
                            setStatusFilter(tab.id);
                            if (soundEnabled) playSound("tick");
                          }}
                          className={cn(
                            "relative inline-flex cursor-pointer items-center gap-1.5 rounded-[5.5px] px-2 py-1 text-[10.5px] font-medium transition-colors",
                            active
                              ? "text-[#141416] dark:text-[#f4f4f7]"
                              : "text-black/50 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                          )}
                        >
                          {active && (
                            <motion.span
                              layoutId={`ord-st-${uid}`}
                              transition={SPRING_PILL}
                              className="absolute inset-0 rounded-[5.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#272737] dark:shadow-none"
                            />
                          )}
                          <span className="relative z-10 inline-flex items-center gap-1">
                            <span>{tab.label}</span>
                            <span className="text-[9.5px] tabular-nums opacity-50">{counts[tab.id]}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Search */}
                    <div className="relative flex items-center">
                      <Search className="pointer-events-none absolute left-2.5 size-3 text-black/40 dark:text-white/40" />
                      <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="INV-# or customer..."
                        className="h-7 w-[162px] rounded-[7px] bg-[#f5f5f7] pl-7 pr-6 text-[11px] text-[#141416] outline-none transition-colors placeholder:text-black/35 focus:bg-[#ececef] dark:bg-[#1e1e2b] dark:text-[#f2f2f5] dark:placeholder:text-white/35 dark:focus:bg-[#252534]"
                      />
                      {query && (
                        <button
                          type="button"
                          onClick={() => setQuery("")}
                          className="absolute right-1.5 grid size-4 cursor-pointer place-items-center text-black/40 hover:text-black dark:text-white/40"
                        >
                          <X className="size-2.5" />
                        </button>
                      )}
                    </div>

                    {/* Custom Rail Filter Popover */}
                    <div ref={railMenuRef} className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          setRailMenuOpen((v) => !v);
                          if (soundEnabled) playSound("tick");
                        }}
                        className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] bg-[#f5f5f7] px-2.5 text-[10.5px] font-medium text-black/65 transition-colors hover:text-black dark:bg-[#1e1e2b] dark:text-white/70 dark:hover:text-white"
                      >
                        <span>{currentRailLabel}</span>
                        <ChevronDown className="size-3 opacity-60" />
                      </button>

                      <AnimatePresence>
                        {railMenuOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 4, scale: 0.96, filter: "blur(3px)" }}
                            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                            exit={{ opacity: 0, y: 2, scale: 0.97, filter: "blur(3px)" }}
                            transition={{ duration: 0.14, ease: SILK_EASE }}
                            className="absolute right-0 top-[calc(100%+5px)] z-40 w-[144px] rounded-[11px] bg-[#f4f4f6] p-[3px] shadow-[0_14px_30px_-8px_rgba(15,23,42,0.22)] dark:bg-[#0d0d13] dark:shadow-[0_18px_36px_-8px_rgba(0,0,0,0.85)]"
                          >
                            <div className="space-y-0.5 rounded-[8px] bg-white p-1 dark:bg-[#1a1a24]">
                              {RAIL_FILTERS.map((rf) => (
                                <button
                                  key={rf.id}
                                  type="button"
                                  onClick={() => {
                                    setRailFilter(rf.id);
                                    setRailMenuOpen(false);
                                    if (soundEnabled) playSound("tick");
                                  }}
                                  className="flex w-full cursor-pointer items-center justify-between rounded-[5.5px] px-2 py-1 text-[10.5px] font-medium text-[#141416] hover:bg-black/[0.04] dark:text-[#f2f2f5] dark:hover:bg-white/[0.06]"
                                >
                                  <span>{rf.label}</span>
                                  {railFilter === rf.id && <Check className="size-2.5 text-[#2563eb]" />}
                                </button>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>

                {/* Sortable Header Row */}
                <div
                  style={{
                    gridTemplateColumns: "30px 104px minmax(190px, 1.5fr) 118px 106px 96px 70px 30px",
                  }}
                  className="grid shrink-0 items-center gap-2 border-b border-black/[0.05] bg-[#fafafa] px-3.5 py-2 text-[10px] font-medium text-black/45 dark:border-white/[0.05] dark:bg-[#16161f] dark:text-white/45"
                >
                  <div className="flex justify-center">
                    <button
                      type="button"
                      aria-label="Select all orders"
                      onClick={toggleSelectAll}
                      className={cn(
                        "grid size-4 cursor-pointer place-items-center rounded-[4.5px] border transition-colors",
                        allSelected
                          ? "border-[#2563eb] bg-[#2563eb] text-white"
                          : "border-black/20 bg-white dark:border-white/20 dark:bg-[#14141c]"
                      )}
                    >
                      {allSelected && <Check className="size-2.5" strokeWidth={2.8} />}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSort("invoiceId")}
                    className="flex cursor-pointer items-center gap-1 text-left hover:text-black dark:hover:text-white"
                  >
                    <span>Invoice</span>
                    <SortIcon field="invoiceId" />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSort("customer")}
                    className="flex cursor-pointer items-center gap-1 text-left hover:text-black dark:hover:text-white"
                  >
                    <span>Customer</span>
                    <SortIcon field="customer" />
                  </button>

                  <span>Payment Rail</span>

                  <button
                    type="button"
                    onClick={() => toggleSort("status")}
                    className="flex cursor-pointer items-center gap-1 text-left hover:text-black dark:hover:text-white"
                  >
                    <span>Status</span>
                    <SortIcon field="status" />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSort("total")}
                    className="flex cursor-pointer items-center justify-end gap-1 text-right hover:text-black dark:hover:text-white"
                  >
                    <span>Amount</span>
                    <SortIcon field="total" />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSort("time")}
                    className="flex cursor-pointer items-center justify-end gap-1 text-right hover:text-black dark:hover:text-white"
                  >
                    <span>Time</span>
                    <SortIcon field="time" />
                  </button>

                  <span />
                </div>

                {/* Scrollable Body (Crisp full-contrast rows without fade mask cutout) */}
                <div
                  className="min-h-0 flex-1 divide-y divide-black/[0.045] overflow-y-auto py-1 dark:divide-white/[0.05] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  <AnimatePresence initial={false}>
                    {visibleOrders.map((row) => {
                      const isSelected = selectedIds.includes(row.id);
                      const isExpanded = expandedId === row.id;
                      const stMeta = STATUS_META[row.status];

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
                            "group transition-colors",
                            isSelected
                              ? "bg-blue-500/[0.045] dark:bg-blue-500/[0.08]"
                              : "hover:bg-[#fafafa] dark:hover:bg-[#1e1e2b]"
                          )}
                        >
                          <div
                            style={{
                              gridTemplateColumns:
                                "30px 104px minmax(190px, 1.5fr) 118px 106px 96px 70px 30px",
                            }}
                            className="grid items-center gap-2 px-3.5 py-2 text-[11.5px] tabular-nums"
                          >
                            {/* Checkbox */}
                            <div className="flex justify-center">
                              <button
                                type="button"
                                aria-label={`Select ${row.invoiceNumber}`}
                                onClick={() => toggleRowSelect(row.id)}
                                className={cn(
                                  "grid size-4 cursor-pointer place-items-center rounded-[4.5px] border transition-colors",
                                  isSelected
                                    ? "border-[#2563eb] bg-[#2563eb] text-white"
                                    : "border-black/20 bg-white group-hover:border-black/35 dark:border-white/20 dark:bg-[#14141c]"
                                )}
                              >
                                {isSelected && <Check className="size-2.5" strokeWidth={2.8} />}
                              </button>
                            </div>

                            {/* Invoice ID + Expand Chevron */}
                            <button
                              type="button"
                              onClick={() => {
                                setExpandedId(isExpanded ? null : row.id);
                                if (soundEnabled) playSound("tick");
                              }}
                              className="flex cursor-pointer items-center gap-1.5 text-left"
                            >
                              <ChevronRight
                                className={cn(
                                  "size-3 shrink-0 text-black/30 transition-transform duration-200 dark:text-white/30",
                                  isExpanded && "rotate-90 text-black/70 dark:text-white/70"
                                )}
                              />
                              <span className="rounded-[5px] bg-black/[0.045] px-1.5 py-0.5 text-[10.5px] font-medium text-[#141416] dark:bg-white/[0.07] dark:text-[#f2f2f5]">
                                {row.invoiceNumber}
                              </span>
                            </button>

                            {/* Customer Identity */}
                            <button
                              type="button"
                              onClick={() => {
                                setExpandedId(isExpanded ? null : row.id);
                                if (soundEnabled) playSound("tick");
                              }}
                              className="flex min-w-0 cursor-pointer items-center gap-2.5 text-left"
                            >
                              <MerchantLogo brand={row.brand} className="size-7" />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate font-medium text-[#141416] dark:text-[#f4f4f7]">
                                    {row.customer}
                                  </span>
                                  <span className="shrink-0 rounded-[4px] bg-black/[0.045] px-1 py-px text-[8.5px] font-medium text-black/50 dark:bg-white/[0.07] dark:text-white/50">
                                    {row.countryCode}
                                  </span>
                                </div>
                                <div className="truncate text-[10px] text-black/45 dark:text-white/45">
                                  {row.email} · {row.brandTag}
                                </div>
                              </div>
                            </button>

                            {/* Payment Method */}
                            <div className="flex items-center gap-1.5 text-[10.5px] text-black/65 dark:text-white/70">
                              <PaymentRailBadge rail={row.rail} />
                              <span>••{row.cardLast4}</span>
                            </div>

                            {/* Interactive Status Switcher */}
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
                                  stMeta.badgeClass
                                )}
                              >
                                <span
                                  className={cn(
                                    "size-1.5 rounded-full",
                                    stMeta.dot,
                                    stMeta.pulse && "animate-pulse"
                                  )}
                                />
                                <span>{stMeta.label}</span>
                                <ChevronDown className="size-2.5 opacity-60" />
                              </button>

                              <AnimatePresence>
                                {openStatusRowId === row.id && (
                                  <motion.div
                                    initial={{ opacity: 0, y: 4, scale: 0.96, filter: "blur(3px)" }}
                                    animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                                    exit={{ opacity: 0, y: 2, scale: 0.97, filter: "blur(3px)" }}
                                    transition={{ duration: 0.14, ease: SILK_EASE }}
                                    className="absolute left-0 top-[calc(100%+5px)] z-40 w-[124px] rounded-[10px] bg-[#f4f4f6] p-[3px] shadow-[0_14px_30px_-8px_rgba(15,23,42,0.22)] dark:bg-[#0d0d13] dark:shadow-[0_18px_36px_-8px_rgba(0,0,0,0.85)]"
                                  >
                                    <div className="space-y-0.5 rounded-[7px] bg-white p-1 dark:bg-[#1a1a24]">
                                      {(["paid", "processing", "pending", "refunded"] as const).map(
                                        (st) => {
                                          const m = STATUS_META[st];
                                          return (
                                            <button
                                              key={st}
                                              type="button"
                                              onClick={() => updateRowStatus(row.id, st)}
                                              className="flex w-full cursor-pointer items-center justify-between rounded-[5px] px-2 py-1 text-[10.5px] font-medium text-[#141416] hover:bg-black/[0.04] dark:text-[#f2f2f5] dark:hover:bg-white/[0.06]"
                                            >
                                              <span className="inline-flex items-center gap-1.5">
                                                <span className={cn("size-1.5 rounded-full", m.dot)} />
                                                <span>{m.label}</span>
                                              </span>
                                              {row.status === st && (
                                                <Check className="size-2.5 text-[#2563eb]" />
                                              )}
                                            </button>
                                          );
                                        }
                                      )}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>

                            {/* Total + Gateway Fee Subtitle */}
                            <div className="text-right leading-tight">
                              <div
                                className={cn(
                                  "font-medium",
                                  row.status === "refunded"
                                    ? "text-black/45 line-through dark:text-white/40"
                                    : "text-[#141416] dark:text-[#f4f4f7]"
                                )}
                              >
                                {fmtMoney(row.total)}
                              </div>
                              <div className="text-[9px] text-black/40 dark:text-white/40">
                                {row.itemsCount} item{row.itemsCount === 1 ? "" : "s"}
                              </div>
                            </div>

                            {/* Time */}
                            <div className="text-right text-[10px] text-black/45 dark:text-white/45">
                              {row.timeAgo}
                            </div>

                            {/* Dissolve / Refund Row */}
                            <div className="flex justify-end">
                              <button
                                type="button"
                                title="Dissolve order"
                                onClick={() => dissolveOrder(row)}
                                className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-black/25 opacity-0 transition-all hover:bg-rose-500/10 hover:text-rose-600 group-hover:opacity-100 dark:text-white/30 dark:hover:text-rose-400"
                              >
                                <Trash2 className="size-3" />
                              </button>
                            </div>
                          </div>

                          {/* Expandable Invoice Receipt Breakdown */}
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.22, ease: SILK_EASE }}
                                className="overflow-hidden"
                              >
                                <div className="mx-3.5 mb-2.5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-[#fafafa] px-3 py-2 text-[10.5px] dark:bg-[#14141c]">
                                  <div className="flex flex-wrap items-center gap-3 tabular-nums">
                                    <div className="space-y-0.5">
                                      {row.lineItems.map((li) => (
                                        <div
                                          key={li.label}
                                          className="flex items-center gap-2 text-black/70 dark:text-white/75"
                                        >
                                          <span className="size-1 rounded-full bg-black/30 dark:bg-white/30" />
                                          <span>{li.label}</span>
                                          <span className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                                            {fmtMoney(li.amount)}
                                          </span>
                                        </div>
                                      ))}
                                      <div className="pt-0.5 text-[9.5px] text-black/45 dark:text-white/45">
                                        {row.paymentNote} · Fee {fmtMoney(row.gatewayFee)}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    {row.status !== "paid" && (
                                      <button
                                        type="button"
                                        onClick={() => updateRowStatus(row.id, "paid")}
                                        className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] bg-emerald-500/[0.12] px-2 py-0.5 text-[10px] font-medium text-emerald-700 hover:bg-emerald-500/[0.2] dark:text-emerald-400"
                                      >
                                        <Check className="size-2.5" />
                                        <span>Mark Paid</span>
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handleCopyInvoice(row.invoiceNumber)}
                                      className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] bg-white px-2 py-0.5 text-[10px] font-medium text-black/65 shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:text-black dark:bg-[#222232] dark:text-white/75 dark:shadow-none"
                                    >
                                      {copiedId === row.invoiceNumber ? (
                                        <>
                                          <Check className="size-2.5 text-emerald-500" />
                                          <span>Copied</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="size-2.5" />
                                          <span>{row.invoiceNumber}</span>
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

                  {visibleOrders.length === 0 && (
                    <div className="grid h-[140px] place-items-center text-[11px] text-black/45 dark:text-white/45">
                      No matching orders — try clearing filters or simulating a new order.
                    </div>
                  )}
                </div>

                {/* Footer Summary Strip */}
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-black/[0.05] bg-[#fafafa] px-3.5 py-2 text-[10px] tabular-nums text-black/50 dark:border-white/[0.05] dark:bg-[#16161f] dark:text-white/50">
                  <span>
                    Showing <strong className="font-medium text-[#141416] dark:text-[#f2f2f5]">{visibleOrders.length}</strong> of {orders.length} orders
                  </span>
                  <span>
                    Filtered total:{" "}
                    <strong className="font-medium text-emerald-600 dark:text-emerald-400">
                      {fmtMoney(visibleOrders.reduce((s, r) => s + (r.status === "refunded" ? 0 : r.total), 0))}
                    </strong>
                  </span>
                </div>

                {/* Floating Bulk Soft-Dock Bar */}
                <AnimatePresence>
                  {selectedIds.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 14, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 12, scale: 0.96 }}
                      transition={SPRING_DOCK}
                      className="pointer-events-auto absolute bottom-10 left-1/2 z-30 -translate-x-1/2 rounded-[13px] bg-[#141416] p-[3px] text-white shadow-[0_16px_38px_-10px_rgba(0,0,0,0.45)] dark:bg-[#f2f2f5] dark:text-[#0d0d11]"
                    >
                      <div className="flex items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-[11px]">
                        <span className="px-1 font-medium tabular-nums">
                          {selectedIds.length} selected
                        </span>
                        <span className="h-3.5 w-px bg-white/15 dark:bg-black/15" />
                        <button
                          type="button"
                          onClick={handleBulkPaid}
                          className="cursor-pointer rounded-[6px] px-2 py-0.5 font-medium text-emerald-300 transition-colors hover:bg-white/10 dark:text-emerald-700 dark:hover:bg-black/10"
                        >
                          Mark Settled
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
                          <span>Refund</span>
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
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
