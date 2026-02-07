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
        account_id: accountId,
        symbol: tradeData.symbol.toUpperCase(),
        option_type: tradeData.type,
        action: tradeData.action,
        strike_price: strikePrice,
        premium: premium,
        expiration_date: tradeData.expirationDate,
        quantity: quantity,
        entry_price: premium,
        status: 'OPEN',
      })
      .select()
      .single()

    if (tradeError) {
      console.error('[v0] Error creating trade:', tradeError)
      return NextResponse.json({ error: 'Failed to create trade' }, { status: 500 })
    }

    await supabase.from('trade_history').insert({
      account_id: accountId,
      trade_id: trade.id,
      action: tradeData.action,
      price: premium,
      quantity: quantity,
    })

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

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: accounts } = await supabase
      .from('trading_accounts')
      .select('id')
      .eq('user_id', user.id)
      .limit(1)

    if (!accounts || accounts.length === 0) {
      return NextResponse.json({ trades: [] })
    }

    const accountId = accounts[0].id

    const { data: trades, error } = await supabase
      .from('trades')
      .select('*')
      .eq('account_id', accountId)
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) {
      console.error('[v0] Error fetching trades:', error)
      return NextResponse.json({ error: 'Failed to fetch trades' }, { status: 500 })
    }

    return NextResponse.json({ trades: trades || [] })
  } catch (error) {
    console.error('[v0] Trade API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
