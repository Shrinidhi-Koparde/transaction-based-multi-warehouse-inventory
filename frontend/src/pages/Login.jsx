import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, FlaskConical, Layers, Lock, Mail, ShieldCheck } from 'lucide-react';
import { ENV, isDemoMode } from '../config/env';
import { DEMO_USERS } from '../data/demoData';
import { useAuth } from '../context/AuthContext';
import { ROLE_META } from '../utils/roles';
import { Button } from '../components/common';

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
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#F4F6F9]">
      {/* Left enterprise brand panel */}
      <section className="hidden lg:flex lg:col-span-5 bg-[#0B192C] text-white p-10 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center">
              <Layers className="h-5 w-5 text-teal-400" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">{ENV.APP_NAME}</h1>
              <p className="text-xs text-slate-400 uppercase tracking-wider">Operations Console</p>
            </div>
          </div>

          <div className="mt-14 max-w-md">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-400">
              Quick-Commerce Supply Chain
            </p>
            <h2 className="text-3xl font-semibold leading-tight mt-3 tracking-tight">
              Smart Multi-Warehouse Inventory Redistribution
            </h2>
            <p className="text-sm text-slate-300 mt-4 leading-relaxed">
              Coordinate regional warehouses, mother hubs, and dark stores with risk-driven demand
              analysis (E1), weighted source selection &amp; Dijkstra routing (E2), transactional
              reservations (E3), and end-to-end fulfillment tracking (E4).
            </p>
          </div>
        </div>

        <div className="relative z-10 space-y-3 border-t border-white/10 pt-6">
          <div className="flex items-center gap-2.5 text-xs text-slate-300">
            <ShieldCheck className="h-4 w-4 text-teal-400 shrink-0" />
            <span>Role-based operations console — server-enforced authorization ready</span>
          </div>
          <p className="text-[11px] text-slate-500">
            API Endpoint Target: <span className="font-mono text-slate-400">{ENV.API_BASE_URL}</span>
          </p>
        </div>

        {/* Subtle geometric accent */}
        <div
          className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full border border-teal-500/15"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-10 -right-10 h-56 w-56 rounded-full border border-teal-400/10"
          aria-hidden="true"
        />
      </section>

      {/* Right login form */}
      <section className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="h-9 w-9 rounded-lg bg-[#0B192C] flex items-center justify-center">
              <Layers className="h-5 w-5 text-teal-400" />
            </div>
            <div>
              <p className="text-base font-semibold text-slate-900">{ENV.APP_NAME}</p>
              <p className="text-[11px] text-slate-500">{ENV.APP_SUBTITLE}</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-teal-700 mb-4 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to InStock Overview
            </Link>
            <h2 className="text-xl font-semibold text-slate-900 tracking-tight">Sign in</h2>
            <p className="text-xs text-slate-500 mt-1">
              Access warehouse inventory, risk alerts, transfers, and logistics workflows.
            </p>

            {isDemoMode() && (
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900 flex items-start gap-2">
                <FlaskConical className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Demo Data Mode:</strong> Sign in with any sample role below to preview
                  the frontend without connecting to PostgreSQL.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="email" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    autoComplete="email"
                    className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {error}
                </div>
              )}

              <Button type="submit" loading={submitting} className="w-full py-2.5" icon={ArrowRight}>
                Sign in to Console
              </Button>
            </form>

            {isDemoMode() && (
              <div className="mt-6 pt-5 border-t border-slate-100">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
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
                          ? 'border-teal-300 bg-teal-50/60 text-teal-900'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span className="font-medium truncate">{ROLE_META[demoUser.role]?.label}</span>
                      <span className="font-mono text-[11px] text-slate-500 ml-2">{demoUser.email}</span>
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
