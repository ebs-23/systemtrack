"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, Plus, RotateCcw, Search, X } from "lucide-react";
import AppShell from "@/components/AppShell";
import ConfirmDialog from "@/components/ConfirmDialog";
import LoadingSpinner from "@/components/LoadingSpinner";
import StatusBadge from "@/components/StatusBadge";
import { useToast } from "@/components/ToastProvider";
import { assignmentsApi, employeesApi, systemsApi } from "@/services/api";

export default function AssignmentsPage() {
  const toast = useToast();
  const [assignments, setAssignments] = useState([]);
  const [systems, setSystems] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    system: "",
    employee: "",
    assigned_date: "",
    office_location: "",
    remarks: "",
  });

  const openAssignModal = () => {
    setForm({
      system: "",
      employee: "",
      assigned_date: new Date().toISOString().slice(0, 10),
      office_location: "",
      remarks: "",
    });
    setModalOpen(true);
  };

  const [returnTarget, setReturnTarget] = useState(null);
  const [returning, setReturning] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [assignRes, sysRes, empRes] = await Promise.all([
        assignmentsApi.list({
          search,
          is_active: activeFilter,
          page_size: 100,
        }),
        systemsApi.list({ page_size: 100 }),
        employeesApi.list({ page_size: 100 }),
      ]);
      setAssignments(assignRes?.results || []);
      setSystems(sysRes?.results || []);
      setEmployees(empRes?.results || []);
    } catch (err) {
      toast.error("Failed to load assignments", err.message);
    } finally {
      setLoading(false);
    }
  }, [search, activeFilter, toast]);

  useEffect(() => {
    const t = setTimeout(loadAll, 200);
    return () => clearTimeout(t);
  }, [loadAll]);

  const handleAssign = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await assignmentsApi.create({
        system: Number(form.system),
        employee: Number(form.employee),
        assigned_date: form.assigned_date || null,
        office_location: form.office_location.trim(),
        remarks: form.remarks.trim(),
        is_active: true,
      });
      toast.success(
        "System assigned",
        "Computer allocation updated in PostgreSQL."
      );
      setModalOpen(false);
      setForm({
        system: "",
        employee: "",
        assigned_date: new Date().toISOString().slice(0, 10),
        office_location: "",
        remarks: "",
      });
      await loadAll();
    } catch (err) {
      toast.error("Assignment failed", err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReturnConfirm = async () => {
    if (!returnTarget) return;
    setReturning(true);
    try {
      await assignmentsApi.returnAsset(returnTarget.id);
      toast.success(
        "Asset returned",
        `${returnTarget.system_summary?.system_id} is now Available.`
      );
      setReturnTarget(null);
      await loadAll();
    } catch (err) {
      toast.error("Return failed", err.message);
    } finally {
      setReturning(false);
    }
  };

  return (
    <AppShell
      title="Assignment Management"
      subtitle="Allocate computers to employees, track locations, and process asset returns"
      actions={
        <button
          type="button"
          onClick={openAssignModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Assign Computer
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
              placeholder="Search by system ID, computer name, employee, or location..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-10 pr-3.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <select
            value={activeFilter}
            onChange={(e) => setActiveFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="">All Assignments</option>
            <option value="true">Active Only</option>
            <option value="false">Returned / Historical</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <LoadingSpinner label="Loading assignment history..." />
          ) : assignments.length === 0 ? (
            <div className="py-12 text-center">
              <ArrowLeftRight className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-slate-700">
                No assignment records found
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[840px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                  <th className="px-4 py-3">System</th>
                  <th className="px-4 py-3">Assigned Employee</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Office Location</th>
                  <th className="px-4 py-3">Assigned Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {assignments.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/systems/${row.system}`}
                        className="font-mono text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
                      >
                        {row.system_summary?.system_id}
                      </Link>
                      <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                        {row.system_summary?.computer_name}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      {row.employee_summary ? (
                        <div>
                          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {row.employee_summary.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {row.employee_summary.employee_id}
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 dark:text-slate-300">
                      {row.employee_summary?.department || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 dark:text-slate-300">
                      {row.office_location || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                      {row.assigned_date || "—"}
                      {row.returned_date && (
                        <span className="block text-[11px] text-slate-400">
                          Returned {row.returned_date}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        status={row.is_active ? "Active" : "Returned"}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {row.is_active && row.employee_summary && (
                        <button
                          type="button"
                          onClick={() => setReturnTarget(row)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Return Asset
                        </button>
                      )}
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
                Assign Computer to Employee
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAssign} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Select Computer System *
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

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Select Employee *
                </label>
                <select
                  required
                  value={form.employee}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, employee: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="">-- Choose employee --</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.employee_id}) — {emp.department}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Assigned Date
                  </label>
                  <input
                    type="date"
                    value={form.assigned_date}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, assigned_date: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Office Location
                  </label>
                  <input
                    type="text"
                    value={form.office_location}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, office_location: e.target.value }))
                    }
                    placeholder="HQ - Floor 2"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Remarks
                </label>
                <textarea
                  rows={2}
                  value={form.remarks}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, remarks: e.target.value }))
                  }
                  placeholder="Allocation remarks or issued peripherals..."
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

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
                  {saving ? "Assigning..." : "Confirm Assignment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(returnTarget)}
        variant="primary"
        title="Mark Asset as Returned"
        description={
          returnTarget
            ? `Mark ${returnTarget.system_summary?.system_id} as returned from ${
                returnTarget.employee_summary?.name || "employee"
              } and set system status back to Available?`
            : ""
        }
        confirmLabel="Return Asset"
        loading={returning}
        onConfirm={handleReturnConfirm}
        onCancel={() => setReturnTarget(null)}
      />
    </AppShell>
  );
}
