import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  Layers,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { ENV, isDemoMode } from '../config/env';
import { DEMO_USERS } from '../data/demoData';
import { useAuth } from '../context/AuthContext';
import { ROLE_META } from '../utils/roles';
import { Button } from '../components/common';

const ENGINE_HIGHLIGHTS = [
  'E1 — Demand & Inventory Risk Analysis',
  'E2 — Weighted Source Ranking & Dijkstra Routing',
  'E3 — Transactional Stock Locking in PostgreSQL',
  'E4 — Approvals, Dispatch & Fulfillment Tracking',
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState(isDemoMode() ? DEMO_USERS[0].email : '');
  const [password, setPassword] = useState(isDemoMode() ? 'demo123' : '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your work email address.');
      return;
    }
    if (!password.trim()) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err?.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#F8FAFC] text-[#172B4D]">
      {/* Left enterprise light brand panel */}
      <section className="hidden lg:flex lg:col-span-5 bg-[#FFFFFF] border-r border-[#E2E8F0] p-10 xl:p-12 flex-col justify-between relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#F0FDFA] border border-[#99F6E4]/60"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#F8FAFC] border border-[#E2E8F0]"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#0D9488] flex items-center justify-center shadow-xs">
              <Layers className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-[#172B4D] leading-none">
                {ENV.APP_NAME}
              </h1>
              <p className="text-[11px] text-[#64748B] uppercase tracking-wider mt-0.5 font-medium">
                Operations Console
              </p>
            </div>
          </Link>

          <div className="mt-14 max-w-md">
            <span className="inline-flex items-center rounded-full border border-[#99F6E4] bg-[#F0FDFA] px-3 py-1 text-[11px] font-semibold text-[#0D9488]">
              Quick-Commerce Supply Chain
            </span>
            <h2 className="text-3xl font-bold leading-tight mt-4 tracking-tight text-[#172B4D]">
              Smart Multi-Warehouse{' '}
              <span className="text-[#0D9488]">Inventory Redistribution</span>
            </h2>
            <p className="text-sm text-[#64748B] mt-4 leading-relaxed">
              Coordinate regional warehouses, mother hubs, and dark stores with risk-driven demand
              analysis, weighted source selection, transactional reservations, and end-to-end
              fulfillment tracking.
            </p>

            <ul className="mt-7 space-y-2.5">
              {ENGINE_HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-xs font-medium text-[#172B4D]">
                  <CheckCircle2 className="h-4 w-4 text-[#0D9488] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative z-10 space-y-3 border-t border-[#E2E8F0] pt-6">
          <div className="flex items-center gap-2.5 text-xs text-[#172B4D]">
            <ShieldCheck className="h-4 w-4 text-[#16A34A] shrink-0" />
            <span>Role-based operations console — server-enforced authorization ready</span>
          </div>
          <p className="text-[11px] text-[#64748B]">
            API Endpoint Target: <span className="font-mono text-[#172B4D]">{ENV.API_BASE_URL}</span>
          </p>
        </div>
      </section>

      {/* Right login form */}
      <section className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="h-9 w-9 rounded-lg bg-[#0D9488] flex items-center justify-center shadow-xs">
              <Layers className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-base font-bold text-[#172B4D] leading-none">{ENV.APP_NAME}</p>
              <p className="text-[11px] text-[#64748B] mt-0.5">{ENV.APP_SUBTITLE}</p>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-[0_8px_30px_-18px_rgba(23,43,77,0.12)]">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#0D9488] mb-5 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to InStock Overview
            </Link>
            <h2 className="text-xl font-bold text-[#172B4D] tracking-tight">Sign in</h2>
            <p className="text-xs text-[#64748B] mt-1">
              Access warehouse inventory, risk alerts, transfers, and logistics workflows.
            </p>

            {isDemoMode() && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900 flex items-start gap-2">
                <FlaskConical className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <span>
                  <strong>Demo Data Mode:</strong> Sign in with any sample role below to preview
                  the frontend without connecting to PostgreSQL.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-[#172B4D] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    autoComplete="email"
                    className="w-full rounded-lg border border-[#E2E8F0] bg-white pl-9 pr-3 py-2.5 text-sm text-[#172B4D] placeholder:text-[#64748B]/70 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]/20 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-semibold text-[#172B4D] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-[#E2E8F0] bg-white pl-9 pr-3 py-2.5 text-sm text-[#172B4D] placeholder:text-[#64748B]/70 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#14B8A6]/20 transition-colors"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-[#DC2626] font-medium">
                  {error}
                </div>
              )}

              <Button type="submit" loading={submitting} className="w-full py-2.5" icon={ArrowRight}>
                Sign in to Console
              </Button>
            </form>

            {isDemoMode() && (
              <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-2.5">
                  Quick-fill Demo Accounts
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {DEMO_USERS.map((demoUser) => (
                    <button
                      key={demoUser.id}
                      type="button"
                      onClick={() => {
                        setEmail(demoUser.email);
                        setPassword('demo123');
                        setError('');
                      }}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                        email === demoUser.email
                          ? 'border-[#0D9488] bg-[#F0FDFA] text-[#172B4D]'
                          : 'border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#172B4D]'
                      }`}
                    >
                      <span className="font-semibold truncate">{ROLE_META[demoUser.role]?.label}</span>
                      <span className="font-mono text-[11px] text-[#64748B] ml-2">{demoUser.email}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
