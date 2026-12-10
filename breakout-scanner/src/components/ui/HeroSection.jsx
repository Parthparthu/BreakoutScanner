import { motion } from 'framer-motion';
import { curveDraw } from '../../lib/animations';

export function HeroSection() {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.7 }}
      className="relative text-center pt-14 pb-12 px-4 overflow-hidden"
    >
      {/* Subtle curved pill eyebrow */}
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.1, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="inline-flex items-center gap-2.5 rounded-full glass px-4 py-1.5 mb-7"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-xs text-emerald-300 font-space uppercase tracking-[0.18em]">
          Nifty 500 · Real-Time 4H Scanner
        </span>
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight font-space mb-5 leading-[1.08] text-balance"
      >
        <span className="text-white">Detect</span>{' '}
        <span className="text-gradient">Stock Breakouts</span>
        <br />
        <span className="text-white">Before They Run</span>
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.32, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed"
      >
        Scanning Nifty 500 equities across 8 technical filters on 4-hour candles.
        Consolidation detection, volume confirmation, and instant breakout charts.
      </motion.p>

      {/* Clean animated curved vector breakout accent */}
      <div className="max-w-md mx-auto mt-8 px-6" aria-hidden="true">
        <svg viewBox="0 0 400 44" fill="none" className="w-full h-11 overflow-visible">
          <defs>
            <linearGradient id="breakout-curve-grad" x1="0" y1="0" x2="400" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.15" />
              <stop offset="55%" stopColor="#2dd4bf" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <motion.path
            d="M 10 34 C 70 34, 95 29, 150 30 C 195 31, 225 27, 265 24 C 305 20, 330 8, 386 6"
            stroke="url(#breakout-curve-grad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            variants={curveDraw}
            initial="hidden"
            animate="visible"
          />
          <motion.circle
            cx="386"
            cy="6"
            r="4.5"
            fill="#38bdf8"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1.15, type: 'spring', stiffness: 320, damping: 18 }}
          />
          <motion.circle
            cx="386"
            cy="6"
            r="10"
            fill="#38bdf8"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0.8, 1.5, 0.8], opacity: [0.35, 0, 0.35] }}
            transition={{ delay: 1.2, duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      </div>
    </motion.section>
  );
}
