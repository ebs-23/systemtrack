"use client";

export default function StatusBadge({ status }) {
  const styles = {
    Assigned:
      "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-400/30",
    Available:
      "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-400/30",
    "Under Maintenance":
      "bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-400/30",
    Completed:
      "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-400/30",
    "In Progress":
      "bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-400/30",
    Scheduled:
      "bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-400/30",
    Active:
      "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-400/30",
    Returned:
      "bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-500/30",
  };

  const dotColors = {
    Assigned: "bg-blue-600 dark:bg-blue-400",
    Available: "bg-emerald-600 dark:bg-emerald-400",
    "Under Maintenance": "bg-amber-500 dark:bg-amber-400",
    Completed: "bg-emerald-600 dark:bg-emerald-400",
    "In Progress": "bg-amber-500 dark:bg-amber-400",
    Scheduled: "bg-indigo-600 dark:bg-indigo-400",
    Active: "bg-blue-600 dark:bg-blue-400",
    Returned: "bg-slate-400",
  };

  const badgeClass =
    styles[status] ||
    "bg-slate-100 text-slate-700 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600/30";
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
