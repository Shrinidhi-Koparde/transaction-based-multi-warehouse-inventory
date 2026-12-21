import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Search, Settings, UserCheck } from 'lucide-react';
import { getPageTitleForPath } from '../../config/navigation';
import { useAuth } from '../../context/AuthContext';
import { ROLE_META, ROLES } from '../../utils/roles';
import { Badge, DemoBanner } from '../common';
import { NotificationPopover } from './NotificationPopover';

export function Header({ onOpenMobileMenu }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout, isDemo, switchDemoRole } = useAuth();
  const [searchValue, setSearchValue] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const pageTitle = getPageTitleForPath(pathname);
  const roleInfo = ROLE_META[user?.role] || { label: user?.role || 'Operator', badgeVariant: 'neutral' };
  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [menuOpen]);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = searchValue.trim();
    if (!q) return;
    if (q.toUpperCase().startsWith('TRF-')) {
      navigate(`/transfers?q=${encodeURIComponent(q)}`);
    } else if (q.toUpperCase().startsWith('WH-') || q.toUpperCase().startsWith('DS-')) {
      navigate(`/warehouses/${encodeURIComponent(q.toUpperCase())}`);
    } else {
      navigate(`/inventory?q=${encodeURIComponent(q)}`);
    }
    setSearchValue('');
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4 shadow-[0_1px_3px_rgba(23,43,77,0.04)]">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden rounded-lg p-2 text-[#64748B] hover:text-[#172B4D] hover:bg-[#F8FAFC] cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <p className="text-sm sm:text-base font-bold text-[#172B4D] truncate tracking-tight">
            {pageTitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Quick global search */}
        <form onSubmit={handleQuickSearch} className="hidden md:block relative w-56 xl:w-72">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search SKU, WH-ID, TRF-ID..."
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-8.5 pr-3 py-1.5 text-xs text-[#172B4D] placeholder:text-[#64748B] focus:bg-white focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]/20 transition-colors"
          />
        </form>

        <div className="hidden sm:block">
          <DemoBanner compact />
        </div>

        <NotificationPopover />

        <div className="h-6 w-px bg-slate-200 hidden sm:block" />

        {/* Profile & role menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-expanded={menuOpen}
          >
            <div className="h-8 w-8 rounded-full bg-[#F0FDFA] border border-[#99F6E4] text-[#0D9488] text-xs font-bold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="hidden sm:block text-left min-w-0">
              <p className="text-xs font-semibold text-[#172B4D] truncate max-w-[130px]">
                {user?.name || 'User'}
              </p>
              <p className="text-[11px] text-[#64748B] truncate max-w-[130px]">
                {roleInfo.shortLabel || roleInfo.label}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden sm:block" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white border border-slate-200 shadow-xl z-40 overflow-hidden animate-fade-in">
              <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70">
                <p className="text-xs font-semibold text-slate-900 truncate">{user?.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                <div className="mt-2">
                  <Badge variant={roleInfo.badgeVariant}>{roleInfo.label}</Badge>
                </div>
              </div>

              {isDemo && (
                <div className="p-2 border-b border-slate-100">
                  <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <UserCheck className="h-3 w-3" />
                    Preview Role (Demo Only)
                  </p>
                  <div className="space-y-0.5 mt-0.5">
                    {Object.values(ROLES).map((role) => {
                      const active = user?.role === role;
                      return (
                        <button
                          key={role}
                          type="button"
                          onClick={() => {
                            switchDemoRole(role);
                            setMenuOpen(false);
                          }}
                          className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                            active
                              ? 'bg-teal-50 text-teal-800 font-medium'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {ROLE_META[role].label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/settings');
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Settings className="h-3.5 w-3.5 text-slate-400" />
                  Settings
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-rose-700 hover:bg-rose-50 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
