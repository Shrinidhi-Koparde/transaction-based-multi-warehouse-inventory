import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Database,
  FlaskConical,
  Layers,
  Lock,
  Route,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ENV, isDemoMode } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { AnimatedWarehouseNetwork } from '../components/landing/AnimatedWarehouseNetwork';
import {
  cardHoverTransition,
  fadeUpItem,
  scrollReveal,
  staggerContainer,
} from '../components/landing/motionVariants';

const ENGINES = [
  {
    code: 'E1',
    title: 'Demand & Inventory Risk',
    description:
      'Calculates Average Daily Demand (ADD), Days of Inventory (DOI), reorder points, and EOQ to flag critical stock before stockouts occur.',
    icon: ShieldAlert,
    accent: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  },
  {
    code: 'E2',
    title: 'Source Selection & Routing',
    description:
      'Ranks eligible donor warehouses with weighted scoring (40/25/20/15) separately from Dijkstra shortest-path route calculation.',
    icon: Route,
    accent: 'text-teal-300 bg-teal-500/10 border-teal-500/20',
  },
  {
    code: 'E3',
    title: 'Transaction Management',
    description:
      'Executes row-locked, idempotent inventory reservations, pickups, and receipts through authoritative PostgreSQL stored functions.',
    icon: Lock,
    accent: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20',
  },
  {
    code: 'E4',
    title: 'Operations Workflow',
    description:
      'Coordinates transfer approvals, rejections, discrepancy tracking, and end-to-end fulfillment monitoring with full auditability.',
    icon: Activity,
    accent: 'text-sky-300 bg-sky-500/10 border-sky-500/20',
  },
];

const LIFECYCLE_STEPS = [
  'REQUESTED',
  'RECOMMENDED',
  'PENDING_APPROVAL',
  'APPROVED',
  'RESERVED',
  'DISPATCHED',
  'IN_TRANSIT',
  'RECEIVED',
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const graphicY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.45]);

  const primaryCtaTarget = isAuthenticated ? '/dashboard' : '/login';

  return (
    <div className="min-h-screen bg-[#081221] text-white overflow-x-clip">
      {/* Top navigation bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#081221]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="h-9 w-9 rounded-xl bg-teal-500/15 border border-teal-400/30 flex items-center justify-center">
              <Layers className="h-5 w-5 text-teal-400" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight leading-none">{ENV.APP_NAME}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider mt-0.5">
                Inventory Platform
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-slate-300">
            <a href="#engines" className="hover:text-teal-300 transition-colors">
              Engines
            </a>
            <a href="#lifecycle" className="hover:text-teal-300 transition-colors">
              Lifecycle
            </a>
            <a href="#architecture" className="hover:text-teal-300 transition-colors">
              Reliability
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium border ${
                isDemoMode()
                  ? 'border-amber-400/30 bg-amber-500/10 text-amber-200'
                  : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
              }`}
            >
              {isDemoMode() ? (
                <FlaskConical className="h-3 w-3" />
              ) : (
                <Database className="h-3 w-3" />
              )}
              {isDemoMode() ? 'Demo Preview' : 'Live Flask API'}
            </span>
            <Link
              to={primaryCtaTarget}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-[#081221] px-3.5 py-2 text-xs font-semibold transition-colors"
            >
              {isAuthenticated ? 'Open Console' : 'Sign In'}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section ref={heroRef} className="relative pt-14 pb-20 sm:pt-20 sm:pb-28">
        {/* Ambient background glows */}
        <div
          className="pointer-events-none absolute top-0 left-1/4 h-[460px] w-[460px] rounded-full bg-teal-500/12 blur-[120px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-24 right-0 h-[400px] w-[400px] rounded-full bg-emerald-500/10 blur-[120px]"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left copy column */}
          <motion.div
            style={{ opacity: copyOpacity }}
            variants={staggerContainer(0.1, 0.05)}
            initial="hidden"
            animate="visible"
            className="lg:col-span-6 space-y-6"
          >
            <motion.div variants={fadeUpItem}>
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/25 bg-teal-500/10 px-3.5 py-1.5 text-xs font-medium text-teal-300">
                <Sparkles className="h-3.5 w-3.5" />
                InStock · Smart Multi-Warehouse Redistribution
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUpItem}
              className="text-4xl sm:text-5xl xl:text-[54px] font-bold tracking-tight leading-[1.08] text-white"
            >
              Intelligent Inventory.{' '}
              <span className="bg-gradient-to-r from-teal-300 via-teal-400 to-emerald-400 bg-clip-text text-transparent">
                Smarter Redistribution.
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUpItem}
              className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl"
            >
              Connect warehouses, identify inventory risks, optimize stock transfers, and
              streamline operations through intelligent multi-warehouse inventory management.
            </motion.p>

            <motion.div variants={fadeUpItem} className="flex flex-wrap items-center gap-3.5 pt-2">
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to={primaryCtaTarget}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#081221] px-6 py-3 text-sm font-semibold shadow-[0_12px_30px_-8px_rgba(20,184,166,0.55)] transition-colors"
                >
                  {isAuthenticated ? 'Launch Dashboard' : 'Sign In to Operations'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <a
                  href="#engines"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white px-5 py-3 text-sm font-medium transition-colors"
                >
                  Explore E1–E4 Engines
                </a>
              </motion.div>
            </motion.div>

            <motion.div
              variants={fadeUpItem}
              className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 max-w-lg"
            >
              <div>
                <p className="text-lg sm:text-xl font-bold text-white tabular-nums">4 Engines</p>
                <p className="text-[11px] text-slate-400 mt-0.5">E1 · E2 · E3 · E4</p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-bold text-teal-300 tabular-nums">40/25/20/15</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Weighted Source Score</p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-bold text-emerald-300 tabular-nums">ACID Safe</p>
                <p className="text-[11px] text-slate-400 mt-0.5">PostgreSQL Ledger</p>
              </div>
            </motion.div>
          </motion.div>

          {/* Right animated warehouse network */}
          <motion.div style={{ y: graphicY }} className="lg:col-span-6">
            <AnimatedWarehouseNetwork />
          </motion.div>
        </div>
      </section>

      {/* Four Business Engines Section */}
      <section id="engines" className="relative py-20 border-t border-white/10 bg-[#0B192C]/55">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            variants={scrollReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 'some' }}
            className="max-w-2xl"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-400">
              Decision &amp; Execution Architecture
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-2 text-white">
              Four coordinated engines power every transfer
            </h2>
            <p className="text-sm text-slate-300 mt-3 leading-relaxed">
              From demand-risk detection to PostgreSQL-enforced reservations and delivery
              reconciliation, InStock keeps inventory decisions explainable and consistent.
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {ENGINES.map((engine, idx) => {
              const Icon = engine.icon;
              return (
                <motion.article
                  key={engine.code}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  whileHover={{ y: -4, transition: cardHoverTransition }}
                  className="rounded-2xl border border-white/10 bg-[#081221]/80 p-6 flex flex-col gap-4 hover:border-teal-400/35 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className={`h-10 w-10 rounded-xl border flex items-center justify-center ${engine.accent}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-400">{engine.code}</span>
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-white">{engine.title}</h3>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">{engine.description}</p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Transfer Lifecycle Section */}
      <section id="lifecycle" className="py-20 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            variants={scrollReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 'some' }}
            className="text-center max-w-2xl mx-auto"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-400">
              End-to-End Traceability
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-2">
              Controlled transfer lifecycle
            </h2>
            <p className="text-sm text-slate-300 mt-3">
              Invalid state jumps are blocked in both the UI state machine and authoritative
              database functions, with explicit exception states for rejections, cancellations, and
              partial fulfillment.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer(0.06, 0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 'some' }}
            className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
          >
            {LIFECYCLE_STEPS.map((step, i) => (
              <motion.div key={step} variants={fadeUpItem} className="flex items-center gap-2.5">
                <span className="rounded-xl border border-teal-400/25 bg-[#112240]/90 px-3.5 py-2 font-mono text-[11px] font-semibold text-teal-200 whitespace-nowrap">
                  {step}
                </span>
                {i < LIFECYCLE_STEPS.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 text-slate-500 hidden sm:block shrink-0" />
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Reliability CTA Section */}
      <section id="architecture" className="py-16 border-t border-white/10 bg-[#0B192C]/65">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <motion.div
            variants={scrollReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 'some' }}
            className="rounded-3xl border border-teal-400/20 bg-gradient-to-br from-[#112240] to-[#081221] p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
          >
            <div className="space-y-3 max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                Role-Based Operations · Flask JWT &amp; PostgreSQL Authoritative
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                Ready to monitor and execute live transfers?
              </h2>
              <ul className="space-y-1.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-400 shrink-0" />
                  Idempotent reservation, pickup, and receipt endpoints backed by stored functions
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-400 shrink-0" />
                  Clear separation between Live API Mode and optional Demo Preview Mode
                </li>
              </ul>
            </div>

            <Link
              to={primaryCtaTarget}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#081221] px-6 py-3 text-sm font-semibold whitespace-nowrap transition-colors shrink-0"
            >
              {isAuthenticated ? 'Go to Dashboard' : 'Sign In Now'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-wrap items-center justify-between gap-3">
          <p>
            <span className="font-semibold text-slate-200">{ENV.APP_NAME}</span> — Smart
            Multi-Warehouse Inventory Redistribution System
          </p>
          <p className="font-mono text-[11px] text-slate-500">
            React · Vite · Tailwind · Framer Motion · Flask · PostgreSQL
          </p>
        </div>
      </footer>
    </div>
  );
}
