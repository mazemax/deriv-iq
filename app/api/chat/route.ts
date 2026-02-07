import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { messages } = await request.json()
    
    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: 'No messages provided' }, { status: 400 })
    }

    const lastMessage = messages[messages.length - 1]
    
    // Here you would integrate with GPT-4 API
    // For now, we'll return a mock response
    const mockResponse = generateMockAIResponse(lastMessage.content)

    // Save chat to database
    try {
      await supabase.from('ai_chat_sessions').insert({
        user_id: user.id,
        message: lastMessage.content,
        response: mockResponse,
        model: 'gpt-4',
      })
    } catch (dbError) {
      console.error('[v0] Error saving chat:', dbError)
    }

    return NextResponse.json({ message: mockResponse })
  } catch (error) {
    console.error('[v0] Chat API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

function generateMockAIResponse(userMessage: string): string {
  const messageLower = userMessage.toLowerCase()

  if (messageLower.includes('risk') || messageLower.includes('safe')) {
    return `Based on current market conditions, I recommend focusing on risk management:\n\n1. Position Sizing: Keep each trade under 2% of your portfolio\n2. Diversification: Spread across multiple sectors\n3. Stop-Loss: Set clear exit points before entering trades\n4. Market Volatility: Current VIX is elevated, suggesting cautious approach\n\nWould you like me to analyze specific positions or opportunities?`
  }

  if (messageLower.includes('trade') || messageLower.includes('buy') || messageLower.includes('opportunity')) {
    return `I've analyzed current market conditions and identified several opportunities:\n\n1. SPY Call Options: Bullish technicals with RSI at 45\n2. Tech Sector: Strong momentum in NVDA and MSFT\n3. Volatility Plays: Consider straddles on upcoming earnings\n\nKey considerations:\n- Market sentiment is cautiously optimistic\n- Fed policy remains accommodative\n- Earnings season approaching\n\nWould you like detailed analysis on any specific symbol?`
  }

  if (messageLower.includes('market') || messageLower.includes('sentiment')) {
    return `Current market analysis:\n\n📊 Market Sentiment: Neutral to Bullish\n📈 Trend: Upward momentum with consolidation\n💰 Key Levels:\n  - SPY Support: $445\n  - SPY Resistance: $465\n\n🔍 Sector Performance:\n  - Technology: Leading\n  - Financials: Stable\n  - Energy: Underperforming\n\nAI Confidence: 78%\n\nWhat specific aspect would you like to explore?`
  }

  return `I'm here to help with your trading decisions. I can assist with:\n\n🎯 Trade Analysis: Evaluate specific opportunities\n📊 Market Insights: Current trends and sentiment\n⚠️ Risk Assessment: Position sizing and management\n📰 News Impact: How events affect your portfolio\n📈 Technical Analysis: Chart patterns and indicators\n\nWhat would you like to know more about?`
}
