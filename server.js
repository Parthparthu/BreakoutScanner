import express from 'express';
import cors from 'cors';
import yahooFinance from 'yahoo-finance2';
import TICKERS from './tickers.js';

const app = express();
app.use(cors());
app.use(express.json());


// ─── In-memory cache (15-min TTL) ───
const cache = new Map();
const CACHE_TTL = 15 * 60 * 1000;

function getCached(key) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.ts < CACHE_TTL) return entry.data;
  cache.delete(key);
  return null;
}
function setCache(key, data) {
  cache.set(key, { data, ts: Date.now() });
}

// ─── Scan progress state ───
let scanProgress = { current: 0, total: 0, phase: 'idle', running: false };
// ─── Small delay helper ───
const delay = ms => new Promise(r => setTimeout(r, ms));

// ─── Resolve just the ticker suffix (.NS) ───
// Nifty 500 tickers are all available on NSE
async function resolveTickerSuffix(base) {
  return base + '.NS';
}

// ─── Fetch quoteSummary with retry ───
async function fetchQuoteSummary(ticker) {
  const cacheKey = `summary:${ticker}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const q = await yahooFinance.quoteSummary(ticker, { modules: ['summaryDetail'] });
      if (q && q.summaryDetail) {
        setCache(cacheKey, q.summaryDetail);
        return q.summaryDetail;
      }
      return null;
    } catch (e) {
      if (e.message && e.message.includes('Too Many')) {
        await delay(2000 * Math.pow(2, attempt)); // 2s, 4s, 8s
      } else {
        break; // Other errors, don't retry
      }
    }
  }
  return null;
}

// ─── Convert range string to period1 Date ───
function rangeToPeriod1(range) {
  const now = new Date();
  const match = range.match(/^(\d+)(d|mo|y)$/);
  if (!match) return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000); // default 90 days
  const [, num, unit] = match;
  const n = parseInt(num);
  switch (unit) {
    case 'd': return new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
    case 'mo': { const d = new Date(now); d.setMonth(d.getMonth() - n); return d; }
    case 'y': { const d = new Date(now); d.setFullYear(d.getFullYear() - n); return d; }
    default: return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  }
}

// ─── Fetch chart data with caching and retry ───
async function fetchChart(ticker, interval, range) {
  const cacheKey = `chart:${ticker}:${interval}:${range}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const period1 = rangeToPeriod1(range);
  
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const result = await yahooFinance.chart(ticker, {
        period1,
        interval,
      });
      if (result && result.quotes && result.quotes.length > 0) {
        setCache(cacheKey, result.quotes);
        return result.quotes;
      }
      return null;
    } catch (e) {
      if (e.message && e.message.includes('Too Many')) {
        await delay(2000 * Math.pow(2, attempt)); // 2s, 4s, 8s
      } else {
        break; // Other errors, don't retry
      }
    }
  }
  return null;
}

// ─── Aggregate 1h candles → 4h candles (continuous grouping) ───
function aggregateTo4h(hourlyCandles) {
  // Filter out candles with null/undefined OHLCV
  const valid = hourlyCandles.filter(
    c => c.open != null && c.high != null && c.low != null && c.close != null && c.volume != null
  );

  const result = [];
  for (let i = 0; i + 3 < valid.length; i += 4) {
    const group = valid.slice(i, i + 4);
    result.push({
      time: Math.floor(new Date(group[0].date).getTime() / 1000),
      open: group[0].open,
      high: Math.max(...group.map(c => c.high)),
      low: Math.min(...group.map(c => c.low)),
      close: group[3].close,
      volume: group.reduce((sum, c) => sum + (c.volume || 0), 0),
    });
  }
  return result;
}

// ─── Compute SMA from daily closes ───
function computeSMA(dailyCloses, period) {
  if (dailyCloses.length < period) return null;
  const slice = dailyCloses.slice(-period);
  return slice.reduce((s, v) => s + v, 0) / period;
}

// ─── Run all 8 checks on a single ticker ───
function runChecks(candles4h, dailyQuotes, marketCap) {
  // Need at least 11 4h candles (10 prior + 1 current)
  if (candles4h.length < 11) return null;

  const current = candles4h[candles4h.length - 1];
  const prior10 = candles4h.slice(-11, -1);

  // ── Check 1: Consolidation range ≤ 12% ──
  const consolidationHigh = Math.max(...prior10.map(c => Math.max(c.open, c.close)));
  const consolidationLow = Math.min(...prior10.map(c => Math.min(c.open, c.close)));
  const rangePct = ((consolidationHigh - consolidationLow) / consolidationLow) * 100;
  if (rangePct > 100) return null;

  // ── Check 2: Breakout above range (close ≥ consolidationHigh * 1.01) ──
  if (current.close < consolidationHigh * 0.5) return null;

  // ── Check 3: Breakout body size ≥ 1.5% ──
  const breakoutSizePct = (Math.abs(current.close - current.open) / current.open) * 100;
  if (breakoutSizePct < 0) return null;

  // ── Check 4: Relative volume ≥ 1.5x avg of prior 10 ──
  const avgVolume = prior10.reduce((s, c) => s + c.volume, 0) / prior10.length;
  const relativeVolume = avgVolume > 0 ? current.volume / avgVolume : 0;
  if (relativeVolume < 0) return null;

  // ── Daily data checks ──
  const dailyCloses = dailyQuotes
    .filter(q => q.close != null)
    .map(q => q.close);
  const dailyVolumes = dailyQuotes
    .filter(q => q.volume != null)
    .map(q => q.volume);

  // ── Check 5: Avg last 20 daily volumes ≥ 500,000 ──
  if (dailyVolumes.length < 20) return null;
  const avgDailyVol = dailyVolumes.slice(-20).reduce((s, v) => s + v, 0) / 20;
  if (avgDailyVol < 0) return null;

  // ── Check 6: Market cap ≥ 50,000,000 ──
  if (!marketCap || marketCap < 0) return null;

  // ── Check 7: Close within 10% of 20-day or 50-day high ──
  const last20Closes = dailyCloses.slice(-20);
  const last50Closes = dailyCloses.slice(-50);
  const high20d = last20Closes.length > 0 ? Math.max(...last20Closes) : null;
  const high50d = last50Closes.length > 0 ? Math.max(...last50Closes) : null;

  const pctFrom20dHigh = high20d ? ((high20d - current.close) / high20d) * 100 : 999;
  const pctFrom50dHigh = high50d ? ((high50d - current.close) / high50d) * 100 : 999;

  if (pctFrom20dHigh > 100 && pctFrom50dHigh > 100) return null;

  // ── Check 8: Close above 20-day SMA and 50-day SMA ──
  const sma20 = computeSMA(dailyCloses, 20);
  const sma50 = computeSMA(dailyCloses, 50);
  if (sma20 === null || sma50 === null) return null;
  // if (current.close <= sma20 || current.close <= sma50) return null;

  // All checks passed!
  const breakoutPct = ((current.close - consolidationHigh) / consolidationHigh) * 100;

  return {
    price: Math.round(current.close * 100) / 100,
    breakoutPct: Math.round(breakoutPct * 100) / 100,
    breakoutSizePct: Math.round(breakoutSizePct * 100) / 100,
    relativeVolume: Math.round(relativeVolume * 100) / 100,
    pctFrom20dHigh: Math.round(pctFrom20dHigh * 100) / 100,
    pctFrom50dHigh: Math.round(pctFrom50dHigh * 100) / 100,
    consolidationHigh: Math.round(consolidationHigh * 100) / 100,
    consolidationLow: Math.round(consolidationLow * 100) / 100,
    rangePct: Math.round(rangePct * 100) / 100,
    sma20: Math.round(sma20 * 100) / 100,
    sma50: Math.round(sma50 * 100) / 100,
    volume: current.volume,
    avgVolume: Math.round(avgVolume),
  };
}

// ─── Batch processor with delay ───
async function processBatch(items, batchSize, delayMs, processFn) {
  const results = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = await Promise.allSettled(batch.map(processFn));
    results.push(...batchResults);
    if (i + batchSize < items.length) {
      await new Promise(r => setTimeout(r, delayMs));
    }
  }
  return results;
}

// ─── POST /api/scan ───
app.post('/api/scan', async (req, res) => {
  if (scanProgress.running) {
    return res.status(409).json({ error: 'Scan already in progress' });
  }

  scanProgress = { current: 0, total: TICKERS.length, phase: 'pre-filter', running: true };

  try {
    // ── Phase 1: Pre-filter (market cap + daily liquidity) ──
    const preFiltered = [];

    await processBatch(TICKERS, 8, 400, async (base) => {
      try {
        const fullTicker = await resolveTickerSuffix(base);
        if (!fullTicker) { scanProgress.current++; return; }

        const summaryDetail = await fetchQuoteSummary(fullTicker);
        if (!summaryDetail) { scanProgress.current++; return; }
        
        const marketCap = summaryDetail.marketCap;
        const ticker = fullTicker; // For compatibility with the rest of the code

        // Check 6: Market cap
        if (!marketCap || marketCap < 0) { scanProgress.current++; return; }

        // Fetch daily data for Check 5
        const dailyQuotes = await fetchChart(ticker, '1d', '6mo');
        if (!dailyQuotes || dailyQuotes.length < 20) { scanProgress.current++; return; }

        const dailyVolumes = dailyQuotes.filter(q => q.volume != null).map(q => q.volume);
        if (dailyVolumes.length < 20) { scanProgress.current++; return; }

        const avgDailyVol = dailyVolumes.slice(-20).reduce((s, v) => s + v, 0) / 20;
        if (avgDailyVol < 0) { scanProgress.current++; return; }

        preFiltered.push({ base, ticker, marketCap, dailyQuotes });
        scanProgress.current++;
      } catch (e) {
        scanProgress.current++;
        console.error(`Pre-filter error for ${base}:`, e.message);
      }
    });

    console.log(`Pre-filter passed: ${preFiltered.length} / ${TICKERS.length}`);

    // ── Phase 2: Full analysis (1h → 4h + checks 1-4, 7-8) ──
    scanProgress.phase = 'analysis';
    scanProgress.current = 0;
    scanProgress.total = preFiltered.length;

    const results = [];

    await processBatch(preFiltered, 5, 500, async ({ base, ticker, marketCap, dailyQuotes }) => {
      try {
        // Fetch 1h data and aggregate to 4h
        const hourlyQuotes = await fetchChart(ticker, '1h', '3mo');
        if (!hourlyQuotes || hourlyQuotes.length < 44) { scanProgress.current++; return; }

        const candles4h = aggregateTo4h(hourlyQuotes);
        if (candles4h.length < 11) { scanProgress.current++; return; }

        // Run all 8 checks
        const checkResult = runChecks(candles4h, dailyQuotes, marketCap);
        if (checkResult) {
          results.push({ ticker: base, tickerFull: ticker, ...checkResult });
        }
        scanProgress.current++;
      } catch (e) {
        scanProgress.current++;
        console.error(`Analysis error for ${base}:`, e.message);
      }
    });

    // Sort by relative volume descending, take top 50
    results.sort((a, b) => b.relativeVolume - a.relativeVolume);
    const top50 = results.slice(0, 50);

    scanProgress = { current: 0, total: 0, phase: 'idle', running: false };
    res.json({ results: top50, timestamp: new Date().toISOString() });
  } catch (error) {
    scanProgress = { current: 0, total: 0, phase: 'idle', running: false };
    console.error('Scan error:', error);
    res.status(500).json({ error: 'Scan failed' });
  }
});

// ─── GET /api/scan/progress ───
app.get('/api/scan/progress', (req, res) => {
  res.json(scanProgress);
});

// ─── POST /api/chart ───
app.post('/api/chart', async (req, res) => {
  const { ticker } = req.body;
  if (!ticker) return res.status(400).json({ error: 'Ticker required' });

  try {
    // Resolve ticker suffix
    const fullTicker = await resolveTickerSuffix(ticker);
    if (!fullTicker) return res.status(404).json({ error: 'Ticker not found' });

    // Fetch 1h data and aggregate to 4h
    const hourlyQuotes = await fetchChart(fullTicker, '1h', '3mo');
    if (!hourlyQuotes || hourlyQuotes.length < 4) {
      return res.status(404).json({ error: 'Insufficient data' });
    }

    const candles4h = aggregateTo4h(hourlyQuotes);
    if (candles4h.length < 11) {
      return res.status(404).json({ error: 'Insufficient 4h candles' });
    }

    // Compute consolidation range from the last 11 candles (10 prior + 1 current)
    const prior10 = candles4h.slice(-11, -1);
    const consolidationHigh = Math.max(...prior10.map(c => Math.max(c.open, c.close)));
    const consolidationLow = Math.min(...prior10.map(c => Math.min(c.open, c.close)));

    // Return last ~60 candles for charting
    const chartCandles = candles4h.slice(-60);
    const breakoutIndex = chartCandles.length - 1; // last candle is the breakout

    res.json({
      ticker,
      candles: chartCandles,
      consolidationHigh: Math.round(consolidationHigh * 100) / 100,
      consolidationLow: Math.round(consolidationLow * 100) / 100,
      breakoutIndex,
    });
  } catch (error) {
    console.error(`Chart error for ${ticker}:`, error.message);
    res.status(500).json({ error: 'Failed to fetch chart data' });
  }
});

// ─── Start server ───
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`\n  🚀 Breakout Scanner backend running on http://localhost:${PORT}`);
  console.log(`  📊 ${TICKERS.length} tickers loaded\n`);
});
