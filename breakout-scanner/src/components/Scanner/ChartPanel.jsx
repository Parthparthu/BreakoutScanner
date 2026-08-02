import { useEffect, useRef } from 'react'
import { createChart } from 'lightweight-charts'
import { AnimatePresence } from 'framer-motion'
import { Card } from '../ui/Card'
import { CardSkeleton } from '../ui/Skeleton'
import { Badge } from '../ui/Badge'

export function ChartPanel({ chartData, chartLoading, selectedTicker, results, setSelectedTicker }) {
  const chartContainerRef = useRef(null)
  const chartInstanceRef = useRef(null)

  useEffect(() => {
    if (!chartData?.candles || !chartContainerRef.current) return

    if (chartInstanceRef.current) {
      chartInstanceRef.current.remove()
      chartInstanceRef.current = null
    }

    const container = chartContainerRef.current
    const chart = createChart(container, {
      layout: {
        background: { type: 'solid', color: 'transparent' },
        textColor: '#94a3b8',
        fontFamily: "'Space Grotesk', system-ui, sans-serif",
      },
      grid: {
        vertLines: { color: 'rgba(255, 255, 255, 0.05)' },
        horzLines: { color: 'rgba(255, 255, 255, 0.05)' },
      },
      crosshair: {
        mode: 1,
        vertLine: {
          color: 'rgba(52, 211, 153, 0.4)',
          width: 1,
          style: 1,
        },
        horzLine: {
          color: 'rgba(52, 211, 153, 0.4)',
          width: 1,
          style: 1,
        },
      },
      timeScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
        timeVisible: true,
      },
      rightPriceScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
      },
    })

    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#10b981',
      downColor: '#ef4444',
      borderVisible: false,
      wickUpColor: '#10b981',
      wickDownColor: '#ef4444',
    })

    const formattedData = chartData.candles.map(c => ({
      time: c.time / 1000,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }))

    candlestickSeries.setData(formattedData)

    if (chartData.consolidation && chartData.consolidation.length > 0) {
      const startT = chartData.consolidation[0].time / 1000
      const endT = chartData.consolidation[chartData.consolidation.length - 1].time / 1000
      const high = Math.max(...chartData.consolidation.map(c => c.high))
      const low = Math.min(...chartData.consolidation.map(c => c.low))

      const rectSeries = chart.addLineSeries({
        color: 'rgba(56, 189, 248, 0.5)',
        lineWidth: 1,
        lineStyle: 2,
        crosshairMarkerVisible: false,
        lastValueVisible: false,
        priceLineVisible: false,
      })

      rectSeries.setData([
        { time: startT, value: high },
        { time: endT, value: high },
      ])
      
      const rectSeriesLow = chart.addLineSeries({
        color: 'rgba(56, 189, 248, 0.5)',
        lineWidth: 1,
        lineStyle: 2,
        crosshairMarkerVisible: false,
        lastValueVisible: false,
        priceLineVisible: false,
      })

      rectSeriesLow.setData([
        { time: startT, value: low },
        { time: endT, value: low },
      ])
    }

    chart.timeScale().fitContent()
    chartInstanceRef.current = chart

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth })
      }
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      if (chartInstanceRef.current) {
        chartInstanceRef.current.remove()
        chartInstanceRef.current = null
      }
    }
  }, [chartData])

  if (!selectedTicker) return null

  const details = results.find(r => r.ticker === selectedTicker)

  return (
    <Card animated delay={0.5} tilt={true} className="p-0 overflow-hidden min-h-[500px] flex flex-col relative">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white font-space">
            {selectedTicker.replace('.NS', '')}
          </h2>
          {details && (
            <p className="text-sm text-slate-400 mt-1">
              Breakout: <span className="text-emerald-400 font-bold">+{parseFloat(details.breakoutPct).toFixed(2)}%</span> · 
              Vol: <span className="text-violet-400 font-bold">{parseFloat(details.relativeVolume).toFixed(1)}x</span>
            </p>
          )}
        </div>
        <Badge variant="info">4H Chart</Badge>
      </div>
      
      <div className="flex-1 relative p-4">
        <AnimatePresence mode="wait">
          {chartLoading ? (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#09090b]/80 backdrop-blur-sm">
              <CardSkeleton />
            </div>
          ) : chartData?.candles?.length ? (
            <div ref={chartContainerRef} className="w-full h-[400px]" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-500">
              No chart data available.
            </div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  )
}
