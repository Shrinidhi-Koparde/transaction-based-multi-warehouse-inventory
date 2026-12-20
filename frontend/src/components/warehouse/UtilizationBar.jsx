export function UtilizationBar({ percent = 0 }) {
  const safePct = Math.max(0, Math.min(100, Number(percent) || 0));
  const color =
    safePct >= 85
      ? 'bg-rose-500'
      : safePct >= 65
      ? 'bg-amber-500'
      : 'bg-teal-600';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-slate-500">Capacity Utilization</span>
        <span className="font-semibold text-slate-900 tabular-nums">{safePct.toFixed(1)}%</span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${color}`}
          style={{ width: `${safePct}%` }}
        />
      </div>
    </div>
  );
}
