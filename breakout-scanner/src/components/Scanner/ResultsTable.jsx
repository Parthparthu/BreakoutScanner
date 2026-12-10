import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { staggerContainer, fadeUp, transitions } from '../../lib/animations';

const COLUMNS = [
  { key: 'ticker', label: 'Ticker', align: 'left' },
  { key: 'price', label: 'Price (₹)', align: 'right' },
  { key: 'breakoutPct', label: 'Breakout %', align: 'right' },
  { key: 'breakoutSizePct', label: 'Size %', align: 'right' },
  { key: 'relativeVolume', label: 'Rel. Volume', align: 'right' },
  { key: 'pctFrom20dHigh', label: '% from 20d High', align: 'right' },
  { key: 'pctFrom50dHigh', label: '% from 50d High', align: 'right' },
];

export function ResultsTable({ displayed, handleSort, sortColumn, sortDir, selectedTicker, setSelectedTicker, hasScanned, loading }) {
  if (!hasScanned || loading) return null;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={displayed.length === 0 ? 'empty' : 'table'}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={transitions.smooth}
      >
        <Card className="p-0 overflow-hidden">
          {displayed.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <p className="text-base font-medium text-slate-300">No breakouts detected in this scan.</p>
              <p className="text-sm text-slate-400">
                All 8 strict technical filters are active on the latest 4H candle.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-400 uppercase bg-white/[0.03] border-b border-white/5 font-space">
                  <tr>
                    {COLUMNS.map(col => (
                      <th
                        key={col.key}
                        aria-sort={sortColumn === col.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                        className={`px-6 py-4 ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSort(col.key)}
                          className={`inline-flex items-center gap-1.5 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-full px-2.5 py-1 ${col.align === 'right' ? 'ml-auto' : ''}`}
                        >
                          {col.label}
                          {sortColumn === col.key && (
                            <motion.span
                              key={sortDir}
                              initial={{ scale: 0.7, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={transitions.spring}
                              className="text-emerald-400"
                              aria-hidden="true"
                            >
                              {sortDir === 'asc' ? '↑' : '↓'}
                            </motion.span>
                          )}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <motion.tbody
                  variants={staggerContainer}
                  initial="hidden"
                  animate="visible"
                >
                  {displayed.map((row) => {
                    const isSelected = selectedTicker === row.ticker;
                    return (
                      <motion.tr
                        variants={fadeUp}
                        key={row.ticker}
                        tabIndex={0}
                        role="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedTicker(row.ticker)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedTicker(row.ticker);
                          }
                        }}
                        className={`
                          border-b border-white/5 last:border-b-0 cursor-pointer transition-colors duration-200
                          hover:bg-white/[0.06] focus-visible:outline-none focus-visible:bg-white/[0.08] focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-emerald-400
                          ${isSelected ? 'bg-emerald-500/10' : ''}
                        `}
                      >
                        <td className="px-6 py-4 font-bold text-white font-space">
                          <div className="flex items-center gap-2.5">
                            {isSelected && (
                              <motion.span
                                layoutId="selected-ticker-dot"
                                transition={transitions.spring}
                                className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"
                              />
                            )}
                            <span>{row.ticker.replace('.NS', '')}</span>
                            {parseFloat(row.breakoutSizePct) > 5 && (
                              <Badge variant="success" className="scale-90 origin-left">Strong</Badge>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right font-space text-slate-200 tabular-nums">
                          {parseFloat(row.price).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-right font-space text-emerald-400 tabular-nums">
                          +{parseFloat(row.breakoutPct).toFixed(2)}%
                        </td>
                        <td className="px-6 py-4 text-right font-space text-sky-400 tabular-nums">
                          {parseFloat(row.breakoutSizePct).toFixed(2)}%
                        </td>
                        <td className="px-6 py-4 text-right font-space tabular-nums">
                          <span className={parseFloat(row.relativeVolume) > 2 ? 'text-violet-400 font-bold' : 'text-slate-300'}>
                            {parseFloat(row.relativeVolume).toFixed(1)}x
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-space text-slate-400 tabular-nums">
                          {parseFloat(row.pctFrom20dHigh).toFixed(2)}%
                        </td>
                        <td className="px-6 py-4 text-right font-space text-slate-400 tabular-nums">
                          {parseFloat(row.pctFrom50dHigh).toFixed(2)}%
                        </td>
                      </motion.tr>
                    );
                  })}
                </motion.tbody>
              </table>
            </div>
          )}
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}
