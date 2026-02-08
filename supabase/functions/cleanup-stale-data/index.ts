import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

/**
 * Cleanup Stale Data Edge Function
 * 
 * Purpose: Purge stale data to keep the database lean and performant.
 * Schedule: Daily at 03:00 UTC
 */

Deno.serve(async (req: Request) => {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    console.log("[cleanup-stale-data] Starting cleanup...");

    const stats = {
      expiredCache: 0,
      oldNews: 0,
      orphanedInteractions: 0,
      oldInsights: 0,
      oldMessages: 0
    };

    // 1. Delete expired market data cache
    const { count: expiredCache } = await supabase
      .from("market_data_cache")
      .delete()
      .lt("expires_at", new Date().toISOString())
      .select("*", { count: "exact", head: true });

    stats.expiredCache = expiredCache || 0;
    console.log(`[cleanup-stale-data] Deleted ${stats.expiredCache} expired cache entries`);

    // 2. Delete news older than 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const { count: oldNews } = await supabase
      .from("news_articles")
      .delete()
      .lt("published_at", thirtyDaysAgo)
      .select("*", { count: "exact", head: true });

    stats.oldNews = oldNews || 0;
    console.log(`[cleanup-stale-data] Deleted ${stats.oldNews} old news articles`);

    // 3. Delete acknowledged behavioral insights older than 90 days
    const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString();
    const { count: oldInsights } = await supabase
      .from("behavioral_insights")
      .delete()
      .eq("is_acknowledged", true)
      .lt("acknowledged_at", ninetyDaysAgo)
      .select("*", { count: "exact", head: true });

    stats.oldInsights = oldInsights || 0;
    console.log(`[cleanup-stale-data] Deleted ${stats.oldInsights} old insights`);

    // 4. Delete chat messages from sessions inactive for 60+ days
    const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString();
    
    // First, get inactive session IDs
    const { data: inactiveSessions } = await supabase
      .from("ai_chat_sessions")
      .select("id")
      .lt("last_message_at", sixtyDaysAgo);

    if (inactiveSessions && inactiveSessions.length > 0) {
      const sessionIds = inactiveSessions.map(s => s.id);
      
      const { count: oldMessages } = await supabase
        .from("ai_chat_messages")
        .delete()
        .in("session_id", sessionIds)
        .select("*", { count: "exact", head: true });

      stats.oldMessages = oldMessages || 0;
      
      // Also delete the inactive sessions
      await supabase
        .from("ai_chat_sessions")
        .delete()
        .in("id", sessionIds);
        
      console.log(`[cleanup-stale-data] Deleted ${stats.oldMessages} old messages from ${sessionIds.length} inactive sessions`);
    }

    console.log("[cleanup-stale-data] Cleanup completed successfully");

    return new Response(
      JSON.stringify({
        success: true,
        stats,
        timestamp: new Date().toISOString()
      }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("[cleanup-stale-data] Fatal error:", error);
    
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
