import { motion } from 'framer-motion'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { staggerContainer, fadeUp } from '../../lib/animations'

const COLUMNS = [
  { key: 'ticker', label: 'Ticker', align: 'left' },
  { key: 'price', label: 'Price (₹)', align: 'right' },
  { key: 'breakoutPct', label: 'Breakout %', align: 'right' },
  { key: 'breakoutSizePct', label: 'Size %', align: 'right' },
  { key: 'relativeVolume', label: 'Rel. Volume', align: 'right' },
  { key: 'pctFrom20dHigh', label: '% from 20d High', align: 'right' },
  { key: 'pctFrom50dHigh', label: '% from 50d High', align: 'right' },
]

export function ResultsTable({ displayed, handleSort, sortColumn, sortDir, selectedTicker, setSelectedTicker, hasScanned }) {
  if (!hasScanned) return null

  return (
    <Card animated delay={0.4} tilt={true} className="p-0 overflow-hidden">
      {displayed.length === 0 ? (
        <div className="p-12 text-center text-slate-400">
          <p className="text-lg">No breakouts detected in this scan.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 uppercase bg-white/5 border-b border-white/5 font-space">
              <tr>
                {COLUMNS.map(col => (
                  <th 
                    key={col.key} 
                    className={`px-6 py-4 cursor-pointer hover:text-white transition-colors text-${col.align}`}
                    onClick={() => handleSort(col.key)}
                  >
                    <div className={`flex items-center gap-2 ${col.align === 'right' ? 'justify-end' : ''}`}>
                      {col.label}
                      {sortColumn === col.key && (
                        <span className="text-emerald-400">{sortDir === 'asc' ? '↑' : '↓'}</span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <motion.tbody
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
            >
              {displayed.map((row) => (
                <motion.tr 
                  variants={fadeUp}
                  key={row.ticker}
                  onClick={() => setSelectedTicker(row.ticker)}
                  className={`
                    border-b border-white/5 cursor-pointer transition-colors duration-200
                    hover:bg-white/10
                    ${selectedTicker === row.ticker ? 'bg-emerald-500/10 border-l-2 border-l-emerald-500' : ''}
                  `}
                >
                  <td className="px-6 py-4 font-bold text-white font-space">
                    <div className="flex items-center gap-2">
                      {row.ticker.replace('.NS', '')}
                      {parseFloat(row.breakoutSizePct) > 5 && (
                        <Badge variant="success" className="scale-75 origin-left">Strong</Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right font-space text-slate-300">
                    {parseFloat(row.price).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-right font-space text-emerald-400">
                    +{parseFloat(row.breakoutPct).toFixed(2)}%
                  </td>
                  <td className="px-6 py-4 text-right font-space text-sky-400">
                    {parseFloat(row.breakoutSizePct).toFixed(2)}%
                  </td>
                  <td className="px-6 py-4 text-right font-space">
                    <span className={parseFloat(row.relativeVolume) > 2 ? 'text-violet-400 font-bold' : 'text-slate-300'}>
                      {parseFloat(row.relativeVolume).toFixed(1)}x
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-space text-slate-400">
                    {parseFloat(row.pctFrom20dHigh).toFixed(2)}%
                  </td>
                  <td className="px-6 py-4 text-right font-space text-slate-400">
                    {parseFloat(row.pctFrom50dHigh).toFixed(2)}%
                  </td>
                </motion.tr>
              ))}
            </motion.tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
