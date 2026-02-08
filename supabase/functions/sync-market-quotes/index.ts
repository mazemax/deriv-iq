import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

/**
 * Sync Market Quotes Edge Function
 * 
 * Purpose: Proactively fetch and cache quotes for all symbols across users' 
 * open positions and watchlists, so the dashboard loads instantly.
 * 
 * Schedule: Every 1 minute (during market hours, Mon-Fri 9:30-16:00 ET)
 * 
 * Logic:
 * 1. Query trades (status = open) and watchlists to collect all unique symbols
 * 2. Batch-fetch quotes from Finnhub API (respecting 60 calls/min rate limit)
 * 3. Upsert results into market_data_cache with 120s expiry
 */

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

Deno.serve(async (req: Request) => {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    console.log("[sync-market-quotes] Starting market data sync...");

    // 1. Collect all unique symbols from trades and watchlists
    const { data: openTrades, error: tradesError } = await supabase
      .from("trades")
      .select("symbol")
      .eq("status", "open");

    if (tradesError) {
      console.error("[sync-market-quotes] Error fetching trades:", tradesError);
      throw tradesError;
    }

    const { data: watchlists, error: watchlistsError } = await supabase
      .from("watchlists")
      .select("symbols");

    if (watchlistsError) {
      console.error("[sync-market-quotes] Error fetching watchlists:", watchlistsError);
      throw watchlistsError;
    }

    // Collect unique symbols
    const symbolsSet = new Set<string>();
    
    openTrades?.forEach((trade: any) => {
      if (trade.symbol) symbolsSet.add(trade.symbol.toUpperCase());
    });

    watchlists?.forEach((watchlist: any) => {
      if (Array.isArray(watchlist.symbols)) {
        watchlist.symbols.forEach((symbol: string) => {
          symbolsSet.add(symbol.toUpperCase());
        });
      }
    });

    const symbols = Array.from(symbolsSet);
    console.log(`[sync-market-quotes] Found ${symbols.length} unique symbols to fetch`);

    if (symbols.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No symbols to fetch", cached: 0 }),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    // 2. Fetch quotes from Finnhub (respecting rate limit of 60/min)
    const finnhubApiKey = Deno.env.get("FINNHUB_API_KEY");
    if (!finnhubApiKey) {
      throw new Error("FINNHUB_API_KEY not set");
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 120 * 1000); // 120 second TTL
    let cachedCount = 0;
    let errorCount = 0;

    // Process symbols in batches to respect rate limit
    const BATCH_SIZE = 50; // Stay under 60/min limit
    
    for (let i = 0; i < symbols.length; i += BATCH_SIZE) {
      const batch = symbols.slice(i, i + BATCH_SIZE);
      
      await Promise.all(batch.map(async (symbol) => {
        try {
          const response = await fetch(
            `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${finnhubApiKey}`
          );

          if (!response.ok) {
            console.error(`[sync-market-quotes] Finnhub API error for ${symbol}:`, response.status);
            errorCount++;
            return;
          }

          const quote: FinnhubQuote = await response.json();

          // Transform Finnhub data to our format
          const formattedQuote = {
            symbol,
            price: quote.c,
            open: quote.o,
            high: quote.h,
            low: quote.l,
            previousClose: quote.pc,
            change: quote.d,
            changePercent: quote.dp,
            volume: 0, // Finnhub quote doesn't include volume
            timestamp: quote.t
          };

          // Cache in Supabase
          const { error: cacheError } = await supabase
            .from("market_data_cache")
            .upsert({
              symbol,
              data_type: "quote",
              timeframe: "1m",
              data: formattedQuote,
              created_at: now.toISOString(),
              expires_at: expiresAt.toISOString()
            }, {
              onConflict: "symbol,data_type,timeframe",
              ignoreDuplicates: false
            });

          if (cacheError) {
            console.error(`[sync-market-quotes] Error caching ${symbol}:`, cacheError);
            errorCount++;
          } else {
            cachedCount++;
          }
        } catch (error) {
          console.error(`[sync-market-quotes] Error processing ${symbol}:`, error);
          errorCount++;
        }
      }));

      // Add delay between batches to respect rate limit
      if (i + BATCH_SIZE < symbols.length) {
        await new Promise(resolve => setTimeout(resolve, 1200)); // 1.2 second delay
      }
    }

    console.log(`[sync-market-quotes] Completed: ${cachedCount} cached, ${errorCount} errors`);

    return new Response(
      JSON.stringify({
        success: true,
        totalSymbols: symbols.length,
        cached: cachedCount,
        errors: errorCount,
        timestamp: now.toISOString()
      }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("[sync-market-quotes] Fatal error:", error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Internal server error"
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
});
