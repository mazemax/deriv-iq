import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

/**
 * GET /api/market-data?symbols=AAPL,MSFT,TSLA
 * 
 * Reads real-time quotes from pre-populated cache (updated by sync-market-quotes Edge Function)
 * 
 * NOTE: This route now simply reads from market_data_cache, which is kept fresh by 
 * the sync-market-quotes Edge Function running every minute. No external API calls needed!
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

    // Read from cache (kept fresh by Edge Function)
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

    return NextResponse.json({
      success: true,
      quotes,
      cached: cachedCount,
      total: symbols.length,
      timestamp: new Date().toISOString(),
      note: 'Data refreshed by sync-market-quotes Edge Function every minute'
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
