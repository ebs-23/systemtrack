"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Laptop, Search, Users, X } from "lucide-react";
import { employeesApi, systemsApi } from "@/services/api";
import StatusBadge from "./StatusBadge";

export default function CommandSearchModal({ open, onClose }) {
  const [query, setQuery] = useState("");
  const [systems, setSystems] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      Promise.all([
        systemsApi.list({ search: query.trim(), page_size: 5 }),
        employeesApi.list({ search: query.trim(), page_size: 4 }),
      ])
        .then(([sysRes, empRes]) => {
          if (!active) return;
          setSystems(sysRes?.results || []);
          setEmployees(empRes?.results || []);
        })
        .catch(() => {
          if (!active) return;
          setSystems([]);
          setEmployees([]);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [open, query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 px-4 pt-20 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search systems, employees, asset #, or serial number..."
            className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3 text-xs">
          {loading ? (
            <p className="py-6 text-center text-slate-500 dark:text-slate-400">
              Searching PostgreSQL records...
            </p>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Systems ({systems.length})
                </p>
                {systems.length ? (
                  <div className="space-y-1">
                    {systems.map((sys) => (
                      <Link
                        key={sys.id}
                        href={`/systems/${sys.id}`}
                        onClick={onClose}
                        className="flex items-center justify-between rounded-lg px-2.5 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Laptop className="h-4 w-4 shrink-0 text-slate-400" />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                              {sys.computer_name}{" "}
                              <span className="font-mono font-normal text-slate-500">
                                ({sys.system_id})
                              </span>
                            </p>
                            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                              {sys.asset_number} · {sys.serial_number}
                              {sys.assigned_employee_name
                                ? ` · ${sys.assigned_employee_name}`
                                : ""}
                            </p>
                          </div>
                        </div>
                        <StatusBadge status={sys.status} />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="px-2.5 py-2 text-slate-400">
                    No matching computers
                  </p>
                )}
              </div>

              <div>
                <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Employees ({employees.length})
                </p>
                {employees.length ? (
                  <div className="space-y-1">
                    {employees.map((emp) => (
                      <Link
                        key={emp.id}
                        href="/employees"
                        onClick={onClose}
                        className="flex items-center justify-between rounded-lg px-2.5 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Users className="h-4 w-4 shrink-0 text-slate-400" />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                              {emp.name}{" "}
                              <span className="font-mono font-normal text-slate-500">
                                ({emp.employee_id})
                              </span>
                            </p>
                            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                              {emp.department} · {emp.designation}
                            </p>
                          </div>
                        </div>
                        <span className="tabular-nums text-[11px] font-medium text-slate-500">
                          {emp.active_systems_count ?? 0} assets
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="px-2.5 py-2 text-slate-400">
                    No matching employees
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
