import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

/**
 * Check Alerts Edge Function
 * 
 * Purpose: Evaluate all active market_alerts against current cached prices and trigger notifications.
 * Schedule: Every 1 minute (during market hours)
 */

Deno.serve(async (req: Request) => {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    console.log("[check-alerts] Checking market alerts...");

    const { data: alerts, error: alertsError } = await supabase
      .from("market_alerts")
      .select("*")
      .eq("is_active", true);

    if (alertsError) throw alertsError;

    console.log(`[check-alerts] Processing ${alerts.length} active alerts`);

    let triggeredCount = 0;
    let errors = 0;

    for (const alert of alerts) {
      try {
        const { data: cacheData } = await supabase
          .from("market_data_cache")
          .select("data")
          .eq("symbol", alert.symbol)
          .eq("data_type", "quote")
          .single();

        if (!cacheData) continue;

        const quote = cacheData.data;
        const currentPrice = quote.price;
        let triggered = false;

        switch (alert.condition) {
          case "price_above":
            triggered = currentPrice > parseFloat(alert.trigger_value);
            break;
          case "price_below":
            triggered = currentPrice < parseFloat(alert.trigger_value);
            break;
          case "volume_spike":
            // Future implementation
            break;
        }

        if (triggered) {
          const { error: updateError } = await supabase
            .from("market_alerts")
            .update({
              is_active: false,
              triggered_at: new Date().toISOString()
            })
            .eq("id", alert.id);

          if (updateError) {
            console.error(`[check-alerts] Error updating alert ${alert.id}:`, updateError);
            errors++;
          } else {
            triggeredCount++;
            console.log(`[check-alerts] Alert triggered: ${alert.symbol} ${alert.condition} ${alert.trigger_value}`);
          }
        }
      } catch (error) {
        console.error(`[check-alerts] Error processing alert ${alert.id}:`, error);
        errors++;
      }
    }

    console.log(`[check-alerts] Completed: ${triggeredCount} triggered, ${errors} errors`);

    return new Response(
      JSON.stringify({
        success: true,
        totalAlerts: alerts.length,
        triggered: triggeredCount,
        errors,
        timestamp: new Date().toISOString()
      }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("[check-alerts] Fatal error:", error);
    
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
