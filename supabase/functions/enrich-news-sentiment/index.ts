import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

/**
 * Enrich News Sentiment Edge Function
 * 
 * Purpose: Use OpenAI to perform deeper sentiment analysis on news articles that currently 
 * have NULL or basic keyword-based sentiment.
 * 
 * Schedule: Every 15 minutes
 */

Deno.serve(async (req: Request) => {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    console.log("[enrich-news-sentiment] Enriching news sentiment...");

    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiApiKey) {
      throw new Error("OPENAI_API_KEY not set");
    }

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const { data: articles, error: articlesError } = await supabase
      .from("news_articles")
      .select("*")
      .is("sentiment_score", null)
      .gte("published_at", twentyFourHoursAgo)
      .limit(20);

    if (articlesError) throw articlesError;

    console.log(`[enrich-news-sentiment] Processing ${articles.length} articles`);

    let enrichedCount = 0;
    let errors = 0;

    for (const article of articles) {
      try {
        const prompt = `Analyze this financial news article and provide sentiment analysis.

Title: ${article.title}
Summary: ${article.summary || "No summary"}

Provide a JSON response with:
{
  "sentiment": "bullish" | "bearish" | "neutral",
  "sentiment_score": <number between -1.0 and 1.0>,
  "symbols": [<array of mentioned stock ticker symbols>]
}`;

        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${openaiApiKey}`
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
            temperature: 0.3,
            max_tokens: 150
          })
        });

        if (!response.ok) {
          console.error(`[enrich-news-sentiment] OpenAI API error for article ${article.id}`);
          errors++;
          continue;
        }

        const data = await response.json();
        const content = data.choices[0].message.content;
        const analysis = JSON.parse(content);

        // Merge with existing symbols
        const existingSymbols = Array.isArray(article.symbols) ? article.symbols : [];
        const newSymbols = [...new Set([...existingSymbols, ...analysis.symbols])];

        const { error: updateError } = await supabase
          .from("news_articles")
          .update({
            sentiment: analysis.sentiment,
            sentiment_score: analysis.sentiment_score,
            symbols: newSymbols
          })
          .eq("id", article.id);

        if (updateError) {
          console.error(`[enrich-news-sentiment] Error updating article ${article.id}:`, updateError);
          errors++;
        } else {
          enrichedCount++;
        }

        // Rate limiting delay
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`[enrich-news-sentiment] Error processing article ${article.id}:`, error);
        errors++;
      }
    }

    console.log(`[enrich-news-sentiment] Completed: ${enrichedCount} enriched, ${errors} errors`);

    return new Response(
      JSON.stringify({
        success: true,
        totalArticles: articles.length,
        enriched: enrichedCount,
        errors,
        timestamp: new Date().toISOString()
      }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("[enrich-news-sentiment] Fatal error:", error);
    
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
