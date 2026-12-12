"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, RefreshCw, ShieldAlert } from "lucide-react";
import AppShell from "@/components/AppShell";
import FleetStatusDonut from "@/components/FleetStatusDonut";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useToast } from "@/components/ToastProvider";
import { reportsApi, systemsApi } from "@/services/api";

export default function ReportsPage() {
  const toast = useToast();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const data = await reportsApi.getAnalytics();
      setAnalytics(data);
    } catch (err) {
      toast.error("Failed to load analytics", err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    let active = true;
    reportsApi
      .getAnalytics()
      .then((data) => {
        if (active) setAnalytics(data);
      })
      .catch((err) => {
        if (active) toast.error("Failed to load analytics", err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [toast]);

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await systemsApi.list({ page_size: 100 });
      const rows = res?.results || [];
      const headers = [
        "System ID",
        "Asset Number",
        "Computer Name",
        "Manufacturer",
        "Model",
        "Serial Number",
        "Processor",
        "RAM",
        "Storage",
        "OS",
        "OS Version",
        "Status",
        "Assigned Employee",
        "Department",
        "Office Location",
        "Purchase Date",
        "Warranty Expiry",
        "Last Maintenance",
      ];
      const csvRows = [
        headers.join(","),
        ...rows.map((r) =>
          [
            r.system_id,
            r.asset_number,
            r.computer_name,
            r.manufacturer,
            r.model,
            r.serial_number,
            r.processor,
            r.ram,
            r.storage_capacity,
            r.operating_system,
            r.operating_system_version,
            r.status,
            r.assigned_employee_name || "",
            r.department || "",
            r.office_location || "",
            r.purchase_date || "",
            r.warranty_expiry_date || "",
            r.last_maintenance_date || "",
          ]
            .map((val) => `"${String(val).replace(/"/g, '""')}"`)
            .join(",")
        ),
      ];

      const blob = new Blob([csvRows.join("\n")], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `computer-inventory-${new Date().toISOString().slice(0, 10)}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success("CSV exported", `Exported ${rows.length} computer records.`);
    } catch (err) {
      toast.error("Export failed", err.message);
    } finally {
      setExporting(false);
    }
  };

  const wActive = analytics?.warranty_summary?.active ?? 0;
  const wSoon = analytics?.warranty_summary?.expiring_soon ?? 0;
  const wExpired = analytics?.warranty_summary?.expired ?? 0;
  const wUnspec = analytics?.warranty_summary?.unspecified ?? 0;
  const wTotal = wActive + wSoon + wExpired + wUnspec;

  const maxManufacturer = Math.max(
    1,
    ...(analytics?.manufacturer_breakdown || []).map((i) => i.count)
  );
  const maxDept = Math.max(
    1,
    ...(analytics?.department_allocation || []).map((i) => i.count)
  );

  return (
    <AppShell
      title="Reports & Analytics"
      subtitle="Live fleet composition, warranty health, and maintenance cost insights"
      actions={
        <>
          <button
            type="button"
            onClick={loadAnalytics}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting ? "Exporting..." : "Export Inventory CSV"}
          </button>
        </>
      }
    >
      {loading ? (
        <LoadingSpinner label="Generating live PostgreSQL analytics..." />
      ) : (
        <div className="space-y-6">
          {/* Warranty Health */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Warranty Distribution
                </h2>
              </div>
              <FleetStatusDonut
                total={wTotal}
                centerLabel="Assets"
                segments={[
                  { label: "Active (>60d)", value: wActive, color: "#10b981" },
                  { label: "Expiring Soon", value: wSoon, color: "#f59e0b" },
                  { label: "Expired", value: wExpired, color: "#ef4444" },
                  { label: "Unspecified", value: wUnspec, color: "#94a3b8" },
                ]}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-2 sm:grid-cols-4">
              <div className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/40">
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  Active (&gt;60 days)
                </p>
                <p className="tabular-nums mt-2 text-3xl font-bold text-emerald-900 dark:text-emerald-100">
                  {wActive}
                </p>
              </div>
              <div className="flex flex-col justify-between rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-800/60 dark:bg-amber-950/40">
                <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
                  Expiring Soon (≤60 days)
                </p>
                <p className="tabular-nums mt-2 text-3xl font-bold text-amber-900 dark:text-amber-100">
                  {wSoon}
                </p>
              </div>
              <div className="flex flex-col justify-between rounded-xl border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-800/60 dark:bg-rose-950/40">
                <p className="text-xs font-medium text-rose-700 dark:text-rose-300">
                  Expired
                </p>
                <p className="tabular-nums mt-2 text-3xl font-bold text-rose-900 dark:text-rose-100">
                  {wExpired}
                </p>
              </div>
              <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Not Specified
                </p>
                <p className="tabular-nums mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">
                  {wUnspec}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Manufacturer Breakdown */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Hardware by Manufacturer
              </h3>
              <div className="mt-4 space-y-3 text-xs">
                {analytics?.manufacturer_breakdown?.length ? (
                  analytics.manufacturer_breakdown.map((item) => {
                    const pct = Math.round((item.count / maxManufacturer) * 100);
                    return (
                      <div key={item.manufacturer}>
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            {item.manufacturer}
                          </span>
                          <span className="tabular-nums font-bold text-slate-900 dark:text-slate-100">
                            {item.count}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-blue-600 dark:bg-blue-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-slate-400">No manufacturer data yet.</p>
                )}
              </div>
            </div>

            {/* Department Allocation */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Department Allocation
              </h3>
              <div className="mt-4 space-y-3 text-xs">
                {analytics?.department_allocation?.length ? (
                  analytics.department_allocation.map((item) => {
                    const pct = Math.round((item.count / maxDept) * 100);
                    return (
                      <div key={item.department}>
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            {item.department}
                          </span>
                          <span className="tabular-nums font-bold text-slate-900 dark:text-slate-100">
                            {item.count}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-slate-400">
                    No active department allocations yet.
                  </p>
                )}
              </div>
            </div>

            {/* Maintenance Spend */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Maintenance Cost Breakdown
              </h3>
              <p className="tabular-nums mt-1 text-3xl font-bold text-slate-900 dark:text-slate-100">
                $
                {(analytics?.maintenance_summary?.total_cost ?? 0).toFixed(2)}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Across {analytics?.maintenance_summary?.total_records ?? 0}{" "}
                recorded service events
              </p>
              <div className="mt-4 space-y-2 text-xs">
                {analytics?.maintenance_summary?.by_type?.length ? (
                  analytics.maintenance_summary.by_type.map((item) => (
                    <div
                      key={item.maintenance_type}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-slate-800/70"
                    >
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {item.maintenance_type}{" "}
                        <span className="text-slate-400">({item.count})</span>
                      </span>
                      <span className="tabular-nums font-bold text-slate-900 dark:text-slate-100">
                        ${item.total_cost.toFixed(2)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-400">No maintenance logs yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
