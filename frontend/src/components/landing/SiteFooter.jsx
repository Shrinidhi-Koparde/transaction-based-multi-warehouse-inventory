import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Database, FlaskConical, Layers, X } from 'lucide-react';
import { ENV, isDemoMode } from '../../config/env';

const INFO_CONTENT = {
  about: {
    title: 'About InStock',
    body: 'InStock is a transaction-based multi-warehouse inventory management and stock redistribution platform built for quick-commerce supply chains. It coordinates regional hubs, mother warehouses, and dark stores across four modular engines (E1–E4).',
  },
  contact: {
    title: 'Contact & Project Information',
    body: 'For local deployment, backend API alignment, or database setup questions, refer to the repository README and frontend/API_COMPATIBILITY_REPORT.md. No external email address is bundled until configured for your deployment.',
  },
  support: {
    title: 'Support & Troubleshooting',
    body: 'Confirm the Flask server is running on port 5000 (/api/health), PostgreSQL credentials are configured in backend/.env, and CORS_ORIGINS includes your frontend URL (http://localhost:5173). Use VITE_DATA_MODE=demo to preview UI workflows without a live database.',
  },
  privacy: {
    title: 'Privacy Policy',
    body: 'InStock stores only authenticated session tokens (JWT) in browser localStorage when connected in Live API Mode. No tracking pixels, third-party analytics cookies, or external advertising scripts are used by this application.',
  },
  terms: {
    title: 'Terms and Conditions',
    body: 'This project is a reference academic and engineering implementation for smart multi-warehouse inventory redistribution. Authorization, stock locking, and ledger reconciliation are enforced server-side by Flask and PostgreSQL.',
  },
  documentation: {
    title: 'Platform Documentation',
    body: 'API contracts, endpoint compatibility details, and PostgreSQL schema documentation are stored directly in the project repository under frontend/API_CONTRACT.md, frontend/API_COMPATIBILITY_REPORT.md, and FINAL_INTEGRATION_REPORT.md.',
  },
};

export function SiteFooter() {
  const [infoKey, setInfoKey] = useState(null);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeInfo = infoKey ? INFO_CONTENT[infoKey] : null;

  return (
    <footer className="bg-[#F1F5F9] text-[#64748B] border-t border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-10">
        {/* 5-Column Blinkit/Flipkart-inspired Clean Enterprise Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1 — INSTOCK */}
          <div className="sm:col-span-2 lg:col-span-3 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-[#0D9488] flex items-center justify-center shadow-xs">
                <Layers className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-base font-bold text-[#172B4D] tracking-tight leading-none">
                  {ENV.APP_NAME}
                </p>
                <p className="text-[10px] text-[#64748B] uppercase tracking-wider mt-0.5 font-medium">
                  Redistribution Platform
                </p>
              </div>
            </Link>

            <p className="text-xs text-[#64748B] leading-relaxed max-w-xs">
              Smart Multi-Warehouse Stock Redistribution System designed to detect inventory
              risks, optimize source allocation, and safeguard transactional stock consistency.
            </p>

            <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium border border-[#E2E8F0] bg-white text-[#172B4D] shadow-[0_1px_2px_rgba(23,43,77,0.04)]">
              {isDemoMode() ? (
                <FlaskConical className="h-3.5 w-3.5 text-[#F59E0B]" />
              ) : (
                <Database className="h-3.5 w-3.5 text-[#16A34A]" />
              )}
              {isDemoMode() ? 'Mode: Demo Preview' : 'Mode: Live Flask API'}
            </div>
          </div>

          {/* Column 2 — PLATFORM */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#172B4D]">
              Platform
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/dashboard" className="text-[#64748B] hover:text-[#0D9488] transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/inventory" className="text-[#64748B] hover:text-[#0D9488] transition-colors">
                  Inventory
                </Link>
              </li>
              <li>
                <Link to="/warehouses" className="text-[#64748B] hover:text-[#0D9488] transition-colors">
                  Warehouses
                </Link>
              </li>
              <li>
                <Link to="/transfers" className="text-[#64748B] hover:text-[#0D9488] transition-colors">
                  Transfer Requests
                </Link>
              </li>
              <li>
                <Link to="/recommendations" className="text-[#64748B] hover:text-[#0D9488] transition-colors">
                  Recommendations
                </Link>
              </li>
              <li>
                <Link to="/reports" className="text-[#64748B] hover:text-[#0D9488] transition-colors">
                  Reports
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 — ENGINES */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#172B4D]">
              Engines
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/risk" className="text-[#64748B] hover:text-[#0D9488] transition-colors">
                  E1 Inventory Risk
                </Link>
              </li>
              <li>
                <Link to="/recommendations" className="text-[#64748B] hover:text-[#0D9488] transition-colors">
                  E2 Warehouse Optimization
                </Link>
              </li>
              <li>
                <Link to="/approvals" className="text-[#64748B] hover:text-[#0D9488] transition-colors">
                  E3 Transaction Management
                </Link>
              </li>
              <li>
                <Link to="/monitoring" className="text-[#64748B] hover:text-[#0D9488] transition-colors">
                  E4 Operations Monitoring
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4 — RESOURCES */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#172B4D]">
              Resources
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a href="#how-it-works" className="text-[#64748B] hover:text-[#0D9488] transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#engines" className="text-[#64748B] hover:text-[#0D9488] transition-colors">
                  System Architecture
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoKey('documentation')}
                  className="text-[#64748B] hover:text-[#0D9488] transition-colors cursor-pointer"
                >
                  Documentation
                </button>
              </li>
              <li>
                <a href="#overview" className="text-[#64748B] hover:text-[#0D9488] transition-colors">
                  Project Overview
                </a>
              </li>
              <li>
                <a href="#reliability" className="text-[#64748B] hover:text-[#0D9488] transition-colors">
                  Technical Stack
                </a>
              </li>
            </ul>
          </div>

          {/* Column 5 — INFORMATION */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#172B4D]">
              Information
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => setInfoKey('about')}
                  className="text-[#64748B] hover:text-[#0D9488] transition-colors cursor-pointer"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoKey('contact')}
                  className="text-[#64748B] hover:text-[#0D9488] transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoKey('support')}
                  className="text-[#64748B] hover:text-[#0D9488] transition-colors cursor-pointer"
                >
                  Support
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoKey('privacy')}
                  className="text-[#64748B] hover:text-[#0D9488] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoKey('terms')}
                  className="text-[#64748B] hover:text-[#0D9488] transition-colors cursor-pointer"
                >
                  Terms and Conditions
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Divider & Legal Bar */}
        <div className="mt-12 pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1 text-xs">
            <p className="text-[#172B4D] font-semibold">
              © 2026 InStock. All Rights Reserved.
            </p>
            <p className="text-[11px] text-[#64748B]">
              Designed and Developed as a Smart Multi-Warehouse Inventory Management Project.
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white hover:border-[#0D9488] hover:text-[#0D9488] px-3.5 py-2 text-xs font-medium text-[#172B4D] transition-colors cursor-pointer shrink-0 shadow-[0_1px_2px_rgba(23,43,77,0.04)]"
          >
            <ArrowUp className="h-3.5 w-3.5 text-[#0D9488]" />
            Back to top
          </button>
        </div>
      </div>

      {/* Clean light-theme modal for informational footer links */}
      {activeInfo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172B4D]/30 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-info-title"
          onClick={() => setInfoKey(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl text-[#172B4D] space-y-4 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h4 id="footer-info-title" className="text-base font-bold tracking-tight text-[#172B4D]">
                {activeInfo.title}
              </h4>
              <button
                type="button"
                onClick={() => setInfoKey(null)}
                className="rounded-lg p-1 text-[#64748B] hover:text-[#172B4D] hover:bg-[#F1F5F9] cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-[#64748B] leading-relaxed">{activeInfo.body}</p>
            <div className="flex justify-end pt-3 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setInfoKey(null)}
                className="rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 py-2 text-xs font-semibold cursor-pointer transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
