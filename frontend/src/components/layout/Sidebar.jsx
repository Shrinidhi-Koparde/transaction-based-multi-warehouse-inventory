import { Link, NavLink } from 'react-router-dom';
import { Layers, X } from 'lucide-react';
import { NAV_GROUPS } from '../../config/navigation';
import { useAuth } from '../../context/AuthContext';
import { ENV, isDemoMode } from '../../config/env';

export function Sidebar({ mobileOpen, onClose }) {
  const { can } = useAuth();

  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.permission || can(item.permission)),
  })).filter((group) => group.items.length > 0);

  const navContent = (
    <div className="flex flex-col h-full bg-[#FFFFFF] text-[#64748B] select-none">
      {/* Brand */}
      <div className="flex items-center justify-between h-16 px-5 border-b border-[#E2E8F0] shrink-0">
        <Link to="/" onClick={onClose} className="flex items-center gap-2.5 min-w-0 group">
          <div className="h-8 w-8 rounded-lg bg-[#0D9488] flex items-center justify-center shrink-0 group-hover:bg-[#0F766E] transition-colors shadow-xs">
            <Layers className="h-4.5 w-4.5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#172B4D] tracking-tight truncate leading-none">
              {ENV.APP_NAME}
            </p>
            <p className="text-[10px] text-[#64748B] truncate uppercase tracking-wider mt-0.5 font-medium">
              Redistribution Ops
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden rounded-lg p-1.5 text-[#64748B] hover:text-[#172B4D] hover:bg-[#F8FAFC] cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Role-filtered Navigation */}
      <nav className="flex-1 overflow-y-auto sidebar-scroll py-4 px-3 space-y-5" aria-label="Primary">
        {visibleGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#64748B]/80">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                          isActive
                            ? 'bg-[#F0FDFA] text-[#0D9488] ring-1 ring-inset ring-[#99F6E4]'
                            : 'text-[#172B4D]/80 hover:bg-[#F8FAFC] hover:text-[#172B4D]'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={`h-4 w-4 shrink-0 transition-colors ${
                              isActive ? 'text-[#0D9488]' : 'text-[#64748B] group-hover:text-[#0D9488]'
                            }`}
                          />
                          <span className="truncate flex-1">{item.label}</span>
                          {item.engineTag && (
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                                isActive
                                  ? 'bg-white text-[#0D9488] border-[#99F6E4]'
                                  : 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0]'
                              }`}
                            >
                              {item.engineTag}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer status */}
      <div className="p-4 border-t border-[#E2E8F0] shrink-0">
        <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${
                isDemoMode() ? 'bg-[#F59E0B]' : 'bg-[#16A34A]'
              }`}
            />
            <span className="text-[11px] font-semibold text-[#172B4D] truncate">
              {isDemoMode() ? 'Demo Data Mode' : 'Live API Mode'}
            </span>
          </div>
          <p className="text-[10px] text-[#64748B] mt-1 truncate">
            {isDemoMode() ? 'Isolated UI preview dataset' : ENV.API_BASE_URL}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-[#E2E8F0] bg-white">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#172B4D]/35 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-68 max-w-[85vw] h-full shadow-2xl border-r border-[#E2E8F0] bg-white">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
