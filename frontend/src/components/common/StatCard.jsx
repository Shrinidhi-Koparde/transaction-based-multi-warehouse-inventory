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
      className={`bg-white rounded-2xl border p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-150 ${
        highlight
          ? 'border-rose-200 ring-1 ring-rose-100 hover:shadow-[0_4px_12px_rgba(225,29,72,0.08)]'
          : 'border-slate-200/90 hover:border-slate-300 hover:shadow-[0_4px_12px_rgba(15,23,42,0.06)]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 truncate">{label}</p>
          <p className="text-2xl font-semibold text-slate-900 tabular-nums mt-1.5 tracking-tight">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${ACCENT_MAP[accent] || ACCENT_MAP.teal}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {sublabel && <p className="text-[11px] text-slate-500 mt-2.5 leading-snug">{sublabel}</p>}
    </div>
  );
}
