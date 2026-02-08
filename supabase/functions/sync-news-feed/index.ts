import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

/**
 * Sync News Feed Edge Function
 * 
 * Purpose: Continuously ingest market news from Finnhub into news_articles, 
 * keeping the news feed fresh even when no user is online.
 * 
 * Schedule: Every 5 minutes
 * 
 * Logic:
 * 1. Fetch general market news from Finnhub
 * 2. Fetch company-specific news for symbols with active positions or watchlist entries
 * 3. Extract related symbols from article text/metadata
 * 4. Basic sentiment tagging (keyword-based)
 * 5. Upsert into news_articles (dedupe by URL)
 */

interface FinnhubNews {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
}

Deno.serve(async (req: Request) => {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    console.log("[sync-news-feed] Starting news sync...");

    const finnhubApiKey = Deno.env.get("FINNHUB_API_KEY");
    if (!finnhubApiKey) {
      throw new Error("FINNHUB_API_KEY not set");
    }

    // 1. Fetch general market news
    const marketNewsResponse = await fetch(
      `https://finnhub.io/api/v1/news?category=general&token=${finnhubApiKey}`
    );

    if (!marketNewsResponse.ok) {
      throw new Error(`Finnhub API error: ${marketNewsResponse.status}`);
    }

    const marketNews: FinnhubNews[] = await marketNewsResponse.json();
    console.log(`[sync-news-feed] Fetched ${marketNews.length} general market news articles`);

    // 2. Get symbols from active positions and watchlists for company-specific news
    const { data: openTrades } = await supabase
      .from("trades")
      .select("symbol")
      .eq("status", "open");

    const { data: watchlists } = await supabase
      .from("watchlists")
      .select("symbols");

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

    const symbols = Array.from(symbolsSet).slice(0, 10); // Limit to top 10 to respect rate limit
    console.log(`[sync-news-feed] Fetching company news for ${symbols.length} symbols`);

    // 3. Fetch company-specific news for key symbols
    const companyNewsPromises = symbols.map(async (symbol) => {
      try {
        const fromDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const toDate = new Date().toISOString().split('T')[0];
        
        const response = await fetch(
          `https://finnhub.io/api/v1/company-news?symbol=${symbol}&from=${fromDate}&to=${toDate}&token=${finnhubApiKey}`
        );

        if (response.ok) {
          const news: FinnhubNews[] = await response.json();
          return news.slice(0, 5); // Top 5 per symbol
        }
        return [];
      } catch (error) {
        console.error(`[sync-news-feed] Error fetching news for ${symbol}:`, error);
        return [];
      }
    });

    const companyNewsArrays = await Promise.all(companyNewsPromises);
    const companyNews = companyNewsArrays.flat();
    console.log(`[sync-news-feed] Fetched ${companyNews.length} company-specific news articles`);

    // 4. Combine and process all news
    const allNews = [...marketNews.slice(0, 20), ...companyNews];
    let insertedCount = 0;
    let skippedCount = 0;

    for (const article of allNews) {
      try {
        // Basic sentiment analysis (keyword-based)
        const text = `${article.headline} ${article.summary}`.toLowerCase();
        let sentiment: string | null = null;
        let sentimentScore: number | null = null;

        if (text.match(/\b(surge|rally|gain|profit|beat|exceed|bullish|soar|rise|jump)\b/)) {
          sentiment = "bullish";
          sentimentScore = 0.6;
        } else if (text.match(/\b(drop|fall|decline|loss|miss|bearish|plunge|crash|sink)\b/)) {
          sentiment = "bearish";
          sentimentScore = -0.6;
        } else {
          sentiment = "neutral";
          sentimentScore = 0;
        }

        // Extract symbols from text (simple approach)
        const symbols: string[] = article.related ? [article.related] : [];

        const { error } = await supabase
          .from("news_articles")
          .upsert({
            title: article.headline,
            summary: article.summary,
            content: null,
            source: article.source,
            author: null,
            url: article.url,
            image_url: article.image,
            published_at: new Date(article.datetime * 1000).toISOString(),
            symbols,
            sentiment,
            sentiment_score: sentimentScore,
            category: article.category,
            created_at: new Date().toISOString()
          }, {
            onConflict: "url",
            ignoreDuplicates: true
          });

        if (error) {
          if (error.code === "23505") {
            // Duplicate URL, skip
            skippedCount++;
          } else {
            console.error(`[sync-news-feed] Error upserting article:`, error);
          }
        } else {
          insertedCount++;
        }
      } catch (error) {
        console.error(`[sync-news-feed] Error processing article:`, error);
      }
    }

    console.log(`[sync-news-feed] Completed: ${insertedCount} inserted, ${skippedCount} skipped`);

    return new Response(
      JSON.stringify({
        success: true,
        totalArticles: allNews.length,
        inserted: insertedCount,
        skipped: skippedCount,
        timestamp: new Date().toISOString()
      }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("[sync-news-feed] Fatal error:", error);
    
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
