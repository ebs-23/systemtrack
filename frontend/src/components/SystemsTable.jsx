"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Laptop,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { employeesApi, systemsApi } from "@/services/api";
import ConfirmDialog from "./ConfirmDialog";
import LoadingSpinner from "./LoadingSpinner";
import StatusBadge from "./StatusBadge";
import SystemDetailModal from "./SystemDetailModal";
import { useToast } from "./ToastProvider";

const STATUS_TABS = [
  { label: "All", value: "" },
  { label: "Assigned", value: "Assigned" },
  { label: "Available", value: "Available" },
  { label: "Maintenance", value: "Under Maintenance" },
];

function SortHeader({ label, field, ordering, onSort }) {
  const isAsc = ordering === field;
  const isDesc = ordering === `-${field}`;
  const active = isAsc || isDesc;
  const Icon = isAsc ? ArrowUp : isDesc ? ArrowDown : ArrowUpDown;

  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      className={`inline-flex items-center gap-1 font-semibold uppercase tracking-wider transition-colors hover:text-slate-900 dark:hover:text-slate-100 ${
        active
          ? "text-blue-600 dark:text-blue-400"
          : "text-slate-500 dark:text-slate-400"
      }`}
    >
      {label}
      <Icon className="h-3 w-3" />
    </button>
  );
}

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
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
  }, [
    debouncedSearch,
    departmentFilter,
    statusFilter,
    ordering,
    page,
    pageSize,
    toast,
  ]);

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
  }, [
    debouncedSearch,
    departmentFilter,
    statusFilter,
    ordering,
    page,
    pageSize,
    toast,
  ]);

  const handleSort = (field) => {
    setPage(1);
    setOrdering((prev) => (prev === field ? `-${field}` : field));
  };

  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setDepartmentFilter("");
    setStatusFilter("");
    setOrdering("-created_at");
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    search || departmentFilter || statusFilter || ordering !== "-created_at"
  );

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
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
      {/* Toolbar */}
      <div className="space-y-3 border-b border-slate-200/80 p-4 dark:border-slate-800 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Quick Status Tabs */}
          <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-xs font-medium dark:border-slate-800 dark:bg-slate-800/80">
            {STATUS_TABS.map((tab) => {
              const selected = statusFilter === tab.value;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => {
                    setStatusFilter(tab.value);
                    setPage(1);
                  }}
                  className={`rounded-lg px-3 py-1.5 transition-all ${
                    selected
                      ? "bg-white font-semibold text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
            <Link
              href="/systems/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Add System
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search System ID, name, asset #, serial, employee..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50/70 py-2 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800 dark:focus:ring-blue-900/40"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by department"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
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
              value={ordering}
              onChange={(e) => {
                setOrdering(e.target.value);
                setPage(1);
              }}
              aria-label="Sort systems"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="-created_at">Sort: Newest First</option>
              <option value="created_at">Sort: Oldest First</option>
              <option value="system_id">Sort: System ID (A–Z)</option>
              <option value="computer_name">Sort: Computer Name (A–Z)</option>
              <option value="asset_number">Sort: Asset Number (A–Z)</option>
              <option value="status">Sort: Status</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {loading ? (
          <LoadingSpinner label="Loading computer inventory..." />
        ) : systems.length === 0 ? (
          <div className="py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
              <Laptop className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
              No registered computer systems match your query
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Adjust your search or filters, or register a new computer asset.
            </p>
            <div className="mt-4 flex items-center justify-center gap-2">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Clear Filters
                </button>
              )}
              <Link
                href="/systems/new"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                Register Computer
              </Link>
            </div>
          </div>
        ) : (
          <table className="w-full min-w-[1040px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] dark:border-slate-800 dark:bg-slate-800/50">
                <th className="px-4 py-3.5">
                  <SortHeader
                    label="System ID"
                    field="system_id"
                    ordering={ordering}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-4 py-3.5">
                  <SortHeader
                    label="Computer Name"
                    field="computer_name"
                    ordering={ordering}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-4 py-3.5">
                  <SortHeader
                    label="Asset Number"
                    field="asset_number"
                    ordering={ordering}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-4 py-3.5">
                  <SortHeader
                    label="Serial Number"
                    field="serial_number"
                    ordering={ordering}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-4 py-3.5 font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Processor
                </th>
                <th className="px-4 py-3.5 font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  RAM
                </th>
                <th className="px-4 py-3.5">
                  <SortHeader
                    label="Assigned Employee"
                    field="assigned_employee_sort"
                    ordering={ordering}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-4 py-3.5">
                  <SortHeader
                    label="Department"
                    field="department_sort"
                    ordering={ordering}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-4 py-3.5">
                  <SortHeader
                    label="Status"
                    field="status"
                    ordering={ordering}
                    onSort={handleSort}
                  />
                </th>
                <th className="px-4 py-3.5 text-right font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {systems.map((sys) => (
                <tr
                  key={sys.id}
                  className="group transition-colors hover:bg-blue-50/30 dark:hover:bg-slate-800/40"
                >
                  <td className="px-4 py-3.5">
                    <Link
                      href={`/systems/${sys.id}`}
                      className="inline-flex rounded-lg bg-slate-100 px-2 py-1 font-mono text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100 dark:bg-slate-800 dark:text-blue-400 dark:hover:bg-slate-700"
                    >
                      {sys.system_id}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">
                    <Link
                      href={`/systems/${sys.id}`}
                      className="font-semibold text-slate-900 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400"
                    >
                      {sys.computer_name}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {sys.manufacturer} {sys.model} ·{" "}
                      <span className="text-slate-400 dark:text-slate-500">
                        {sys.operating_system}
                      </span>
                    </p>
                  </td>
                  <td className="tabular-nums px-4 py-3.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {sys.asset_number}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-400">
                    {sys.serial_number}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-700 dark:text-slate-300">
                    {sys.processor}
                  </td>
                  <td className="tabular-nums px-4 py-3.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {sys.ram}
                  </td>
                  <td className="px-4 py-3.5">
                    {sys.assigned_employee ? (
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-200/70 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-800">
                          {getInitials(sys.assigned_employee.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {sys.assigned_employee.name}
                          </p>
                          <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {sys.assigned_employee.employee_id}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs italic text-slate-400">
                        Unassigned
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-700 dark:text-slate-300">
                    {sys.department ? (
                      <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {sys.department}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={sys.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setSelectedSystem(sys)}
                        title="Quick View Details"
                        className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <Link
                        href={`/systems/${sys.id}?edit=1`}
                        title="Edit System"
                        className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                      >
                        <Edit3 className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(sys)}
                        title="Delete System"
                        className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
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
      <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/40 px-4 py-3.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 sm:flex-row sm:px-5">
        <div className="flex items-center gap-3">
          <span className="tabular-nums">
            Showing{" "}
            <strong className="text-slate-900 dark:text-slate-100">
              {totalCount === 0 ? 0 : (page - 1) * pageSize + 1}
            </strong>{" "}
            to{" "}
            <strong className="text-slate-900 dark:text-slate-100">
              {Math.min(page * pageSize, totalCount)}
            </strong>{" "}
            of{" "}
            <strong className="text-slate-900 dark:text-slate-100">
              {totalCount}
            </strong>{" "}
            systems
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
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <span className="tabular-nums px-2 font-medium text-slate-700 dark:text-slate-300">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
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
