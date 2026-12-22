// Finnhub API Service
// Sign up at https://finnhub.io/ for a free API key
const FINNHUB_KEY = import.meta.env.VITE_FINNHUB_KEY || ''; // va en .env.local (no se sube)

/**
 * Fetch current price for a symbol
 * @param {string} symbol 
 * @returns {Promise<number>}
 */
export async function getStockPrice(symbol) {
  if (!FINNHUB_KEY) {
    // Return a slightly varied mock price for simulation
    return new Promise((resolve) => {
      setTimeout(() => {
        const basePrices = {
          'AAPL': 215,
          'TSLA': 178,
          'VOO': 512,
          'NVDA': 120,
          'BTC': 65000
        };
        const base = basePrices[symbol] || 100;
        const variation = (Math.random() - 0.5) * 2;
        resolve(parseFloat((base + variation).toFixed(2)));
      }, 500);
    });
  }

  try {
    const response = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${FINNHUB_KEY}`);
    const data = await response.json();
    return data.c; // current price
  } catch (error) {
    console.error('Error fetching stock price:', error);
    return null;
  }
}

/**
 * Search for symbols
 * @param {string} query 
 * @returns {Promise<Array>}
 */
export async function searchSymbols(query) {
  if (!FINNHUB_KEY || query.length < 2) {
    const mockStocks = [
      { displaySymbol: 'AAPL', description: 'Apple Inc.' },
      { displaySymbol: 'TSLA', description: 'Tesla, Inc.' },
      { displaySymbol: 'VOO', description: 'Vanguard S&P 500 ETF' },
      { displaySymbol: 'NVDA', description: 'NVIDIA Corp' },
      { displaySymbol: 'BTC', description: 'Bitcoin' },
    ];
    return mockStocks.filter(s => 
      s.displaySymbol.toLowerCase().includes(query.toLowerCase()) || 
      s.description.toLowerCase().includes(query.toLowerCase())
    );
  }

  try {
    const response = await fetch(`https://finnhub.io/api/v1/search?q=${query}&token=${FINNHUB_KEY}`);
    const data = await response.json();
    return data.result || [];
  } catch (error) {
    console.error('Error searching symbols:', error);
    return [];
  }
}
