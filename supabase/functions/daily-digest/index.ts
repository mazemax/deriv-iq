import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

/**
 * Daily Digest Edge Function
 * 
 * Purpose: Generate a personalized AI-powered daily trading summary for each user, 
 * stored as a system message in their chat session.
 * 
 * Schedule: Daily at 13:00 UTC (8 AM ET, pre-market)
 */

Deno.serve(async (req: Request) => {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    console.log("[daily-digest] Generating daily digests...");

    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiApiKey) {
      throw new Error("OPENAI_API_KEY not set");
    }

    const { data: users, error: usersError } = await supabase
      .from("profiles")
      .select("id, email, display_name")
      .limit(50);

    if (usersError) throw usersError;

    console.log(`[daily-digest] Processing ${users.length} users`);

    let digestsGenerated = 0;
    let errors = 0;

    for (const user of users) {
      try {
        // Get user's open positions
        const { data: openTrades } = await supabase
          .from("trades")
          .select("*")
          .eq("user_id", user.id)
          .eq("status", "open");

        // Get yesterday's portfolio snapshot
        const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const { data: snapshot } = await supabase
          .from("portfolio_snapshots")
          .select("*")
          .eq("user_id", user.id)
          .eq("snapshot_date", yesterday)
          .single();

        // Get relevant news for user's symbols
        const symbols = openTrades?.map(t => t.symbol) || [];
        const { data: news } = await supabase
          .from("news_articles")
          .select("title, summary, sentiment")
          .containedBy("symbols", symbols)
          .order("published_at", { ascending: false })
          .limit(5);

        // Get latest behavioral insights
        const { data: insights } = await supabase
          .from("behavioral_insights")
          .select("title, description")
          .eq("user_id", user.id)
          .eq("is_acknowledged", false)
          .order("created_at", { ascending: false })
          .limit(3);

        // Build digest prompt
        const prompt = `Create a personalized morning trading briefing for ${user.display_name || 'the user'}.

PORTFOLIO STATUS:
- Open Positions: ${openTrades?.length || 0}
${openTrades?.slice(0, 5).map(t => 
  `  • ${t.symbol} ${t.trade_type} (${t.direction}) - P&L: $${parseFloat(t.unrealized_pnl || '0').toFixed(2)}`
).join('\n') || '  No open positions'}

YESTERDAY'S PERFORMANCE:
- Day P&L: $${snapshot?.day_pnl || 0}
- Total P&L: $${snapshot?.total_pnl || 0}

RELEVANT NEWS:
${news?.map(n => `- ${n.title} (${n.sentiment})`).join('\n') || 'No recent news for your positions'}

BEHAVIORAL INSIGHTS:
${insights?.map(i => `- ${i.title}: ${i.description}`).join('\n') || 'No new insights'}

Create a concise, actionable morning briefing (max 300 words). Include:
1. Portfolio summary
2. Key risks to watch
3. Market opportunities
4. 1-2 actionable recommendations

Use a professional but friendly tone.`;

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
            max_tokens: 500
          })
        });

        if (!response.ok) {
          console.error(`[daily-digest] OpenAI API error for user ${user.id}`);
          errors++;
          continue;
        }

        const data = await response.json();
        const digest = data.choices[0].message.content;

        // Find or create active chat session
        let { data: session } = await supabase
          .from("ai_chat_sessions")
          .select("id")
          .eq("user_id", user.id)
          .order("updated_at", { ascending: false })
          .limit(1)
          .single();

        if (!session) {
          const { data: newSession, error: sessionError } = await supabase
            .from("ai_chat_sessions")
            .insert({
              user_id: user.id,
              title: "Daily Briefing",
              created_at: new Date().toISOString()
            })
            .select()
            .single();

          if (sessionError) throw sessionError;
          session = newSession;
        }

        // Insert digest message
        const { error: messageError } = await supabase
          .from("ai_chat_messages")
          .insert({
            session_id: session.id,
            role: "assistant",
            content: `# 📊 Daily Market Briefing - ${new Date().toLocaleDateString()}\n\n${digest}`,
            metadata: { type: "daily_digest", generated_at: new Date().toISOString() },
            created_at: new Date().toISOString()
          });

        if (messageError) {
          console.error(`[daily-digest] Error inserting message for user ${user.id}:`, messageError);
          errors++;
        } else {
          digestsGenerated++;
        }

        // Rate limiting delay
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        console.error(`[daily-digest] Error processing user ${user.id}:`, error);
        errors++;
      }
    }

    console.log(`[daily-digest] Completed: ${digestsGenerated} generated, ${errors} errors`);

    return new Response(
      JSON.stringify({
        success: true,
        totalUsers: users.length,
        digestsGenerated,
        errors,
        timestamp: new Date().toISOString()
      }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("[daily-digest] Fatal error:", error);
    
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
