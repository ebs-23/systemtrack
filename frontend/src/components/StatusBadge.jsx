"use client";

export default function StatusBadge({ status }) {
  const styles = {
    Assigned: "bg-blue-50 text-blue-700 ring-blue-600/20",
    Available: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    "Under Maintenance": "bg-amber-50 text-amber-800 ring-amber-600/20",
    Completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    "In Progress": "bg-amber-50 text-amber-800 ring-amber-600/20",
    Scheduled: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
    Active: "bg-blue-50 text-blue-700 ring-blue-600/20",
    Returned: "bg-slate-100 text-slate-600 ring-slate-500/20",
  };

  const dotColors = {
    Assigned: "bg-blue-600",
    Available: "bg-emerald-600",
    "Under Maintenance": "bg-amber-500",
    Completed: "bg-emerald-600",
    "In Progress": "bg-amber-500",
    Scheduled: "bg-indigo-600",
    Active: "bg-blue-600",
    Returned: "bg-slate-400",
  };

  const badgeClass =
    styles[status] || "bg-slate-100 text-slate-700 ring-slate-500/20";
  const dotClass = dotColors[status] || "bg-slate-500";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {status}
    </span>
  );
}
