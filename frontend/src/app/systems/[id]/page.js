"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Cpu,
  Edit3,
  History,
  MapPin,
  Trash2,
  User,
  Wrench,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import ConfirmDialog from "@/components/ConfirmDialog";
import LoadingSpinner from "@/components/LoadingSpinner";
import StatusBadge from "@/components/StatusBadge";
import SystemForm from "@/components/SystemForm";
import { useToast } from "@/components/ToastProvider";
import { systemsApi } from "@/services/api";

function SystemDetailContent() {
  const { id } = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();

  const [system, setSystem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(searchParams.get("edit") === "1");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    systemsApi
      .get(id)
      .then((data) => {
        if (active) setSystem(data);
      })
      .catch((err) => {
        if (active) toast.error("Could not load system details", err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, toast]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    setFieldErrors({});
    try {
      const updated = await systemsApi.patch(id, payload);
      setSystem(updated);
      setEditMode(false);
      toast.success(
        "System updated",
        `${updated.system_id} (${updated.computer_name}) changes saved.`
      );
    } catch (err) {
      setFieldErrors(err.errors || {});
      toast.error("Update failed", err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await systemsApi.remove(id);
      toast.success("System deleted", `${system.system_id} has been removed.`);
      router.push("/inventory");
    } catch (err) {
      toast.error("Delete failed", err.message);
      setDeleting(false);
    }
  };

  return (
    <AppShell
      title={system ? `${system.system_id} · ${system.computer_name}` : "System Details"}
      subtitle={
        system
          ? `${system.manufacturer} ${system.model} · Asset ${system.asset_number}`
          : "Inspect hardware specifications, assignments, and maintenance history"
      }
      actions={
        <div className="flex items-center gap-2">
          <Link
            href="/inventory"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Inventory
          </Link>
          {system && !editMode && (
            <>
              <button
                type="button"
                onClick={() => setEditMode(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit System
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950/80"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </>
          )}
        </div>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading system details..." />
      ) : !system ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            System record not found.
          </p>
          <Link
            href="/inventory"
            className="mt-4 inline-flex rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Return to Inventory
          </Link>
        </div>
      ) : editMode ? (
        <div className="mx-auto max-w-5xl">
          <SystemForm
            key={system.id}
            initialSystem={system}
            onSubmit={handleUpdate}
            submitting={submitting}
            fieldErrors={fieldErrors}
            submitLabel="Save Changes"
            onCancel={() => {
              setEditMode(false);
              setFieldErrors({});
            }}
          />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Overview Cards */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Hardware Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                    <Cpu className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      Hardware & OS Details
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Registered {new Date(system.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <StatusBadge status={system.status} />
              </div>

              <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">System ID</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {system.system_id}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Asset Number</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                    {system.asset_number}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Serial Number</dt>
                  <dd className="mt-0.5 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {system.serial_number}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Manufacturer</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                    {system.manufacturer}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Model</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                    {system.model}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Processor</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                    {system.processor}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">RAM</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">{system.ram}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Storage Capacity</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                    {system.storage_capacity}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Operating System</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                    {system.operating_system} {system.operating_system_version}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Employee & Assignment Summary */}
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <User className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  Assigned Employee
                </div>
                {system.assigned_employee ? (
                  <div className="space-y-1.5 text-sm">
                    <p className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {system.assigned_employee.name}
                    </p>
                    <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {system.assigned_employee.employee_id}
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      {system.assigned_employee.designation} ·{" "}
                      {system.assigned_employee.department}
                    </p>
                    <p className="text-xs text-blue-600 dark:text-blue-400">
                      {system.assigned_employee.email}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No employee currently assigned.
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Location & Warranty
                </div>
                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Office Location</dt>
                    <dd className="font-medium text-slate-900 dark:text-slate-100">
                      {system.office_location || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Assigned Date</dt>
                    <dd className="font-medium text-slate-900 dark:text-slate-100">
                      {system.assigned_date || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Purchase Date</dt>
                    <dd className="font-medium text-slate-900 dark:text-slate-100">
                      {system.purchase_date || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Warranty Expiry</dt>
                    <dd className="font-medium text-slate-900 dark:text-slate-100">
                      {system.warranty_expiry_date || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Last Maintenance</dt>
                    <dd className="font-medium text-slate-900 dark:text-slate-100">
                      {system.last_maintenance_date || "—"}
                    </dd>
                  </div>
                  {system.remarks && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                      <dt className="text-slate-500 dark:text-slate-400">Remarks</dt>
                      <dd className="mt-0.5 text-slate-700 dark:text-slate-300">{system.remarks}</dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </div>

          {/* Assignment & Maintenance History */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center gap-2">
                <History className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Assignment History
                </h3>
              </div>
              {system.assignment_history?.length ? (
                <div className="space-y-3">
                  {system.assignment_history.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {item.employee
                            ? `${item.employee.name} (${item.employee.department})`
                            : "Unassigned / Storage"}
                        </span>
                        <StatusBadge
                          status={item.is_active ? "Active" : "Returned"}
                        />
                      </div>
                      <p className="mt-1 text-slate-500 dark:text-slate-400">
                        <Calendar className="mr-1 inline h-3 w-3" />
                        Assigned: {item.assigned_date || "—"}
                        {item.returned_date
                          ? ` · Returned: ${item.returned_date}`
                          : ""}
                      </p>
                      {item.office_location && (
                        <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                          Location: {item.office_location}
                        </p>
                      )}
                      {item.remarks && (
                        <p className="mt-0.5 text-slate-500 dark:text-slate-400">{item.remarks}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">No assignment records yet.</p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center gap-2">
                <Wrench className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Maintenance History
                </h3>
              </div>
              {system.maintenance_records?.length ? (
                <div className="space-y-3">
                  {system.maintenance_records.map((rec) => (
                    <div
                      key={rec.id}
                      className="rounded-xl border border-slate-200 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {rec.maintenance_type}
                        </span>
                        <StatusBadge status={rec.status} />
                      </div>
                      <p className="mt-1 text-slate-500 dark:text-slate-400">
                        Date: {rec.maintenance_date}
                        {rec.performed_by ? ` · By ${rec.performed_by}` : ""}
                        {rec.cost ? ` · $${rec.cost}` : ""}
                      </p>
                      {rec.notes && (
                        <p className="mt-1 text-slate-600 dark:text-slate-300">{rec.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  No maintenance logs recorded yet.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Computer System"
        description={
          system
            ? `Permanently delete ${system.system_id} (${system.computer_name}) and all associated records?`
            : ""
        }
        confirmLabel="Delete System"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </AppShell>
  );
}

export default function SystemDetailPage() {
  return (
    <Suspense fallback={<LoadingSpinner fullPage label="Loading system..." />}>
      <SystemDetailContent />
    </Suspense>
  );
}
