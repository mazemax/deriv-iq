import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

/**
 * Generate Insights Edge Function
 * 
 * Purpose: Use OpenAI to analyze each user's recent trading patterns and generate actionable 
 * behavioral insights, persisted to the behavioral_insights table.
 * 
 * Schedule: Daily at 06:00 UTC (before US market open)
 */

Deno.serve(async (req: Request) => {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    console.log("[generate-insights] Generating behavioral insights...");

    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiApiKey) {
      throw new Error("OPENAI_API_KEY not set");
    }

    const { data: users, error: usersError } = await supabase
      .from("profiles")
      .select("id, email")
      .limit(50); // Process 50 users per run

    if (usersError) throw usersError;

    console.log(`[generate-insights] Processing ${users.length} users`);

    let insightsGenerated = 0;
    let errors = 0;

    for (const user of users) {
      try {
        const { data: recentTrades } = await supabase
          .from("trades")
          .select("*")
          .eq("user_id", user.id)
          .eq("status", "closed")
          .order("closed_at", { ascending: false })
          .limit(50);

        if (!recentTrades || recentTrades.length < 5) {
          console.log(`[generate-insights] Skipping user ${user.id} - insufficient trade history`);
          continue;
        }

        // Analyze patterns
        const totalTrades = recentTrades.length;
        const wins = recentTrades.filter(t => parseFloat(t.realized_pnl || '0') > 0).length;
        const winRate = (wins / totalTrades) * 100;

        // Build analysis prompt
        const tradesummary = recentTrades.slice(0, 10).map(t => ({
          symbol: t.symbol,
          type: t.trade_type,
          direction: t.direction,
          pnl: parseFloat(t.realized_pnl || '0'),
          tags: t.tags
        }));

        const prompt = `Analyze this trader's recent performance and provide ONE actionable behavioral insight.

Win Rate: ${winRate.toFixed(1)}%
Total Trades: ${totalTrades}
Recent Trades: ${JSON.stringify(tradesummary, null, 2)}

Provide a JSON response with:
{
  "insight_type": "pattern" | "emotion" | "timing" | "risk" | "bias",
  "title": "Brief title (max 50 chars)",
  "description": "Concise insight (max 150 chars)",
  "severity": "info" | "warning" | "critical",
  "recommendation": "Actionable advice (max 150 chars)"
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
            temperature: 0.7,
            max_tokens: 300
          })
        });

        if (!response.ok) {
          console.error(`[generate-insights] OpenAI API error for user ${user.id}`);
          errors++;
          continue;
        }

        const data = await response.json();
        const content = data.choices[0].message.content;
        const insight = JSON.parse(content);

        const { error: insertError } = await supabase
          .from("behavioral_insights")
          .insert({
            user_id: user.id,
            insight_type: insight.insight_type,
            title: insight.title,
            description: insight.description,
            severity: insight.severity,
            recommendation: insight.recommendation,
            related_trades: recentTrades.slice(0, 5).map(t => t.id),
            is_acknowledged: false,
            created_at: new Date().toISOString()
          });

        if (insertError) {
          console.error(`[generate-insights] Error inserting insight for user ${user.id}:`, insertError);
          errors++;
        } else {
          insightsGenerated++;
        }

        // Rate limiting delay
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`[generate-insights] Error processing user ${user.id}:`, error);
        errors++;
      }
    }

    console.log(`[generate-insights] Completed: ${insightsGenerated} generated, ${errors} errors`);

    return new Response(
      JSON.stringify({
        success: true,
        totalUsers: users.length,
        insightsGenerated,
        errors,
        timestamp: new Date().toISOString()
      }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("[generate-insights] Fatal error:", error);
    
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
