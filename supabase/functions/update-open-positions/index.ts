import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

/**
 * Update Open Positions Edge Function
 * 
 * Purpose: Update current_value and unrealized_pnl on all open trades using latest cached market prices.
 * Schedule: Every 2 minutes (during market hours)
 */

Deno.serve(async (req: Request) => {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    console.log("[update-open-positions] Updating P&L for open trades...");

    const { data: openTrades, error: tradesError } = await supabase
      .from("trades")
      .select("*")
      .eq("status", "open");

    if (tradesError) throw tradesError;

    console.log(`[update-open-positions] Processing ${openTrades.length} open trades`);

    let updatedCount = 0;
    let errors = 0;

    for (const trade of openTrades) {
      try {
        const { data: cacheData } = await supabase
          .from("market_data_cache")
          .select("data")
          .eq("symbol", trade.symbol)
          .eq("data_type", "quote")
          .single();

        if (!cacheData) continue;

        const quote = cacheData.data;
        const currentPrice = quote.price;

        const quantity = parseFloat(trade.quantity);
        const entryPrice = parseFloat(trade.entry_price);
        const directionMultiplier = trade.direction === "long" ? 1 : -1;

        const currentValue = quantity * currentPrice;
        const unrealizedPnl = (currentPrice - entryPrice) * quantity * directionMultiplier;

        const { error: updateError } = await supabase
          .from("trades")
          .update({
            current_value: currentValue,
            unrealized_pnl: unrealizedPnl,
            updated_at: new Date().toISOString()
          })
          .eq("id", trade.id);

        if (updateError) {
          console.error(`[update-open-positions] Error updating trade ${trade.id}:`, updateError);
          errors++;
        } else {
          updatedCount++;
        }
      } catch (error) {
        console.error(`[update-open-positions] Error processing trade ${trade.id}:`, error);
        errors++;
      }
    }

    console.log(`[update-open-positions] Completed: ${updatedCount} updated, ${errors} errors`);

    return new Response(
      JSON.stringify({
        success: true,
        totalTrades: openTrades.length,
        updated: updatedCount,
        errors,
        timestamp: new Date().toISOString()
      }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("[update-open-positions] Fatal error:", error);
    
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
