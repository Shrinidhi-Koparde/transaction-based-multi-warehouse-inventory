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
    dot: 'bg-[#16A34A]',
    statusText: 'text-[#15803D]',
    x: 50,
    y: 12,
    icon: Building2,
    iconBg: 'bg-[#F0FDFA] text-[#0D9488] border-[#99F6E4]',
    border: 'border-[#0D9488]/40',
    floatY: -2.5,
    duration: 5.8,
  },
  {
    id: 'mother-west',
    label: 'Mother Hub West',
    shortLabel: 'Mother W',
    status: 'Routing',
    dot: 'bg-[#0D9488]',
    statusText: 'text-[#0F766E]',
    x: 22,
    y: 48,
    icon: Warehouse,
    iconBg: 'bg-[#F0FDFA] text-[#0D9488] border-[#99F6E4]',
    border: 'border-[#14B8A6]/45',
    floatY: 2.5,
    duration: 6.2,
  },
  {
    id: 'mother-east',
    label: 'Mother Hub East',
    shortLabel: 'Mother E',
    status: 'Balanced',
    dot: 'bg-sky-500',
    statusText: 'text-sky-700',
    x: 78,
    y: 48,
    icon: Warehouse,
    iconBg: 'bg-sky-50 text-sky-600 border-sky-200',
    border: 'border-sky-300',
    floatY: -2.5,
    duration: 6.0,
  },
  {
    id: 'dark-north',
    label: 'Dark Store North',
    shortLabel: 'North',
    status: 'Restocking',
    dot: 'bg-[#F59E0B]',
    statusText: 'text-amber-700',
    x: 18,
    y: 86,
    icon: MapPin,
    iconBg: 'bg-amber-50 text-[#D97706] border-amber-200',
    border: 'border-amber-300',
    floatY: -2,
    duration: 5.4,
  },
  {
    id: 'dark-central',
    label: 'Dark Store Central',
    shortLabel: 'Central',
    status: 'Protected',
    dot: 'bg-[#16A34A]',
    statusText: 'text-[#15803D]',
    x: 50,
    y: 86,
    icon: MapPin,
    iconBg: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
    border: 'border-emerald-300',
    floatY: 2,
    duration: 6.6,
  },
  {
    id: 'dark-south',
    label: 'Dark Store South',
    shortLabel: 'South',
    status: 'Balanced',
    dot: 'bg-[#14B8A6]',
    statusText: 'text-[#0F766E]',
    x: 82,
    y: 86,
    icon: MapPin,
    iconBg: 'bg-[#F0FDFA] text-[#0D9488] border-[#99F6E4]',
    border: 'border-[#E2E8F0]',
    floatY: -2,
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
      className="w-full max-w-[580px] mx-auto rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_16px_40px_-20px_rgba(23,43,77,0.16)] overflow-hidden"
      aria-label="Animated multi-warehouse redistribution network"
    >
      {/* Top header strip */}
      <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-[11px]">
        <span className="inline-flex items-center gap-2 font-semibold text-[#172B4D]">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#14B8A6] opacity-60" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0D9488]" />
          </span>
          Multi-Tier Warehouse Topology
        </span>
        <span className="font-mono text-[10px] font-semibold text-[#0D9488] bg-[#F0FDFA] border border-[#99F6E4] px-2.5 py-0.5 rounded-full">
          Dijkstra Optimal Paths
        </span>
      </div>

      {/* Dedicated safe-padded light stage so nodes & edges never clip at any viewport */}
      <div className="relative px-4 sm:px-6 py-6 bg-[#FFFFFF]">
        {/* Crisp subtle engineering grid */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(226,232,240,0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(226,232,240,0.55) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
          aria-hidden="true"
        />
        {/* Gentle ambient tint */}
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(20,184,166,0.08),transparent_62%)]"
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
              <linearGradient id="instockOptimalLight" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0D9488" />
                <stop offset="100%" stopColor="#0284C7" />
              </linearGradient>
            </defs>

            {ROUTES.map((route) => (
              <motion.path
                key={route.id}
                d={route.d}
                fill="none"
                stroke={route.optimal ? 'url(#instockOptimalLight)' : '#94A3B8'}
                strokeOpacity={route.optimal ? 0.95 : 0.45}
                strokeWidth={route.optimal ? '0.85' : '0.45'}
                strokeDasharray={route.optimal ? 'none' : '1.6 1.6'}
                strokeLinecap="round"
                variants={routeLineVariant(route.delay)}
                initial="hidden"
                animate="visible"
              />
            ))}

            {ROUTES.filter((r) => r.optimal).map((route) => (
              <circle key={`dot-${route.id}`} r="1.4" fill="#0D9488">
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
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, delay: 0.14 + index * 0.06, ease: HERO_EASE }}
                className="absolute z-10"
              >
                <motion.div
                  animate={{ y: [0, node.floatY, 0] }}
                  transition={{ duration: node.duration, repeat: Infinity, ease: 'easeInOut' }}
                  whileHover={{ scale: 1.03 }}
                  className={`rounded-xl border ${node.border} bg-white px-2.5 py-1.5 sm:px-3 sm:py-2 shadow-[0_8px_20px_-10px_rgba(23,43,77,0.18)] flex items-center gap-2 cursor-default`}
                >
                  <div className={`h-6 w-6 sm:h-7 sm:w-7 rounded-lg border flex items-center justify-center shrink-0 ${node.iconBg}`}>
                    <Icon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  </div>
                  <div className="text-left min-w-0">
                    <p className="hidden sm:block text-[11px] font-semibold text-[#172B4D] whitespace-nowrap leading-tight">
                      {node.label}
                    </p>
                    <p className="sm:hidden text-[10px] font-semibold text-[#172B4D] whitespace-nowrap leading-tight">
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
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-[11px] text-[#64748B]">
        <div className="flex items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#172B4D]">
            <span className="h-2 w-2 rounded-full bg-[#0D9488]" />
            Active Redistribution
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-slate-400" />
            Relay Route
          </span>
        </div>
        <div className="flex items-center gap-3 text-[10px] sm:text-[11px]">
          <span className="inline-flex items-center gap-1 text-[#16A34A] font-semibold">
            <ShieldCheck className="h-3.5 w-3.5" />
            ACID Safe
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 text-[#0D9488] font-medium">
            <Package className="h-3.5 w-3.5" />
            <Truck className="h-3.5 w-3.5" />
            Tracked
          </span>
        </div>
      </div>
    </motion.div>
  );
}
