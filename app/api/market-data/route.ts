import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

interface FinnhubQuote {
  c: number;  // current price
  d: number;  // change
  dp: number; // percent change
  h: number;  // high price of the day
  l: number;  // low price of the day
  o: number;  // open price of the day
  pc: number; // previous close price
  t: number;  // timestamp
}

/**
 * GET /api/market-data?symbols=AAPL,MSFT,TSLA
 * 
 * Reads real-time quotes from cache (updated by sync-market-quotes Edge Function)
 * Falls back to direct Finnhub API calls if cache is empty or incomplete
 */
export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get symbols from query params
    const searchParams = request.nextUrl.searchParams
    const symbolsParam = searchParams.get('symbols')

    if (!symbolsParam) {
      return NextResponse.json(
        { error: 'Missing symbols parameter' },
        { status: 400 }
      )
    }

    const symbols = symbolsParam.split(',').map(s => s.trim().toUpperCase()).filter(Boolean)

    if (symbols.length === 0) {
      return NextResponse.json(
        { error: 'No valid symbols provided' },
        { status: 400 }
      )
    }

    const quotes: Record<string, any> = {}
    let cachedCount = 0
    let fetchedCount = 0

    // Step 1: Read from cache (kept fresh by Edge Function)
    for (const symbol of symbols) {
      const { data: cached } = await supabase
        .from('market_data_cache')
        .select('data, expires_at')
        .eq('symbol', symbol)
        .eq('data_type', 'quote')
        .single()

      if (cached) {
        quotes[symbol] = cached.data
        cachedCount++
      }
    }

    // Step 2: Fallback to Finnhub API for missing symbols
    const missingSymbols = symbols.filter(s => !quotes[s])
    
    if (missingSymbols.length > 0) {
      const finnhubApiKey = process.env.FINNHUB_API_KEY
      
      if (!finnhubApiKey) {
        console.error('[API] FINNHUB_API_KEY not set')
        // Return cached data if available, or error
        if (cachedCount > 0) {
          return NextResponse.json({
            success: true,
            quotes,
            cached: cachedCount,
            fetched: 0,
            total: symbols.length,
            timestamp: new Date().toISOString(),
            warning: 'Some symbols missing from cache and FINNHUB_API_KEY not configured'
          })
        }
        return NextResponse.json(
          { error: 'Market data not available and FINNHUB_API_KEY not configured' },
          { status: 503 }
        )
      }

      console.log(`[API] Fetching ${missingSymbols.length} symbols from Finnhub API:`, missingSymbols.join(', '))

      // Fetch missing symbols from Finnhub
      const now = new Date()
      const expiresAt = new Date(now.getTime() + 120 * 1000) // 120 second TTL

      await Promise.all(missingSymbols.map(async (symbol) => {
        try {
          const response = await fetch(
            `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${finnhubApiKey}`,
            { next: { revalidate: 0 } } // Don't cache in Next.js
          )

          if (!response.ok) {
            console.error(`[API] Finnhub API error for ${symbol}:`, response.status)
            return
          }

          const quote: FinnhubQuote = await response.json()

          // Transform Finnhub data to our format
          const formattedQuote = {
            symbol,
            price: quote.c,
            regularMarketPrice: quote.c,
            open: quote.o,
            high: quote.h,
            low: quote.l,
            previousClose: quote.pc,
            change: quote.d,
            regularMarketChange: quote.d,
            changePercent: quote.dp,
            regularMarketChangePercent: quote.dp,
            volume: 0, // Finnhub quote endpoint doesn't include volume
            timestamp: quote.t
          }

          quotes[symbol] = formattedQuote
          fetchedCount++

          // Cache in Supabase for future requests
          const { error: cacheError } = await supabase
            .from('market_data_cache')
            .upsert({
              symbol,
              data_type: 'quote',
              timeframe: '1m',
              data: formattedQuote,
              created_at: now.toISOString(),
              expires_at: expiresAt.toISOString()
            }, {
              onConflict: 'symbol,data_type,timeframe',
              ignoreDuplicates: false
            })

          if (cacheError) {
            console.error(`[API] Error caching ${symbol}:`, cacheError)
          }
        } catch (error) {
          console.error(`[API] Error fetching ${symbol} from Finnhub:`, error)
        }
      }))
    }

    return NextResponse.json({
      success: true,
      quotes,
      cached: cachedCount,
      fetched: fetchedCount,
      total: symbols.length,
      timestamp: new Date().toISOString(),
      source: fetchedCount > 0 ? 'cache + finnhub' : 'cache'
    })

  } catch (error) {
    console.error('[API] Error in market-data route:', error)
    
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    )
  }
}
