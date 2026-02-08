import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

/**
 * GET /api/portfolio
 * 
 * Aggregates portfolio metrics from Supabase tables:
 * - trading_accounts: balance, equity
 * - portfolio_snapshots: latest snapshot for daily/total P&L
 * - trades: today's trading activity, risk metrics
 */
export async function GET() {
  try {
    // Verify authentication
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Fetch user's active trading account
    const { data: accounts } = await supabase
      .from('trading_accounts')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .limit(1)

    const account = accounts?.[0]

    if (!account) {
      return NextResponse.json({
        success: true,
        hasAccount: false,
        metrics: {
          totalValue: 0,
          cashBalance: 0,
          todayChange: 0,
          todayChangePercent: 0,
          totalReturn: 0,
          totalReturnPercent: 0,
          openPositions: 0
        }
      })
    }

    // Fetch latest portfolio snapshot
    const { data: snapshots } = await supabase
      .from('portfolio_snapshots')
      .select('*')
      .eq('user_id', user.id)
      .eq('account_id', account.id)
      .order('snapshot_date', { ascending: false })
      .limit(1)

    const latestSnapshot = snapshots?.[0]

    // Count open positions
    const { count: openPositionsCount } = await supabase
      .from('trades')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('status', 'open')

    // Get today's trades for daily statistics
    const today = new Date().toISOString().split('T')[0]
    const { data: todayTrades } = await supabase
      .from('trades')
      .select('*')
      .eq('user_id', user.id)
      .gte('opened_at', `${today}T00:00:00`)
      .lte('opened_at', `${today}T23:59:59`)

    // Calculate today's stats
    const todayTradesCount = todayTrades?.length || 0
    const todayWins = todayTrades?.filter(t => t.realized_pnl && parseFloat(t.realized_pnl) > 0).length || 0
    const todayLosses = todayTrades?.filter(t => t.realized_pnl && parseFloat(t.realized_pnl) < 0).length || 0
    const todayPnL = todayTrades?.reduce((sum, t) => sum + (parseFloat(t.realized_pnl || '0') + parseFloat(t.unrealized_pnl || '0')), 0) || 0

    // Calculate risk metrics
    const totalRiskAmount = todayTrades?.reduce((sum, t) => {
      const entryPrice = parseFloat(t.entry_price || '0')
      const stopLoss = parseFloat(t.stop_loss || '0')
      const quantity = parseFloat(t.quantity || '0')
      const risk = stopLoss > 0 ? Math.abs(entryPrice - stopLoss) * quantity : 0
      return sum + risk
    }, 0) || 0

    const accountBalance = parseFloat(account.balance || '0')
    const dailyRiskPercent = accountBalance > 0 ? (totalRiskAmount / accountBalance) * 100 : 0

    // Prepare metrics
    const totalValue = latestSnapshot ? parseFloat(latestSnapshot.total_value) : accountBalance
    const cashBalance = latestSnapshot ? parseFloat(latestSnapshot.cash_balance) : accountBalance
    const todayChange = latestSnapshot ? parseFloat(latestSnapshot.day_pnl || '0') : todayPnL
    const todayChangePercent = totalValue > 0 ? (todayChange / totalValue) * 100 : 0
    const totalReturn = latestSnapshot ? parseFloat(latestSnapshot.total_pnl || '0') : 0
    const totalReturnPercent = latestSnapshot ? parseFloat(latestSnapshot.pnl_percentage || '0') : 0

    return NextResponse.json({
      success: true,
      hasAccount: true,
      account: {
        id: account.id,
        name: account.account_name,
        type: account.account_type,
        balance: accountBalance,
        equity: parseFloat(account.equity || '0'),
        currency: account.currency
      },
      metrics: {
        totalValue,
        cashBalance,
        todayChange,
        todayChangePercent,
        totalReturn,
        totalReturnPercent,
        openPositions: openPositionsCount || 0
      },
      dailyStats: {
        tradesCount: todayTradesCount,
        wins: todayWins,
        losses: todayLosses,
        pnl: todayPnL,
        winRate: todayTradesCount > 0 ? Math.round((todayWins / todayTradesCount) * 100) : 0
      },
      riskMetrics: {
        dailyRiskUsed: dailyRiskPercent,
        dailyRiskLimit: 6.0, // This could be configurable per user
        totalRiskAmount
      },
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('[API] Error in portfolio route:', error)
    
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    )
  }
}
