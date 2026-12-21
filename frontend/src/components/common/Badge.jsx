const VARIANTS = {
  success: 'bg-emerald-50 text-[#15803D] ring-emerald-200',
  warning: 'bg-amber-50 text-amber-800 ring-amber-200',
  danger: 'bg-rose-50 text-[#DC2626] ring-rose-200',
  info: 'bg-sky-50 text-sky-700 ring-sky-200',
  teal: 'bg-[#F0FDFA] text-[#0D9488] ring-[#99F6E4]',
  navy: 'bg-[#F1F5F9] text-[#172B4D] ring-[#E2E8F0]',
  neutral: 'bg-[#F8FAFC] text-[#64748B] ring-[#E2E8F0]',
};

const DOT_COLORS = {
  success: 'bg-[#16A34A]',
  warning: 'bg-[#F59E0B]',
  danger: 'bg-[#DC2626]',
  info: 'bg-sky-500',
  teal: 'bg-[#0D9488]',
  navy: 'bg-[#0D9488]',
  neutral: 'bg-[#64748B]',
};

export function Badge({ children, variant = 'neutral', dot = false, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap ${
        VARIANTS[variant] || VARIANTS.neutral
      } ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${DOT_COLORS[variant] || DOT_COLORS.neutral}`}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
