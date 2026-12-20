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
    <div className="flex flex-col h-full bg-[#0B192C] text-slate-300 select-none">
      {/* Brand */}
      <div className="flex items-center justify-between h-16 px-5 border-b border-white/10 shrink-0">
        <Link to="/" onClick={onClose} className="flex items-center gap-2.5 min-w-0 group">
          <div className="h-8 w-8 rounded-lg bg-teal-500/20 border border-teal-400/30 flex items-center justify-center shrink-0 group-hover:bg-teal-500/30 transition-colors">
            <Layers className="h-4.5 w-4.5 text-teal-400" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white tracking-tight truncate">
              {ENV.APP_NAME}
            </p>
            <p className="text-[10px] text-slate-400 truncate uppercase tracking-wider">
              Redistribution Ops
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Role-filtered Navigation */}
      <nav className="flex-1 overflow-y-auto sidebar-scroll py-4 px-3 space-y-5" aria-label="Primary">
        {visibleGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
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
                            ? 'bg-teal-500/15 text-teal-300 ring-1 ring-inset ring-teal-400/25'
                            : 'text-slate-300 hover:bg-white/6 hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={`h-4 w-4 shrink-0 transition-colors ${
                              isActive ? 'text-teal-400' : 'text-slate-400 group-hover:text-slate-200'
                            }`}
                          />
                          <span className="truncate flex-1">{item.label}</span>
                          {item.engineTag && (
                            <span
                              className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                isActive
                                  ? 'bg-teal-500/25 text-teal-200'
                                  : 'bg-white/8 text-slate-400'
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
      <div className="p-4 border-t border-white/10 shrink-0">
        <div className="rounded-lg bg-[#112240] border border-white/10 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${
                isDemoMode() ? 'bg-amber-400' : 'bg-emerald-400'
              }`}
            />
            <span className="text-[11px] font-medium text-slate-200 truncate">
              {isDemoMode() ? 'Demo Data Mode' : 'Live API Mode'}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1 truncate">
            {isDemoMode() ? 'Isolated UI preview dataset' : ENV.API_BASE_URL}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-slate-800/40">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-900/55 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-68 max-w-[85vw] h-full shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
