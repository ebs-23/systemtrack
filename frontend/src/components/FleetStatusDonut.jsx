"use client";

export default function FleetStatusDonut({
  segments = [],
  total = 0,
  centerLabel = "Total",
}) {
  const radius = 44;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;

  const computed = segments.reduce(
    (acc, seg) => {
      const ratio = total > 0 ? seg.value / total : 0;
      const dash = ratio * circumference;
      const offset = acc.offset;
      acc.items.push({ ...seg, ratio, dash, offset });
      acc.offset += dash;
      return acc;
    },
    { offset: 0, items: [] }
  ).items;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
        <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-100 dark:text-slate-800"
          />
          {total > 0 &&
            computed.map((seg) =>
              seg.dash > 0 ? (
                <circle
                  key={seg.label}
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${seg.dash} ${circumference - seg.dash}`}
                  strokeDashoffset={-seg.offset}
                  strokeLinecap="butt"
                />
              ) : null
            )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
            {total}
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {centerLabel}
          </span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-2.5">
        {computed.map((seg) => {
          const pct = total > 0 ? Math.round(seg.ratio * 100) : 0;
          return (
            <div
              key={seg.label}
              className="flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {seg.label}
                </span>
              </div>
              <div className="tabular-nums flex items-center gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {seg.value}
                </span>
                <span className="w-9 text-right text-[11px] text-slate-400">
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
