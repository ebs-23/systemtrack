"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function StatCard({
  title,
  value,
  subtitle,
  badge,
  icon: Icon,
  accent = "slate",
  href,
  progress,
}) {
  const accents = {
    blue: {
      icon: "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400",
      badge: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
      bar: "bg-blue-600 dark:bg-blue-500",
    },
    indigo: {
      icon: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
      badge: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
      bar: "bg-indigo-600 dark:bg-indigo-500",
    },
    emerald: {
      icon: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
      badge: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
      bar: "bg-emerald-600 dark:bg-emerald-500",
    },
    amber: {
      icon: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
      badge: "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
      bar: "bg-amber-500 dark:bg-amber-400",
    },
    slate: {
      icon: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
      badge: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
      bar: "bg-slate-700 dark:bg-slate-400",
    },
  };

  const theme = accents[accent] || accents.slate;

  const content = (
    <div className="group flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {Icon && (
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${theme.icon}`}
            >
              <Icon className="h-4 w-4" />
            </div>
          )}
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {title}
            </p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="tabular-nums text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {value}
              </span>
              {badge && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-medium ${theme.badge}`}
                >
                  {badge}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {typeof progress === "number" && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-300 ${theme.bar}`}
            style={{ width: `${Math.max(4, Math.min(100, progress))}%` }}
          />
        </div>
      )}

      {subtitle && (
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
          <span className="truncate">{subtitle}</span>
          {href && (
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-600 dark:group-hover:text-slate-200" />
          )}
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block focus:outline-none">
        {content}
      </Link>
    );
  }
  return content;
}
