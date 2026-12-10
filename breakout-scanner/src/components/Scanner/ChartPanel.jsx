import { useEffect, useRef } from 'react';
import { createChart, CandlestickSeries, LineSeries } from 'lightweight-charts';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../ui/Card';
import { CardSkeleton } from '../ui/Skeleton';
import { Badge } from '../ui/Badge';
import { transitions } from '../../lib/animations';

export function ChartPanel({ chartData, chartLoading, selectedTicker, results }) {
  const chartContainerRef = useRef(null);
  const chartInstanceRef = useRef(null);

  useEffect(() => {
    if (!chartData?.candles?.length || !chartContainerRef.current) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.remove();
      chartInstanceRef.current = null;
    }

    const container = chartContainerRef.current;
    const chart = createChart(container, {
      width: container.clientWidth,
      height: container.clientHeight || 400,
      layout: {
        background: { type: 'solid', color: 'transparent' },
        textColor: '#94a3b8',
        fontFamily: "'Space Grotesk', system-ui, sans-serif",
      },
      grid: {
        vertLines: { color: 'rgba(255, 255, 255, 0.04)' },
        horzLines: { color: 'rgba(255, 255, 255, 0.04)' },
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
        borderColor: 'rgba(255, 255, 255, 0.08)',
        timeVisible: true,
      },
      rightPriceScale: {
        borderColor: 'rgba(255, 255, 255, 0.08)',
      },
    });

    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#10b981',
      downColor: '#ef4444',
      borderVisible: false,
      wickUpColor: '#10b981',
      wickDownColor: '#ef4444',
    });

    const formattedData = chartData.candles.map(c => ({
      time: c.time,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }));

    candlestickSeries.setData(formattedData);

    const consolidationWindow = chartData.consolidation?.length
      ? chartData.consolidation
      : chartData.candles.slice(-11, -1);

    if (consolidationWindow.length >= 2) {
      const startT = consolidationWindow[0].time;
      const endT = chartData.candles[chartData.candles.length - 1].time;
      const high =
        typeof chartData.consolidationHigh === 'number'
          ? chartData.consolidationHigh
          : Math.max(...consolidationWindow.map(c => Math.max(c.open, c.close)));
      const low =
        typeof chartData.consolidationLow === 'number'
          ? chartData.consolidationLow
          : Math.min(...consolidationWindow.map(c => Math.min(c.open, c.close)));

      const highLine = chart.addSeries(LineSeries, {
        color: 'rgba(56, 189, 248, 0.7)',
        lineWidth: 1,
        lineStyle: 2,
        crosshairMarkerVisible: false,
        lastValueVisible: true,
        priceLineVisible: false,
      });

      highLine.setData([
        { time: startT, value: high },
        { time: endT, value: high },
      ]);

      const lowLine = chart.addSeries(LineSeries, {
        color: 'rgba(56, 189, 248, 0.7)',
        lineWidth: 1,
        lineStyle: 2,
        crosshairMarkerVisible: false,
        lastValueVisible: true,
        priceLineVisible: false,
      });

      lowLine.setData([
        { time: startT, value: low },
        { time: endT, value: low },
      ]);
    }

    chart.timeScale().fitContent();
    chartInstanceRef.current = chart;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          chart.applyOptions({ width: entry.contentRect.width });
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      if (chartInstanceRef.current) {
        chartInstanceRef.current.remove();
        chartInstanceRef.current = null;
      }
    };
  }, [chartData]);

  if (!selectedTicker) return null;

  const details = results.find(r => r.ticker === selectedTicker);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={transitions.smooth}
    >
      <Card className="p-0 overflow-hidden min-h-[500px] flex flex-col relative">
        <div className="p-6 border-b border-white/5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white font-space">
              {selectedTicker.replace('.NS', '')}
            </h2>
            {details && (
              <p className="text-sm text-slate-400 mt-1 tabular-nums">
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
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full h-[400px] flex items-center justify-center"
              >
                <CardSkeleton />
              </motion.div>
            ) : chartData?.candles?.length ? (
              <motion.div
                key={selectedTicker}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35 }}
                ref={chartContainerRef}
                className="w-full h-[400px]"
              />
            ) : (
              <div className="w-full h-[400px] flex items-center justify-center text-slate-400">
                {chartData?.error || 'No chart data available.'}
              </div>
            )}
          </AnimatePresence>
        </div>
      </Card>
    </motion.div>
  );
}
