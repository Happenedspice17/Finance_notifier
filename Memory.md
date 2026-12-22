# PriceAlert - Project Memory

## Project Overview
A premium, mobile-first web app (PWA) built with Vite and React for tracking stock and ETF prices with real-time notifications.

## Tech Stack
- **Frontend**: React 18, Vite, Lucide React (icons)
- **Styling**: Vanilla CSS (Glassmorphism, Dark Mode)
- **Data Source**: Finnhub API (currently mock fallback)
- **Deployment**: Prepared for GitHub Pages

## Key Instructions for Recalling
- **Local Access**: `npm run dev` starts the server. Access from iPhone via Local IP on port 5173.
- **iPhone PWA**: Use "Add to Home Screen" in Safari to enable standalone mode and notifications.
- **API Key**: `cp .env.example .env.local` and set `VITE_FINNHUB_KEY` (read in `src/services/stockApi.js`). Never commit the key.

## Deployment Details
- **GitHub Repo**: https://github.com/Happenedspice17/Finance_notifier.git
- **GitHub Pages**: Configured with `gh-pages` branch deployment.
