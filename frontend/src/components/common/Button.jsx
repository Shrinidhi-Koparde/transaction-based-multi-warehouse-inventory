import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#0D9488] text-white hover:bg-[#0F766E] focus-visible:ring-[#14B8A6] border border-transparent shadow-xs',
  navy:
    'bg-[#F0FDFA] text-[#0D9488] hover:bg-[#CCFBF1] focus-visible:ring-[#14B8A6] border border-[#99F6E4] shadow-xs',
  secondary:
    'bg-white text-[#172B4D] hover:bg-[#F8FAFC] border border-[#E2E8F0] hover:border-slate-300 focus-visible:ring-[#14B8A6] shadow-xs',
  danger:
    'bg-[#DC2626] text-white hover:bg-red-700 focus-visible:ring-red-500 border border-transparent shadow-xs',
  ghost:
    'bg-transparent text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172B4D] border border-transparent focus-visible:ring-slate-400',
};

const SIZES = {
  sm: 'px-2.5 py-1.5 text-xs gap-1.5',
  md: 'px-3.5 py-2 text-sm gap-2',
  lg: 'px-4 py-2.5 text-sm gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  icon: Icon,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" />
      ) : Icon ? (
        <Icon className="h-4 w-4 shrink-0" />
      ) : null}
      {children}
    </button>
  );
}
