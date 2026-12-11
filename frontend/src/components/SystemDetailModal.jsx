"use client";

import Link from "next/link";
import { Calendar, Cpu, Edit3, MapPin, User, Wrench, X } from "lucide-react";
import StatusBadge from "./StatusBadge";

export default function SystemDetailModal({ system, onClose }) {
  if (!system) return null;

  const emp = system.assigned_employee;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {system.system_id}
              </span>
              <StatusBadge status={system.status} />
            </div>
            <h3 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-slate-100">
              {system.computer_name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6 text-sm">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Cpu className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              Hardware & OS Specifications
            </div>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Asset Number</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">{system.asset_number}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Serial Number</dt>
                <dd className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                  {system.serial_number}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Manufacturer / Model</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">
                  {system.manufacturer} {system.model}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Processor</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">{system.processor}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">RAM</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">{system.ram}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Storage</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">
                  {system.storage_capacity}
                </dd>
              </div>
              <div className="col-span-2 sm:col-span-3">
                <dt className="text-xs text-slate-500 dark:text-slate-400">Operating System</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">
                  {system.operating_system} {system.operating_system_version}
                </dd>
              </div>
            </dl>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <User className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                Assigned Employee
              </div>
              {emp ? (
                <div className="space-y-1">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{emp.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {emp.employee_id} · {emp.designation}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{emp.department}</p>
                  <p className="text-xs text-blue-600 dark:text-blue-400">{emp.email}</p>
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Not assigned to an employee
                </p>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Assignment & Location
              </div>
              <div className="space-y-1.5 text-xs">
                <p>
                  <span className="text-slate-500 dark:text-slate-400">Office Location:</span>{" "}
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {system.office_location || "—"}
                  </span>
                </p>
                <p>
                  <span className="text-slate-500 dark:text-slate-400">Assigned Date:</span>{" "}
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {system.assigned_date || "—"}
                  </span>
                </p>
                <p>
                  <span className="text-slate-500 dark:text-slate-400">Remarks:</span>{" "}
                  <span className="text-slate-700 dark:text-slate-300">{system.remarks || "—"}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Wrench className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Warranty & Maintenance Dates
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Purchase Date</span>
                <p className="mt-0.5 flex items-center gap-1 font-medium text-slate-900 dark:text-slate-100">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {system.purchase_date || "—"}
                </p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Warranty Expiry</span>
                <p className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {system.warranty_expiry_date || "—"}
                </p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Last Maintenance</span>
                <p className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {system.last_maintenance_date || "—"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/80">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Close
          </button>
          <Link
            href={`/systems/${system.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Edit3 className="h-4 w-4" />
            Full Details & Edit
          </Link>
        </div>
      </div>
    </div>
  );
}
