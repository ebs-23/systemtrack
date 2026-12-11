"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { employeesApi, systemsApi } from "@/services/api";
import ConfirmDialog from "./ConfirmDialog";
import LoadingSpinner from "./LoadingSpinner";
import StatusBadge from "./StatusBadge";
import SystemDetailModal from "./SystemDetailModal";
import { useToast } from "./ToastProvider";

function SortHeader({ label, field, ordering, onSort }) {
  const active = ordering === field || ordering === `-${field}`;
  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      className={`inline-flex items-center gap-1 font-semibold uppercase tracking-wider hover:text-slate-900 dark:hover:text-slate-100 ${
        active ? "text-blue-600 dark:text-blue-400" : "text-slate-500 dark:text-slate-400"
      }`}
    >
      {label}
      <ArrowUpDown className="h-3 w-3" />
    </button>
  );
}

export default function SystemsTable({ onDataChanged }) {
  const toast = useToast();

  const [systems, setSystems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [ordering, setOrdering] = useState("-created_at");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedSystem, setSelectedSystem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    employeesApi
      .departments()
      .then((list) => {
        if (active) setDepartments(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (active) setDepartments([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchSystems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await systemsApi.list({
        search: debouncedSearch,
        department: departmentFilter,
        status: statusFilter,
        ordering,
        page,
        page_size: pageSize,
      });
      setSystems(data?.results || []);
      setTotalCount(data?.count || 0);
    } catch (err) {
      toast.error("Failed to load systems", err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, departmentFilter, statusFilter, ordering, page, pageSize, toast]);

  useEffect(() => {
    let active = true;
    systemsApi
      .list({
        search: debouncedSearch,
        department: departmentFilter,
        status: statusFilter,
        ordering,
        page,
        page_size: pageSize,
      })
      .then((data) => {
        if (!active) return;
        setSystems(data?.results || []);
        setTotalCount(data?.count || 0);
      })
      .catch((err) => {
        if (active) toast.error("Failed to load systems", err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [debouncedSearch, departmentFilter, statusFilter, ordering, page, pageSize, toast]);

  const handleSort = (field) => {
    setPage(1);
    setOrdering((prev) => (prev === field ? `-${field}` : field));
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await systemsApi.remove(deleteTarget.id);
      toast.success(
        "System deleted",
        `${deleteTarget.system_id} (${deleteTarget.computer_name}) was removed.`
      );
      setDeleteTarget(null);
      await fetchSystems();
      if (onDataChanged) onDataChanged();
    } catch (err) {
      toast.error("Delete failed", err.message);
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4 dark:border-slate-800 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by System ID, name, asset #, serial, employee..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800 dark:focus:ring-blue-900/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by department"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
            <option value="__unassigned__">Unassigned</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="">All Statuses</option>
            <option value="Assigned">Assigned</option>
            <option value="Available">Available</option>
            <option value="Under Maintenance">Under Maintenance</option>
          </select>

          <select
            value={ordering}
            onChange={(e) => {
              setOrdering(e.target.value);
              setPage(1);
            }}
            aria-label="Sort systems"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="-created_at">Newest First</option>
            <option value="created_at">Oldest First</option>
            <option value="system_id">System ID (A-Z)</option>
            <option value="computer_name">Computer Name (A-Z)</option>
            <option value="asset_number">Asset Number (A-Z)</option>
            <option value="status">Status</option>
          </select>

          <Link
            href="/systems/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Add System
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {loading ? (
          <LoadingSpinner label="Loading computer inventory..." />
        ) : systems.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-semibold text-slate-700">
              No registered computer systems found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Adjust your search/filters or register a new computer system.
            </p>
            <Link
              href="/systems/new"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Register Computer
            </Link>
          </div>
        ) : (
          <table className="w-full min-w-[1020px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] dark:border-slate-800 dark:bg-slate-800/60">
                <th className="px-4 py-3">
                  <SortHeader
                    label="System ID"
                    field="system_id"
                    ordering={ordering}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-4 py-3">
                  <SortHeader
                    label="Computer Name"
                    field="computer_name"
                    ordering={ordering}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-4 py-3">
                  <SortHeader
                    label="Asset Number"
                    field="asset_number"
                    ordering={ordering}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-4 py-3">
                  <SortHeader
                    label="Serial Number"
                    field="serial_number"
                    ordering={ordering}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-4 py-3 font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Processor
                </th>
                <th className="px-4 py-3 font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  RAM
                </th>
                <th className="px-4 py-3">
                  <SortHeader
                    label="Assigned Employee"
                    field="assigned_employee_sort"
                    ordering={ordering}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-4 py-3">
                  <SortHeader
                    label="Department"
                    field="department_sort"
                    ordering={ordering}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-4 py-3">
                  <SortHeader
                    label="Status"
                    field="status"
                    ordering={ordering}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-4 py-3 text-right font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {systems.map((sys) => (
                <tr
                  key={sys.id}
                  className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                    <Link
                      href={`/systems/${sys.id}`}
                      className="hover:underline"
                    >
                      {sys.system_id}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {sys.computer_name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {sys.manufacturer} {sys.model}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-700 dark:text-slate-300">
                    {sys.asset_number}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-400">
                    {sys.serial_number}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-700 dark:text-slate-300">
                    {sys.processor}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                    {sys.ram}
                  </td>
                  <td className="px-4 py-3.5">
                    {sys.assigned_employee ? (
                      <div>
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {sys.assigned_employee.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {sys.assigned_employee.employee_id}
                        </p>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Unassigned</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-700 dark:text-slate-300">
                    {sys.department || "—"}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={sys.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedSystem(sys)}
                        title="Quick View Details"
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <Link
                        href={`/systems/${sys.id}?edit=1`}
                        title="Edit System"
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                      >
                        <Edit3 className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(sys)}
                        title="Delete System"
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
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

      {/* Pagination Footer */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3.5 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:px-5">
        <div className="flex items-center gap-3">
          <span>
            Showing{" "}
            <strong className="text-slate-900 dark:text-slate-100">
              {totalCount === 0 ? 0 : (page - 1) * pageSize + 1}
            </strong>{" "}
            to{" "}
            <strong className="text-slate-900 dark:text-slate-100">
              {Math.min(page * pageSize, totalCount)}
            </strong>{" "}
            of <strong className="text-slate-900 dark:text-slate-100">{totalCount}</strong> systems
          </span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            aria-label="Rows per page"
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value={5}>5 / page</option>
            <option value={10}>10 / page</option>
            <option value={25}>25 / page</option>
            <option value={50}>50 / page</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <span className="px-2 font-medium text-slate-700 dark:text-slate-300">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <SystemDetailModal
        system={selectedSystem}
        onClose={() => setSelectedSystem(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Computer System"
        description={
          deleteTarget
            ? `Permanently delete ${deleteTarget.system_id} (${deleteTarget.computer_name}, Asset ${deleteTarget.asset_number}) and its linked assignment and maintenance logs?`
            : ""
        }
        confirmLabel="Delete System"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
