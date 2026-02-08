import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

/**
 * Expire Contracts Edge Function
 * 
 * Purpose: Automatically close trades whose expiration_date has passed.
 * Schedule: Daily at 21:00 UTC (after market close, 4 PM ET)
 */

Deno.serve(async (req: Request) => {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    console.log("[expire-contracts] Checking for expired trades...");

    const today = new Date().toISOString().split('T')[0];

    const { data: expiredTrades, error: tradesError } = await supabase
      .from("trades")
      .select("*")
      .eq("status", "open")
      .lte("expiration_date", today)
      .in("trade_type", ["call", "put", "future"]);

    if (tradesError) throw tradesError;

    console.log(`[expire-contracts] Found ${expiredTrades.length} expired trades`);

    let expiredCount = 0;
    let errors = 0;

    for (const trade of expiredTrades) {
      try {
        const { data: cacheData } = await supabase
          .from("market_data_cache")
          .select("data")
          .eq("symbol", trade.symbol)
          .eq("data_type", "quote")
          .single();

        const currentPrice = cacheData?.data?.price || parseFloat(trade.entry_price);
        const quantity = parseFloat(trade.quantity);
        const entryPrice = parseFloat(trade.entry_price);
        const directionMultiplier = trade.direction === "long" ? 1 : -1;

        const realizedPnl = (currentPrice - entryPrice) * quantity * directionMultiplier;

        const { error: updateError } = await supabase
          .from("trades")
          .update({
            status: "expired",
            closed_at: new Date().toISOString(),
            exit_price: currentPrice,
            realized_pnl: realizedPnl,
            updated_at: new Date().toISOString()
          })
          .eq("id", trade.id);

        if (updateError) {
          console.error(`[expire-contracts] Error expiring trade ${trade.id}:`, updateError);
          errors++;
        } else {
          expiredCount++;
          console.log(`[expire-contracts] Expired trade ${trade.symbol} - P&L: ${realizedPnl.toFixed(2)}`);
        }
      } catch (error) {
        console.error(`[expire-contracts] Error processing trade ${trade.id}:`, error);
        errors++;
      }
    }

    console.log(`[expire-contracts] Completed: ${expiredCount} expired, ${errors} errors`);

    return new Response(
      JSON.stringify({
        success: true,
        totalExpired: expiredTrades.length,
        processed: expiredCount,
        errors,
        timestamp: new Date().toISOString()
      }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("[expire-contracts] Fatal error:", error);
    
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
