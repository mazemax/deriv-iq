import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const tradeData = await request.json()

    const { data: accounts } = await supabase
      .from('trading_accounts')
      .select('id')
      .eq('user_id', user.id)
      .limit(1)

    if (!accounts || accounts.length === 0) {
      return NextResponse.json({ error: 'No trading account found' }, { status: 400 })
    }

    const accountId = accounts[0].id

    const premium = parseFloat(tradeData.premium)
    const quantity = parseInt(tradeData.quantity)
    const strikePrice = parseFloat(tradeData.strikePrice)

    const { data: trade, error: tradeError } = await supabase
      .from('trades')
      .insert({
        user_id: user.id,
        account_id: accountId,
        symbol: tradeData.symbol.toUpperCase(),
        trade_type: tradeData.type.toLowerCase(), // 'call' or 'put'
        direction: tradeData.action === 'BUY' ? 'long' : 'short',
        strike_price: strikePrice,
        entry_price: premium,
        expiration_date: tradeData.expirationDate,
        quantity: quantity,
        stop_loss: tradeData.stopLoss ? parseFloat(tradeData.stopLoss) : null,
        take_profit: tradeData.takeProfit ? parseFloat(tradeData.takeProfit) : null,
        status: 'open',
      })
      .select()
      .single()

    if (tradeError) {
      console.error('[v0] Error creating trade:', tradeError)
      return NextResponse.json({ error: 'Failed to create trade' }, { status: 500 })
    }

    return NextResponse.json({ 
      success: true, 
      trade,
      message: `${tradeData.action} ${quantity} ${tradeData.type} contract(s) of ${tradeData.symbol} @ $${premium}` 
    })
  } catch (error) {
    console.error('[v0] Trade API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url)
    const statusFilter = searchParams.get('status') // e.g., "open", "closed"

    const { data: accounts } = await supabase
      .from('trading_accounts')
      .select('id')
      .eq('user_id', user.id)
      .limit(1)

    if (!accounts || accounts.length === 0) {
      return NextResponse.json({ trades: [] })
    }

    const accountId = accounts[0].id

    // Build query with optional status filter
    let query = supabase
      .from('trades')
      .select('*')
      .eq('account_id', accountId)

    // Apply status filter if provided
    if (statusFilter) {
      query = query.eq('status', statusFilter)
    }

    const { data: trades, error } = await query
      .order('opened_at', { ascending: false })
      .limit(50)

    if (error) {
      console.error('[v0] Error fetching trades:', error)
      return NextResponse.json({ error: 'Failed to fetch trades' }, { status: 500 })
    }

    // Format trades for frontend consumption
    const formattedTrades = trades?.map(trade => ({
      id: trade.id,
      symbol: trade.symbol,
      type: trade.trade_type, // 'call', 'put', 'stock', 'future'
      direction: trade.direction, // 'long', 'short'
      strikePrice: trade.strike_price,
      premium: trade.entry_price,
      quantity: parseFloat(trade.quantity),
      entryPrice: parseFloat(trade.entry_price),
      exitPrice: trade.exit_price ? parseFloat(trade.exit_price) : null,
      stopLoss: trade.stop_loss ? parseFloat(trade.stop_loss) : null,
      takeProfit: trade.take_profit ? parseFloat(trade.take_profit) : null,
      expirationDate: trade.expiration_date,
      status: trade.status,
      realizedPnL: trade.realized_pnl ? parseFloat(trade.realized_pnl) : null,
      unrealizedPnL: trade.unrealized_pnl ? parseFloat(trade.unrealized_pnl) : null,
      tags: Array.isArray(trade.tags) ? trade.tags : [],
      notes: trade.notes,
      openedAt: trade.opened_at,
      closedAt: trade.closed_at
    })) || []

    return NextResponse.json({ 
      success: true,
      trades: formattedTrades,
      count: formattedTrades.length 
    })
  } catch (error) {
    console.error('[v0] Trade API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
