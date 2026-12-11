"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Laptop,
  PlusCircle,
  RefreshCw,
  UserCheck,
  Wrench,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import LoadingSpinner from "@/components/LoadingSpinner";
import StatCard from "@/components/StatCard";
import SystemsTable from "@/components/SystemsTable";
import { useToast } from "@/components/ToastProvider";
import { dashboardApi } from "@/services/api";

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
        if (active) toast.error("Failed to fetch dashboard statistics", err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [toast]);

  return (
    <AppShell
      title="Dashboard Overview"
      subtitle="Real-time IT asset inventory metrics sourced directly from PostgreSQL"
      actions={
        <>
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <Link
            href="/systems/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Add New Computer
          </Link>
        </>
      }
    >
      {loading && !stats ? (
        <LoadingSpinner label="Calculating live inventory metrics..." />
      ) : (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Number of Systems"
              value={stats?.total_systems ?? 0}
              subtitle={`${stats?.total_employees ?? 0} registered employees`}
              icon={Laptop}
              accent="slate"
            />
            <StatCard
              title="Assigned Systems"
              value={stats?.assigned_systems ?? 0}
              subtitle={`${stats?.active_assignments ?? 0} active employee allocations`}
              icon={UserCheck}
              accent="blue"
            />
            <StatCard
              title="Available Systems"
              value={stats?.available_systems ?? 0}
              subtitle="Ready for immediate deployment"
              icon={CheckCircle2}
              accent="emerald"
            />
            <StatCard
              title="Systems Under Maintenance"
              value={stats?.maintenance_systems ?? 0}
              subtitle={`${stats?.total_maintenance_records ?? 0} maintenance logs`}
              icon={Wrench}
              accent="amber"
            />
          </div>

          {/* Secondary Breakdown Row */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Department Allocation */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Systems by Department
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Active assigned computers per department
              </p>
              <div className="mt-4 space-y-2.5">
                {stats?.departments_breakdown?.length ? (
                  stats.departments_breakdown.map((dept) => {
                    const pct = stats.assigned_systems
                      ? Math.round((dept.count / stats.assigned_systems) * 100)
                      : 0;
                    return (
                      <div key={dept.department}>
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {dept.department}
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {dept.count} ({pct}%)
                          </span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-blue-600 dark:bg-blue-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-slate-400">
                    No active department assignments yet.
                  </p>
                )}
              </div>
            </div>

            {/* OS Distribution */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Operating Systems
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Fleet distribution by OS platform
              </p>
              <div className="mt-4 space-y-2.5">
                {stats?.os_breakdown?.length ? (
                  stats.os_breakdown.map((item) => {
                    const pct = stats.total_systems
                      ? Math.round((item.count / stats.total_systems) * 100)
                      : 0;
                    return (
                      <div key={item.operating_system}>
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {item.operating_system}
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {item.count} ({pct}%)
                          </span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-slate-400">
                    Register systems to view OS distribution.
                  </p>
                )}
              </div>
            </div>

            {/* Warranty Alerts */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Warranty Alerts (Next 60 Days)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {stats?.expired_warranties_count ?? 0} expired warranties
                  </p>
                </div>
                <AlertCircle className="h-5 w-5 text-amber-500" />
              </div>
              <div className="mt-4 space-y-2">
                {stats?.warranty_expiring_soon?.length ? (
                  stats.warranty_expiring_soon.map((item) => (
                    <Link
                      key={item.id}
                      href={`/systems/${item.id}`}
                      className="flex items-center justify-between rounded-xl border border-amber-200/70 bg-amber-50/60 px-3 py-2 text-xs hover:bg-amber-50 dark:border-amber-800/60 dark:bg-amber-950/40 dark:hover:bg-amber-950/70"
                    >
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {item.computer_name}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {item.system_id}
                        </p>
                      </div>
                      <span className="font-semibold text-amber-800 dark:text-amber-300">
                        {item.warranty_expiry_date}
                      </span>
                    </Link>
                  ))
                ) : (
                  <p className="text-xs text-slate-400">
                    No warranties expiring within the next 60 days.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Registered Computers Table */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Registered Computer Systems
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Search, filter by department or status, sort, view, edit, or
                  delete records
                </p>
              </div>
              <Link
                href="/inventory"
                className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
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
