import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  DatabaseZap,
  Lock,
  PackageCheck,
  Route,
  Send,
  Truck,
} from 'lucide-react';
import { HERO_EASE } from './motionVariants';

const STEPS = [
  {
    step: '01',
    title: 'Inventory Monitoring',
    hint: 'Track on-hand, reserved & safety buffers across tiers',
    icon: Activity,
  },
  {
    step: '02',
    title: 'Shortage Detection',
    hint: 'E1 flags low DOI & deficit vs reorder point',
    icon: AlertTriangle,
  },
  {
    step: '03',
    title: 'Source Warehouse Selection',
    hint: 'Filter active hubs with protected transferable surplus',
    icon: Route,
  },
  {
    step: '04',
    title: 'Recommendation',
    hint: 'E2 ranks sources (40/25/20/15) & computes Dijkstra path',
    icon: ClipboardCheck,
  },
  {
    step: '05',
    title: 'Manager Approval',
    hint: 'Authorize or reject transfer with required audit notes',
    icon: CheckCircle2,
  },
  {
    step: '06',
    title: 'Stock Reservation',
    hint: 'E3 locks inventory atomically inside PostgreSQL',
    icon: Lock,
  },
  {
    step: '07',
    title: 'Dispatch',
    hint: 'Confirm pickup & assign carrier with idempotency key',
    icon: Send,
  },
  {
    step: '08',
    title: 'In Transit',
    hint: 'Track movement & pending receipt quantities live',
    icon: Truck,
  },
  {
    step: '09',
    title: 'Receipt',
    hint: 'Verify actual delivered qty & log any discrepancies',
    icon: PackageCheck,
  },
  {
    step: '10',
    title: 'Inventory Update',
    hint: 'Reconcile ledger balances & refresh transfer status',
    icon: DatabaseZap,
  },
];

export function LifecycleTimeline() {
  return (
    <div className="relative">
      {/* Desktop / Tablet clean 2×5 grid timeline (zero cramped overflow) */}
      <ol className="hidden md:grid md:grid-cols-2 lg:grid-cols-5 gap-4">
        {STEPS.map((item, idx) => {
          const Icon = item.icon;
          const isLastInRow = (idx + 1) % 5 === 0;
          const isLast = idx === STEPS.length - 1;
          return (
            <motion.li
              key={item.step}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.4, delay: idx * 0.04, ease: HERO_EASE }}
              className="relative group"
            >
              <div className="h-full rounded-2xl border border-white/10 bg-[#112240]/70 hover:bg-[#112240] hover:border-teal-400/35 p-4 transition-colors flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <div className="h-9 w-9 rounded-xl bg-teal-500/15 border border-teal-400/25 flex items-center justify-center text-teal-300 group-hover:bg-teal-500/25 transition-colors">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-teal-400/80">
                    {item.step}
                  </span>
                </div>
                <div>
                  <h3 className="text-[13px] font-semibold text-white leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-slate-300/85 mt-1 leading-relaxed">
                    {item.hint}
                  </p>
                </div>
              </div>

              {/* Subtle horizontal connector on large screens */}
              {!isLastInRow && !isLast && (
                <ArrowRight
                  className="hidden lg:block h-4 w-4 text-teal-400/50 absolute -right-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none"
                  aria-hidden="true"
                />
              )}
            </motion.li>
          );
        })}
      </ol>

      {/* Mobile vertical timeline */}
      <ol className="md:hidden relative space-y-3 pl-5 before:content-[''] before:absolute before:left-[18px] before:top-4 before:bottom-4 before:w-px before:bg-teal-500/30">
        {STEPS.map((item, idx) => {
          const Icon = item.icon;
          const isLast = idx === STEPS.length - 1;
          return (
            <motion.li
              key={item.step}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.25) }}
              className="relative pl-6"
            >
              <span className="absolute -left-[9px] top-4 h-4 w-4 rounded-full bg-[#0B192C] border-2 border-teal-400 flex items-center justify-center" />
              <div className="rounded-xl border border-white/10 bg-[#112240]/80 p-3.5 flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-teal-500/15 border border-teal-400/25 flex items-center justify-center text-teal-300 shrink-0">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-semibold text-teal-400">
                      {item.step}
                    </span>
                    <h3 className="text-xs font-semibold text-white">{item.title}</h3>
                  </div>
                  <p className="text-[11px] text-slate-300/85 mt-0.5 leading-snug">{item.hint}</p>
                </div>
              </div>
              {!isLast && (
                <ArrowDown className="h-3 w-3 text-teal-400/40 mx-auto my-1 hidden" aria-hidden="true" />
              )}
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
