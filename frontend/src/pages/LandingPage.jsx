import { useEffect, useState } from 'react';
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
  { label: 'Demand Urgency / Availability', weight: 40, color: 'bg-[#0D9488]' },
  { label: 'Road Distance Proximity', weight: 25, color: 'bg-sky-600' },
  { label: 'Source Stock Capacity', weight: 20, color: 'bg-[#16A34A]' },
  { label: 'Historical Reliability', weight: 15, color: 'bg-[#64748B]' },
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const consolePath = isAuthenticated ? '/dashboard' : '/login';
  const navLinks = [
    { label: 'Overview', href: '#overview' },
    { label: 'Engines', href: '#engines' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Lifecycle', href: '#lifecycle' },
    { label: 'Reliability', href: '#reliability' },
  ];

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#172B4D] overflow-x-clip flex flex-col">
      {/* Sticky Light Navigation Bar */}
      <header
        className={`sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md transition-shadow duration-200 ${
          scrolled ? 'shadow-[0_4px_16px_-8px_rgba(23,43,77,0.12)]' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="h-9 w-9 rounded-xl bg-[#0D9488] flex items-center justify-center shadow-xs">
              <Layers className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#172B4D] tracking-tight leading-none">
                {ENV.APP_NAME}
              </p>
              <p className="text-[10px] text-[#64748B] uppercase tracking-wider mt-0.5 font-medium">
                Inventory Platform
              </p>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-7 text-[13px] font-medium text-[#172B4D]">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#0D9488] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium border ${
                isDemoMode()
                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              }`}
            >
              {isDemoMode() ? (
                <FlaskConical className="h-3 w-3 text-[#F59E0B] shrink-0" />
              ) : (
                <Database className="h-3 w-3 text-[#16A34A] shrink-0" />
              )}
              {isDemoMode() ? 'Demo Preview' : 'Live Flask API'}
            </span>

            <Link
              to={consolePath}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shadow-xs"
            >
              Open Console
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="lg:hidden rounded-lg p-2 text-[#172B4D] hover:text-[#0D9488] hover:bg-[#F8FAFC] cursor-pointer"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden border-t border-[#E2E8F0] bg-white px-5 py-4 space-y-3 shadow-md">
            <nav className="flex flex-col space-y-1.5 text-sm font-medium text-[#172B4D]">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="py-1.5 px-2 rounded-lg hover:bg-[#F8FAFC] hover:text-[#0D9488] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="pt-3 border-t border-[#E2E8F0] flex flex-col gap-2.5">
              <span
                className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium border ${
                  isDemoMode()
                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                }`}
              >
                {isDemoMode() ? (
                  <FlaskConical className="h-3 w-3 text-[#F59E0B] shrink-0" />
                ) : (
                  <Database className="h-3 w-3 text-[#16A34A] shrink-0" />
                )}
                {isDemoMode() ? 'Demo Preview' : 'Live Flask API'}
              </span>
              <Link
                to={consolePath}
                onClick={() => setMobileNavOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 py-2.5 text-sm font-semibold transition-colors"
              >
                Open Console
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* HERO SECTION — Clean White */}
        <section className="relative bg-[#FFFFFF] py-16 sm:py-20 lg:py-24 border-b border-[#E2E8F0] overflow-hidden">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            <motion.div
              variants={staggerContainer(0.08, 0.04)}
              initial="hidden"
              animate="visible"
              className="lg:col-span-6 space-y-6"
            >
              <motion.div variants={fadeUpItem}>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#99F6E4] bg-[#F0FDFA] px-3.5 py-1.5 text-xs font-semibold text-[#0D9488]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  Smart Multi-Warehouse Stock Redistribution
                </span>
              </motion.div>

              <motion.h1
                variants={fadeUpItem}
                className="text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight leading-[1.1] text-[#172B4D]"
              >
                Intelligent Inventory.{' '}
                <span className="text-[#0D9488]">Smarter Redistribution.</span>
              </motion.h1>

              <motion.p
                variants={fadeUpItem}
                className="text-base sm:text-[17px] text-[#64748B] leading-relaxed max-w-xl"
              >
                Connect warehouses, identify inventory risks, optimize stock transfers, and
                streamline operations through intelligent, transaction-safe multi-warehouse
                inventory management.
              </motion.p>

              <motion.div variants={fadeUpItem} className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white px-6 py-3 text-sm font-semibold transition-colors shadow-[0_6px_16px_-6px_rgba(13,148,136,0.45)]"
                >
                  Launch Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#engines"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:border-[#0D9488] hover:text-[#0D9488] text-[#172B4D] px-5 py-3 text-sm font-semibold transition-colors shadow-[0_1px_2px_rgba(23,43,77,0.04)]"
                >
                  Explore E1–E4 Engines
                </a>
              </motion.div>

              <motion.div
                variants={fadeUpItem}
                className="grid grid-cols-3 gap-5 pt-7 border-t border-[#E2E8F0] max-w-lg"
              >
                <div>
                  <p className="text-base sm:text-lg font-bold text-[#172B4D] tabular-nums">4 Engines</p>
                  <p className="text-[11px] text-[#64748B] mt-0.5">Modular E1–E4 Core</p>
                </div>
                <div>
                  <p className="text-base sm:text-lg font-bold text-[#0D9488] tabular-nums">40/25/20/15</p>
                  <p className="text-[11px] text-[#64748B] mt-0.5">Source Ranking Weights</p>
                </div>
                <div>
                  <p className="text-base sm:text-lg font-bold text-[#16A34A] tabular-nums">ACID Safe</p>
                  <p className="text-[11px] text-[#64748B] mt-0.5">PostgreSQL Ledger</p>
                </div>
              </motion.div>
            </motion.div>

            <div className="lg:col-span-6 w-full">
              <AnimatedWarehouseNetwork />
            </div>
          </div>
        </section>

        {/* SECTION 1: PLATFORM OVERVIEW — Secondary Light Grey */}
        <section id="overview" className="bg-[#F8FAFC] py-16 sm:py-22 border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
            <motion.div
              variants={scrollReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some' }}
              className="grid lg:grid-cols-12 gap-6 lg:gap-12 items-end"
            >
              <div className="lg:col-span-7">
                <p className="text-xs font-bold uppercase tracking-widest text-[#0D9488]">
                  Platform Overview
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172B4D] mt-2">
                  Built to balance stock across fast-moving fulfillment networks
                </h2>
              </div>
              <p className="lg:col-span-5 text-sm text-[#64748B] leading-relaxed">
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
                    className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-3 shadow-[0_1px_3px_rgba(23,43,77,0.04)] hover:border-[#0D9488] hover:shadow-[0_10px_24px_-16px_rgba(13,148,136,0.28)] transition-all"
                  >
                    <div className="h-10 w-10 rounded-xl bg-[#F0FDFA] border border-[#99F6E4]/80 text-[#0D9488] flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-semibold text-[#172B4D]">{pillar.title}</h3>
                    <p className="text-sm text-[#64748B] leading-relaxed">{pillar.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 2: FOUR-ENGINE ARCHITECTURE — White */}
        <section id="engines" className="bg-[#FFFFFF] py-16 sm:py-22 border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
            <motion.div
              variants={scrollReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some' }}
              className="max-w-2xl"
            >
              <p className="text-xs font-bold uppercase tracking-widest text-[#0D9488]">
                Four-Engine Architecture
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172B4D] mt-2">
                Specialized engines for every stage of redistribution
              </h2>
              <p className="text-sm text-[#64748B] mt-3 leading-relaxed">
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
                    className="h-full rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(23,43,77,0.04)] hover:shadow-[0_12px_28px_-14px_rgba(13,148,136,0.22)] hover:border-[#0D9488] transition-all flex flex-col"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="h-10 w-10 rounded-xl border border-[#99F6E4]/80 bg-[#F0FDFA] text-[#0D9488] flex items-center justify-center shrink-0">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full border border-[#99F6E4] bg-[#F0FDFA] text-[#0D9488]">
                        {engine.code}
                      </span>
                    </div>

                    <h3 className="text-[15px] font-semibold text-[#172B4D] mt-4 leading-snug">
                      {engine.title}
                    </h3>
                    <p className="text-xs text-[#64748B] mt-2 leading-relaxed">
                      {engine.description}
                    </p>

                    <ul className="mt-4 pt-4 border-t border-[#E2E8F0]/80 space-y-2 text-xs text-[#172B4D] flex-1">
                      {engine.items.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="h-3.5 w-3.5 text-[#0D9488] shrink-0 mt-0.5" />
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

        {/* SECTION 3: HOW INSTOCK WORKS — Secondary Light Grey */}
        <section id="how-it-works" className="bg-[#F8FAFC] py-16 sm:py-22 border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
            <motion.div
              variants={scrollReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some' }}
              className="text-center max-w-2xl mx-auto"
            >
              <p className="text-xs font-bold uppercase tracking-widest text-[#0D9488]">
                How InStock Works
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172B4D] mt-2">
                From shortage alert to reconciled stock in four phases
              </h2>
              <p className="text-sm text-[#64748B] mt-3 leading-relaxed">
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
                    className="rounded-2xl border border-[#E2E8F0] bg-white p-6 flex flex-col gap-3 shadow-[0_1px_3px_rgba(23,43,77,0.04)] hover:border-[#14B8A6] transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-2xl font-bold text-[#0D9488]">
                        {item.step}
                      </span>
                      <div className="h-9 w-9 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#0D9488]">
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>
                    <h3 className="text-sm font-semibold text-[#172B4D]">{item.title}</h3>
                    <p className="text-xs text-[#64748B] leading-relaxed">{item.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 4: WAREHOUSE REDISTRIBUTION LIFECYCLE — White */}
        <section id="lifecycle" className="bg-[#FFFFFF] py-16 sm:py-22 border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
            <motion.div
              variants={scrollReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some' }}
              className="text-center max-w-2xl mx-auto"
            >
              <p className="text-xs font-bold uppercase tracking-widest text-[#0D9488]">
                Warehouse Redistribution Lifecycle
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-2 text-[#172B4D]">
                Ten governed milestones from monitoring to ledger update
              </h2>
              <p className="text-sm text-[#64748B] mt-3 leading-relaxed">
                Invalid state transitions are blocked by both the frontend state machine and
                authoritative PostgreSQL stored functions.
              </p>
            </motion.div>

            <LifecycleTimeline />
          </div>
        </section>

        {/* SECTION 5: INVENTORY INTELLIGENCE & RELIABILITY — Secondary Light Grey */}
        <section id="reliability" className="bg-[#F8FAFC] py-16 sm:py-22 border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10 items-start">
            <motion.div
              variants={scrollReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some' }}
              className="lg:col-span-6 space-y-5"
            >
              <p className="text-xs font-bold uppercase tracking-widest text-[#0D9488]">
                Inventory Intelligence &amp; Reliability
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172B4D]">
                Engineered for operational accuracy and concurrent safety
              </h2>
              <p className="text-sm text-[#64748B] leading-relaxed">
                The frontend never fabricates reservation successes or modifies stock balances
                directly. All authoritative inventory locks, role permissions, and audit entries
                are enforced server-side by Flask and PostgreSQL.
              </p>

              <ul className="space-y-3 pt-1 text-sm text-[#172B4D]">
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>Row-level locking protects concurrent allocation requests from over-reservation.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>Idempotency keys prevent duplicate stock movements on network retries.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>JWT token revocation persists across sessions via the backend blocklist table.</span>
                </li>
              </ul>

              <div className="pt-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-2.5">
                  Technical Stack
                </p>
                <div className="flex flex-wrap gap-2">
                  {TECH_STACK.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1 text-xs font-medium text-[#172B4D] shadow-[0_1px_2px_rgba(23,43,77,0.03)]"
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
              className="lg:col-span-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7 space-y-5 shadow-[0_1px_3px_rgba(23,43,77,0.04)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-[#172B4D]">
                    E2 Weighted Source Scoring Model
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Kept strictly separate from Dijkstra shortest-path route calculation
                  </p>
                </div>
                <span className="font-mono text-xs font-bold text-[#0D9488] bg-[#F0FDFA] border border-[#99F6E4] px-2.5 py-0.5 rounded-full">
                  Σ = 100%
                </span>
              </div>

              <div className="space-y-4">
                {SCORING_FACTORS.map((factor) => (
                  <div key={factor.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#172B4D]">{factor.label}</span>
                      <span className="font-bold text-[#172B4D] tabular-nums">
                        {factor.weight}%
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#F1F5F9] overflow-hidden border border-[#E2E8F0]/60">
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

              <div className="pt-4 border-t border-[#E2E8F0] grid grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                  <p className="text-[#64748B] text-[11px]">Data Authority</p>
                  <p className="font-semibold text-[#172B4D] mt-0.5">PostgreSQL + Flask API</p>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                  <p className="text-[#64748B] text-[11px]">Preview Support</p>
                  <p className="font-semibold text-[#172B4D] mt-0.5">Isolated Demo Mode</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* SECTION 6: KEY PLATFORM CAPABILITIES — White */}
        <section id="capabilities" className="bg-[#FFFFFF] py-16 sm:py-22 border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
            <motion.div
              variants={scrollReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some' }}
              className="max-w-2xl"
            >
              <p className="text-xs font-bold uppercase tracking-widest text-[#0D9488]">
                Key Platform Capabilities
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172B4D] mt-2">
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
                    className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(23,43,77,0.04)] hover:border-[#0D9488] hover:shadow-[0_10px_24px_-16px_rgba(13,148,136,0.22)] transition-all space-y-3"
                  >
                    <div className="h-9 w-9 rounded-xl bg-[#F0FDFA] border border-[#99F6E4]/80 text-[#0D9488] flex items-center justify-center">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <h3 className="text-sm font-semibold text-[#172B4D]">{cap.title}</h3>
                    <p className="text-xs text-[#64748B] leading-relaxed">{cap.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 7: FINAL CALL TO ACTION — Light Clean Card */}
        <section className="bg-[#F8FAFC] py-16 sm:py-20">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <motion.div
              variants={scrollReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 'some' }}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-8 sm:p-11 shadow-[0_8px_30px_-18px_rgba(23,43,77,0.12)] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative overflow-hidden"
            >
              <div
                className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0D9488] via-[#14B8A6] to-sky-500"
                aria-hidden="true"
              />
              <div className="space-y-2.5 max-w-xl">
                <p className="text-xs font-bold uppercase tracking-widest text-[#0D9488]">
                  Ready to Operate
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172B4D]">
                  Open the InStock operations console
                </h2>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  Monitor stock risk, run source selection, approve transfers, and track shipments
                  across your multi-warehouse network.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white px-6 py-3 text-sm font-semibold transition-colors whitespace-nowrap shadow-[0_6px_16px_-6px_rgba(13,148,136,0.45)]"
                >
                  Launch Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:border-[#0D9488] hover:text-[#0D9488] text-[#172B4D] px-5 py-3 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Sign In
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Complete 5-Column Light Footer */}
      <SiteFooter />
    </div>
  );
}
