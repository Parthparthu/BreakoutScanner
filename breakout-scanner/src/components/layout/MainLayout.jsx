import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { ReactLenis } from 'lenis/react';

export function MainLayout({ children, appReady }) {
  return (
    <MotionConfig reducedMotion="user">
      <ReactLenis root>
        {/* Clean, calm ambient background — no distracting 3D */}
        <div
          aria-hidden="true"
          className="fixed inset-0 -z-10 pointer-events-none bg-[#080a0f] overflow-hidden"
        >
          <div className="ambient-orb-top" />
          <div className="ambient-orb-side" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.03)_0%,transparent_55%)]" />
        </div>

        <AnimatePresence>
          {appReady && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="relative min-h-screen flex flex-col z-10 selection:bg-emerald-500/30"
            >
              {children}

              {/* ═══ GLOBAL CURVED FOOTER ═══ */}
              <footer className="mt-auto px-4 sm:px-6 lg:px-8 pb-6 pt-4">
                <div className="max-w-7xl mx-auto rounded-full glass-card px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <p className="text-xs text-slate-400 font-space text-center sm:text-left">
                    For educational and research purposes only. Not financial advice.
                  </p>
                  <div className="flex items-center gap-5">
                    <span className="text-xs text-slate-400 font-space">
                      Data via Yahoo Finance
                    </span>
                    <div className="flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)] animate-pulse" />
                      <span className="text-xs text-emerald-300 font-space">
                        System Online
                      </span>
                    </div>
                  </div>
                </div>
              </footer>
            </motion.div>
          )}
        </AnimatePresence>
      </ReactLenis>
    </MotionConfig>
  );
}
