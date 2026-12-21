export function Card({ children, className = '' }) {
  return (
    <div
      className={`bg-white border border-[#E2E8F0] rounded-2xl shadow-[0_1px_3px_rgba(23,43,77,0.04)] transition-shadow hover:shadow-[0_6px_16px_-6px_rgba(23,43,77,0.08)] ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`flex flex-wrap items-start justify-between gap-3 px-5 py-4 border-b border-[#E2E8F0]/80 ${className}`}>
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-[#172B4D] tracking-tight">{title}</h2>
        {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardBody({ children, className = '' }) {
  return <div className={`p-5 ${className}`}>{children}</div>;
}
