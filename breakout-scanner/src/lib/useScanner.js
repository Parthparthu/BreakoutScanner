import { useState, useEffect, useCallback, useRef } from 'react';

export function useScanner() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, phase: 'idle' });
  const [lastScanned, setLastScanned] = useState(null);
  const [hasScanned, setHasScanned] = useState(false);
  const [selectedTicker, setSelectedTicker] = useState('');
  const [chartData, setChartData] = useState(null);
  const [chartLoading, setChartLoading] = useState(false);

  const pollRef = useRef(null);

  const scanMarket = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    setHasScanned(true);
    setProgress({ current: 0, total: 0, phase: 'starting' });

    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch('/api/scan/progress');
        const data = await res.json();
        setProgress(data);
      } catch (_) { /* ignore */ }
    }, 2000);

    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ market: 'india' }),
      });
      const data = await res.json();
      if (data.error) {
        console.error('Scan error:', data.error);
        setResults([]);
      } else {
        setResults(data.results || []);
        setLastScanned(data.timestamp ? new Date(data.timestamp) : new Date());
        if (data.results?.length > 0) {
          setSelectedTicker(data.results[0].ticker);
        } else {
          setSelectedTicker('');
          setChartData(null);
        }
      }
    } catch (err) {
      console.error('Scan failed:', err);
      setResults([]);
    } finally {
      if (pollRef.current) clearInterval(pollRef.current);
      setLoading(false);
      setProgress({ current: 0, total: 0, phase: 'idle' });
    }
  }, [loading]);

  useEffect(() => {
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, []);

  useEffect(() => {
    if (!selectedTicker) return;
    let cancelled = false;

    const fetchChart = async () => {
      setChartLoading(true);
      try {
        const res = await fetch('/api/chart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ticker: selectedTicker }),
        });
        const data = await res.json();
        if (!cancelled) setChartData(data);
      } catch (err) {
        console.error('Chart fetch failed:', err);
      } finally {
        if (!cancelled) setChartLoading(false);
      }
    };

    fetchChart();
    return () => { cancelled = true; };
  }, [selectedTicker]);

  return {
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
  };
}
