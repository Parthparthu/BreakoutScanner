import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function Preloader({ onComplete }) {
  const [loading, setLoading] = useState(true);
  const [counter, setCounter] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCounter(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setLoading(false);
            onComplete?.();
          }, 220);
          return 100;
        }
        return Math.min(100, prev + Math.floor(Math.random() * 20) + 14);
      });
    }, 55);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#080a0f]"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center gap-6"
          >
            <div className="w-16 h-16 rounded-[22px] bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white text-3xl font-bold font-space shadow-[0_0_40px_rgba(16,185,129,0.35)]">
              B
            </div>

            <div className="text-center">
              <h1 className="text-2xl font-bold text-white tracking-tight font-space">
                Breakout Scanner
              </h1>
              <p className="text-sm text-slate-400 mt-1.5">Initializing market intelligence…</p>
            </div>

            <div className="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${counter}%` }}
                transition={{ ease: 'easeOut', duration: 0.2 }}
              />
            </div>

            <span className="text-xs text-slate-400 font-space tabular-nums">
              {counter}%
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
