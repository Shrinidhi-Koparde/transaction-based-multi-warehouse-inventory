import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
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
      {/* Desktop / Tablet clean 2×5 grid timeline */}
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
              <div className="h-full rounded-2xl border border-[#E2E8F0] bg-white hover:border-[#0D9488] shadow-[0_1px_3px_rgba(23,43,77,0.04)] hover:shadow-[0_10px_24px_-14px_rgba(13,148,136,0.22)] p-4.5 transition-all flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="h-9 w-9 rounded-xl bg-[#F0FDFA] border border-[#99F6E4]/80 flex items-center justify-center text-[#0D9488] group-hover:bg-[#0D9488] group-hover:text-white group-hover:border-[#0D9488] transition-colors">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="font-mono text-[11px] font-bold text-[#0D9488] bg-[#F8FAFC] border border-[#E2E8F0] px-2 py-0.5 rounded-full">
                    {item.step}
                  </span>
                </div>
                <div>
                  <h3 className="text-[13px] font-semibold text-[#172B4D] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-[#64748B] mt-1 leading-relaxed">
                    {item.hint}
                  </p>
                </div>
              </div>

              {/* Subtle horizontal connector on large screens */}
              {!isLastInRow && !isLast && (
                <ArrowRight
                  className="hidden lg:block h-4 w-4 text-[#14B8A6]/70 absolute -right-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none"
                  aria-hidden="true"
                />
              )}
            </motion.li>
          );
        })}
      </ol>

      {/* Mobile vertical timeline */}
      <ol className="md:hidden relative space-y-3 pl-5 before:content-[''] before:absolute before:left-[18px] before:top-4 before:bottom-4 before:w-px before:bg-[#14B8A6]/35">
        {STEPS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.li
              key={item.step}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.25) }}
              className="relative pl-6"
            >
              <span className="absolute -left-[9px] top-4 h-4 w-4 rounded-full bg-white border-2 border-[#0D9488] shadow-xs" />
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-[0_1px_2px_rgba(23,43,77,0.04)] flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-[#F0FDFA] border border-[#99F6E4]/80 flex items-center justify-center text-[#0D9488] shrink-0">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold text-[#0D9488]">
                      {item.step}
                    </span>
                    <h3 className="text-xs font-semibold text-[#172B4D]">{item.title}</h3>
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-0.5 leading-snug">{item.hint}</p>
                </div>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
