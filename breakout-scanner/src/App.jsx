import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanSearch, Search } from 'lucide-react';

import { useScanner } from './lib/useScanner';
import { MainLayout } from './components/layout/MainLayout';
import { fadeUp, transitions } from './lib/animations';

import { ResultsTable } from './components/Scanner/ResultsTable';
import { ChartPanel } from './components/Scanner/ChartPanel';
import { Preloader } from './components/ui/Preloader';
import { HeroSection } from './components/ui/HeroSection';
import { StatsBar } from './components/ui/StatsBar';
import { Button } from './components/ui/Button';
import { Input } from './components/ui/Input';
import { Badge } from './components/ui/Badge';

export default function App() {
  const [appReady, setAppReady] = useState(false);
  const [sortColumn, setSortColumn] = useState('relativeVolume');
  const [sortDir, setSortDir] = useState('desc');
  const [filterText, setFilterText] = useState('');

  const {
    results,
    loading,
    progress,
    lastScanned,
    hasScanned,
    scanError,
    selectedTicker,
    setSelectedTicker,
    chartData,
    chartLoading,
    scanMarket
  } = useScanner();

  const handlePreloaderComplete = useCallback(() => {
    setAppReady(true);
  }, []);

  const handleSort = (col) => {
    if (sortColumn === col) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(col);
      setSortDir('desc');
    }
  };

  const displayed = useMemo(() => {
    let filtered = results;
    if (filterText.trim()) {
      const q = filterText.toLowerCase();
      filtered = results.filter(r => r.ticker.toLowerCase().includes(q));
    }
    return [...filtered].sort((a, b) => {
      const av = a[sortColumn];
      const bv = b[sortColumn];
      if (typeof av === 'string') return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      return sortDir === 'asc' ? av - bv : bv - av;
    });
  }, [results, filterText, sortColumn, sortDir]);

  const progressPct = progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0;
  const progressLabel =
    progress.phase === 'pre-filter'
      ? `Pre-filtering ${progress.current}/${progress.total} tickers…`
      : progress.phase === 'analysis'
      ? `Analyzing ${progress.current}/${progress.total} candidates…`
      : loading
      ? 'Initializing scan…'
      : '';

  return (
    <>
      <Preloader onComplete={handlePreloaderComplete} />

      <MainLayout appReady={appReady}>
        {/* ═══ FLOATING CURVED HEADER ═══ */}
        <header className="sticky top-0 z-50 px-4 sm:px-6 lg:px-8 pt-4">
          <div className="max-w-7xl mx-auto rounded-full glass-card px-5 sm:px-7 py-3 flex items-center justify-between gap-4">
            {/* Logo + Title */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={transitions.smooth}
              className="flex items-center gap-3.5"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white text-lg font-bold font-space shadow-[0_0_24px_rgba(16,185,129,0.35)] animate-float-soft">
                B
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-bold text-white tracking-tight font-space leading-tight">
                  Breakout Scanner
                </h1>
                <p className="text-xs text-slate-400 tracking-wide">Nifty 500 · 4H Timeframe</p>
              </div>
            </motion.div>

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={transitions.smooth}
              className="flex items-center gap-4 sm:gap-5"
            >
              {lastScanned && (
                <span className="text-xs sm:text-sm text-slate-400 hidden sm:flex items-center gap-2 font-space tabular-nums">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Last: {lastScanned.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}

              <Button
                variant="primary"
                onClick={scanMarket}
                loading={loading}
                icon={ScanSearch}
              >
                Scan Market
              </Button>
            </motion.div>
          </div>

          {/* Smooth Curved Progress Pill */}
          <AnimatePresence>
            {loading && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={transitions.snappy}
                className="max-w-7xl mx-auto mt-3 rounded-3xl glass-card px-6 py-3.5"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs sm:text-sm text-slate-300 font-medium">{progressLabel}</span>
                  <span className="text-xs sm:text-sm text-emerald-400 font-bold font-space tabular-nums">
                    {progressPct}%
                  </span>
                </div>
                <div className="relative w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="relative h-full bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400 rounded-full overflow-hidden"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(progressPct, 3)}%` }}
                    transition={{ ease: 'easeOut', duration: 0.4 }}
                  >
                    <div className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-shimmer-sweep" />
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* ═══ HERO SECTION ═══ */}
        <HeroSection />

        {/* ═══ MAIN CONTENT ═══ */}
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-12 space-y-8">
          <StatsBar results={results} loading={loading} />

          <AnimatePresence>
            {scanError && (
              <motion.div
                role="alert"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={transitions.snappy}
                className="rounded-3xl border border-red-500/30 bg-red-500/10 px-6 py-4 text-sm text-red-300 backdrop-blur-md"
              >
                {scanError}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Search / Filter Bar */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          >
            <div className="w-full sm:w-96">
              <Input
                icon={Search}
                aria-label="Search tickers"
                placeholder="Search tickers…"
                value={filterText}
                onChange={e => setFilterText(e.target.value)}
              />
            </div>

            <AnimatePresence mode="popLayout">
              {results.length > 0 && (
                <Badge variant="success" animated>
                  {displayed.length} breakout{displayed.length !== 1 ? 's' : ''} detected
                </Badge>
              )}
            </AnimatePresence>
          </motion.div>

          <ResultsTable
            displayed={displayed}
            handleSort={handleSort}
            sortColumn={sortColumn}
            sortDir={sortDir}
            selectedTicker={selectedTicker}
            setSelectedTicker={setSelectedTicker}
            hasScanned={hasScanned}
            loading={loading}
          />

          <AnimatePresence>
            {selectedTicker && (
              <ChartPanel
                chartData={chartData}
                chartLoading={chartLoading}
                selectedTicker={selectedTicker}
                results={results}
              />
            )}
          </AnimatePresence>
        </main>
      </MainLayout>
    </>
  );
}
