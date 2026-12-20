import { motion } from 'framer-motion';
import { Building2, MapPin, Package, ShieldCheck, Truck, Warehouse } from 'lucide-react';
import { HERO_EASE, routeLineVariant, scaleFadeIn } from './motionVariants';

// Node coordinates in 0–100 space inside the dedicated stage (safe inset prevents clipping on mobile & desktop)
const NODES = [
  {
    id: 'regional',
    label: 'Regional Hub',
    shortLabel: 'Regional',
    status: 'Surplus',
    dot: 'bg-emerald-400',
    statusText: 'text-emerald-300',
    x: 50,
    y: 12,
    icon: Building2,
    border: 'border-teal-400/50',
    floatY: -3,
    duration: 5.8,
  },
  {
    id: 'mother-west',
    label: 'Mother Hub West',
    shortLabel: 'Mother W',
    status: 'Routing',
    dot: 'bg-teal-400',
    statusText: 'text-teal-300',
    x: 22,
    y: 48,
    icon: Warehouse,
    border: 'border-teal-400/40',
    floatY: 3,
    duration: 6.2,
  },
  {
    id: 'mother-east',
    label: 'Mother Hub East',
    shortLabel: 'Mother E',
    status: 'Balanced',
    dot: 'bg-sky-400',
    statusText: 'text-sky-300',
    x: 78,
    y: 48,
    icon: Warehouse,
    border: 'border-sky-400/35',
    floatY: -3,
    duration: 6.0,
  },
  {
    id: 'dark-north',
    label: 'Dark Store North',
    shortLabel: 'North',
    status: 'Restocking',
    dot: 'bg-amber-400',
    statusText: 'text-amber-300',
    x: 18,
    y: 86,
    icon: MapPin,
    border: 'border-amber-400/45',
    floatY: -2,
    duration: 5.4,
  },
  {
    id: 'dark-central',
    label: 'Dark Store Central',
    shortLabel: 'Central',
    status: 'Protected',
    dot: 'bg-emerald-400',
    statusText: 'text-emerald-300',
    x: 50,
    y: 86,
    icon: MapPin,
    border: 'border-emerald-400/40',
    floatY: 2.5,
    duration: 6.6,
  },
  {
    id: 'dark-south',
    label: 'Dark Store South',
    shortLabel: 'South',
    status: 'Balanced',
    dot: 'bg-teal-400',
    statusText: 'text-teal-300',
    x: 82,
    y: 86,
    icon: MapPin,
    border: 'border-teal-400/35',
    floatY: -2.5,
    duration: 5.9,
  },
];

// Curves connect dead-center to NODES coordinates in the exact same viewBox stage
const ROUTES = [
  { id: 'r1', d: 'M 50 12 Q 34 26 22 48', optimal: true, duration: 2.8, delay: 0.2 },
  { id: 'r2', d: 'M 50 12 Q 66 26 78 48', optimal: false, duration: 3.4, delay: 0.3 },
  { id: 'r3', d: 'M 22 48 Q 18 67 18 86', optimal: true, duration: 2.4, delay: 0.4 },
  { id: 'r4', d: 'M 22 48 Q 36 68 50 86', optimal: false, duration: 3.5, delay: 0.5 },
  { id: 'r5', d: 'M 78 48 Q 64 68 50 86', optimal: false, duration: 3.5, delay: 0.55 },
  { id: 'r6', d: 'M 78 48 Q 82 67 82 86', optimal: true, duration: 2.6, delay: 0.6 },
  { id: 'r7', d: 'M 22 48 L 78 48', optimal: false, duration: 4.0, delay: 0.65 },
];

export function AnimatedWarehouseNetwork() {
  return (
    <motion.div
      variants={scaleFadeIn}
      initial="hidden"
      animate="visible"
      className="w-full max-w-[560px] mx-auto rounded-2xl border border-white/10 bg-[#0B192C] shadow-[0_24px_60px_-18px_rgba(2,6,23,0.85)] overflow-hidden"
      aria-label="Animated multi-warehouse redistribution network"
    >
      {/* Top header strip */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#081221]/90 px-4 py-3 text-[11px]">
        <span className="inline-flex items-center gap-2 font-medium text-slate-200">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-70" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-400" />
          </span>
          Multi-Tier Warehouse Topology
        </span>
        <span className="font-mono text-[10px] font-medium text-teal-300 bg-teal-500/10 border border-teal-400/20 px-2 py-0.5 rounded-full">
          Dijkstra Optimal Paths
        </span>
      </div>

      {/* Dedicated safe-padded stage so nodes & edges never clip at any viewport */}
      <div className="relative px-4 sm:px-6 py-5 bg-[radial-gradient(circle_at_50%_15%,rgba(20,184,166,0.10),transparent_60%)]">
        {/* Subtle technical grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.09]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(148,163,184,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.45) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
          aria-hidden="true"
        />

        <div className="relative w-full aspect-[4/3] sm:aspect-[16/11]">
          {/* SVG connections share exact stage dimensions */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full pointer-events-none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="instockOptimalLine" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#14B8A6" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
            </defs>

            {ROUTES.map((route) => (
              <motion.path
                key={route.id}
                d={route.d}
                fill="none"
                stroke={route.optimal ? 'url(#instockOptimalLine)' : 'rgba(148,163,184,0.32)'}
                strokeWidth={route.optimal ? '0.75' : '0.4'}
                strokeDasharray={route.optimal ? 'none' : '1.4 1.6'}
                strokeLinecap="round"
                variants={routeLineVariant(route.delay)}
                initial="hidden"
                animate="visible"
              />
            ))}

            {ROUTES.filter((r) => r.optimal).map((route) => (
              <circle key={`dot-${route.id}`} r="1.25" fill="#5EEAD4">
                <animateMotion
                  dur={`${route.duration}s`}
                  repeatCount="indefinite"
                  begin={`${route.delay + 0.4}s`}
                  path={route.d}
                />
              </circle>
            ))}
          </svg>

          {/* Nodes anchored directly in safe inner region */}
          {NODES.map((node, index) => {
            const Icon = node.icon;
            return (
              <motion.div
                key={node.id}
                style={{
                  left: `${node.x}%`,
                  top: `${node.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, delay: 0.14 + index * 0.06, ease: HERO_EASE }}
                className="absolute z-10"
              >
                <motion.div
                  animate={{ y: [0, node.floatY, 0] }}
                  transition={{ duration: node.duration, repeat: Infinity, ease: 'easeInOut' }}
                  whileHover={{ scale: 1.04 }}
                  className={`rounded-xl border ${node.border} bg-[#0F213B]/95 backdrop-blur-sm px-2 py-1.5 sm:px-2.5 sm:py-2 shadow-[0_10px_24px_-10px_rgba(2,6,23,0.9)] flex items-center gap-1.5 sm:gap-2 cursor-default`}
                >
                  <div className="h-6 w-6 sm:h-7 sm:w-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                    <Icon className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-teal-300" />
                  </div>
                  <div className="text-left min-w-0">
                    <p className="hidden sm:block text-[11px] font-semibold text-white whitespace-nowrap leading-tight">
                      {node.label}
                    </p>
                    <p className="sm:hidden text-[10px] font-semibold text-white whitespace-nowrap leading-tight">
                      {node.shortLabel}
                    </p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${node.dot}`} />
                      <span className={`text-[9px] sm:text-[10px] font-medium whitespace-nowrap ${node.statusText}`}>
                        {node.status}
                      </span>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Bottom legend strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#081221]/90 px-4 py-2.5 text-[11px] text-slate-300">
        <div className="flex items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-teal-400" />
            Active Redistribution
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-slate-500" />
            Relay Route
          </span>
        </div>
        <div className="flex items-center gap-3 text-[10px] sm:text-[11px]">
          <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
            <ShieldCheck className="h-3.5 w-3.5" />
            ACID Safe
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 text-teal-300 font-medium">
            <Package className="h-3.5 w-3.5" />
            <Truck className="h-3.5 w-3.5" />
            Tracked
          </span>
        </div>
      </div>
    </motion.div>
  );
}
