"use client";

export default function LoadingSpinner({ label = "Loading...", fullPage = false }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-slate-500 dark:text-slate-400">
      <div className="h-8 w-8 animate-spin rounded-full border-3 border-slate-200 border-t-blue-600 dark:border-slate-700 dark:border-t-blue-500" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );

  if (fullPage) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        {content}
      </div>
    );
  }
  return content;
}
