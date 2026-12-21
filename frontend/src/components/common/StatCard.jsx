const ACCENT_MAP = {
  teal: 'bg-[#F0FDFA] text-[#0D9488] border border-[#99F6E4]/60',
  navy: 'bg-[#F1F5F9] text-[#172B4D] border border-[#E2E8F0]',
  success: 'bg-emerald-50 text-[#16A34A] border border-emerald-200/70',
  warning: 'bg-amber-50 text-[#D97706] border border-amber-200/70',
  danger: 'bg-rose-50 text-[#DC2626] border border-rose-200/70',
  info: 'bg-sky-50 text-sky-600 border border-sky-200/70',
};

export function StatCard({ label, value, sublabel, icon: Icon, accent = 'teal', highlight = false }) {
  return (
    <div
      className={`bg-white rounded-2xl border p-4 sm:p-5 shadow-[0_1px_3px_rgba(23,43,77,0.04)] transition-all duration-150 ${
        highlight
          ? 'border-rose-200 ring-1 ring-rose-100 hover:shadow-[0_6px_16px_-6px_rgba(220,38,38,0.12)]'
          : 'border-[#E2E8F0] hover:border-[#14B8A6]/60 hover:shadow-[0_6px_16px_-6px_rgba(23,43,77,0.08)]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#64748B] truncate">{label}</p>
          <p className="text-2xl font-bold text-[#172B4D] tabular-nums mt-1.5 tracking-tight">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${ACCENT_MAP[accent] || ACCENT_MAP.teal}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {sublabel && <p className="text-[11px] text-[#64748B] mt-2.5 leading-snug">{sublabel}</p>}
    </div>
  );
}
