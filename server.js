import express from 'express';
import cors from 'cors';
import yahooFinance from 'yahoo-finance2';
import TICKERS from './tickers.js';

yahooFinance.suppressNotices(['yahooSurvey']);

const YF_FETCH_OPTIONS = {
  fetchOptions: {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    },
  },
};

const UNIQUE_TICKERS = [...new Set(TICKERS)];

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

function isRateLimitError(e) {
  const msg = e?.message || '';
  return e?.code === 429 || msg.includes('Too Many') || msg.includes('429');
}

// ─── Resolve ticker suffix (.NS) ───
function resolveTickerSuffix(base) {
  const clean = String(base).trim().toUpperCase();
  return clean.endsWith('.NS') || clean.endsWith('.BO') ? clean : `${clean}.NS`;
}

// ─── Batch fetch marketCap via yahooFinance.quote ───
async function fetchMarketCaps(tickers) {
  const mcMap = new Map();
  const uncached = [];

  for (const ticker of tickers) {
    const cached = getCached(`mc:${ticker}`);
    if (cached !== null) {
      if (cached > 0) mcMap.set(ticker, cached);
    } else {
      uncached.push(ticker);
    }
  }

  for (let i = 0; i < uncached.length; i += 50) {
    const batch = uncached.slice(i, i + 50);
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const quotes = await yahooFinance.quote(batch, {}, YF_FETCH_OPTIONS);
        const found = new Set();
        for (const q of quotes) {
          if (q?.symbol) {
            found.add(q.symbol);
            const mc = q.marketCap || 0;
            setCache(`mc:${q.symbol}`, mc);
            if (mc > 0) mcMap.set(q.symbol, mc);
          }
        }
        for (const sym of batch) {
          if (!found.has(sym)) setCache(`mc:${sym}`, 0);
        }
        break;
      } catch (e) {
        if (isRateLimitError(e)) {
          await delay(2000 * Math.pow(2, attempt));
        } else {
          console.error('Batch quote error:', e.message);
          break;
        }
      }
    }
    if (i + 50 < uncached.length) await delay(200);
  }

  return mcMap;
}

// ─── Convert range string to period1 Date ───
function rangeToPeriod1(range) {
  const now = new Date();
  const match = range.match(/^(\d+)(d|mo|y)$/);
  if (!match) return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  const [, num, unit] = match;
  const n = parseInt(num, 10);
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
      const result = await yahooFinance.chart(
        ticker,
        { period1, interval },
        YF_FETCH_OPTIONS
      );
      if (result?.quotes?.length > 0) {
        setCache(cacheKey, result.quotes);
        return result.quotes;
      }
      return null;
    } catch (e) {
      if (isRateLimitError(e)) {
        await delay(2000 * Math.pow(2, attempt));
      } else {
        break;
      }
    }
  }
  return null;
}

// ─── Aggregate 1h candles → 4h candles (aligned to latest candle) ───
function aggregateTo4h(hourlyCandles) {
  // Filter out incomplete OHLCV bars and synthetic 0-volume flat closing-auction ticks
  const valid = hourlyCandles
    .filter(
      c =>
        c.date != null &&
        c.open != null &&
        c.high != null &&
        c.low != null &&
        c.close != null &&
        c.volume != null &&
        !(c.volume === 0 && c.open === c.high && c.high === c.low && c.low === c.close)
    )
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Deduplicate identical timestamps
  const deduped = [];
  let lastTs = -1;
  for (const c of valid) {
    const ts = Math.floor(new Date(c.date).getTime() / 1000);
    if (ts > lastTs) {
      deduped.push(c);
      lastTs = ts;
    }
  }

  // Start offset ensures every 4h bar is a full 4-hour group AND includes the most recent hour
  const startOffset = deduped.length % 4;
  const result = [];
  for (let i = startOffset; i + 3 < deduped.length; i += 4) {
    const group = deduped.slice(i, i + 4);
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
  if (consolidationLow <= 0) return null;
  const rangePct = ((consolidationHigh - consolidationLow) / consolidationLow) * 100;
  if (rangePct > 12) return null;

  // ── Check 2: Breakout above range (close ≥ consolidationHigh * 1.01) ──
  if (current.close < consolidationHigh * 1.01) return null;

  // ── Check 3: Bullish breakout body size ≥ 1.5% ──
  if (current.open <= 0 || current.close <= current.open) return null;
  const breakoutSizePct = ((current.close - current.open) / current.open) * 100;
  if (breakoutSizePct < 1.5) return null;

  // ── Check 4: Relative volume ≥ 1.5x avg of prior 10 ──
  const avgVolume = prior10.reduce((s, c) => s + c.volume, 0) / prior10.length;
  const relativeVolume = avgVolume > 0 ? current.volume / avgVolume : 0;
  if (relativeVolume < 1.5) return null;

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
  if (avgDailyVol < 500000) return null;

  // ── Check 6: Market cap ≥ 50,000,000 ──
  if (!marketCap || marketCap < 50000000) return null;

  // ── Check 7: Close within 10% of 20-day or 50-day high ──
  const last20Closes = dailyCloses.slice(-20);
  const last50Closes = dailyCloses.slice(-50);
  const high20d = last20Closes.length > 0 ? Math.max(...last20Closes) : null;
  const high50d = last50Closes.length > 0 ? Math.max(...last50Closes) : null;

  const pctFrom20dHigh = high20d ? ((high20d - current.close) / high20d) * 100 : 999;
  const pctFrom50dHigh = high50d ? ((high50d - current.close) / high50d) * 100 : 999;

  if (pctFrom20dHigh > 10 && pctFrom50dHigh > 10) return null;

  // ── Check 8: Close above 20-day SMA and 50-day SMA ──
  const sma20 = computeSMA(dailyCloses, 20);
  const sma50 = computeSMA(dailyCloses, 50);
  if (sma20 === null || sma50 === null) return null;
  if (current.close <= sma20 || current.close <= sma50) return null;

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
      await delay(delayMs);
    }
  }
  return results;
}

// ─── Health check ───
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', tickers: UNIQUE_TICKERS.length });
});

// ─── POST /api/scan ───
app.post('/api/scan', async (req, res) => {
  if (scanProgress.running) {
    return res.status(409).json({ error: 'Scan already in progress' });
  }

  scanProgress = { current: 0, total: UNIQUE_TICKERS.length, phase: 'pre-filter', running: true };

  try {
    // ── Phase 1: Pre-filter (market cap + daily liquidity) ──
    const fullTickers = UNIQUE_TICKERS.map(resolveTickerSuffix);
    const mcMap = await fetchMarketCaps(fullTickers);

    const preFiltered = [];

    await processBatch(UNIQUE_TICKERS, 10, 200, async (base) => {
      try {
        const ticker = resolveTickerSuffix(base);
        const marketCap = mcMap.get(ticker);

        // Check 6: Market cap ≥ 50,000,000
        if (!marketCap || marketCap < 50000000) {
          scanProgress.current++;
          return;
        }

        // Fetch daily data for Check 5, 7, 8
        const dailyQuotes = await fetchChart(ticker, '1d', '6mo');
        if (!dailyQuotes || dailyQuotes.length < 50) {
          scanProgress.current++;
          return;
        }

        const dailyVolumes = dailyQuotes.filter(q => q.volume != null).map(q => q.volume);
        if (dailyVolumes.length < 20) {
          scanProgress.current++;
          return;
        }

        const avgDailyVol = dailyVolumes.slice(-20).reduce((s, v) => s + v, 0) / 20;
        if (avgDailyVol < 500000) {
          scanProgress.current++;
          return;
        }

        preFiltered.push({ base, ticker, marketCap, dailyQuotes });
        scanProgress.current++;
      } catch (e) {
        scanProgress.current++;
        console.error(`Pre-filter error for ${base}:`, e.message);
      }
    });

    console.log(`Pre-filter passed: ${preFiltered.length} / ${UNIQUE_TICKERS.length}`);

    // ── Phase 2: Full analysis (1h → 4h + checks 1-4, 7-8) ──
    scanProgress.phase = 'analysis';
    scanProgress.current = 0;
    scanProgress.total = preFiltered.length;

    const results = [];

    await processBatch(preFiltered, 8, 250, async ({ base, ticker, marketCap, dailyQuotes }) => {
      try {
        const hourlyQuotes = await fetchChart(ticker, '1h', '3mo');
        if (!hourlyQuotes || hourlyQuotes.length < 44) {
          scanProgress.current++;
          return;
        }

        const candles4h = aggregateTo4h(hourlyQuotes);
        if (candles4h.length < 11) {
          scanProgress.current++;
          return;
        }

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
    res.json({ results: top50, scanned: UNIQUE_TICKERS.length, timestamp: new Date().toISOString() });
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
    const fullTicker = resolveTickerSuffix(ticker);
    const hourlyQuotes = await fetchChart(fullTicker, '1h', '3mo');
    if (!hourlyQuotes || hourlyQuotes.length < 4) {
      return res.status(404).json({ error: 'Insufficient data' });
    }

    const candles4h = aggregateTo4h(hourlyQuotes);
    if (candles4h.length < 11) {
      return res.status(404).json({ error: 'Insufficient 4h candles' });
    }

    // Consolidation range from the 10 candles prior to the latest candle
    const prior10 = candles4h.slice(-11, -1);
    const consolidationHigh = Math.max(...prior10.map(c => Math.max(c.open, c.close)));
    const consolidationLow = Math.min(...prior10.map(c => Math.min(c.open, c.close)));

    // Return last ~60 candles for charting
    const chartCandles = candles4h.slice(-60);
    const breakoutIndex = chartCandles.length - 1;
    const consolidation = chartCandles.slice(-11, -1);

    res.json({
      ticker,
      candles: chartCandles,
      consolidation,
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
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n  🚀 Breakout Scanner backend running on http://localhost:${PORT}`);
  console.log(`  📊 ${UNIQUE_TICKERS.length} unique tickers loaded\n`);
});
