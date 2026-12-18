"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  DollarSign,
  Landmark,
  Pause,
  Play,
  Plus,
  RotateCcw,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import {
  getRevenueData,
  INITIAL_SUB_EVENTS,
  PAYOUT_ROWS,
  PLAN_FILTER_LIST,
  PLAN_MIX_ROWS,
  REV_RANGE_LIST,
  SIMULATED_SUB_QUEUE,
  SUBSCRIPTION_FILTER_LIST,
} from "./constants";
import { MovementLegend, MovementsChart, MrrAreaChart } from "./charts";
import { Badge, compactK, HeroKpi, Initials, MiniKpi, Panel, RollingUsdText, Segmented, usd } from "./parts";
import type {
  PlanFilterId,
  RevenueChartMode,
  RevenueMrrDashboardBlockProps,
  RevenueNavId,
  RevenueRangeId,
  SubscriptionEventRow,
  SubscriptionFilterId,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const MAX_EVENTS = 8;

const NAV_ITEMS: { id: RevenueNavId; label: string; Icon: typeof BarChart3 }[] = [
  { id: "overview", label: "Overview", Icon: BarChart3 },
  { id: "subscriptions", label: "Subscriptions", Icon: Users },
  { id: "expansion", label: "Expansion", Icon: TrendingUp },
  { id: "payouts", label: "Payouts", Icon: Landmark },
];

const HEADINGS: Record<RevenueNavId, { title: string; hint: string }> = {
  overview: { title: "Revenue & MRR", hint: "Recurring revenue, retention and plan mix, updated as subscriptions change." },
  subscriptions: { title: "Subscriptions", hint: "Every new customer, upgrade and cancellation as it happens." },
  expansion: { title: "Expansion & Churn", hint: "How much MRR you gained and lost each month." },
  payouts: { title: "Payouts", hint: "Settled and upcoming transfers to your bank account." },
};

const KIND_BADGE: Record<SubscriptionEventRow["kind"], { label: string; tone: "info" | "good" | "bad" }> = {
  new: { label: "New", tone: "info" },
  upgrade: { label: "Upgrade", tone: "good" },
  churn: { label: "Churn", tone: "bad" },
};

const PAYOUT_BADGE = {
  paid: { label: "Paid", tone: "good" },
  "in-transit": { label: "In transit", tone: "info" },
  scheduled: { label: "Scheduled", tone: "muted" },
} as const;

const planColor = (id: string) => PLAN_MIX_ROWS.find((p) => p.id === id)?.color ?? "#2563eb";

export default function RevenueMrrDashboardBlock({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
  compact = false,
}: RevenueMrrDashboardBlockProps) {
  const uid = useId();
  const kpiRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const queueCursor = useRef(0);

  const primary = accent && accent !== "#141416" ? accent : "#2563eb";

  const [navId, setNavId] = useState<RevenueNavId>("overview");
  const [range, setRange] = useState<RevenueRangeId>("6m");
  const [plan, setPlan] = useState<PlanFilterId>("all");
  const [chartMode, setChartMode] = useState<RevenueChartMode>("mrr");
  const [eventFilter, setEventFilter] = useState<SubscriptionFilterId>("all");
  const [events, setEvents] = useState<SubscriptionEventRow[]>(INITIAL_SUB_EVENTS);
  // MRR added or lost by events that arrived after load
  const [ledger, setLedger] = useState<{ planId: PlanFilterId; delta: number }[]>([]);
  const [isLive, setIsLive] = useState(!compact && interactive);

  const data = useMemo(() => getRevenueData(range, plan), [plan, range]);
  const liveDelta = ledger
    .filter((entry) => plan === "all" || entry.planId === plan)
    .reduce((sum, entry) => sum + entry.delta, 0);
  const mrr = data.mrrUsd + liveDelta;
  const arrM = ((mrr * 12) / 1_000_000).toFixed(2);

  const planEvents = useMemo(
    () => events.filter((e) => plan === "all" || e.planId === plan),
    [events, plan]
  );
  const visibleEvents = useMemo(
    () => planEvents.filter((e) => eventFilter === "all" || e.kind === eventFilter),
    [eventFilter, planEvents]
  );

  const totals = useMemo(() => {
    const sum = (key: "newK" | "expansionK" | "churnK") =>
      data.series.reduce((acc, p) => acc + p[key], 0);
    return { newK: sum("newK"), expansionK: sum("expansionK"), churnK: sum("churnK") };
  }, [data.series]);

  const simulate = (auto = false) => {
    const template = SIMULATED_SUB_QUEUE[queueCursor.current % SIMULATED_SUB_QUEUE.length];
    queueCursor.current += 1;
    const id = `live-${Date.now()}`;
    setEvents((prev) => [{ ...template, id, timeAgo: "Just now" }, ...prev.slice(0, MAX_EVENTS - 1)]);
    setLedger((prev) => [...prev.slice(-40), { planId: template.planId, delta: template.deltaMrr }]);
    if (!auto && soundEnabled) playSound("copy");
  };

  useEffect(() => {
    if (!isLive || !interactive || compact) return;
    const timer = window.setInterval(() => simulate(true), 7000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compact, interactive, isLive]);

  const dismiss = (row: SubscriptionEventRow) => {
    if (!interactive) return;
    const el = rowRefs.current[row.id];
    if (el) {
      triggerPixelDispersion({
        element: el,
        label: row.customer,
        subtitle: row.planLabel,
        accent: planColor(row.planId),
        direction: "up-right",
        durationScale: 0.88,
        intensity: "normal",
        maxParticles: 640,
      });
    }
    if (soundEnabled) playSound("morph");
    setEvents((prev) => prev.filter((e) => e.id !== row.id));
  };

  const reset = () => {
    setEvents(INITIAL_SUB_EVENTS);
    setLedger([]);
    if (soundEnabled) playSound("tick");
  };

  const choose = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    if (soundEnabled) playSound("tick");
  };

  const netNew = data.series.map((p) => p.newK + p.expansionK - p.churnK);

  /* ---------------------------------------------------------------- sections */

  const lastChurnK = data.series[data.series.length - 1]?.churnK ?? 0;
  const kpis = (
    <div className="grid shrink-0 grid-cols-2 gap-2 @[760px]:grid-cols-[1.55fr_1fr_1fr_1fr]">
      <HeroKpi
        className="col-span-2 @[760px]:col-span-1"
        label="Monthly recurring revenue"
        value={usd(mrr)}
        badge={`${data.growthPct >= 0 ? "+" : ""}${data.growthPct}% · ${range.toUpperCase()}`}
        badgeTone={data.growthPct >= 0 ? "good" : "bad"}
        values={data.series.map((p) => p.mrrK)}
        color={primary}
        innerRef={(el) => {
          kpiRefs.current[0] = el;
        }}
      />
      <MiniKpi
        label="Annualized run rate"
        value={`$${arrM}M`}
        badge="12× MRR"
        badgeTone="info"
        caption={`+${compactK(totals.newK + totals.expansionK)} new + expansion`}
        sparkValues={data.series.map((p) => p.mrrK * 12)}
        sparkColor="#2563eb"
        innerRef={(el) => {
          kpiRefs.current[1] = el;
        }}
      />
      <MiniKpi
        label="Net retention (NRR)"
        value={`${data.nrrPct.toFixed(1)}%`}
        badge={data.nrrPct >= 110 ? "On target" : "Watch"}
        badgeTone={data.nrrPct >= 110 ? "good" : "muted"}
        caption={data.nrrPct >= 110 ? "Above 110% benchmark" : "Below 110% goal"}
        captionTone={data.nrrPct >= 110 ? "good" : "bad"}
        meter={{ pct: (data.nrrPct / 140) * 100, color: data.nrrPct >= 110 ? "#10b981" : "#f59e0b" }}
        innerRef={(el) => {
          kpiRefs.current[2] = el;
        }}
      />
      <MiniKpi
        label="Gross monthly churn"
        value={`${data.churnPct.toFixed(2)}%`}
        badge="Healthy"
        badgeTone="good"
        caption={`−${compactK(lastChurnK)} lost last month`}
        captionTone="bad"
        meter={{ pct: (data.churnPct / 3) * 100, color: "#f43f5e" }}
        innerRef={(el) => {
          kpiRefs.current[3] = el;
        }}
      />
    </div>
  );

  const chartPanel = (
    <Panel
      title={chartMode === "mrr" ? "Monthly recurring revenue" : "MRR movements"}
      subtitle={chartMode === "mrr" ? "Hover the chart to inspect a month" : "Gained above the line, lost below it"}
      actions={
        <Segmented
          items={[
            { id: "mrr" as const, label: "MRR" },
            { id: "movements" as const, label: "Movements" },
          ]}
          value={chartMode}
          onChange={choose(setChartMode)}
        />
      }
      className="min-w-0"
    >
      {chartMode === "movements" && (
        <div className="mb-2">
          <MovementLegend />
        </div>
      )}
      {chartMode === "mrr" ? (
        <MrrAreaChart series={data.series} accent={primary} interactive={interactive} soundEnabled={soundEnabled} />
      ) : (
        <MovementsChart series={data.series} interactive={interactive} soundEnabled={soundEnabled} />
      )}
    </Panel>
  );

  const planMix = (
    <Panel title="Plans" subtitle="Click a plan tier to isolate its cohort telemetry" className="min-w-0 shrink-0">
      <div className="mb-2 flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full">
        {PLAN_MIX_ROWS.map((row) => (
          <motion.span
            key={row.id}
            animate={{ flexGrow: row.sharePct, opacity: plan === "all" || plan === row.id ? 1 : 0.25 }}
            transition={{ duration: 0.4 }}
            style={{ backgroundColor: row.color }}
            className="h-full flex-1 basis-0"
          />
        ))}
      </div>
      <div className="grid gap-2 @[640px]:grid-cols-3">
        {PLAN_MIX_ROWS.map((row) => {
          const active = plan === row.id;
          return (
            <button
              key={row.id}
              type="button"
              onClick={() => choose(setPlan)(active ? "all" : row.id)}
              className={cn(
                "cursor-pointer rounded-[9px] px-2.5 py-2 text-left transition-colors",
                active ? "bg-black/[0.06] dark:bg-white/[0.08]" : "bg-[#fafafa] hover:bg-black/[0.035] dark:bg-[#171720] dark:hover:bg-white/[0.05]"
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: row.color }} />
                  <span className="truncate text-[11px] font-medium text-[#141416] dark:text-[#f4f4f7]">{row.name}</span>
                </span>
                <span className="text-[9.5px] tabular-nums text-black/45 dark:text-white/45">{row.sharePct}% share</span>
              </span>
              <div className="mt-1.5 flex items-baseline justify-between gap-2">
                <span className="text-[17px] font-medium leading-none tracking-[-0.025em] tabular-nums text-[#141416] dark:text-[#f6f6f9]">
                  {compactK(row.mrrK)}
                </span>
                <span className="text-[9.5px] font-medium tabular-nums text-emerald-600 dark:text-emerald-400">{row.nrrPct}% NRR</span>
              </div>
              <span className="mt-1 block truncate text-[9.5px] text-black/45 dark:text-white/45">
                {row.priceLabel} · {row.customers.toLocaleString("en-US")} accounts
              </span>
              <span className="mt-1.5 block h-[3.5px] w-full overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.09]">
                <span
                  className="block h-full rounded-full"
                  style={{ width: `${Math.min(100, (row.nrrPct / 140) * 100)}%`, backgroundColor: row.color }}
                />
              </span>
            </button>
          );
        })}
      </div>
    </Panel>
  );

  const renderEventRow = (row: SubscriptionEventRow, narrow = false) => {
    const kind = KIND_BADGE[row.kind];
    return (
      <motion.div
        key={row.id}
        layout="position"
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.25 }}
      >
        <div
          ref={(el) => {
            rowRefs.current[row.id] = el;
          }}
          className="group flex items-center gap-3 rounded-[9px] px-2 py-1.5 transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
        >
          {!narrow && <Initials name={row.customer} color={planColor(row.planId)} />}
          <div className="min-w-0 flex-1">
            <div className="truncate text-[11.5px] font-medium text-[#141416] dark:text-[#f4f4f7]">{row.customer}</div>
            <div className="truncate text-[10px] text-black/45 dark:text-white/45">
              {row.planLabel} · {row.seats}
            </div>
          </div>
          <Badge tone={kind.tone} className={narrow ? "hidden" : "hidden @[480px]:inline-flex"}>
            {kind.label}
          </Badge>
          <div className="w-[68px] text-right tabular-nums">
            <div
              className={cn(
                "text-[11.5px] font-medium",
                row.deltaMrr < 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"
              )}
            >
              {row.deltaMrr < 0 ? "−" : "+"}${Math.abs(row.deltaMrr).toLocaleString("en-US")}
            </div>
            <div className="text-[9.5px] text-black/40 dark:text-white/40">{row.timeAgo}</div>
          </div>
          {interactive && (
            <button
              type="button"
              aria-label={`Dismiss ${row.customer}`}
              onClick={() => dismiss(row)}
              className="grid size-5 shrink-0 cursor-pointer place-items-center rounded-[6px] text-black/30 opacity-0 transition-opacity hover:bg-black/[0.06] hover:text-black/70 group-hover:opacity-100 dark:text-white/30 dark:hover:bg-white/[0.08] dark:hover:text-white/80"
            >
              <X className="size-3" strokeWidth={2} />
            </button>
          )}
        </div>
      </motion.div>
    );
  };

  const feedActions = (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => simulate()}
        disabled={!interactive}
        className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[7px] bg-black/[0.045] px-2 text-[10.5px] font-medium text-black/65 transition-colors hover:bg-black/[0.08] disabled:cursor-default dark:bg-[#1a1a24] dark:text-white/65 dark:hover:bg-white/[0.1]"
      >
        <Plus className="size-3" strokeWidth={2} />
        Simulate
      </button>
      <button
        type="button"
        aria-label="Reset events"
        onClick={reset}
        disabled={!interactive}
        className="grid size-6 cursor-pointer place-items-center rounded-[7px] bg-black/[0.045] text-black/55 transition-colors hover:bg-black/[0.08] disabled:cursor-default dark:bg-[#1a1a24] dark:text-white/55 dark:hover:bg-white/[0.1]"
      >
        <RotateCcw className="size-3" strokeWidth={2} />
      </button>
    </div>
  );

  const eventsFeed = (limit: number, withFilter: boolean, narrow = false, maxFeedHeight?: string) => (
    <Panel
      title="Subscription activity"
      subtitle={`${visibleEvents.length} event${visibleEvents.length === 1 ? "" : "s"}`}
      actions={
        <div className="flex flex-wrap items-center gap-1.5">
          {withFilter && <Segmented items={SUBSCRIPTION_FILTER_LIST} value={eventFilter} onChange={choose(setEventFilter)} />}
          {feedActions}
        </div>
      }
    >
      <div
        className={cn(
          "min-h-[110px] overflow-y-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          maxFeedHeight
        )}
      >
        <AnimatePresence initial={false}>{visibleEvents.slice(0, limit).map((row) => renderEventRow(row, narrow))}</AnimatePresence>
        {visibleEvents.length === 0 && (
          <div className="grid h-[110px] place-items-center text-[11px] text-black/40 dark:text-white/40">
            No events for this filter
          </div>
        )}
      </div>
    </Panel>
  );

  const stat = (label: string, value: string, tone: "good" | "bad" | "info" | "muted", note: string) => (
    <div className="rounded-[12px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]" key={label}>
      <div className="rounded-[9.5px] bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1a1a25] dark:shadow-none">
        <div className="flex items-center justify-between gap-2 text-[10px] font-medium text-black/45 dark:text-white/45">
          <span>{label}</span>
          <Badge tone={tone}>{note}</Badge>
        </div>
        <div className="mt-1.5 text-[20px] font-medium leading-none tracking-[-0.025em] tabular-nums text-[#141416] dark:text-[#f6f6f9]">
          <RollingUsdText value={value} />
        </div>
      </div>
    </div>
  );

  const sumBy = (kind: SubscriptionEventRow["kind"]) =>
    planEvents.filter((e) => e.kind === kind).reduce((acc, e) => acc + e.deltaMrr, 0);

  const overview = (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      {kpis}
      <div className="grid min-h-0 flex-1 gap-2.5 @[900px]:grid-cols-[minmax(0,1.28fr)_minmax(0,1fr)]">
        {chartPanel}
        {eventsFeed(compact ? 4 : 6, false, true, "max-h-[192px]")}
      </div>
      {planMix}
    </div>
  );

  const subscriptions = (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5 @[680px]:grid-cols-4">
        {stat("New MRR", usd(sumBy("new")), "info", `${planEvents.filter((e) => e.kind === "new").length} new`)}
        {stat("Upgrades", usd(sumBy("upgrade")), "good", `${planEvents.filter((e) => e.kind === "upgrade").length} upgrades`)}
        {stat("Churned", usd(sumBy("churn")), "bad", `${planEvents.filter((e) => e.kind === "churn").length} lost`)}
        {stat("Net change", usd(planEvents.reduce((acc, e) => acc + e.deltaMrr, 0)), "muted", "this feed")}
      </div>
      {eventsFeed(MAX_EVENTS, true)}
    </div>
  );

  const expansion = (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5 @[680px]:grid-cols-4">
        {stat("New", compactK(totals.newK), "info", `${range} total`)}
        {stat("Expansion", compactK(totals.expansionK), "good", "upsell")}
        {stat("Churned", `−${compactK(totals.churnK)}`, "bad", "lost")}
        {stat("Net new", compactK(totals.newK + totals.expansionK - totals.churnK), "muted", "after churn")}
      </div>
      {chartPanel}
      <Panel title="Retention by plan" subtitle="Net revenue retention, last 12 months">
        <div className="space-y-3">
          {PLAN_MIX_ROWS.map((row) => (
            <div key={row.id}>
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="font-medium text-[#141416] dark:text-[#f4f4f7]">{row.name}</span>
                <span className="tabular-nums text-black/50 dark:text-white/50">{row.nrrPct}%</span>
              </div>
              <div className="h-[5px] overflow-hidden rounded-full bg-black/[0.06] dark:bg-[#262636]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (row.nrrPct / 140) * 100)}%` }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  style={{ backgroundColor: row.color }}
                  className="h-full rounded-full"
                />
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );

  const nextPayout = PAYOUT_ROWS.find((p) => p.status === "scheduled");
  const inTransit = PAYOUT_ROWS.filter((p) => p.status === "in-transit").reduce((acc, p) => acc + p.amountUsd, 0);
  const paidOut = PAYOUT_ROWS.filter((p) => p.status === "paid").reduce((acc, p) => acc + p.amountUsd, 0);

  const payouts = (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5 @[680px]:grid-cols-4">
        {stat("Next payout", nextPayout ? usd(nextPayout.amountUsd) : "None", "muted", nextPayout?.dateLabel ?? "-")}
        {stat("In transit", usd(inTransit), "info", "arriving")}
        {stat("Paid, 30 days", usd(paidOut), "good", `${PAYOUT_ROWS.filter((p) => p.status === "paid").length} payouts`)}
        {stat("Schedule", "Weekly", "muted", "Fridays")}
      </div>
      <Panel title="Recent payouts" subtitle="Transfers to your connected bank account">
        <div className="space-y-0.5">
          {PAYOUT_ROWS.map((row) => {
            const badge = PAYOUT_BADGE[row.status];
            return (
              <div key={row.id} className="flex items-center gap-3 rounded-[9px] px-2 py-2 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
                <span className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-black/[0.045] text-black/55 dark:bg-white/[0.07] dark:text-white/55">
                  <Landmark className="size-3.5" strokeWidth={1.8} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[11.5px] font-medium text-[#141416] dark:text-[#f4f4f7]">{row.destination}</div>
                  <div className="text-[10px] text-black/45 dark:text-white/45">{row.dateLabel}</div>
                </div>
                <Badge tone={badge.tone}>{badge.label}</Badge>
                <div className="w-[72px] text-right text-[11.5px] font-medium tabular-nums text-[#141416] dark:text-[#f4f4f7]">
                  {usd(row.amountUsd)}
                </div>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );

  const sections: Record<RevenueNavId, React.ReactNode> = { overview, subscriptions, expansion, payouts };
  const heading = HEADINGS[navId];

  return (
    <div
      className={cn(
        "@container relative flex h-full w-full min-w-0 max-w-full flex-col overflow-hidden select-none bg-[#f5f5f7] text-[#141416] dark:bg-[#0b0b0f] dark:text-[#f2f2f5]",
        compact ? "min-h-[540px]" : "min-h-[620px]",
        className
      )}
    >
      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 @[860px]:grid-cols-[196px_minmax(0,1fr)]">
        {/* ============================ rail ============================ */}
        <aside className="hidden flex-col justify-between bg-[#f5f5f7] p-3.5 @[860px]:flex dark:bg-[#0b0b0f]">
          <div>
            <div className="flex items-center gap-2 px-1.5 pb-4">
              <span className="grid size-7 place-items-center rounded-[8px] bg-white text-[#141416] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#171721] dark:text-[#f4f4f7] dark:shadow-none">
                <DollarSign className="size-4" strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <div className="truncate text-[12px] font-medium leading-tight">Fade Billing</div>
                <div className="flex items-center gap-1 text-[10px] text-black/45 dark:text-white/45">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  <span>Live mode</span>
                </div>
              </div>
            </div>

            <nav className="space-y-0.5">
              {NAV_ITEMS.map(({ id, label, Icon }) => {
                const active = navId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => choose(setNavId)(id)}
                    className={cn(
                      "relative flex h-8 w-full cursor-pointer items-center gap-2 rounded-[8px] px-2.5 text-[11.5px] font-medium transition-colors",
                      active
                        ? "text-[#141416] dark:text-[#f4f4f7]"
                        : "text-black/50 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`rev-nav-${uid}`}
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-[8px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#181822] dark:shadow-none"
                      />
                    )}
                    <Icon className="relative z-10 size-3.5 shrink-0" strokeWidth={1.8} />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="rounded-[13px] bg-black/[0.045] p-[3.5px] dark:bg-[#13131b]">
            <div className="flex items-center justify-between px-2 py-1 text-[9.5px] font-medium">
              <span className="text-black/50 dark:text-white/50">Retention goal</span>
              <span className="tabular-nums">{data.nrrPct.toFixed(0)}%</span>
            </div>
            <div className="rounded-[9.5px] bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#1a1a25] dark:shadow-none">
              <div className="h-[5px] w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-[#262636]">
                <motion.div
                  animate={{ width: `${Math.min(100, (data.nrrPct / 130) * 100)}%` }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  style={{ backgroundColor: data.nrrPct >= 110 ? "#10b981" : "#f59e0b" }}
                  className="h-full rounded-full"
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[10px] tabular-nums text-black/45 dark:text-white/45">
                <span>Target 110%</span>
                <span className="text-emerald-600 dark:text-emerald-400">{data.nrrPct >= 110 ? "On track" : "Below"}</span>
              </div>
            </div>
          </div>
        </aside>

        {/* ============================ main ============================ */}
        <main className="flex min-h-0 min-w-0 flex-col overflow-hidden bg-white p-3.5 @[860px]:my-1.5 @[860px]:mr-1.5 @[860px]:rounded-[14px] @[860px]:p-4 dark:bg-[#121218]">
          {/* Compact Single Header + Controls Bar (fits cleanly inside 100vh) */}
          <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-black/[0.055] pb-2.5 dark:border-white/[0.06]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[15px] font-medium tracking-[-0.022em]">{heading.title}</h2>
                <Badge tone="good">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  <RollingUsdText value={usd(mrr)} /> MRR
                </Badge>
              </div>
              <p className="mt-0.5 truncate text-[10.5px] text-black/45 dark:text-white/45">{heading.hint}</p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Segmented items={PLAN_FILTER_LIST} value={plan} onChange={choose(setPlan)} />
              <Segmented
                items={REV_RANGE_LIST.map((r) => ({ id: r, label: r }))}
                value={range}
                onChange={choose(setRange)}
                uppercase
              />
              <button
                type="button"
                onClick={() => {
                  setIsLive((v) => !v);
                  if (soundEnabled) playSound("tick");
                }}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[10.5px] font-medium transition-colors",
                  isLive
                    ? "bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400"
                    : "bg-black/[0.045] text-black/55 dark:bg-[#1a1a24] dark:text-white/55"
                )}
              >
                {isLive ? <Pause className="size-2.5" strokeWidth={2.3} /> : <Play className="size-2.5 fill-current" />}
                <span>{isLive ? "Live" : "Paused"}</span>
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={navId}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="flex min-h-0 min-w-0 flex-1 flex-col"
            >
              {sections[navId]}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
