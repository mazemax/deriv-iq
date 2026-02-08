/**
 * Finnhub API Client
 * Provides helper functions for fetching market data and news from Finnhub
 * Free tier: 60 API calls/minute
 */

const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY
const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1'

export interface FinnhubQuote {
  c: number  // Current price
  d: number  // Change
  dp: number // Percent change
  h: number  // High price of the day
  l: number  // Low price of the day
  o: number  // Open price of the day
  pc: number // Previous close price
  t: number  // Timestamp
}

export interface FinnhubNews {
  category: string
  datetime: number
  headline: string
  id: number
  image: string
  related: string
  source: string
  summary: string
  url: string
}

/**
 * Fetch real-time quote for a single symbol
 */
export async function getQuote(symbol: string): Promise<FinnhubQuote | null> {
  try {
    if (!FINNHUB_API_KEY) {
      console.error('[Finnhub] API key not configured')
      return null
    }

    const url = `${FINNHUB_BASE_URL}/quote?symbol=${encodeURIComponent(symbol)}&token=${FINNHUB_API_KEY}`
    const response = await fetch(url, {
      next: { revalidate: 60 } // Cache for 60 seconds
    })

    if (!response.ok) {
      console.error(`[Finnhub] Quote fetch failed for ${symbol}:`, response.status)
      return null
    }

    const data = await response.json()
    
    // Finnhub returns c=0 for invalid symbols
    if (data.c === 0 && data.d === 0) {
      console.warn(`[Finnhub] No data available for symbol: ${symbol}`)
      return null
    }

    return data
  } catch (error) {
    console.error(`[Finnhub] Error fetching quote for ${symbol}:`, error)
    return null
  }
}

/**
 * Fetch general market news
 */
export async function getMarketNews(category: string = 'general'): Promise<FinnhubNews[]> {
  try {
    if (!FINNHUB_API_KEY) {
      console.error('[Finnhub] API key not configured')
      return []
    }

    const url = `${FINNHUB_BASE_URL}/news?category=${category}&token=${FINNHUB_API_KEY}`
    const response = await fetch(url, {
      next: { revalidate: 300 } // Cache for 5 minutes
    })

    if (!response.ok) {
      console.error('[Finnhub] Market news fetch failed:', response.status)
      return []
    }

    const data = await response.json()
    return Array.isArray(data) ? data : []
  } catch (error) {
    console.error('[Finnhub] Error fetching market news:', error)
    return []
  }
}

/**
 * Fetch company-specific news
 */
export async function getCompanyNews(
  symbol: string,
  from?: string,
  to?: string
): Promise<FinnhubNews[]> {
  try {
    if (!FINNHUB_API_KEY) {
      console.error('[Finnhub] API key not configured')
      return []
    }

    // Default to last 7 days if not specified
    const today = new Date()
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
    
    const fromDate = from || weekAgo.toISOString().split('T')[0]
    const toDate = to || today.toISOString().split('T')[0]

    const url = `${FINNHUB_BASE_URL}/company-news?symbol=${encodeURIComponent(symbol)}&from=${fromDate}&to=${toDate}&token=${FINNHUB_API_KEY}`
    const response = await fetch(url, {
      next: { revalidate: 300 } // Cache for 5 minutes
    })

    if (!response.ok) {
      console.error(`[Finnhub] Company news fetch failed for ${symbol}:`, response.status)
      return []
    }

    const data = await response.json()
    return Array.isArray(data) ? data : []
  } catch (error) {
    console.error(`[Finnhub] Error fetching company news for ${symbol}:`, error)
    return []
  }
}

/**
 * Fetch quotes for multiple symbols in parallel
 */
export async function getQuotes(symbols: string[]): Promise<Map<string, FinnhubQuote>> {
  const results = new Map<string, FinnhubQuote>()
  
  const promises = symbols.map(async (symbol) => {
    const quote = await getQuote(symbol)
    if (quote) {
      results.set(symbol, quote)
    }
  })

  await Promise.all(promises)
  return results
}
