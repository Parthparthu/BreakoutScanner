import { useState, useEffect, useCallback, useRef } from 'react';

export function useScanner() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, phase: 'idle' });
  const [lastScanned, setLastScanned] = useState(null);
  const [hasScanned, setHasScanned] = useState(false);
  const [scanError, setScanError] = useState(null);
  const [selectedTicker, setSelectedTicker] = useState('');
  const [chartData, setChartData] = useState(null);
  const [chartLoading, setChartLoading] = useState(false);

  const pollRef = useRef(null);

  const scanMarket = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    setHasScanned(true);
    setScanError(null);
    setSelectedTicker('');
    setChartData(null);
    setProgress({ current: 0, total: 0, phase: 'starting' });

    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch('/api/scan/progress');
        if (res.ok) {
          const data = await res.json();
          setProgress(data);
        }
      } catch {
        /* ignore transient poll error */
      }
    }, 1500);

    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ market: 'india' }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        const message = data?.error || `Scan failed (${res.status})`;
        console.error('Scan error:', message);
        setScanError(message);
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
      setScanError('Unable to reach scanner backend. Ensure the API server is running on port 3001.');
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
        if (!cancelled) {
          setChartData(res.ok ? data : { error: data?.error || 'Failed to load chart data.' });
        }
      } catch (err) {
        console.error('Chart fetch failed:', err);
        if (!cancelled) {
          setChartData({ error: 'Failed to load chart data.' });
        }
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
    scanError,
    selectedTicker,
    setSelectedTicker,
    chartData,
    chartLoading,
    scanMarket
  };
}
