import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { DemoBanner } from '../common';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#172B4D] overflow-x-clip">
      <Sidebar mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto space-y-5">
          <DemoBanner />
          <Outlet />
        </main>

        <footer className="border-t border-[#E2E8F0] bg-[#F1F5F9] px-4 sm:px-6 lg:px-7 py-4 mt-4">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#64748B]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-semibold text-[#172B4D]">© 2026 InStock. All Rights Reserved.</span>
              <span className="hidden sm:inline text-slate-300">·</span>
              <span>Smart Multi-Warehouse Inventory Redistribution System</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/" className="hover:text-[#0D9488] font-medium transition-colors">
                Platform Overview
              </Link>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1 hover:text-[#0D9488] font-medium transition-colors cursor-pointer"
              >
                <ArrowUp className="h-3.5 w-3.5 text-[#0D9488]" />
                Top
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
