const FACTOR_META = [
  { key: 'availability', label: 'Availability', weight: '40%', color: 'bg-teal-600' },
  { key: 'distance', label: 'Distance', weight: '25%', color: 'bg-sky-600' },
  { key: 'capacity', label: 'Capacity', weight: '20%', color: 'bg-emerald-600' },
  { key: 'reliability', label: 'Reliability', weight: '15%', color: 'bg-slate-600' },
];

export function ScoreBreakdownBar({ componentScores = {}, contributions = {}, totalScore = 0 }) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-600">Weighted Source Score (Normalized)</span>
        <span className="text-sm font-semibold text-slate-900 tabular-nums">{totalScore} / 100</span>
      </div>

      {/* Stacked contribution bar */}
      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
        {FACTOR_META.map((factor) => {
          const width = Math.max(0, Number(contributions[factor.key]) || 0);
          return (
            <div
              key={factor.key}
              className={`${factor.color} h-full transition-all duration-300`}
              style={{ width: `${width}%` }}
              title={`${factor.label} (${factor.weight}): +${width.toFixed(1)} pts`}
            />
          );
        })}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {FACTOR_META.map((factor) => (
          <div key={factor.key} className="rounded-lg bg-slate-50 border border-slate-100 px-2.5 py-1.5 text-[11px]">
            <div className="flex items-center gap-1.5 text-slate-500">
              <span className={`h-2 w-2 rounded-full ${factor.color}`} />
              <span>{factor.label}</span>
              <span className="text-slate-400">({factor.weight})</span>
            </div>
            <p className="font-semibold text-slate-900 tabular-nums mt-0.5">
              {componentScores[factor.key] ?? 0}
              <span className="text-slate-400 font-normal ml-1">
                → +{contributions[factor.key] ?? 0}
              </span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
