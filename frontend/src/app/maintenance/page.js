"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search, Trash2, Wrench, X } from "lucide-react";
import AppShell from "@/components/AppShell";
import ConfirmDialog from "@/components/ConfirmDialog";
import LoadingSpinner from "@/components/LoadingSpinner";
import StatusBadge from "@/components/StatusBadge";
import { useToast } from "@/components/ToastProvider";
import { maintenanceApi, systemsApi } from "@/services/api";

export default function MaintenancePage() {
  const toast = useToast();
  const [records, setRecords] = useState([]);
  const [systems, setSystems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    system: "",
    maintenance_type: "Routine Maintenance",
    maintenance_date: "",
    performed_by: "",
    cost: "",
    status: "Completed",
    notes: "",
    update_system_status: true,
  });

  const openLogModal = () => {
    setForm({
      system: "",
      maintenance_type: "Routine Maintenance",
      maintenance_date: new Date().toISOString().slice(0, 10),
      performed_by: "",
      cost: "",
      status: "Completed",
      notes: "",
      update_system_status: true,
    });
    setModalOpen(true);
  };

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, sysRes] = await Promise.all([
        maintenanceApi.list({
          search,
          status: statusFilter,
          page_size: 100,
        }),
        systemsApi.list({ page_size: 100 }),
      ]);
      setRecords(recRes?.results || []);
      setSystems(sysRes?.results || []);
    } catch (err) {
      toast.error("Failed to load maintenance logs", err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, toast]);

  useEffect(() => {
    const t = setTimeout(loadData, 200);
    return () => clearTimeout(t);
  }, [loadData]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await maintenanceApi.create({
        system: Number(form.system),
        maintenance_type: form.maintenance_type.trim(),
        maintenance_date: form.maintenance_date,
        performed_by: form.performed_by.trim(),
        cost: form.cost ? Number(form.cost) : null,
        status: form.status,
        notes: form.notes.trim(),
        update_system_status: form.update_system_status,
      });
      toast.success("Maintenance logged", "Record saved to PostgreSQL.");
      setModalOpen(false);
      setForm({
        system: "",
        maintenance_type: "Routine Maintenance",
        maintenance_date: new Date().toISOString().slice(0, 10),
        performed_by: "",
        cost: "",
        status: "Completed",
        notes: "",
        update_system_status: true,
      });
      await loadData();
    } catch (err) {
      toast.error("Failed to log maintenance", err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = async (rec) => {
    try {
      await maintenanceApi.update(rec.id, {
        status: "Completed",
        update_system_status: true,
      });
      toast.success("Marked completed", "System status synchronized.");
      await loadData();
    } catch (err) {
      toast.error("Update failed", err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await maintenanceApi.remove(deleteTarget.id);
      toast.success("Maintenance record deleted", "Log removed.");
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      toast.error("Delete failed", err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell
      title="Maintenance Management"
      subtitle="Schedule repairs, track service costs, and synchronize system availability"
      actions={
        <button
          type="button"
          onClick={openLogModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Log Maintenance
        </button>
      }
    >
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by system ID, type, technician, or notes..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-10 pr-3.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="">All Statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <LoadingSpinner label="Loading maintenance logs..." />
          ) : records.length === 0 ? (
            <div className="py-12 text-center">
              <Wrench className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-slate-700">
                No maintenance records found
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[840px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                  <th className="px-4 py-3">System</th>
                  <th className="px-4 py-3">Maintenance Type</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Performed By</th>
                  <th className="px-4 py-3">Cost</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {records.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/systems/${rec.system}`}
                        className="font-mono text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
                      >
                        {rec.system_summary?.system_id}
                      </Link>
                      <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                        {rec.system_summary?.computer_name}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {rec.maintenance_type}
                      </p>
                      {rec.notes && (
                        <p className="max-w-xs truncate text-xs text-slate-500 dark:text-slate-400">
                          {rec.notes}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 dark:text-slate-300">
                      {rec.maintenance_date}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 dark:text-slate-300">
                      {rec.performed_by || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {rec.cost ? `$${rec.cost}` : "—"}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={rec.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {rec.status !== "Completed" && (
                          <button
                            type="button"
                            onClick={() => handleComplete(rec)}
                            className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-950/80"
                          >
                            Complete
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(rec)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                          title="Delete record"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Log Maintenance Record
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  System *
                </label>
                <select
                  required
                  value={form.system}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, system: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="">-- Choose system --</option>
                  {systems.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.system_id} · {s.computer_name} ({s.status})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Maintenance Type *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.maintenance_type}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        maintenance_type: e.target.value,
                      }))
                    }
                    placeholder="Hardware Repair / OS Upgrade"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Maintenance Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.maintenance_date}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        maintenance_date: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Status *
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, status: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Performed By
                  </label>
                  <input
                    type="text"
                    value={form.performed_by}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, performed_by: e.target.value }))
                    }
                    placeholder="IT Support"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Cost (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.cost}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, cost: e.target.value }))
                    }
                    placeholder="0.00"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Service Notes
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, notes: e.target.value }))
                  }
                  placeholder="Parts replaced, diagnostics, or firmware updates..."
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={form.update_system_status}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      update_system_status: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 dark:border-slate-600"
                />
                Automatically update system operational status based on
                maintenance status
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Maintenance Record"
        description="Delete this maintenance log permanently?"
        confirmLabel="Delete Record"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppShell>
  );
}
