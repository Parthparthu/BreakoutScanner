<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:059669,35:0d9488,70:0284c7,100:7c3aed&height=240&section=header&text=Breakout%20Scanner&fontSize=72&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Nifty%20500%204-Hour%20Technical%20Breakout%20Screener&descAlignY=62&descSize=20" alt="Breakout Scanner Banner" width="100%" />

<p>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19.2-087ea4?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" /></a>
  <a href="https://vite.dev/"><img src="https://img.shields.io/badge/Vite-8.1-646CFF?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite 8" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" /></a>
  <a href="https://www.framer.com/motion/"><img src="https://img.shields.io/badge/Framer_Motion-12-FF0055?style=for-the-badge&logo=framer&logoColor=white" alt="Framer Motion" /></a>
  <a href="https://tradingview.github.io/lightweight-charts/"><img src="https://img.shields.io/badge/Lightweight_Charts-5.2-10B981?style=for-the-badge&logo=tradingview&logoColor=white" alt="TradingView Lightweight Charts" /></a>
  <a href="https://expressjs.com/"><img src="https://img.shields.io/badge/Express.js-4.21-1E293B?style=for-the-badge&logo=express&logoColor=34D399" alt="Express.js" /></a>
  <a href="https://github.com/gadicc/node-yahoo-finance2"><img src="https://img.shields.io/badge/Yahoo_Finance-API-7C3AED?style=for-the-badge&logo=yahoo&logoColor=white" alt="Yahoo Finance 2" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Market-NSE%20%2F%20Nifty%20500-10B981?style=flat-square" alt="Market: NSE / Nifty 500" />
  <img src="https://img.shields.io/badge/Timeframe-4H%20Aggregated%20Candles-38BDF8?style=flat-square" alt="Timeframe: 4H" />
  <img src="https://img.shields.io/badge/Filters-8%20Quantitative%20Checks-F59E0B?style=flat-square" alt="8 Quantitative Checks" />
  <img src="https://img.shields.io/badge/Top%20Results-50%20Ranked%20by%20Rel.%20Vol-A855F7?style=flat-square" alt="Top 50" />
</p>

<br />

<h3>
  <strong>Detect high-momentum stock breakouts out of tight consolidation zones — backed by volume expansion, trend alignment, and instant 4H interactive candlestick charts.</strong>
</h3>

<p>
  <a href="#-key-features">Features</a> •
  <a href="#-how-it-works">How It Works</a> •
  <a href="#-the-8-breakout-filters">8 Breakout Filters</a> •
  <a href="#-how-to-install">Installation</a> •
  <a href="#-how-to-use">How to Use</a> •
  <a href="#-api-reference">API Reference</a>
</p>

</div>

---

## 🌈 Overview

**Breakout Scanner** is a full-stack equity screening platform tailored for **Nifty 500** Indian equities (`.NS` / `.BO`). Instead of manually flipping through hundreds of charts, the scanner automatically fetches live & historical market data via Yahoo Finance, constructs clean **4-hour (4H) candlesticks** from hourly data, evaluates every stock against **8 strict technical and liquidity criteria**, ranks the **top 50 breakouts by relative volume**, and renders interactive **TradingView Lightweight Charts** complete with dashed consolidation range boundaries.

---

## ✨ Key Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🎯 8-Point Breakout Engine</h3>
      <ul>
        <li>Detects tight <strong>10-candle 4H consolidations</strong> (&le; 12% body range).</li>
        <li>Confirms decisive upside breakouts (close &ge; 1% above consolidation high) with a strong bullish candle body (&ge; 1.5%).</li>
        <li>Validates institutional interest with <strong>Relative Volume &ge; 1.5x</strong>, daily liquidity &ge; 500K, and Market Cap &ge; 50M.</li>
        <li>Ensures macro trend strength above both <strong>20-Day &amp; 50-Day SMAs</strong> and proximity within 10% of 20D/50D highs.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>⚡ Two-Phase Batched Pipeline</h3>
      <ul>
        <li><strong>Phase 1 (Pre-Filter):</strong> Batch-fetches market caps (50 tickers/request) and 6-month daily history to eliminate illiquid or micro-cap names early.</li>
        <li><strong>Phase 2 (4H Analysis):</strong> Pulls 3-month hourly candles, strips flat 0-volume auction ticks, aligns 4H bars to the latest candle, and runs all 8 checks.</li>
        <li><strong>Live Progress Pill:</strong> Polls <code>/api/scan/progress</code> every 1.5s for real-time phase &amp; percentage updates.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📈 TradingView 4H Chart Panel</h3>
      <ul>
        <li>Powered by <code>lightweight-charts</code> v5 with responsive auto-resizing.</li>
        <li>Displays the last <strong>~60 4H candlesticks</strong> in emerald/crimson styling with interactive crosshairs.</li>
        <li>Automatically plots dashed sky-blue <strong>Consolidation High &amp; Low</strong> reference lines across the 10-candle base through the breakout bar.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🎨 Modern Glassmorphic UI</h3>
      <ul>
        <li>Dark-mode terminal aesthetic with glowing ambient orbs, floating pill header/footer, and an animated SVG breakout curve.</li>
        <li><strong>KPI Stats Bar:</strong> Live Breakouts count, Avg Breakout %, Avg Volume multiple, and Scanner Status.</li>
        <li><strong>Search, Sort &amp; Accessibility:</strong> Instant ticker filter, sortable columns, <code>Strong</code> badges for &gt; 5% breakout bodies, keyboard navigation, Lenis smooth scrolling, and <code>prefers-reduced-motion</code> support.</li>
      </ul>
    </td>
  </tr>
</table>

> [!TIP]
> **Smart Caching & Rate-Limit Protection:** The Express backend includes a **15-minute in-memory TTL cache** (`mc:` quotes and `chart:` series) plus automatic **exponential backoff** on Yahoo Finance `429` rate-limit responses — making repeat scans and chart switches nearly instantaneous!

---

## 🧠 How It Works

**Breakout Scanner** uses a clean two-tier architecture where a **React + Vite** client communicates through a `/api` proxy to a **Node.js + Express** analytics engine.

```mermaid
flowchart LR
    U["🖥️ React UI (:5173)<br/>Click 'Scan Market'"] -->|POST /api/scan| API["⚙️ Express Server (:3001)<br/>tickers.js (Nifty 500)"]
    U -.->|Poll 1.5s<br/>GET /api/scan/progress| API

    API --> P1["🔍 Phase 1: Pre-Filter<br/>Market Cap ≥ 50M<br/>20D Avg Volume ≥ 500K"]
    P1 --> P2["🕯️ Phase 2: 1H → 4H Candles<br/>Clean Auction Ticks &amp; Align<br/>Run All 8 Breakout Checks"]
    P2 --> RANK["🏆 Rank Top 50<br/>Sorted by Relative Volume"]

    RANK -->|JSON Results| TBL["📊 KPI StatsBar &amp;<br/>Sortable ResultsTable"]
    TBL -->|Select Row<br/>POST /api/chart| CHT["📈 Lightweight Charts<br/>60 4H Bars + Consolidation Lines"]

    style U fill:#0f172a,stroke:#38bdf8,color:#f8fafc
    style API fill:#0f172a,stroke:#10b981,color:#f8fafc
    style P1 fill:#1e293b,stroke:#f59e0b,color:#f8fafc
    style P2 fill:#1e293b,stroke:#a855f7,color:#f8fafc
    style RANK fill:#064e3b,stroke:#34d399,color:#ecfdf5
    style TBL fill:#0f172a,stroke:#38bdf8,color:#f8fafc
    style CHT fill:#0f172a,stroke:#10b981,color:#f8fafc
```

### Step-by-Step Execution Flow

1. **Universe Loading:** On startup, `server.js` deduplicates the Nifty 500 base symbols from `tickers.js` and resolves `.NS` (or `.BO`) exchange suffixes at runtime.
2. **Phase 1 — Pre-Filter:** Market capitalizations are fetched in batches of 50 via `yahooFinance.quote`. Symbols with Market Cap &ge; `50,000,000` then have 6 months of `1d` daily quotes checked for 20-day average volume &ge; `500,000`.
3. **Phase 2 — 1H &rarr; 4H Aggregation & Screening:** Qualified candidates fetch 3 months of `1h` data. The `aggregateTo4h()` pipeline:
   - Strips incomplete bars and synthetic zero-volume flat closing-auction ticks (`open === high === low === close && volume === 0`).
   - Deduplicates timestamps and sets a start offset (`deduped.length % 4`) so every 4H bar is a complete 4-hour block aligned right up to the latest candle.
   - Evaluates the latest 4H candle against the prior 10 4H candles and daily indicators (`SMA 20`, `SMA 50`, `20D/50D High`).
4. **Ranking & Visualization:** Passing tickers are sorted descending by `relativeVolume`, capped at the **top 50**, and returned to the frontend. Clicking any row triggers `POST /api/chart` to render the last ~60 4H candles alongside the exact `consolidationHigh` and `consolidationLow` dashed lines.

---

## 🎯 The 8 Breakout Filters

Every candidate must pass **all 8 quantitative checks** in `runChecks()` (`server.js`) to appear in the results table:

| # | Filter Name | Rule / Threshold | Why It Matters |
| :-: | :--- | :--- | :--- |
| **1** | 🟦 **Tight Consolidation** | Prior 10 4H candle body range $\le 12\%$ | Identifies coiled, low-volatility bases ready to expand |
| **2** | 🚀 **Range Breakout** | Current 4H close $\ge \text{Consolidation High} \times 1.01$ | Confirms a clear &ge; 1% push above resistance (avoids fakeouts) |
| **3** | 🕯️ **Bullish Candle Body** | Current 4H close &gt; open &amp; body gain $\ge 1.5\%$ | Ensures strong buying conviction on the breakout bar |
| **4** | 📊 **Volume Surge** | Current 4H volume $\ge 1.5\times$ prior 10-bar avg | Validates breakout participation with above-average demand |
| **5** | 💧 **Daily Liquidity** | 20-day average daily volume $\ge 500{,}000$ | Filters out thin, illiquid stocks prone to high slippage |
| **6** | 🏛️ **Market Cap Floor** | Market capitalization $\ge 50{,}000{,}000$ | Focuses the scan on established, tradable equities |
| **7** | 🏔️ **Near Recent Highs** | Within $10\%$ of 20-day **or** 50-day closing high | Keeps focus on market leaders near fresh swing highs |
| **8** | 📈 **Trend Alignment** | Current close $&gt; \text{SMA}_{20}$ **and** $&gt; \text{SMA}_{50}$ | Ensures the breakout aligns with short- and medium-term uptrends |

---

## 🚀 How to Install

### Prerequisites

- **[Node.js](https://nodejs.org/)** v18 or higher (includes `npm`)
- **[Git](https://git-scm.com/)**

### Step-by-Step Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Parthparthu/BreakoutScanner.git
   cd BreakoutScanner
   ```

2. **Install Backend dependencies (root directory):**
   ```bash
   npm install
   ```

3. **Install Frontend dependencies (`breakout-scanner/`):**
   ```bash
   cd breakout-scanner
   npm install
   ```

---

## 💻 How to Use

Run the **backend API server** and **frontend Vite dev server** in two separate terminals:

### 1️⃣ Start the Backend Engine

From the project root (`BreakoutScanner/`):

```bash
npm start
```

> [!NOTE]
> The Express server listens on **`http://localhost:3001`** (configurable via `PORT` environment variable) and loads the Nifty 500 ticker universe from `tickers.js`.

### 2️⃣ Start the Frontend App

In a second terminal, inside `BreakoutScanner/breakout-scanner/`:

```bash
cd breakout-scanner
npm run dev
```

> [!TIP]
> Open the local URL printed by Vite (typically **`http://localhost:5173`**). Vite automatically proxies all `/api/*` requests to `http://localhost:3001`.

### 3️⃣ Scan & Analyze Breakouts

1. **Launch Scan:** Click the **Scan Market** button in the floating header.
2. **Track Progress:** Watch the animated progress pill track **Phase 1 (`pre-filter`)** and **Phase 2 (`analysis`)** in real time.
3. **Review KPI Summary:** Inspect the **StatsBar** for total Breakouts detected, Average Breakout %, and Average Relative Volume.
4. **Filter & Sort Results:**
   - Type in the **Search tickers…** input to filter symbols instantly.
   - Click any column header (**Ticker**, **Price (₹)**, **Breakout %**, **Size %**, **Rel. Volume**, **% from 20d High**, **% from 50d High**) to toggle ascending/descending sort.
   - Look for green **`Strong`** badges on tickers with breakout candle body size &gt; `5%`, and violet highlights on volume spikes &gt; `2x`.
5. **Inspect 4H Candlestick Charts:** Click any row (or focus and press `Enter` / `Space`) to open the **ChartPanel** showing the last ~60 4H candles and dashed sky-blue consolidation boundaries.

### 🛠️ Useful Commands

| Location | Command | Purpose |
| :--- | :--- | :--- |
| Root (`BreakoutScanner/`) | `npm start` | Start Express backend on port `3001` |
| Client (`breakout-scanner/`) | `npm run dev` | Start Vite frontend dev server on port `5173` |
| Client (`breakout-scanner/`) | `npm run build` | Build production frontend bundle to `dist/` |
| Client (`breakout-scanner/`) | `npm run preview` | Preview the production Vite build locally |
| Client (`breakout-scanner/`) | `npm run lint` | Run `oxlint` across frontend source files |

---

## 📡 API Reference

| Method | Endpoint | Description |
| :---: | :--- | :--- |
| `GET` | `/api/health` | Returns server status (`ok`) and total unique ticker count |
| `POST` | `/api/scan` | Runs the 2-phase Nifty 500 scan; returns top 50 results (`409` if already running) |
| `GET` | `/api/scan/progress` | Returns live `{ current, total, phase, running }` progress state |
| `POST` | `/api/chart` | Accepts `{ ticker }`; returns last 60 4H candles, `consolidationHigh`, and `consolidationLow` |

---

## 📁 Project Structure

```text
BreakoutScanner/
├── server.js                          # Express API, 2-phase scanner, 4H aggregation, 8-filter engine & cache
├── tickers.js                         # Curated Nifty 500 NSE/BSE base ticker universe
├── package.json                       # Backend dependencies (express, cors, yahoo-finance2)
├── README.md                          # Project documentation
└── breakout-scanner/                  # React 19 + Vite 8 + Tailwind CSS v4 frontend
    ├── vite.config.js                 # Vite config with /api → localhost:3001 proxy
    ├── package.json                   # Frontend dependencies & scripts
    └── src/
        ├── App.jsx                    # Main dashboard, header, progress pill, search & layout orchestration
        ├── index.css                  # Tailwind v4 styles, glassmorphism & custom animations
        ├── lib/
        │   ├── useScanner.js          # Scan trigger, 1.5s progress polling & chart fetching hook
        │   └── animations.js          # Shared Framer Motion variants & transitions
        └── components/
            ├── layout/MainLayout.jsx  # Lenis smooth scroll, ambient orbs & global pill footer
            ├── Scanner/
            │   ├── ResultsTable.jsx   # Sortable, keyboard-accessible breakout results table
            │   └── ChartPanel.jsx     # TradingView Lightweight Charts 4H candlestick + range lines
            └── ui/                    # Preloader, HeroSection, StatsBar, Card, Button, Input, Badge, Skeleton
```

---

## ⚠️ Disclaimer

> [!CAUTION]
> **Educational & Research Use Only:** Breakout Scanner is built strictly for educational, technical analysis, and research purposes. Nothing displayed by this tool constitutes financial or investment advice. Always conduct your own due diligence before making trading decisions.

---

<div align="center">
  <p><b>Built with precision for Traders &amp; Developers</b></p>
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:059669,35:0d9488,70:0284c7,100:7c3aed&height=110&section=footer" alt="Footer Wave" width="100%" />
</div>
