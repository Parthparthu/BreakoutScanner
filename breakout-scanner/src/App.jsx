import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanSearch, Search } from 'lucide-react';

// ─── Custom Hooks & Layout ───
import { useScanner } from './lib/useScanner';
import { MainLayout } from './components/layout/MainLayout';
import { fadeUp } from './lib/animations';

// ─── Components ───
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
    selectedTicker,
    setSelectedTicker,
    chartData,
    chartLoading,
    scanMarket
  } = useScanner();

  const handlePreloaderComplete = useCallback(() => {
    setAppReady(true);
  }, []);

  // ─── Sorting & Filtering ───
  const handleSort = (col) => {
    if (sortColumn === col) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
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
      const av = a[sortColumn], bv = b[sortColumn];
      if (typeof av === 'string') return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      return sortDir === 'asc' ? av - bv : bv - av;
    });
  }, [results, filterText, sortColumn, sortDir]);

  // ─── Progress helpers ───
  const progressPct = progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0;
  const progressLabel = progress.phase === 'pre-filter'
    ? `Pre-filtering ${progress.current}/${progress.total} tickers…`
    : progress.phase === 'analysis'
    ? `Analyzing ${progress.current}/${progress.total} candidates…`
    : loading ? 'Initializing scan…' : '';

  return (
    <>
      <Preloader onComplete={handlePreloaderComplete} />

      <MainLayout appReady={appReady} loading={loading} hasScanned={hasScanned}>
        {/* ═══ HEADER ═══ */}
        <header className="border-b border-white/5 bg-black/30 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            
            {/* Logo + Title */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }} 
              animate={{ opacity: 1, x: 0 }} 
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white text-xl font-bold shadow-[0_0_30px_rgba(16,185,129,0.4)] animate-float">
                B
              </div>
              <div>
                <h1 className="text-xl font-bold text-white tracking-tight font-space">
                  Breakout Scanner
                </h1>
                <p className="text-xs text-slate-400 tracking-wide">Nifty 500 · 4H Timeframe</p>
              </div>
            </motion.div>

            {/* Actions */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }} 
              animate={{ opacity: 1, x: 0 }} 
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-6"
            >
              {lastScanned && (
                <span className="text-sm text-slate-400 hidden sm:flex items-center gap-2 font-space">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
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

          {/* Progress bar */}
          <AnimatePresence>
            {loading && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }} 
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4 }}
                className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-300">{progressLabel}</span>
                  <span className="text-sm text-emerald-400 font-bold font-space">{progressPct}%</span>
                </div>
                <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400 rounded-full shadow-[0_0_20px_rgba(52,211,153,0.5)]"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(progressPct, 2)}%` }}
                    transition={{ ease: "easeOut", duration: 0.5 }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* ═══ HERO SECTION ═══ */}
        <HeroSection />

        {/* ═══ MAIN CONTENT ═══ */}
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-16 space-y-10">
          
          <StatsBar results={results} loading={loading} />

          {/* Search / Filter Bar */}
          <motion.div 
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row items-start sm:flex-wrap justify-between gap-4"
          >
            <div className="w-full sm:w-96">
              <Input
                icon={Search}
                placeholder="Search tickers…"
                value={filterText}
                onChange={e => setFilterText(e.target.value)}
              />
            </div>
            
            <AnimatePresence>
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
          />

          <ChartPanel 
            chartData={chartData} 
            chartLoading={chartLoading} 
            selectedTicker={selectedTicker} 
            results={results} 
            setSelectedTicker={setSelectedTicker} 
          />
        </main>
      </MainLayout>
    </>
  );
}
