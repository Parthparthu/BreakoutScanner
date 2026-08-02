<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&height=250&section=header&text=Breakout%20Scanner&fontSize=90&animation=fadeIn&fontAlignY=38&desc=Advanced%20Stock%20Screener%20with%203D%20Visualizations&descAlignY=51&descAlign=62" />

  <h1>🚀 Breakout Scanner 📈</h1>
  <p><strong>A Next-Generation Stock Screening Tool built with React, Three.js, and Express</strong></p>
  
  <p>
    <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
    <img src="https://img.shields.io/badge/ThreeJs-black?style=for-the-badge&logo=three.js&logoColor=white" alt="Three.js" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Express.js-404D59?style=for-the-badge" alt="Express.js" />
    <img src="https://img.shields.io/badge/Yahoo_Finance-7B0099?style=for-the-badge&logo=yahoo&logoColor=white" alt="Yahoo Finance" />
  </p>
</div>

## 🌟 Introduction

Welcome to **Breakout Scanner**! This highly professional, visually stunning, and data-driven application is designed to help traders and investors identify stocks poised for a breakout. By combining real-time financial data with cutting-edge 3D web visualizations and smooth animations, Breakout Scanner delivers an unparalleled user experience.

---

## ✨ Key Features

- 💎 **Advanced Breakout Detection:** Automatically scans a curated list of stock tickers to identify consolidation patterns and potential price breakouts.
- 🎨 **Immersive 3D UI:** Built with React Three Fiber, the interface isn't just flat—it's a dynamic, interactive 3D environment that feels premium.
- ⚡ **Lightning Fast:** Powered by Vite, React 19, and optimized Express endpoints for instant data retrieval and rendering.
- 📈 **Interactive Charts:** High-performance financial charting integrated with `lightweight-charts` by TradingView for precise technical analysis.
- 🌊 **Smooth Scrolling:** Integrated `Lenis` for a buttery smooth scrolling experience across the entire platform.
- 📱 **Fully Responsive:** Meticulously designed with Tailwind CSS to look stunning on both desktop and mobile devices.
- 📊 **Real-time Data:** Fetches up-to-date market data seamlessly directly via the robust `yahoo-finance2` API.

---

## 🛠️ How It Works

**Breakout Scanner** operates on a powerful and efficient dual-stack architecture:

1. **The Engine (Backend):**
   - An Express.js server runs locally and listens for API requests.
   - It maintains a comprehensive list of stock tickers (located in `tickers.js`).
   - Upon receiving a scan request, it connects to the Yahoo Finance API, fetching historical and real-time price, volume, and moving average data.
   - It processes this data using custom algorithms to detect support/resistance levels, volume spikes, and price action indicative of an impending or active breakout.

2. **The Interface (Frontend):**
   - Built with Vite and React, the frontend makes asynchronous requests to the backend API.
   - It renders the complex financial data into easy-to-read, beautifully animated cards and charts.
   - The UI employs **Framer Motion** for sleek micro-interactions and **React Three Fiber** for stunning 3D background visual elements, making stock analysis visually engaging and modern.

---

## 🚀 How to Install

Getting the Breakout Scanner up and running is incredibly simple! Follow these steps to set up the project on your local machine.

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- Git installed on your system.

### Step-by-Step Installation

1. **Clone the Repository:**
   ```bash
   git clone https://github.com/Parthparthu/BreakoutScanner.git
   cd BreakoutScanner
   ```

2. **Install Backend Dependencies:**
   Install the necessary packages for the Express API.
   ```bash
   npm install
   ```

3. **Install Frontend Dependencies:**
   Navigate into the client folder and install its dependencies.
   ```bash
   cd breakout-scanner
   npm install
   ```

---

## 💻 How to Use

Once everything is installed, you need to run both the backend server and the frontend development environment simultaneously.

### 1. Start the Backend Server
Open a terminal in the **root directory** (`BreakoutScanner`) and run:
```bash
npm start
```
> [!TIP]
> The server will start on port `3001` (or your configured port), ready to fetch financial data and serve the frontend.

### 2. Start the Frontend Application
Open a **new, separate terminal**, navigate to the `breakout-scanner` folder, and run:
```bash
cd breakout-scanner
npm run dev
```
> [!NOTE]
> Vite will launch the blazing-fast development server. Open the provided `http://localhost:5173` link in your browser to view the app.

### 3. Scan for Breakouts
- **Dashboard:** Upon opening the app, you will be greeted by the vibrant 3D interface.
- **Run Scan:** Click the primary action button to initiate the market analysis.
- **Analyze Results:** Scroll smoothly through the results. Click on any stock card to view its detailed interactive chart, technical indicators, and specific breakout metrics.

---

<div align="center">
  <p><b>Built with ❤️ for Traders & Developers</b></p>
  <img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&height=100&section=footer" />
</div>
