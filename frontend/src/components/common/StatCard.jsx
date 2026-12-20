const ACCENT_MAP = {
  teal: 'bg-teal-50 text-teal-700',
  navy: 'bg-slate-100 text-[#0B192C]',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-700',
  danger: 'bg-rose-50 text-rose-700',
  info: 'bg-sky-50 text-sky-700',
};

export function StatCard({ label, value, sublabel, icon: Icon, accent = 'teal', highlight = false }) {
  return (
    <div
      className={`bg-white rounded-xl border p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors ${
        highlight ? 'border-rose-200 ring-1 ring-rose-100' : 'border-slate-200/90 hover:border-slate-300'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 truncate">{label}</p>
          <p className="text-2xl font-semibold text-slate-900 tabular-nums mt-1 tracking-tight">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${ACCENT_MAP[accent] || ACCENT_MAP.teal}`}>
            <Icon className="h-4.5 w-4.5" />
          </div>
        )}
      </div>
      {sublabel && <p className="text-[11px] text-slate-500 mt-2 truncate">{sublabel}</p>}
    </div>
  );
}
