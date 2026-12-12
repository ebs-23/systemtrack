"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Laptop,
  PlusCircle,
  RefreshCw,
  ShieldAlert,
  Terminal,
  UserCheck,
  Wrench,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import FleetStatusDonut from "@/components/FleetStatusDonut";
import LoadingSpinner from "@/components/LoadingSpinner";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import SystemsTable from "@/components/SystemsTable";
import { useToast } from "@/components/ToastProvider";
import { dashboardApi } from "@/services/api";

function formatShare(part, total) {
  if (!total) return "0% of fleet";
  return `${Math.round((part / total) * 100)}% of fleet`;
}

function OsIcon({ osName = "" }) {
  const lower = osName.toLowerCase();
  if (lower.includes("windows")) {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-current">
          <path d="M1 2.5L7.5 1.6v5.9H1V2.5zm7.5-1.05L15 .5v7h-6.5V1.45zM1 8.5h6.5v5.9L1 13.5V8.5zm7.5 0H15v7l-6.5-.95V8.5z" />
        </svg>
      </span>
    );
  }
  if (lower.includes("mac") || lower.includes("darwin")) {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-current">
          <path d="M11.18 8.35c-.02-1.92 1.57-2.85 1.64-2.9-.9-1.31-2.29-1.49-2.78-1.51-1.17-.12-2.3.7-2.9.7-.61 0-1.52-.69-2.51-.67-1.28.02-2.46.75-3.12 1.9-1.34 2.33-.34 5.77.95 7.65.64.92 1.4 1.95 2.4 1.91.97-.04 1.34-.62 2.51-.62 1.16 0 1.5.62 2.52.6 1.04-.02 1.7-.93 2.33-1.85.74-1.08 1.04-2.13 1.06-2.19-.02-.01-2.08-.8-2.1-2.92zM9.28 2.94c.53-.65.89-1.54.79-2.44-.76.03-1.7.51-2.24 1.15-.49.57-.92 1.48-.81 2.36.86.07 1.73-.43 2.26-1.07z" />
        </svg>
      </span>
    );
  }
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400">
      <Terminal className="h-3.5 w-3.5" />
    </span>
  );
}

function formatDatePill(dateStr) {
  if (!dateStr) return { month: "—", day: "" };
  const [y, m, d] = dateStr.split("-");
  const months = [
    "JAN",
    "FEB",
    "MAR",
    "APR",
    "MAY",
    "JUN",
    "JUL",
    "AUG",
    "SEP",
    "OCT",
    "NOV",
    "DEC",
  ];
  const monthIdx = Number(m) - 1;
  return {
    month: months[monthIdx] || y,
    day: d || "",
  };
}

export default function DashboardPage() {
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const data = await dashboardApi.getStats();
      setStats(data);
    } catch (err) {
      toast.error("Failed to fetch dashboard statistics", err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    let active = true;
    dashboardApi
      .getStats()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        if (active)
          toast.error("Failed to fetch dashboard statistics", err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [toast]);

  const total = stats?.total_systems ?? 0;
  const assigned = stats?.assigned_systems ?? 0;
  const available = stats?.available_systems ?? 0;
  const maintenance = stats?.maintenance_systems ?? 0;
  const watchlist = stats?.warranty_watchlist || stats?.warranty_expiring_soon || [];

  return (
    <AppShell
      title="Asset Overview"
      subtitle="Live corporate hardware inventory backed by PostgreSQL"
      actions={
        <>
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <Link
            href="/systems/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Register Computer</span>
          </Link>
        </>
      }
    >
      {loading && !stats ? (
        <LoadingSpinner label="Loading live inventory metrics..." />
      ) : (
        <div className="space-y-5">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Systems"
              value={total}
              badge={`${stats?.total_employees ?? 0} staff`}
              subtitle="Registered hardware assets"
              icon={Laptop}
              accent="slate"
              progress={total > 0 ? 100 : 0}
              href="/inventory"
            />
            <StatCard
              title="Assigned Systems"
              value={assigned}
              badge={formatShare(assigned, total)}
              subtitle={`${stats?.active_assignments ?? 0} active employee allocations`}
              icon={UserCheck}
              accent="blue"
              progress={total > 0 ? Math.round((assigned / total) * 100) : 0}
              href="/assignments"
            />
            <StatCard
              title="Available Systems"
              value={available}
              badge={formatShare(available, total)}
              subtitle="Stocked and ready for issue"
              icon={CheckCircle2}
              accent="emerald"
              progress={total > 0 ? Math.round((available / total) * 100) : 0}
              href="/inventory"
            />
            <StatCard
              title="Under Maintenance"
              value={maintenance}
              badge={formatShare(maintenance, total)}
              subtitle={`${stats?.total_maintenance_records ?? 0} logged service events`}
              icon={Wrench}
              accent="amber"
              progress={total > 0 ? Math.round((maintenance / total) * 100) : 0}
              href="/maintenance"
            />
          </div>

          {/* Middle Analytics Row */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Fleet Utilization Mix */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Fleet Utilization Mix
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Operational status across all registered assets
                </p>
              </div>
              <FleetStatusDonut
                total={total}
                centerLabel="Systems"
                segments={[
                  { label: "Assigned", value: assigned, color: "#2563eb" },
                  { label: "Available", value: available, color: "#10b981" },
                  {
                    label: "Under Maintenance",
                    value: maintenance,
                    color: "#f59e0b",
                  },
                ]}
              />
            </div>

            {/* Systems by Department */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Systems by Department
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Active allocations per business unit
                  </p>
                </div>
                <Link
                  href="/employees"
                  className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  View All →
                </Link>
              </div>
              <div className="space-y-2.5">
                {stats?.departments_breakdown?.length ? (
                  stats.departments_breakdown.map((dept) => {
                    const pct = assigned
                      ? Math.round((dept.count / assigned) * 100)
                      : 0;
                    return (
                      <div key={dept.department}>
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {dept.department}
                          </span>
                          <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
                            {dept.count}{" "}
                            <span className="font-normal text-slate-400">
                              ({pct}%)
                            </span>
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-blue-600 transition-all duration-300 dark:bg-blue-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="py-6 text-center text-xs text-slate-400">
                    No active department assignments yet.
                  </p>
                )}
              </div>
            </div>

            {/* OS Platform Share */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    OS Platform Share
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Operating systems across endpoints
                  </p>
                </div>
                <Link
                  href="/reports"
                  className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  Analytics →
                </Link>
              </div>
              <div className="space-y-3">
                {stats?.os_breakdown?.length ? (
                  stats.os_breakdown.map((item) => {
                    const pct = total
                      ? Math.round((item.count / total) * 100)
                      : 0;
                    return (
                      <div
                        key={item.operating_system}
                        className="flex items-center gap-3"
                      >
                        <OsIcon osName={item.operating_system} />
                        <div className="min-w-0 flex-1">
                          <div className="flex justify-between text-xs">
                            <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                              {item.operating_system}
                            </span>
                            <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
                              {item.count}{" "}
                              <span className="font-normal text-slate-400">
                                ({pct}%)
                              </span>
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full bg-blue-600 transition-all duration-300 dark:bg-blue-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="py-6 text-center text-xs text-slate-400">
                    Register systems to view OS distribution.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Watchlist & Timeline Row */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Warranty Renewal Watchlist */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                    <ShieldAlert className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Warranty Renewal Watchlist
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Systems with expired or upcoming warranty (≤60 days)
                    </p>
                  </div>
                </div>
                <Link
                  href="/reports"
                  className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  View All →
                </Link>
              </div>

              <div className="space-y-2">
                {watchlist.length ? (
                  watchlist.map((item) => {
                    const days =
                      typeof item.days_remaining === "number"
                        ? item.days_remaining
                        : null;
                    const isExpired = days !== null && days < 0;
                    const isUrgent = days !== null && days >= 0 && days <= 30;

                    const rowStyle = isExpired
                      ? "border-rose-200/80 bg-rose-50/60 hover:bg-rose-50 dark:border-rose-900/60 dark:bg-rose-950/30 dark:hover:bg-rose-950/50"
                      : isUrgent
                      ? "border-amber-200/80 bg-amber-50/50 hover:bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/25 dark:hover:bg-amber-950/40"
                      : "border-slate-200 bg-slate-50/70 hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800";

                    const pillStyle = isExpired
                      ? "bg-rose-600 text-white"
                      : isUrgent
                      ? "bg-amber-100 text-amber-800 ring-1 ring-amber-300/70 dark:bg-amber-900/60 dark:text-amber-200 dark:ring-amber-700"
                      : "bg-slate-200/80 text-slate-700 dark:bg-slate-700 dark:text-slate-200";

                    const pillLabel = isExpired
                      ? "Expired"
                      : isUrgent
                      ? "High"
                      : "Medium";

                    return (
                      <Link
                        key={item.id}
                        href={`/systems/${item.id}`}
                        className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-xs transition-colors ${rowStyle}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`inline-flex w-16 shrink-0 items-center justify-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${pillStyle}`}
                          >
                            {isExpired ? (
                              <AlertTriangle className="h-3 w-3" />
                            ) : (
                              <Clock className="h-3 w-3" />
                            )}
                            {pillLabel}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                              {item.computer_name}
                            </p>
                            <p className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              {item.system_id} · {item.asset_number}
                            </p>
                          </div>
                        </div>

                        <div className="tabular-nums shrink-0 text-right">
                          <p
                            className={`font-semibold ${
                              isExpired
                                ? "text-rose-700 dark:text-rose-300"
                                : isUrgent
                                ? "text-amber-800 dark:text-amber-300"
                                : "text-slate-700 dark:text-slate-200"
                            }`}
                          >
                            {isExpired
                              ? `Expired ${Math.abs(days)}d ago`
                              : days !== null
                              ? `Expires in ${days}d`
                              : item.warranty_expiry_date}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {item.warranty_expiry_date}
                          </p>
                        </div>
                      </Link>
                    );
                  })
                ) : (
                  <p className="py-6 text-center text-xs text-slate-400">
                    No expired or upcoming warranty renewals in the next 60 days.
                  </p>
                )}
              </div>
            </div>

            {/* Recent Maintenance Activity */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                    <Wrench className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Recent Maintenance Activity
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Latest hardware diagnostics, repairs, and scheduled checks
                    </p>
                  </div>
                </div>
                <Link
                  href="/maintenance"
                  className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  View All →
                </Link>
              </div>

              <div className="relative space-y-2.5">
                {stats?.recent_maintenance?.length ? (
                  stats.recent_maintenance.map((rec, idx) => {
                    const { month, day } = formatDatePill(rec.maintenance_date);
                    const dotColor =
                      rec.status === "Completed"
                        ? "bg-emerald-500"
                        : rec.status === "In Progress"
                        ? "bg-amber-500"
                        : "bg-blue-500";
                    const isLast = idx === stats.recent_maintenance.length - 1;

                    return (
                      <div key={rec.id} className="relative flex items-stretch gap-3">
                        <div className="relative flex w-4 shrink-0 justify-center">
                          {!isLast && (
                            <span className="absolute bottom-[-14px] top-5 w-px bg-slate-200 dark:bg-slate-800" />
                          )}
                          <span
                            className={`mt-4 h-2.5 w-2.5 rounded-full ring-4 ring-white dark:ring-slate-900 ${dotColor}`}
                          />
                        </div>

                        <Link
                          href={`/systems/${rec.system}`}
                          className="flex flex-1 items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-xs transition-colors hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="flex w-10 shrink-0 flex-col items-center rounded-md border border-slate-200 bg-white py-1 text-center dark:border-slate-700 dark:bg-slate-900">
                              <span className="text-[9px] font-semibold uppercase text-slate-400">
                                {month}
                              </span>
                              <span className="tabular-nums text-xs font-bold text-slate-800 dark:text-slate-100">
                                {day}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                                {rec.system_summary?.system_id} —{" "}
                                {rec.maintenance_type}
                              </p>
                              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                {rec.system_summary?.computer_name}
                                {rec.performed_by ? ` · ${rec.performed_by}` : ""}
                              </p>
                            </div>
                          </div>
                          <StatusBadge status={rec.status} />
                        </Link>
                      </div>
                    );
                  })
                ) : (
                  <p className="py-6 text-center text-xs text-slate-400">
                    No maintenance logs recorded yet.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Registered Computers Table */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  Registered Computer Systems
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Live asset directory with instant search, status/department
                  filtering, sorting, and CRUD actions
                </p>
              </div>
              <Link
                href="/inventory"
                className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Open Full Inventory View →
              </Link>
            </div>
            <SystemsTable onDataChanged={loadDashboard} />
          </div>
        </div>
      )}
    </AppShell>
  );
}
