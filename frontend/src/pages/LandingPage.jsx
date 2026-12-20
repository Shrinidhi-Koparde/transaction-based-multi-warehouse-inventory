import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  Database,
  FlaskConical,
  GitBranch,
  Layers,
  Lock,
  Menu,
  Network,
  Route,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { ENV, isDemoMode } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { AnimatedWarehouseNetwork } from '../components/landing/AnimatedWarehouseNetwork';
import { LifecycleTimeline } from '../components/landing/LifecycleTimeline';
import { SiteFooter } from '../components/landing/SiteFooter';
import {
  fadeUpItem,
  HERO_EASE,
  scrollReveal,
  staggerContainer,
} from '../components/landing/motionVariants';

const ENGINES = [
  {
    code: 'E1',
    title: 'Demand & Inventory Risk',
    description:
      'Monitors stock coverage continuously to identify shortages and classify SKU risk before stockouts impact fulfillment.',
    icon: ShieldAlert,
    accent: 'text-rose-600 bg-rose-50 border-rose-200',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    items: [
      'Inventory monitoring',
      'DOI calculation',
      'Demand trend analysis',
      'Risk classification',
      'Shortage detection',
    ],
  },
  {
    code: 'E2',
    title: 'Warehouse Ranking & Route Optimization',
    description:
      'Filters eligible donor facilities, ranks them using transparent weighted scoring, and computes optimal redistribution routes.',
    icon: Route,
    accent: 'text-teal-700 bg-teal-50 border-teal-200',
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    items: [
      'Eligible source filtering',
      'Weighted warehouse ranking',
      'Multi-source allocation',
      'Dijkstra route optimization',
    ],
  },
  {
    code: 'E3',
    title: 'Transfer Transaction & Inventory Consistency',
    description:
      'Enforces transaction-safe stock locks, concurrency protection, and verified balance reconciliation in PostgreSQL.',
    icon: Lock,
    accent: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    items: [
      'Stock reservation',
      'Transaction validation',
      'Concurrency protection',
      'Pickup and receipt',
      'Inventory reconciliation',
    ],
  },
  {
    code: 'E4',
    title: 'Operations Workflow & Monitoring',
    description:
      'Coordinates approvals, logistics execution, live status visibility, alerts, and discrepancy exception handling.',
    icon: Activity,
    accent: 'text-sky-700 bg-sky-50 border-sky-200',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    items: [
      'Approval and rejection',
      'Logistics assignment',
      'Transfer tracking',
      'Notifications',
      'Exception handling',
    ],
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Detect Risk Early',
    description:
      'Evaluate available inventory against safety buffers and Average Daily Demand to surface critical SKUs immediately.',
    icon: ShieldAlert,
  },
  {
    step: '02',
    title: 'Rank Safe Sources',
    description:
      'Score eligible warehouses using 40/25/20/15 weights while keeping donor safety stock strictly protected.',
    icon: Scale,
  },
  {
    step: '03',
    title: 'Approve & Lock Stock',
    description:
      'Authorized managers approve transfers before E3 executes row-locked, idempotent reservations inside PostgreSQL.',
    icon: Lock,
  },
  {
    step: '04',
    title: 'Track & Reconcile',
    description:
      'Follow dispatch, transit, and actual received quantities to maintain an auditable inventory ledger.',
    icon: CheckCircle2,
  },
];

const OVERVIEW_PILLARS = [
  {
    title: 'Multi-Tier Visibility',
    description:
      'Unified operational picture across Regional Hubs, Mother Warehouses, and hyperlocal Dark Stores.',
    icon: Network,
  },
  {
    title: 'Explainable Optimization',
    description:
      'Transparent source scoring separated cleanly from Dijkstra shortest-path route calculation.',
    icon: GitBranch,
  },
  {
    title: 'Authoritative Consistency',
    description:
      'PostgreSQL stored functions enforce permissions, idempotency, and ACID-safe stock transitions.',
    icon: Database,
  },
];

const CAPABILITIES = [
  {
    title: 'Three-Tier Warehouse Hierarchy',
    description: 'Model Tier 1 dark stores, Tier 2 mother warehouses, and Tier 3 regional reserves seamlessly.',
    icon: Layers,
  },
  {
    title: 'Safe DOI & Risk Analytics',
    description: 'Handles zero or missing demand safely (never showing Infinity/NaN) across risk dashboards.',
    icon: ShieldAlert,
  },
  {
    title: 'Dijkstra Route Optimization',
    description: 'Calculates shortest operational paths across active directed warehouse route networks.',
    icon: Route,
  },
  {
    title: 'Idempotent Stock Locking',
    description: 'Unique event_key safeguards prevent duplicate reservations, pickups, or receipts during retries.',
    icon: Lock,
  },
  {
    title: 'Role-Based Access Control',
    description: 'Tailored workflows for Admin, Operations Manager, Warehouse Operator, Logistics, and Auditor roles.',
    icon: Users,
  },
  {
    title: 'Reports & Export Readiness',
    description: 'Monitor transfer performance, discrepancies, overdue shipments, and exportable operational summaries.',
    icon: BarChart3,
  },
];

const SCORING_FACTORS = [
  { label: 'Demand Urgency / Availability', weight: 40, color: 'bg-teal-600' },
  { label: 'Road Distance Proximity', weight: 25, color: 'bg-sky-600' },
  { label: 'Source Stock Capacity', weight: 20, color: 'bg-emerald-600' },
  { label: 'Historical Reliability', weight: 15, color: 'bg-slate-600' },
];

const TECH_STACK = [
  'React 19',
  'Vite 6',
  'Tailwind CSS 4',
  'Framer Motion',
  'React Router',
  'Flask 3.1',
  'PostgreSQL (mwrs)',
  'JWT Auth',
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const consolePath = isAuthenticated ? '/dashboard' : '/login';
  const navLinks = [
    { label: 'Engines', href: '#engines' },
    { label: 'Lifecycle', href: '#lifecycle' },
    { label: 'Reliability', href: '#reliability' },
  ];

  return (
    <div className="min-h-screen bg-[#081221] text-slate-900 overflow-x-clip flex flex-col">
      {/* Sticky Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#081221]/92 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="h-9 w-9 rounded-xl bg-teal-500/15 border border-teal-400/30 flex items-center justify-center">
              <Layers className="h-5 w-5 text-teal-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white tracking-tight leading-none">
                {ENV.APP_NAME}
              </p>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider mt-0.5">
                Inventory Platform
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-slate-300">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-teal-300 transition-colors"
              >
                {link.label}
              </a>
            ))}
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
                <FlaskConical className="h-3 w-3 shrink-0" />
              ) : (
                <Database className="h-3 w-3 shrink-0" />
              )}
              {isDemoMode() ? 'Demo Preview' : 'Live Flask API'}
            </span>

            <Link
              to={consolePath}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-[#081221] px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Open Console
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="md:hidden rounded-lg p-2 text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#0B192C] px-5 py-4 space-y-3">
            <nav className="flex flex-col space-y-2 text-sm font-medium text-slate-200">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="py-1.5 hover:text-teal-300 transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="pt-2 border-t border-white/10 flex flex-col gap-2.5">
              <span
                className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium border ${
                  isDemoMode()
                    ? 'border-amber-400/30 bg-amber-500/10 text-amber-200'
                    : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                }`}
              >
                {isDemoMode() ? (
                  <FlaskConical className="h-3 w-3 shrink-0" />
                ) : (
                  <Database className="h-3 w-3 shrink-0" />
                )}
                {isDemoMode() ? 'Demo Preview' : 'Live Flask API'}
              </span>
              <Link
                to={consolePath}
                onClick={() => setMobileNavOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-[#081221] px-4 py-2.5 text-sm font-semibold transition-colors"
              >
                Open Console
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* HERO SECTION — Dark Navy */}
        <section className="relative bg-[#081221] text-white py-14 sm:py-20 lg:py-24 overflow-hidden">
          <div
            className="pointer-events-none absolute -top-24 left-1/4 h-[380px] w-[380px] rounded-full bg-teal-500/10 blur-[110px]"
            aria-hidden="true"
          />

          <div className="relative max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              variants={staggerContainer(0.08, 0.04)}
              initial="hidden"
              animate="visible"
              className="lg:col-span-6 space-y-6"
            >
              <motion.div variants={fadeUpItem}>
                <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/25 bg-teal-500/10 px-3.5 py-1.5 text-xs font-medium text-teal-300">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  Smart Multi-Warehouse Stock Redistribution
                </span>
              </motion.div>

              <motion.h1
                variants={fadeUpItem}
                className="text-3xl sm:text-5xl lg:text-[48px] font-bold tracking-tight leading-[1.12] text-white"
              >
                Intelligent Inventory.{' '}
                <span className="text-teal-400">Smarter Redistribution.</span>
              </motion.h1>

              <motion.p
                variants={fadeUpItem}
                className="text-sm sm:text-base lg:text-[17px] text-slate-300 leading-relaxed max-w-xl"
              >
                Connect warehouses, identify inventory risks, optimize stock transfers, and
                streamline operations through intelligent, transaction-safe multi-warehouse
                inventory management.
              </motion.p>

              <motion.div variants={fadeUpItem} className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#081221] px-6 py-3 text-sm font-semibold transition-colors shadow-[0_8px_24px_-8px_rgba(20,184,166,0.5)]"
                >
                  Launch Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#engines"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white px-5 py-3 text-sm font-medium transition-colors"
                >
                  Explore E1–E4 Engines
                </a>
              </motion.div>

              <motion.div
                variants={fadeUpItem}
                className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 max-w-lg"
              >
                <div>
                  <p className="text-base sm:text-lg font-bold text-white tabular-nums">4 Engines</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Modular E1–E4 Core</p>
                </div>
                <div>
                  <p className="text-base sm:text-lg font-bold text-teal-300 tabular-nums">40/25/20/15</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Source Ranking Weights</p>
                </div>
                <div>
                  <p className="text-base sm:text-lg font-bold text-emerald-300 tabular-nums">ACID Safe</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">PostgreSQL Ledger</p>
                </div>
              </motion.div>
            </motion.div>

            <div className="lg:col-span-6 w-full">
              <AnimatedWarehouseNetwork />
            </div>
          </div>
        </section>

        {/* SECTION 1: PLATFORM OVERVIEW — White */}
        <section id="overview" className="bg-white py-16 sm:py-20 border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
            <motion.div
              variants={scrollReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some' }}
              className="grid lg:grid-cols-12 gap-6 lg:gap-12 items-end"
            >
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
                  Platform Overview
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-2">
                  Built to balance stock across fast-moving fulfillment networks
                </h2>
              </div>
              <p className="lg:col-span-5 text-sm text-slate-600 leading-relaxed">
                In quick-commerce operations, one warehouse can face a stockout while another holds
                excess reserve inventory. InStock turns shortage detection, source selection, and
                stock transfer execution into one governed workflow.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {OVERVIEW_PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <motion.div
                    key={pillar.title}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.45, delay: idx * 0.06, ease: HERO_EASE }}
                    className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-6 space-y-3 hover:border-teal-300 transition-colors"
                  >
                    <div className="h-10 w-10 rounded-xl bg-teal-600 text-white flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">{pillar.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{pillar.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 2: FOUR-ENGINE ARCHITECTURE — Soft Slate */}
        <section id="engines" className="bg-[#F4F6F9] py-16 sm:py-20 border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
            <motion.div
              variants={scrollReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some' }}
              className="max-w-2xl"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
                Four-Engine Architecture
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-2">
                Specialized engines for every stage of redistribution
              </h2>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                Each module owns a single operational boundary — separating risk analysis, route
                optimization, database transactions, and workflow coordination cleanly.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
              {ENGINES.map((engine, idx) => {
                const Icon = engine.icon;
                return (
                  <motion.article
                    key={engine.code}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.45, delay: idx * 0.06, ease: HERO_EASE }}
                    whileHover={{ y: -3 }}
                    className="h-full rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_10px_24px_-12px_rgba(15,23,42,0.12)] hover:border-teal-300 transition-all flex flex-col"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${engine.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span
                        className={`font-mono text-xs font-bold px-2.5 py-0.5 rounded-full border ${engine.badge}`}
                      >
                        {engine.code}
                      </span>
                    </div>

                    <h3 className="text-[15px] font-semibold text-slate-900 mt-4 leading-snug">
                      {engine.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {engine.description}
                    </p>

                    <ul className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-700 flex-1">
                      {engine.items.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="h-3.5 w-3.5 text-teal-600 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 3: HOW INSTOCK WORKS — White */}
        <section id="how-it-works" className="bg-white py-16 sm:py-20 border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
            <motion.div
              variants={scrollReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some' }}
              className="text-center max-w-2xl mx-auto"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
                How InStock Works
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-2">
                From shortage alert to reconciled stock in four phases
              </h2>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                Every redistribution follows a deterministic, auditable path with zero manual
                guesswork or over-allocation risk.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {HOW_IT_WORKS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.step}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.45, delay: idx * 0.06, ease: HERO_EASE }}
                    className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-6 flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-2xl font-bold text-teal-600/80">
                        {item.step}
                      </span>
                      <div className="h-9 w-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700">
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 4: WAREHOUSE REDISTRIBUTION LIFECYCLE — Dark Navy */}
        <section id="lifecycle" className="bg-[#0B192C] text-white py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
            <motion.div
              variants={scrollReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some' }}
              className="text-center max-w-2xl mx-auto"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-400">
                Warehouse Redistribution Lifecycle
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-2 text-white">
                Ten governed milestones from monitoring to ledger update
              </h2>
              <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                Invalid state transitions are blocked by both the frontend state machine and
                authoritative PostgreSQL stored functions.
              </p>
            </motion.div>

            <LifecycleTimeline />
          </div>
        </section>

        {/* SECTION 5: INVENTORY INTELLIGENCE & RELIABILITY — White */}
        <section id="reliability" className="bg-white py-16 sm:py-20 border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10 items-start">
            <motion.div
              variants={scrollReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some' }}
              className="lg:col-span-6 space-y-5"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
                Inventory Intelligence &amp; Reliability
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Engineered for operational accuracy and concurrent safety
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                The frontend never fabricates reservation successes or modifies stock balances
                directly. All authoritative inventory locks, role permissions, and audit entries
                are enforced server-side by Flask and PostgreSQL.
              </p>

              <ul className="space-y-3 pt-1 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Row-level locking protects concurrent allocation requests from over-reservation.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Idempotency keys prevent duplicate stock movements on network retries.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>JWT token revocation persists across sessions via the backend blocklist table.</span>
                </li>
              </ul>

              <div className="pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                  Technical Stack
                </p>
                <div className="flex flex-wrap gap-2">
                  {TECH_STACK.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* E2 Weighted Source Scoring Breakdown Card */}
            <motion.div
              variants={scrollReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some' }}
              className="lg:col-span-6 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    E2 Weighted Source Scoring Model
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Kept strictly separate from Dijkstra shortest-path route calculation
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
                  Σ = 100%
                </span>
              </div>

              <div className="space-y-4">
                {SCORING_FACTORS.map((factor) => (
                  <div key={factor.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{factor.label}</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {factor.weight}%
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-200/80 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${factor.weight}%` }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{ duration: 0.7, ease: HERO_EASE }}
                        className={`h-full rounded-full ${factor.color}`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-200/80 grid grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl bg-white border border-slate-200 p-3.5">
                  <p className="text-slate-500 text-[11px]">Data Authority</p>
                  <p className="font-semibold text-slate-900 mt-0.5">PostgreSQL + Flask API</p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 p-3.5">
                  <p className="text-slate-500 text-[11px]">Preview Support</p>
                  <p className="font-semibold text-slate-900 mt-0.5">Isolated Demo Mode</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* SECTION 6: KEY PLATFORM CAPABILITIES — Soft Slate */}
        <section id="capabilities" className="bg-[#F4F6F9] py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
            <motion.div
              variants={scrollReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some' }}
              className="max-w-2xl"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
                Key Platform Capabilities
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-2">
                Everything operations teams need in one console
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {CAPABILITIES.map((cap, idx) => {
                const Icon = cap.icon;
                return (
                  <motion.div
                    key={cap.title}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.4, delay: idx * 0.05, ease: HERO_EASE }}
                    className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-teal-300 transition-colors space-y-3"
                  >
                    <div className="h-9 w-9 rounded-xl bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900">{cap.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{cap.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 7: CALL TO ACTION — Deep Navy */}
        <section className="bg-[#0B192C] text-white py-16 sm:py-20 border-t border-white/10">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <motion.div
              variants={scrollReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some' }}
              className="rounded-2xl border border-teal-400/20 bg-[#112240]/90 p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
            >
              <div className="space-y-2.5 max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-widest text-teal-400">
                  Ready to Operate
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Open the InStock operations console
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Monitor stock risk, run source selection, approve transfers, and track shipments
                  across your multi-warehouse network.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#081221] px-6 py-3 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Launch Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white px-5 py-3 text-sm font-medium transition-colors whitespace-nowrap"
                >
                  Sign In
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Complete 5-Column Production Footer */}
      <SiteFooter />
    </div>
  );
}
