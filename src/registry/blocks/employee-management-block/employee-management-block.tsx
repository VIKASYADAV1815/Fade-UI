"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Landmark,
  Layers,
  MapPin,
  RotateCcw,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { triggerPixelDispersion } from "@/lib/fade-dispersion";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import {
  DEPARTMENTS,
  EMP_STATUS_META,
  EXTRA_HIRES,
  INITIAL_EMPLOYEES,
  INITIAL_LEAVE_REQUESTS,
  STATUS_FILTERS,
  WORK_MODES,
} from "./constants";
import type {
  EmpSortDir,
  EmpSortField,
  EmployeeDepartment,
  EmployeeManagementBlockProps,
  EmployeeRecord,
  EmployeeStatus,
  LeaveRequestRow,
  PeopleNavTab,
  WorkMode,
} from "./types";

const SPRING_PILL = { type: "spring" as const, stiffness: 420, damping: 34 };
const SPRING_DOCK = { type: "spring" as const, stiffness: 380, damping: 30, mass: 0.8 };
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

const NAV_ITEMS: { id: PeopleNavTab; label: string; Icon: typeof Users }[] = [
  { id: "directory", label: "Directory", Icon: Users },
  { id: "teams", label: "Org & Teams", Icon: Layers },
  { id: "leave", label: "Leave & PTO", Icon: Calendar },
  { id: "payroll", label: "Payroll Run", Icon: Landmark },
];

const STATUS_ORDER: Record<EmployeeStatus, number> = {
  active: 0,
  onboarding: 1,
  on_leave: 2,
};

/** Official Fade UI Overlapping-Tile Logo Mark */
function FadeLogoMark({ className = "size-4.5" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${className} shrink-0`} aria-hidden="true">
      <defs>
        <linearGradient id={`emp-fade-r-${uid}`} x1="9" y1="2" x2="22" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.48" />
          <stop offset="0.55" stopColor="currentColor" stopOpacity="0.18" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={`emp-fade-f-${uid}`} x1="2" y1="7" x2="17" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.96" />
          <stop offset="0.58" stopColor="currentColor" stopOpacity="0.66" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <path
        d="M12.2 2.4H18.4C20.2 2.4 21.6 3.8 21.6 5.6V11.8C21.6 14.3 19.6 16.3 17.1 16.3H11.4C9.5 16.3 8 14.8 8 12.9V6.6C8 4.3 9.9 2.4 12.2 2.4Z"
        fill={`url(#emp-fade-r-${uid})`}
      />
      <path
        d="M6.8 7.5H12.9C14.7 7.5 16.2 9 16.2 10.8V17C16.2 19.5 14.2 21.6 11.7 21.6H5.6C3.8 21.6 2.4 20.2 2.4 18.4V11.9C2.4 9.5 4.4 7.5 6.8 7.5Z"
        fill={`url(#emp-fade-f-${uid})`}
      />
    </svg>
  );
}

function RollingNumber({ value }: { value: string }) {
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
          >
            <motion.span
              animate={{ y: `${-digit * 10}%` }}
              transition={{ type: "spring", stiffness: 230, damping: 28, mass: 0.8 }}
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

function SmoothCurveSparkline({ values, color }: { values: number[]; color: string }) {
  const uid = useId().replace(/:/g, "");
  if (values.length < 2) return null;
  const w = 84;
  const h = 30;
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
    <svg viewBox={`0 0 ${w} ${h}`} className="h-[30px] w-[82px] shrink-0 overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`emp-spk-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.26" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#emp-spk-${uid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" />
      <circle cx={last.x} cy={last.y} r="4.2" fill={color} fillOpacity="0.18" />
      <circle cx={last.x} cy={last.y} r="2.1" fill={color} />
    </svg>
  );
}

export default function EmployeeManagementBlock({
  className,
  accent = "#2563eb",
  soundEnabled = true,
  interactive = true,
  compact = false,
}: EmployeeManagementBlockProps) {
  const uid = useId();
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const leaveRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const modeMenuRef = useRef<HTMLDivElement | null>(null);
  const statusMenuRef = useRef<HTMLDivElement | null>(null);
  const hireCursor = useRef(0);
  const codeSeq = useRef(142);

  const primary = accent && accent !== "#141416" ? accent : "#2563eb";

  const [navTab, setNavTab] = useState<PeopleNavTab>("directory");
  const [employees, setEmployees] = useState<EmployeeRecord[]>(INITIAL_EMPLOYEES);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequestRow[]>(INITIAL_LEAVE_REQUESTS);
  const [deptFilter, setDeptFilter] = useState<"all" | EmployeeDepartment>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | EmployeeStatus>("all");
  const [modeFilter, setModeFilter] = useState<"all" | WorkMode>("all");
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [sortField, setSortField] = useState<EmpSortField>("salary");
  const [sortDir, setSortDir] = useState<EmpSortDir>("desc");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>("emp_01");
  const [openStatusId, setOpenStatusId] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [exported, setExported] = useState(false);
  const [payrollApproved, setPayrollApproved] = useState(false);

  // Outside click / Escape closes custom popovers
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (modeMenuRef.current && !modeMenuRef.current.contains(e.target as Node)) {
        setModeMenuOpen(false);
      }
      if (statusMenuRef.current && !statusMenuRef.current.contains(e.target as Node)) {
        setOpenStatusId(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModeMenuOpen(false);
        setOpenStatusId(null);
      }
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const visibleEmployees = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = employees.filter((e) => {
      const mDept = deptFilter === "all" || e.department === deptFilter;
      const mStatus = statusFilter === "all" || e.status === statusFilter;
      const mMode = modeFilter === "all" || e.workMode === modeFilter;
      const mQuery =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q);
      return mDept && mStatus && mMode && mQuery;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === "name") cmp = a.name.localeCompare(b.name);
      else if (sortField === "department") cmp = a.department.localeCompare(b.department);
      else if (sortField === "status") cmp = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      else if (sortField === "tenure") cmp = a.tenureMonths - b.tenureMonths;
      else cmp = a.salaryMonthlyUsd - b.salaryMonthlyUsd;
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [deptFilter, employees, modeFilter, query, sortDir, sortField, statusFilter]);

  const stats = useMemo(() => {
    const active = employees.filter((e) => e.status === "active").length;
    const onboarding = employees.filter((e) => e.status === "onboarding").length;
    const onLeave = employees.filter((e) => e.status === "on_leave").length;
    const payrollMonthly = employees.reduce((acc, e) => acc + e.salaryMonthlyUsd, 0);
    const attendancePct =
      employees.length > 0 ? Math.round(((active + onboarding) / employees.length) * 100) : 100;
    return {
      total: employees.length,
      active,
      onboarding,
      onLeave,
      payrollMonthly,
      attendancePct,
    };
  }, [employees]);

  const deptBreakdown = useMemo(() => {
    const depts: EmployeeDepartment[] = ["Engineering", "Design", "Product", "GTM"];
    const total = Math.max(1, employees.length);
    return depts.map((d) => {
      const list = employees.filter((e) => e.department === d);
      const payroll = list.reduce((s, e) => s + e.salaryMonthlyUsd, 0);
      const color = DEPARTMENTS.find((x) => x.id === d)?.color ?? primary;
      return {
        department: d,
        count: list.length,
        pct: Math.round((list.length / total) * 100),
        payroll,
        color,
      };
    });
  }, [employees, primary]);

  const visibleIdSet = useMemo(() => new Set(visibleEmployees.map((e) => e.id)), [visibleEmployees]);
  const selectedVisibleCount = useMemo(
    () => selectedIds.filter((id) => visibleIdSet.has(id)).length,
    [selectedIds, visibleIdSet]
  );
  const allSelected =
    visibleEmployees.length > 0 && selectedVisibleCount === visibleEmployees.length;

  const toggleSort = (field: EmpSortField) => {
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
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIdSet.has(id)));
    } else {
      setSelectedIds(Array.from(new Set([...selectedIds, ...visibleEmployees.map((e) => e.id)])));
    }
  };

  const toggleSelectRow = (id: string) => {
    if (soundEnabled) playSound("tick");
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const updateEmployeeStatus = (empId: string, next: EmployeeStatus) => {
    setEmployees((prev) => prev.map((e) => (e.id === empId ? { ...e, status: next } : e)));
    setOpenStatusId(null);
    if (soundEnabled) playSound("tick");
  };

  const handlePromoteEmployee = (empId: string) => {
    setEmployees((prev) =>
      prev.map((e) => {
        if (e.id !== empId) return e;
        const nextLevel =
          e.level === "L4"
            ? "L5"
            : e.level === "L5"
              ? "L6"
              : e.level === "L6"
                ? "L7"
                : "VP";
        return {
          ...e,
          level: nextLevel,
          salaryMonthlyUsd: Math.round(e.salaryMonthlyUsd * 1.08),
          status: "active",
        };
      })
    );
    if (soundEnabled) playSound("copy");
  };

  const handleAddEmployee = () => {
    if (!interactive) return;
    const tpl = EXTRA_HIRES[hireCursor.current % EXTRA_HIRES.length];
    hireCursor.current += 1;
    const code = `FD-${codeSeq.current++}`;
    const newId = `emp_live_${Date.now()}`;
    setEmployees((prev) => [{ ...tpl, id: newId, empCode: code }, ...prev]);
    setExpandedId(newId);
    if (soundEnabled) playSound("copy");
  };

  // Fade Dispersion ONLY when removing / offboarding an employee
  const handleOffboard = (emp: EmployeeRecord) => {
    if (!interactive) return;
    const el = rowRefs.current[emp.id];
    if (el && !compact) {
      triggerPixelDispersion({
        element: el,
        label: emp.name,
        subtitle: `${emp.role} · ${emp.department}`,
        accent: "#f43f5e",
        direction: "up-right",
        durationScale: 0.86,
        intensity: "normal",
        maxParticles: 640,
      });
    }
    if (soundEnabled) playSound("morph");
    setEmployees((prev) => prev.filter((e) => e.id !== emp.id));
    setSelectedIds((prev) => prev.filter((id) => id !== emp.id));
    if (expandedId === emp.id) setExpandedId(null);
  };

  const handleBulkActivate = () => {
    if (selectedIds.length === 0) return;
    const activeSet = new Set(selectedIds);
    setEmployees((prev) =>
      prev.map((e) => (activeSet.has(e.id) ? { ...e, status: "active" } : e))
    );
    if (soundEnabled) playSound("copy");
  };

  const handleBulkOffboard = () => {
    if (selectedIds.length === 0) return;
    const rmSet = new Set(selectedIds);
    employees
      .filter((e) => rmSet.has(e.id))
      .forEach((emp, idx) => {
        const el = rowRefs.current[emp.id];
        if (el && !compact) {
          triggerPixelDispersion({
            element: el,
            label: emp.name,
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
    setEmployees((prev) => prev.filter((e) => !rmSet.has(e.id)));
    setSelectedIds([]);
  };

  const handleApproveLeave = (req: LeaveRequestRow) => {
    setEmployees((prev) =>
      prev.map((e) => (e.id === req.empId ? { ...e, status: "on_leave" } : e))
    );
    setLeaveRequests((prev) => prev.filter((r) => r.id !== req.id));
    if (soundEnabled) playSound("copy");
  };

  // Fade Dispersion when declining / dismissing a leave request
  const handleDeclineLeave = (req: LeaveRequestRow) => {
    const el = leaveRefs.current[req.id];
    if (el && !compact) {
      triggerPixelDispersion({
        element: el,
        label: req.name,
        subtitle: `${req.kind} declined`,
        accent: "#f43f5e",
        direction: "up-right",
        durationScale: 0.82,
        intensity: "normal",
        maxParticles: 520,
      });
    }
    if (soundEnabled) playSound("morph");
    setLeaveRequests((prev) => prev.filter((r) => r.id !== req.id));
  };

  const handleExportCsv = (onlySelected = false) => {
    const src = onlySelected
      ? employees.filter((e) => selectedIds.includes(e.id))
      : visibleEmployees;
    const header = ["Code", "Name", "Role", "Department", "Mode", "Status", "MonthlyUSD"];
    const csv =
      "data:text/csv;charset=utf-8," +
      [header.join(",")]
        .concat(
          src.map((e) =>
            [
              e.empCode,
              `"${e.name}"`,
              `"${e.role}"`,
              e.department,
              e.workMode,
              e.status,
              e.salaryMonthlyUsd,
            ].join(",")
          )
        )
        .join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csv);
    link.download = "fade-people-directory.csv";
    link.click();
    setExported(true);
    if (soundEnabled) playSound("copy");
    window.setTimeout(() => setExported(false), 1400);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    if (soundEnabled) playSound("tap");
    window.setTimeout(() => setCopiedCode(null), 1300);
  };

  const SortIcon = ({ field }: { field: EmpSortField }) => {
    if (sortField !== field) return <ArrowUpDown className="size-2.5 opacity-35" />;
    return sortDir === "asc" ? (
      <ArrowUp className="size-2.5 text-[#2563eb]" />
    ) : (
      <ArrowDown className="size-2.5 text-[#2563eb]" />
    );
  };

  const currentModeLabel = WORK_MODES.find((m) => m.id === modeFilter)?.label ?? "All Modes";

  return (
    <div
      className={cn(
        "@container relative flex h-full w-full min-w-0 max-w-full flex-col overflow-hidden select-none bg-[#f4f4f6] text-[#141416] dark:bg-[#0b0b0f] dark:text-[#f2f2f5]",
        compact ? "min-h-[540px]" : "min-h-[620px]",
        className
      )}
    >
      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 @[880px]:grid-cols-[228px_minmax(0,1fr)]">
        {/* ================================================================
            LEFT SIDEBAR: Fade Brand + Vikas Yadav Profile + Nav + Dept Mix
           ================================================================ */}
        <aside className="hidden min-h-0 flex-col justify-between bg-[#f4f4f6] p-3 @[880px]:flex dark:bg-[#0b0b0f]">
          <div className="space-y-3.5">
            {/* Official Fade UI Brand Header */}
            <div className="flex items-center justify-between px-1.5">
              <div className="flex items-center gap-2">
                <span className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-[#141416] text-white dark:bg-[#1b1b24]">
                  <FadeLogoMark className="size-4.5" />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-medium leading-tight text-[#141416] dark:text-[#f4f4f7]">
                    Fade People
                  </div>
                  <div className="flex items-center gap-1 text-[9.5px] text-black/45 dark:text-white/45">
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    <span>Workforce OS</span>
                  </div>
                </div>
              </div>
              <span className="rounded-[5px] bg-white px-1.5 py-0.5 text-[9.5px] font-medium tabular-nums text-black/55 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#181822] dark:text-white/60 dark:shadow-none">
                Q4
              </span>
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
                    Founder & CEO · People Ops
                  </div>
                </div>
              </div>
            </div>

            {/* Primary Navigation */}
            <nav className="space-y-0.5">
              {NAV_ITEMS.map(({ id, label, Icon }) => {
                const active = navTab === id;
                const count =
                  id === "directory"
                    ? employees.length
                    : id === "leave"
                      ? leaveRequests.length
                      : null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setNavTab(id);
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
                        layoutId={`emp-nav-${uid}`}
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-[8px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-[#191924] dark:shadow-none"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2">
                      <Icon className="size-3.5 shrink-0" strokeWidth={1.8} />
                      <span>{label}</span>
                    </span>
                    {count !== null && count > 0 && (
                      <span
                        className={cn(
                          "relative z-10 rounded-[5px] px-1.5 py-px text-[9.5px] tabular-nums",
                          id === "leave"
                            ? "bg-amber-500/[0.15] text-amber-700 dark:text-amber-400"
                            : "bg-black/[0.05] text-black/55 dark:bg-white/[0.08] dark:text-white/60"
                        )}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Department Headcount Split Box */}
            <div className="rounded-[12px] bg-black/[0.035] p-[3px] dark:bg-[#14141c]">
              <div className="flex items-center justify-between px-2 py-1 text-[9.5px] font-medium text-black/50 dark:text-white/50">
                <span>Headcount by Team</span>
                <span className="tabular-nums">{stats.total} total</span>
              </div>
              <div className="space-y-2 rounded-[9px] bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#191924] dark:shadow-none">
                <div className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full">
                  {deptBreakdown.map((d) => (
                    <motion.span
                      key={d.department}
                      animate={{ flexGrow: Math.max(1, d.count) }}
                      transition={{ duration: 0.35 }}
                      style={{ backgroundColor: d.color }}
                      className="h-full flex-1 basis-0"
                    />
                  ))}
                </div>
                <div className="space-y-1.5">
                  {deptBreakdown.map((d) => (
                    <button
                      key={d.department}
                      type="button"
                      onClick={() => {
                        setDeptFilter((prev) => (prev === d.department ? "all" : d.department));
                        if (soundEnabled) playSound("tick");
                      }}
                      className="flex w-full cursor-pointer items-center justify-between text-[10px] tabular-nums hover:opacity-80"
                    >
                      <span className="flex items-center gap-1.5 text-black/65 dark:text-white/70">
                        <span className="size-1.5 rounded-full" style={{ backgroundColor: d.color }} />
                        <span>{d.department}</span>
                      </span>
                      <span className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                        {d.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Sidebar Payroll Cycle Box */}
          <div className="rounded-[12px] bg-black/[0.04] p-[3px] dark:bg-[#14141c]">
            <div className="rounded-[9px] bg-white px-2.5 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#191924] dark:shadow-none">
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-medium text-[#141416] dark:text-[#f4f4f7]">Dec 31 Payroll</span>
                <span
                  className={cn(
                    "rounded px-1.5 py-px text-[9px] font-medium",
                    payrollApproved
                      ? "bg-emerald-500/[0.12] text-emerald-700 dark:text-emerald-400"
                      : "bg-blue-500/[0.12] text-blue-600 dark:text-blue-400"
                  )}
                >
                  {payrollApproved ? "Approved" : "Scheduled"}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[9.5px] tabular-nums text-black/45 dark:text-white/45">
                <span>Monthly run</span>
                <span className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                  ${stats.payrollMonthly.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </aside>

        {/* ================================================================
            MAIN WORKSPACE CANVAS (FULL-HEIGHT 100vh)
           ================================================================ */}
        <main className="relative flex min-h-0 min-w-0 flex-col overflow-hidden bg-white p-3.5 @[880px]:my-1.5 @[880px]:mr-1.5 @[880px]:rounded-[15px] @[880px]:p-4 dark:bg-[#121218]">
          {/* 1) Header Row */}
          <header className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-black/[0.055] pb-2.5 dark:border-white/[0.06]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[15px] font-medium tracking-[-0.022em]">
                  {navTab === "leave"
                    ? "Leave & PTO Requests"
                    : navTab === "payroll"
                      ? "Monthly Compensation & Payroll"
                      : navTab === "teams"
                        ? "Organization & Reporting Lines"
                        : "Employee Directory"}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/[0.1] px-1.5 py-0.5 text-[9.5px] font-medium tabular-nums text-emerald-700 dark:bg-emerald-500/[0.16] dark:text-emerald-400">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  <span>{stats.attendancePct}% active today</span>
                </span>
              </div>
              <p className="mt-0.5 truncate text-[10.5px] text-black/45 dark:text-white/45">
                Team roster, reporting structure, equity vesting, PTO approvals, and payroll run rate.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {employees.length < INITIAL_EMPLOYEES.length && (
                <button
                  type="button"
                  onClick={() => {
                    setEmployees(INITIAL_EMPLOYEES);
                    setSelectedIds([]);
                    if (soundEnabled) playSound("tick");
                  }}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-black/[0.045] px-2 text-[10.5px] font-medium text-black/65 hover:bg-black/[0.08] dark:bg-[#1a1a24] dark:text-white/70"
                >
                  <RotateCcw className="size-3" />
                  <span>Restore</span>
                </button>
              )}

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
                onClick={handleAddEmployee}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-[#141416] px-2.5 text-[10.5px] font-medium text-white transition-opacity hover:opacity-90 dark:bg-[#f2f2f5] dark:text-[#0d0d11]"
              >
                <UserPlus className="size-3" />
                <span>Add Member</span>
              </button>
            </div>
          </header>

          {/* 2) 4 Double-Bezel KPI Cards */}
          <div className="mb-3 grid shrink-0 grid-cols-2 gap-2 @[760px]:grid-cols-4">
            <div className="rounded-[12px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]">
              <div className="flex h-full items-center justify-between gap-2 rounded-[9px] bg-white px-3 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-[#1a1a25] dark:shadow-none">
                <div>
                  <div className="text-[10px] font-medium text-black/45 dark:text-white/45">
                    Headcount
                  </div>
                  <div className="mt-1 text-[19px] font-medium leading-none tracking-[-0.03em] tabular-nums">
                    <RollingNumber value={`${stats.total}`} />
                  </div>
                </div>
                <SmoothCurveSparkline values={[4, 5, 5, 6, 7, 7, stats.total]} color={primary} />
              </div>
            </div>

            <div className="rounded-[12px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]">
              <div className="flex h-full flex-col justify-between rounded-[9px] bg-white px-3 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-[#1a1a25] dark:shadow-none">
                <div className="flex items-center justify-between text-[10px] font-medium text-black/45 dark:text-white/45">
                  <span>Active Roster</span>
                  <span className="rounded bg-emerald-500/[0.12] px-1 py-px text-[9px] text-emerald-700 dark:text-emerald-400">
                    {stats.attendancePct}%
                  </span>
                </div>
                <div className="mt-1 flex items-baseline justify-between tabular-nums">
                  <span className="text-[19px] font-medium leading-none tracking-[-0.03em]">
                    {stats.active}
                  </span>
                  <span className="text-[9.5px] text-black/45 dark:text-white/45">
                    {stats.onboarding} onboarding · {stats.onLeave} leave
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-[12px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]">
              <div className="flex h-full flex-col justify-between rounded-[9px] bg-white px-3 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-[#1a1a25] dark:shadow-none">
                <div className="flex items-center justify-between text-[10px] font-medium text-black/45 dark:text-white/45">
                  <span>Pending PTO</span>
                  <button
                    type="button"
                    onClick={() => {
                      setNavTab("leave");
                      if (soundEnabled) playSound("tick");
                    }}
                    className="cursor-pointer rounded bg-amber-500/[0.12] px-1 py-px text-[9px] font-medium text-amber-700 hover:bg-amber-500/[0.2] dark:text-amber-400"
                  >
                    Review
                  </button>
                </div>
                <div className="mt-1 flex items-baseline justify-between tabular-nums">
                  <span className="text-[19px] font-medium leading-none tracking-[-0.03em]">
                    {leaveRequests.length}
                  </span>
                  <span className="text-[9.5px] text-black/45 dark:text-white/45">
                    requests open
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-[12px] bg-black/[0.035] p-[3px] dark:bg-[#15151d]">
              <div className="flex h-full items-center justify-between gap-2 rounded-[9px] bg-white px-3 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-[#1a1a25] dark:shadow-none">
                <div>
                  <div className="text-[10px] font-medium text-black/45 dark:text-white/45">
                    Monthly Payroll
                  </div>
                  <div className="mt-1 text-[19px] font-medium leading-none tracking-[-0.03em] tabular-nums">
                    <RollingNumber value={`$${Math.round(stats.payrollMonthly / 1000)}k`} />
                  </div>
                </div>
                <SmoothCurveSparkline
                  values={[72, 76, 79, 84, 88, 92, Math.round(stats.payrollMonthly / 1000)]}
                  color="#10b981"
                />
              </div>
            </div>
          </div>

          {/* 3) Route View: Leave Queue, Payroll Run, or Main Employee Table */}
          {navTab === "leave" ? (
            <div className="flex min-h-0 flex-1 flex-col rounded-[14px] bg-black/[0.035] p-[3.5px] dark:bg-[#15151d]">
              <div className="flex min-h-0 flex-1 flex-col rounded-[11px] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.035)] dark:bg-[#191924] dark:shadow-none">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-[12.5px] font-medium">PTO & Time-off Approvals</h3>
                    <p className="text-[10.5px] text-black/45 dark:text-white/45">
                      Approving updates employee status automatically; declining dissolves request.
                    </p>
                  </div>
                  {leaveRequests.length === 0 && (
                    <button
                      type="button"
                      onClick={() => setLeaveRequests(INITIAL_LEAVE_REQUESTS)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[7px] bg-black/[0.045] px-2.5 py-1 text-[10.5px] font-medium dark:bg-white/[0.08]"
                    >
                      <RotateCcw className="size-3" />
                      <span>Reset Queue</span>
                    </button>
                  )}
                </div>

                <div className="mt-4 space-y-2 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <AnimatePresence initial={false}>
                    {leaveRequests.map((req) => (
                      <motion.div
                        key={req.id}
                        layout="position"
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: SILK_EASE }}
                        ref={(el) => {
                          leaveRefs.current[req.id] = el;
                        }}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-[#fafafa] px-3.5 py-3 text-[11.5px] dark:bg-[#14141c]"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="grid size-8 shrink-0 place-items-center rounded-full text-[10.5px] font-semibold text-white"
                            style={{ backgroundColor: req.avatarColor }}
                          >
                            {req.initials}
                          </span>
                          <div>
                            <div className="flex items-center gap-2 font-medium">
                              <span>{req.name}</span>
                              <span className="rounded-[5px] bg-black/[0.05] px-1.5 py-px text-[9.5px] text-black/60 dark:bg-white/[0.08] dark:text-white/65">
                                {req.department}
                              </span>
                            </div>
                            <div className="mt-0.5 text-[10px] tabular-nums text-black/50 dark:text-white/50">
                              {req.kind} · {req.dateRange} ({req.days} days) · Cover: {req.coverage}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeclineLeave(req)}
                            className="cursor-pointer rounded-[6px] bg-black/[0.05] px-2.5 py-1 text-[10.5px] font-medium text-rose-600 hover:bg-rose-500/10 dark:bg-white/[0.07] dark:text-rose-400"
                          >
                            Decline
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApproveLeave(req)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-emerald-600 px-2.5 py-1 text-[10.5px] font-medium text-white hover:bg-emerald-700"
                          >
                            <Check className="size-3" />
                            <span>Approve</span>
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {leaveRequests.length === 0 && (
                    <div className="py-12 text-center text-[11.5px] text-black/45 dark:text-white/45">
                      All PTO requests reviewed!
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : navTab === "payroll" ? (
            <div className="flex min-h-0 flex-1 flex-col rounded-[14px] bg-black/[0.035] p-[3.5px] dark:bg-[#15151d]">
              <div className="flex min-h-0 flex-1 flex-col justify-between rounded-[11px] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.035)] dark:bg-[#191924] dark:shadow-none">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-[12.5px] font-medium">December Payroll Distribution</h3>
                      <p className="text-[10.5px] text-black/45 dark:text-white/45">
                        Direct ACH + international Wire transfers via Rippling / Mercury.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPayrollApproved((p) => !p);
                        if (soundEnabled) playSound("copy");
                      }}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-[11px] font-medium transition-colors",
                        payrollApproved
                          ? "bg-emerald-500/[0.14] text-emerald-700 dark:text-emerald-400"
                          : "bg-[#141416] text-white dark:bg-[#f2f2f5] dark:text-[#0d0d11]"
                      )}
                    >
                      {payrollApproved && <Check className="size-3" />}
                      <span>{payrollApproved ? "December Run Approved" : "Approve Dec 31 Run"}</span>
                    </button>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {deptBreakdown.map((d) => (
                      <div key={d.department} className="rounded-[9px] bg-[#fafafa] p-3 dark:bg-[#14141c]">
                        <div className="flex items-center justify-between text-[11.5px] tabular-nums">
                          <span className="flex items-center gap-2 font-medium">
                            <span className="size-2 rounded-full" style={{ backgroundColor: d.color }} />
                            <span>{d.department}</span>
                            <span className="text-[10px] font-normal text-black/45 dark:text-white/45">
                              {d.count} members
                            </span>
                          </span>
                          <span className="font-medium">${d.payroll.toLocaleString()} / mo</span>
                        </div>
                        <div className="mt-2 h-[5px] overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
                          <motion.div
                            animate={{
                              width: `${Math.round((d.payroll / Math.max(1, stats.payrollMonthly)) * 100)}%`,
                            }}
                            transition={{ duration: 0.45, ease: SILK_EASE }}
                            style={{ backgroundColor: d.color }}
                            className="h-full rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-black/[0.05] pt-3 text-[11px] tabular-nums text-black/55 dark:border-white/[0.05] dark:text-white/55">
                  <span>Estimated Employer Tax & Benefits (14.2%)</span>
                  <span className="font-medium text-[#141416] dark:text-[#f4f4f7]">
                    ${Math.round(stats.payrollMonthly * 1.142).toLocaleString()} Total Disbursement
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative flex min-h-0 flex-1 flex-col rounded-[14px] bg-black/[0.035] p-[3.5px] dark:bg-[#15151d]">
              <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[11px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.035)] dark:bg-[#191924] dark:shadow-none">
                {/* Directory Toolbar: Department Tabs / Status Filter / Search / Mode Popover */}
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-black/[0.055] px-3.5 py-2 dark:border-white/[0.06]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {/* Department Segmented Pills */}
                    <div className="inline-flex flex-wrap items-center gap-0.5 rounded-[8px] bg-black/[0.045] p-[3px] dark:bg-[#1d1d29]">
                      {(navTab === "teams" ? DEPARTMENTS : DEPARTMENTS.slice(0, 5)).map((d) => {
                        const active = deptFilter === d.id;
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => {
                              setDeptFilter(d.id);
                              if (soundEnabled) playSound("tick");
                            }}
                            className={cn(
                              "relative cursor-pointer rounded-[5.5px] px-2 py-1 text-[10.5px] font-medium transition-colors",
                              active
                                ? "text-[#141416] dark:text-[#f4f4f7]"
                                : "text-black/50 hover:text-black/80 dark:text-white/45 dark:hover:text-white/80"
                            )}
                          >
                            {active && (
                              <motion.span
                                layoutId={`emp-dept-${uid}`}
                                transition={SPRING_PILL}
                                className="absolute inset-0 rounded-[5.5px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-[#272737] dark:shadow-none"
                              />
                            )}
                            <span className="relative z-10">{d.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Quick Status Filter Chips */}
                    <div className="hidden items-center gap-1 @[980px]:flex">
                      {STATUS_FILTERS.slice(1).map((st) => {
                        const on = statusFilter === st.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => {
                              setStatusFilter(on ? "all" : st.id);
                              if (soundEnabled) playSound("tick");
                            }}
                            className={cn(
                              "cursor-pointer rounded-[6px] px-2 py-1 text-[10px] font-medium transition-colors",
                              on
                                ? "bg-[#141416] text-white dark:bg-[#f2f2f5] dark:text-[#0d0d11]"
                                : "bg-black/[0.04] text-black/55 hover:bg-black/[0.07] dark:bg-white/[0.06] dark:text-white/60"
                            )}
                          >
                            {st.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <div className="relative flex items-center">
                      <Search className="pointer-events-none absolute left-2.5 size-3 text-black/40 dark:text-white/40" />
                      <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search member or role..."
                        className="h-7 w-[166px] rounded-[7px] bg-[#f5f5f7] pl-7 pr-6 text-[11px] text-[#141416] outline-none transition-colors placeholder:text-black/35 focus:bg-[#ececef] dark:bg-[#1e1e2b] dark:text-[#f2f2f5] dark:placeholder:text-white/35 dark:focus:bg-[#252534]"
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

                    {/* Work Mode Custom Dropdown */}
                    <div ref={modeMenuRef} className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          setModeMenuOpen((v) => !v);
                          if (soundEnabled) playSound("tick");
                        }}
                        className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] bg-[#f5f5f7] px-2.5 text-[10.5px] font-medium text-black/65 transition-colors hover:text-black dark:bg-[#1e1e2b] dark:text-white/70 dark:hover:text-white"
                      >
                        <span>{currentModeLabel}</span>
                        <ChevronDown className="size-3 opacity-60" />
                      </button>

                      <AnimatePresence>
                        {modeMenuOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 4, scale: 0.96, filter: "blur(3px)" }}
                            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                            exit={{ opacity: 0, y: 2, scale: 0.97, filter: "blur(3px)" }}
                            transition={{ duration: 0.14, ease: SILK_EASE }}
                            className="absolute right-0 top-[calc(100%+5px)] z-40 w-[132px] rounded-[11px] bg-[#f4f4f6] p-[3px] shadow-[0_14px_30px_-8px_rgba(15,23,42,0.22)] dark:bg-[#0d0d13] dark:shadow-[0_18px_36px_-8px_rgba(0,0,0,0.85)]"
                          >
                            <div className="space-y-0.5 rounded-[8px] bg-white p-1 dark:bg-[#1a1a24]">
                              {WORK_MODES.map((m) => (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => {
                                    setModeFilter(m.id);
                                    setModeMenuOpen(false);
                                    if (soundEnabled) playSound("tick");
                                  }}
                                  className="flex w-full cursor-pointer items-center justify-between rounded-[5.5px] px-2 py-1 text-[10.5px] font-medium text-[#141416] hover:bg-black/[0.04] dark:text-[#f2f2f5] dark:hover:bg-white/[0.06]"
                                >
                                  <span>{m.label}</span>
                                  {modeFilter === m.id && <Check className="size-2.5 text-[#2563eb]" />}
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
                    gridTemplateColumns:
                      "30px minmax(200px, 1.5fr) minmax(135px, 1.1fr) 98px 98px 94px 66px 30px",
                  }}
                  className="grid shrink-0 items-center gap-2 border-b border-black/[0.05] bg-[#fafafa] px-3.5 py-2 text-[10px] font-medium text-black/45 dark:border-white/[0.05] dark:bg-[#16161f] dark:text-white/45"
                >
                  <div className="flex justify-center">
                    <button
                      type="button"
                      aria-label="Select all members"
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
                    onClick={() => toggleSort("name")}
                    className="flex cursor-pointer items-center gap-1 text-left hover:text-black dark:hover:text-white"
                  >
                    <span>Member</span>
                    <SortIcon field="name" />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSort("department")}
                    className="flex cursor-pointer items-center gap-1 text-left hover:text-black dark:hover:text-white"
                  >
                    <span>Role & Team</span>
                    <SortIcon field="department" />
                  </button>

                  <span>Work Mode</span>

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
                    onClick={() => toggleSort("salary")}
                    className="flex cursor-pointer items-center justify-end gap-1 text-right hover:text-black dark:hover:text-white"
                  >
                    <span>Monthly</span>
                    <SortIcon field="salary" />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSort("tenure")}
                    className="flex cursor-pointer items-center justify-end gap-1 text-right hover:text-black dark:hover:text-white"
                  >
                    <span>Tenure</span>
                    <SortIcon field="tenure" />
                  </button>

                  <span />
                </div>

                {/* Employee Rows Body (100% crisp full-contrast rows without mask fade) */}
                <div className="min-h-0 flex-1 divide-y divide-black/[0.045] overflow-y-auto py-1 dark:divide-white/[0.05] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <AnimatePresence initial={false}>
                    {visibleEmployees.map((emp) => {
                      const isSelected = selectedIds.includes(emp.id);
                      const isExpanded = expandedId === emp.id;
                      const st = EMP_STATUS_META[emp.status];
                      const deptColor =
                        DEPARTMENTS.find((d) => d.id === emp.department)?.color ?? primary;

                      return (
                        <motion.div
                          key={emp.id}
                          layout="position"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: SILK_EASE }}
                          ref={(el) => {
                            rowRefs.current[emp.id] = el;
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
                                "30px minmax(200px, 1.5fr) minmax(135px, 1.1fr) 98px 98px 94px 66px 30px",
                            }}
                            className="grid items-center gap-2 px-3.5 py-2 text-[11.5px] tabular-nums"
                          >
                            {/* Checkbox */}
                            <div className="flex justify-center">
                              <button
                                type="button"
                                aria-label={`Select ${emp.name}`}
                                onClick={() => toggleSelectRow(emp.id)}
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

                            {/* Member Name + Email + Expand Chevron */}
                            <button
                              type="button"
                              onClick={() => {
                                setExpandedId(isExpanded ? null : emp.id);
                                if (soundEnabled) playSound("tick");
                              }}
                              className="flex min-w-0 cursor-pointer items-center gap-2 text-left"
                            >
                              <ChevronRight
                                className={cn(
                                  "size-3 shrink-0 text-black/30 transition-transform duration-200 dark:text-white/30",
                                  isExpanded && "rotate-90 text-black/70 dark:text-white/70"
                                )}
                              />
                              <span
                                className="grid size-7 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-white"
                                style={{ backgroundColor: emp.avatarColor }}
                              >
                                {emp.initials}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate font-medium text-[#141416] dark:text-[#f4f4f7]">
                                    {emp.name}
                                  </span>
                                  <span className="shrink-0 rounded-[4px] bg-black/[0.045] px-1 py-px text-[9px] font-medium text-black/50 dark:bg-white/[0.07] dark:text-white/55">
                                    {emp.level}
                                  </span>
                                </div>
                                <div className="truncate text-[10px] text-black/45 dark:text-white/45">
                                  {emp.email}
                                </div>
                              </div>
                            </button>

                            {/* Role & Team */}
                            <div className="min-w-0">
                              <div className="truncate font-medium text-[#141416] dark:text-[#f2f2f5]">
                                {emp.role}
                              </div>
                              <div className="mt-0.5 flex items-center gap-1.5 text-[9.5px] text-black/50 dark:text-white/50">
                                <span
                                  className="size-1.5 rounded-full"
                                  style={{ backgroundColor: deptColor }}
                                />
                                <span>{emp.department}</span>
                              </div>
                            </div>

                            {/* Work Mode + Location */}
                            <div>
                              <div className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#141416] dark:text-[#f2f2f5]">
                                <MapPin className="size-2.5 text-black/40 dark:text-white/40" />
                                <span>{emp.location}</span>
                              </div>
                              <div className="text-[9.5px] text-black/45 dark:text-white/45">
                                {emp.workMode}
                              </div>
                            </div>

                            {/* Interactive Status Switcher */}
                            <div
                              ref={openStatusId === emp.id ? statusMenuRef : null}
                              className="relative"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenStatusId(openStatusId === emp.id ? null : emp.id);
                                  if (soundEnabled) playSound("tick");
                                }}
                                className={cn(
                                  "inline-flex cursor-pointer items-center gap-1.5 rounded-[5.5px] px-2 py-0.5 text-[10px] font-medium transition-opacity hover:opacity-85",
                                  st.badgeClass
                                )}
                              >
                                <span className={cn("size-1.5 rounded-full", st.dot)} />
                                <span>{st.label}</span>
                                <ChevronDown className="size-2.5 opacity-60" />
                              </button>

                              <AnimatePresence>
                                {openStatusId === emp.id && (
                                  <motion.div
                                    initial={{ opacity: 0, y: 4, scale: 0.96, filter: "blur(3px)" }}
                                    animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                                    exit={{ opacity: 0, y: 2, scale: 0.97, filter: "blur(3px)" }}
                                    transition={{ duration: 0.14, ease: SILK_EASE }}
                                    className="absolute left-0 top-[calc(100%+5px)] z-40 w-[124px] rounded-[10px] bg-[#f4f4f6] p-[3px] shadow-[0_14px_30px_-8px_rgba(15,23,42,0.22)] dark:bg-[#0d0d13] dark:shadow-[0_18px_36px_-8px_rgba(0,0,0,0.85)]"
                                  >
                                    <div className="space-y-0.5 rounded-[7px] bg-white p-1 dark:bg-[#1a1a24]">
                                      {(["active", "on_leave", "onboarding"] as const).map((s) => {
                                        const m = EMP_STATUS_META[s];
                                        return (
                                          <button
                                            key={s}
                                            type="button"
                                            onClick={() => updateEmployeeStatus(emp.id, s)}
                                            className="flex w-full cursor-pointer items-center justify-between rounded-[5px] px-2 py-1 text-[10.5px] font-medium text-[#141416] hover:bg-black/[0.04] dark:text-[#f2f2f5] dark:hover:bg-white/[0.06]"
                                          >
                                            <span className="inline-flex items-center gap-1.5">
                                              <span className={cn("size-1.5 rounded-full", m.dot)} />
                                              <span>{m.label}</span>
                                            </span>
                                            {emp.status === s && (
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

                            {/* Monthly Comp */}
                            <div className="text-right font-medium text-[#141416] dark:text-[#f4f4f7]">
                              ${emp.salaryMonthlyUsd.toLocaleString()}
                            </div>

                            {/* Tenure */}
                            <div className="text-right text-[10.5px] text-black/50 dark:text-white/50">
                              {emp.tenureMonths >= 12
                                ? `${(emp.tenureMonths / 12).toFixed(1)}y`
                                : `${emp.tenureMonths}m`}
                            </div>

                            {/* Quick Offboard (Fade Dispersion) */}
                            <div className="flex justify-end">
                              <button
                                type="button"
                                title="Offboard employee"
                                onClick={() => handleOffboard(emp)}
                                className="grid size-6 cursor-pointer place-items-center rounded-[6px] text-black/25 opacity-0 transition-all hover:bg-rose-500/10 hover:text-rose-600 group-hover:opacity-100 dark:text-white/30 dark:hover:text-rose-400"
                              >
                                <Trash2 className="size-3" />
                              </button>
                            </div>
                          </div>

                          {/* Expandable Employee Inspector Drawer */}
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
                                  <div className="flex flex-wrap items-center gap-4 tabular-nums">
                                    <div>
                                      <span className="text-black/45 dark:text-white/45">Manager: </span>
                                      <strong className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                                        {emp.manager}
                                      </strong>
                                    </div>
                                    <div>
                                      <span className="text-black/45 dark:text-white/45">Joined: </span>
                                      <strong className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                                        {emp.startDate}
                                      </strong>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-black/45 dark:text-white/45">
                                        Equity {emp.equityVestedPct}%
                                      </span>
                                      <span className="h-[4px] w-16 overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/[0.1]">
                                        <span
                                          className="block h-full rounded-full bg-emerald-500"
                                          style={{ width: `${emp.equityVestedPct}%` }}
                                        />
                                      </span>
                                    </div>
                                    <div>
                                      <span className="text-black/45 dark:text-white/45">Review: </span>
                                      <strong className="font-medium text-emerald-600 dark:text-emerald-400">
                                        {emp.rating}
                                      </strong>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handlePromoteEmployee(emp.id)}
                                      className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] bg-[#2563eb]/[0.1] px-2 py-0.5 text-[10px] font-medium text-[#2563eb] hover:bg-[#2563eb]/[0.18] dark:bg-[#3b82f6]/[0.18] dark:text-[#93c5fd]"
                                    >
                                      <ArrowUpRight className="size-2.5" />
                                      <span>Promote (+8%)</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleCopyCode(emp.empCode)}
                                      className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] bg-white px-2 py-0.5 text-[10px] font-medium text-black/65 shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:text-black dark:bg-[#222232] dark:text-white/75 dark:shadow-none"
                                    >
                                      {copiedCode === emp.empCode ? (
                                        <>
                                          <Check className="size-2.5 text-emerald-500" />
                                          <span>Copied</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="size-2.5" />
                                          <span>{emp.empCode}</span>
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

                  {visibleEmployees.length === 0 && (
                    <div className="grid h-[140px] place-items-center text-[11px] text-black/45 dark:text-white/45">
                      No matching team members — try clearing filters or adding a member.
                    </div>
                  )}
                </div>

                {/* Footer Summary */}
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-black/[0.05] bg-[#fafafa] px-3.5 py-2 text-[10px] tabular-nums text-black/50 dark:border-white/[0.05] dark:bg-[#16161f] dark:text-white/50">
                  <span>
                    Showing{" "}
                    <strong className="font-medium text-[#141416] dark:text-[#f2f2f5]">
                      {visibleEmployees.length}
                    </strong>{" "}
                    of {employees.length} team members
                  </span>
                  <span>
                    Filtered monthly payroll:{" "}
                    <strong className="font-medium text-emerald-600 dark:text-emerald-400">
                      ${visibleEmployees.reduce((s, e) => s + e.salaryMonthlyUsd, 0).toLocaleString()}
                    </strong>
                  </span>
                </div>

                {/* Floating Bulk Action Dock */}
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
                          onClick={handleBulkOffboard}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-rose-500/20 px-2 py-0.5 font-medium text-rose-300 transition-colors hover:bg-rose-500/30 dark:text-rose-700"
                        >
                          <Trash2 className="size-3" />
                          <span>Offboard</span>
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
