import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export function Preloader({ onComplete }) {
  const [loading, setLoading] = useState(true)
  const [counter, setCounter] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCounter(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setTimeout(() => {
            setLoading(false)
            onComplete?.()
          }, 400)
          return 100
        }
        return prev + Math.floor(Math.random() * 15) + 5
      })
    }, 80)
    return () => clearInterval(interval)
  }, [onComplete])

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#09090b]"
        >
          {/* Animated Background Gradient */}
          <div className="absolute inset-0 aurora-glow opacity-50" />
          
          {/* Logo */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center gap-8"
          >
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white text-4xl font-bold shadow-[0_0_60px_rgba(16,185,129,0.4)]">
              B
            </div>
            
            <div className="text-center">
              <h1 className="text-3xl font-bold text-white tracking-tight font-space">Breakout Scanner</h1>
              <p className="text-sm text-slate-400 mt-2">Initializing market intelligence…</p>
            </div>
            
            {/* Progress bar */}
            <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(counter, 100)}%` }}
                transition={{ ease: 'easeOut', duration: 0.3 }}
              />
            </div>
            
            <span className="text-xs text-slate-500 font-space tabular-nums">
              {Math.min(counter, 100)}%
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
