import { Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ReactLenis } from 'lenis/react';

const Scene = lazy(() => import('../canvas/Scene'));

export function MainLayout({ children, appReady, loading, hasScanned }) {
  return (
    <ReactLenis root>
      {/* 3D WebGL Background — lazy loaded */}
      <Suspense fallback={null}>
        <Scene loading={loading} hasScanned={hasScanned} />
      </Suspense>

      {/* Global Noise Texture Overlay */}
      <div className="noise" />

      <AnimatePresence>
        {appReady && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="relative min-h-screen flex flex-col z-10 selection:bg-emerald-500/30"
          >
            {children}
            
            {/* ═══ GLOBAL FOOTER ═══ */}
            <footer className="border-t border-white/5 mt-auto bg-black/30 backdrop-blur-xl">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-slate-500 font-space">
                  For educational and research purposes only. Not financial advice.
                </p>
                <div className="flex items-center gap-6">
                  <span className="text-xs text-slate-500 font-space">
                    Data via Yahoo Finance
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
                    <span className="text-xs text-slate-400 font-space">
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
  );
}
