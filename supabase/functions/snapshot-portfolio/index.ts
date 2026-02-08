import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

/**
 * Snapshot Portfolio Edge Function
 * 
 * Purpose: Compute and store an end-of-day portfolio snapshot for each user, 
 * enabling historical performance charts.
 * 
 * Schedule: Daily at 00:05 UTC (after market close)
 * 
 * Logic:
 * 1. Query all active users from profiles
 * 2. For each user, aggregate from trading_accounts and trades
 * 3. Insert a new row in portfolio_snapshots for each user/account
 */

Deno.serve(async (req: Request) => {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    console.log("[snapshot-portfolio] Starting daily snapshot...");

    const today = new Date().toISOString().split('T')[0];

    // Get all active users with trading accounts
    const { data: accounts, error: accountsError } = await supabase
      .from("trading_accounts")
      .select("id, user_id, balance, equity")
      .eq("is_active", true);

    if (accountsError) {
      console.error("[snapshot-portfolio] Error fetching accounts:", accountsError);
      throw accountsError;
    }

    console.log(`[snapshot-portfolio] Processing ${accounts.length} trading accounts`);

    let snapshotsCreated = 0;
    let errors = 0;

    for (const account of accounts) {
      try {
        // Get open positions for this account
        const { data: openTrades } = await supabase
          .from("trades")
          .select("current_value, unrealized_pnl")
          .eq("account_id", account.id)
          .eq("status", "open");

        // Get today's closed trades for day P&L
        const { data: todayTrades } = await supabase
          .from("trades")
          .select("realized_pnl")
          .eq("account_id", account.id)
          .eq("status", "closed")
          .gte("closed_at", `${today}T00:00:00`)
          .lte("closed_at", `${today}T23:59:59`);

        // Calculate metrics
        const positionsValue = openTrades?.reduce((sum, t) => 
          sum + parseFloat(t.current_value || '0'), 0) || 0;
        
        const dayPnL = todayTrades?.reduce((sum, t) => 
          sum + parseFloat(t.realized_pnl || '0'), 0) || 0;

        // Get yesterday's snapshot for total P&L calculation
        const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const { data: yesterdaySnapshot } = await supabase
          .from("portfolio_snapshots")
          .select("total_pnl")
          .eq("account_id", account.id)
          .eq("snapshot_date", yesterday)
          .single();

        const previousTotalPnl = yesterdaySnapshot?.total_pnl ? parseFloat(yesterdaySnapshot.total_pnl) : 0;
        const totalPnl = previousTotalPnl + dayPnL;

        const totalValue = parseFloat(account.balance) + positionsValue;
        const pnlPercentage = totalValue > 0 ? (totalPnl / totalValue) * 100 : 0;

        // Insert snapshot
        const { error: insertError } = await supabase
          .from("portfolio_snapshots")
          .insert({
            user_id: account.user_id,
            account_id: account.id,
            snapshot_date: today,
            total_value: totalValue,
            cash_balance: parseFloat(account.balance),
            positions_value: positionsValue,
            day_pnl: dayPnL,
            total_pnl: totalPnl,
            pnl_percentage: pnlPercentage,
            positions_count: openTrades?.length || 0,
            created_at: new Date().toISOString()
          });

        if (insertError) {
          console.error(`[snapshot-portfolio] Error for account ${account.id}:`, insertError);
          errors++;
        } else {
          snapshotsCreated++;
        }
      } catch (error) {
        console.error(`[snapshot-portfolio] Error processing account ${account.id}:`, error);
        errors++;
      }
    }

    console.log(`[snapshot-portfolio] Completed: ${snapshotsCreated} created, ${errors} errors`);

    return new Response(
      JSON.stringify({
        success: true,
        totalAccounts: accounts.length,
        snapshotsCreated,
        errors,
        snapshotDate: today,
        timestamp: new Date().toISOString()
      }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("[snapshot-portfolio] Fatal error:", error);
    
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
