import { motion } from 'framer-motion';
import { Building2, MapPin, Package, Radio, ShieldCheck, Truck, Warehouse } from 'lucide-react';
import { HERO_EASE, routeLineVariant, scaleFadeIn } from './motionVariants';

const NODES = [
  {
    id: 'regional',
    label: 'Regional Hub',
    tier: 'Tier 1 · Origin',
    status: 'Surplus',
    statusColor: 'bg-emerald-400',
    x: 50,
    y: 16,
    icon: Building2,
    ring: 'border-teal-400/50 bg-teal-500/15',
    badge: 'text-emerald-300',
    floatY: -5,
    floatDuration: 5.8,
  },
  {
    id: 'mother-a',
    label: 'Mother Hub West',
    tier: 'Tier 2 · Relay',
    status: 'Routing',
    statusColor: 'bg-teal-400',
    x: 20,
    y: 48,
    icon: Warehouse,
    ring: 'border-teal-400/40 bg-[#112240]/90',
    badge: 'text-teal-300',
    floatY: 6,
    floatDuration: 6.4,
  },
  {
    id: 'mother-b',
    label: 'Mother Hub East',
    tier: 'Tier 2 · Buffer',
    status: 'Balanced',
    statusColor: 'bg-sky-400',
    x: 80,
    y: 48,
    icon: Warehouse,
    ring: 'border-sky-400/35 bg-[#112240]/90',
    badge: 'text-sky-300',
    floatY: -6,
    floatDuration: 6.1,
  },
  {
    id: 'dark-a',
    label: 'Dark Store North',
    tier: 'Tier 3 · Target',
    status: 'Restocking',
    statusColor: 'bg-amber-400',
    x: 16,
    y: 83,
    icon: MapPin,
    ring: 'border-amber-400/45 bg-[#112240]/90',
    badge: 'text-amber-300',
    floatY: -4,
    floatDuration: 5.2,
  },
  {
    id: 'dark-b',
    label: 'Dark Store Central',
    tier: 'Tier 3 · Active',
    status: 'Protected',
    statusColor: 'bg-emerald-400',
    x: 50,
    y: 86,
    icon: MapPin,
    ring: 'border-emerald-400/40 bg-[#112240]/90',
    badge: 'text-emerald-300',
    floatY: 5,
    floatDuration: 6.8,
  },
  {
    id: 'dark-c',
    label: 'Dark Store South',
    tier: 'Tier 3 · Active',
    status: 'Balanced',
    statusColor: 'bg-teal-400',
    x: 84,
    y: 83,
    icon: MapPin,
    ring: 'border-teal-400/35 bg-[#112240]/90',
    badge: 'text-teal-300',
    floatY: -5,
    floatDuration: 5.6,
  },
];

// Coordinates in 0-100 SVG viewBox space
const ROUTES = [
  { id: 'r1', d: 'M 50 18 Q 34 26 21 46', optimal: true, duration: 2.8, delay: 0.2 },
  { id: 'r2', d: 'M 50 18 Q 66 26 79 46', optimal: false, duration: 3.4, delay: 0.35 },
  { id: 'r3', d: 'M 20 51 Q 17 66 16 80', optimal: true, duration: 2.4, delay: 0.45 },
  { id: 'r4', d: 'M 22 51 Q 36 68 48 83', optimal: false, duration: 3.6, delay: 0.55 },
  { id: 'r5', d: 'M 78 51 Q 64 68 52 83', optimal: false, duration: 3.5, delay: 0.6 },
  { id: 'r6', d: 'M 80 51 Q 83 66 84 80', optimal: true, duration: 2.6, delay: 0.65 },
  { id: 'r7', d: 'M 24 48 L 76 48', optimal: false, duration: 4.2, delay: 0.7 },
];

export function AnimatedWarehouseNetwork() {
  return (
    <motion.div
      variants={scaleFadeIn}
      initial="hidden"
      animate="visible"
      className="relative w-full max-w-[600px] mx-auto aspect-[10/9] rounded-3xl border border-white/10 bg-[#0B192C]/75 backdrop-blur-xl shadow-[0_32px_90px_-20px_rgba(2,6,23,0.85)] overflow-hidden p-4 sm:p-6"
      aria-label="Animated multi-warehouse inventory redistribution network illustration"
    >
      {/* Subtle grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.35) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
        aria-hidden="true"
      />

      {/* Ambient radial lighting */}
      <div
        className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-64 w-64 rounded-full bg-teal-500/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-16 right-8 h-56 w-56 rounded-full bg-emerald-500/15 blur-3xl"
        aria-hidden="true"
      />

      {/* Top status bar */}
      <div className="relative z-20 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#081221]/80 px-3.5 py-2 text-[11px]">
        <span className="inline-flex items-center gap-2 font-medium text-slate-200">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-400" />
          </span>
          Dijkstra Route Topology
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-teal-300">
          <Radio className="h-3 w-3" />
          E1 · E2 · E3 · E4
        </span>
      </div>

      {/* SVG Network Connections + Moving Inventory Pulses */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full z-10 pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="optimalRouteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#10B981" stopOpacity="1" />
            <stop offset="100%" stopColor="#5EEAD4" stopOpacity="0.95" />
          </linearGradient>
          <filter id="routeGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="0.9" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Base dashed lines */}
        {ROUTES.map((route) => (
          <motion.path
            key={`base-${route.id}`}
            d={route.d}
            fill="none"
            stroke={route.optimal ? 'url(#optimalRouteGrad)' : 'rgba(148,163,184,0.32)'}
            strokeWidth={route.optimal ? '0.65' : '0.35'}
            strokeDasharray={route.optimal ? 'none' : '1.4 1.6'}
            filter={route.optimal ? 'url(#routeGlow)' : undefined}
            variants={routeLineVariant(route.delay)}
            initial="hidden"
            animate="visible"
          />
        ))}

        {/* Moving glowing inventory packets along optimal routes */}
        {ROUTES.filter((r) => r.optimal).map((route) => (
          <motion.circle
            key={`packet-${route.id}`}
            r="1.15"
            fill="#5EEAD4"
            filter="url(#routeGlow)"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{
              duration: route.duration,
              repeat: Infinity,
              delay: route.delay + 0.5,
              ease: 'easeInOut',
            }}
          >
            <animateMotion
              dur={`${route.duration}s`}
              repeatCount="indefinite"
              begin={`${route.delay + 0.5}s`}
              path={route.d}
            />
          </motion.circle>
        ))}

        {/* Secondary subtle pulse on cross-link */}
        <circle r="0.7" fill="#38BDF8" opacity="0.85">
          <animateMotion dur="4.2s" repeatCount="indefinite" begin="1s" path="M 24 48 L 76 48" />
        </circle>
      </svg>

      {/* Floating Warehouse Nodes */}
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
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: 0.55,
              delay: 0.18 + index * 0.08,
              ease: HERO_EASE,
            }}
            className="absolute z-20"
          >
            <motion.div
              animate={{ y: [0, node.floatY, 0] }}
              transition={{
                duration: node.floatDuration,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              whileHover={{ scale: 1.06, y: -2 }}
              className={`group flex flex-col items-center cursor-default`}
            >
              <div
                className={`rounded-2xl border ${node.ring} backdrop-blur-md px-2.5 py-2 sm:px-3 sm:py-2.5 shadow-[0_12px_28px_-10px_rgba(2,6,23,0.9)] flex items-center gap-2 transition-colors group-hover:border-teal-300/80`}
              >
                <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                  <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-teal-300" />
                </div>
                <div className="hidden sm:block text-left pr-1">
                  <p className="text-[11px] font-semibold text-white whitespace-nowrap leading-tight">
                    {node.label}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`h-1.5 w-1.5 rounded-full ${node.statusColor}`} />
                    <span className={`text-[10px] font-medium whitespace-nowrap ${node.badge}`}>
                      {node.status}
                    </span>
                  </div>
                </div>
              </div>
              <span className="sm:hidden mt-1 text-[9px] font-medium text-slate-300 bg-[#081221]/90 px-1.5 py-0.5 rounded whitespace-nowrap border border-white/10">
                {node.label.split(' ').slice(0, 2).join(' ')}
              </span>
            </motion.div>
          </motion.div>
        );
      })}

      {/* Bottom Floating Telemetry Cards */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.6, ease: HERO_EASE }}
        className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#081221]/85 backdrop-blur-md px-3.5 py-2.5 text-[10px] sm:text-[11px]"
      >
        <div className="flex items-center gap-3 text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-teal-400" />
            Optimal Route
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-slate-500" />
            Relay Link
          </span>
        </div>
        <div className="flex items-center gap-3 text-slate-300">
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
      </motion.div>
    </motion.div>
  );
}
