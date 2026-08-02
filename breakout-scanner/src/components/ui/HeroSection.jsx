import { motion } from 'framer-motion'

const words = ['Breakouts', 'Momentum', 'Patterns', 'Signals']

export function HeroSection() {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, delay: 0.2 }}
      className="relative text-center py-20 px-4 overflow-hidden"
    >
      {/* Radial glow behind heading */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="text-sm text-emerald-400 font-space uppercase tracking-[0.2em] mb-6"
      >
        Nifty 500 · Real-Time Scanner
      </motion.p>
      
      <motion.h2
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="text-5xl sm:text-7xl font-bold tracking-tight font-space mb-6 leading-[1.1]"
      >
        <span className="text-white">Detect</span>{' '}
        <span className="text-gradient">Stock Breakouts</span>
        <br />
        <span className="text-white">Before They Run</span>
      </motion.h2>
      
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed"
      >
        Scanning 500 stocks across 8 technical filters on 4-hour candles.
        Consolidation detection. Volume confirmation. Automated breakout alerts.
      </motion.p>

      {/* Animated underline */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="w-24 h-0.5 bg-gradient-to-r from-emerald-400 to-teal-400 mx-auto mt-8 rounded-full"
      />
    </motion.section>
  )
}
