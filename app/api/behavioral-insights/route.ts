import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

/**
 * GET /api/behavioral-insights
 * 
 * Computes behavioral insights and trading pattern analytics from user's trade history
 * - Session statistics (today's performance)
 * - Pattern analysis (best setups, worst times, emotional patterns)
 * - Achievement tracking
 * - AI-generated narrative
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

    // Get today's trades
    const today = new Date().toISOString().split('T')[0]
    const { data: todayTrades } = await supabase
      .from('trades')
      .select('*')
      .eq('user_id', user.id)
      .gte('opened_at', `${today}T00:00:00`)
      .lte('opened_at', `${today}T23:59:59`)

    // Get all closed trades for pattern analysis
    const { data: closedTrades } = await supabase
      .from('trades')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'closed')
      .order('closed_at', { ascending: false })
      .limit(100)

    // Calculate session stats
    const tradesCount = todayTrades?.length || 0
    const wins = todayTrades?.filter(t => t.realized_pnl && parseFloat(t.realized_pnl) > 0).length || 0
    const losses = todayTrades?.filter(t => t.realized_pnl && parseFloat(t.realized_pnl) < 0).length || 0
    const totalPnL = todayTrades?.reduce((sum, t) => sum + parseFloat(t.realized_pnl || '0'), 0) || 0
    const winRate = tradesCount > 0 ? Math.round((wins / tradesCount) * 100) : 0
    
    // Calculate average risk
    const avgRisk = todayTrades && todayTrades.length > 0
      ? todayTrades.reduce((sum, t) => {
          const entryPrice = parseFloat(t.entry_price || '0')
          const stopLoss = parseFloat(t.stop_loss || '0')
          return sum + (stopLoss > 0 ? Math.abs((entryPrice - stopLoss) / entryPrice) * 100 : 0)
        }, 0) / todayTrades.length
      : 0

    // Analyze patterns from closed trades
    const analytics = analyzePatterns(closedTrades || [])

    // Calculate achievements
    const achievements = calculateAchievements(todayTrades || [], closedTrades || [])

    // Generate AI narrative
    const narrative = generateNarrative(tradesCount, wins, losses, totalPnL, analytics)

    return NextResponse.json({
      success: true,
      sessionStats: {
        tradesCount,
        winRate,
        totalPnL: Math.round(totalPnL * 100) / 100,
        avgRisk: Math.round(avgRisk * 10) / 10
      },
      analytics,
      achievements,
      narrative,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('[API] Error in behavioral-insights route:', error)
    
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    )
  }
}

/**
 * Analyze trading patterns from historical trades
 */
function analyzePatterns(closedTrades: any[]) {
  if (closedTrades.length === 0) {
    return [
      {
        id: 'best-setup',
        title: 'Best Setup',
        value: 'Not enough data yet',
        emoji: '🎯'
      },
      {
        id: 'worst-time',
        title: 'Worst Time',
        value: 'Not enough data yet',
        emoji: '⏰'
      },
      {
        id: 'emotional-pattern',
        title: 'Emotional Pattern',
        value: 'Building your trading history',
        emoji: '🧠'
      },
      {
        id: 'risk-discipline',
        title: 'Risk Discipline',
        value: 'Start tracking your trades',
        emoji: '🛡️'
      }
    ]
  }

  // Analyze by strategy (from tags)
  const strategyStats = new Map<string, { wins: number, total: number }>()
  
  closedTrades.forEach(trade => {
    const tags = Array.isArray(trade.tags) ? trade.tags : []
    const strategy = tags.find((t: string) => ['Breakout', 'Pullback', 'Scalp', 'Swing', 'Earnings Play'].includes(t)) || 'Other'
    
    if (!strategyStats.has(strategy)) {
      strategyStats.set(strategy, { wins: 0, total: 0 })
    }
    
    const stats = strategyStats.get(strategy)!
    stats.total++
    if (trade.realized_pnl && parseFloat(trade.realized_pnl) > 0) {
      stats.wins++
    }
  })

  // Find best strategy
  let bestStrategy = { name: 'None', winRate: 0 }
  for (const [strategy, stats] of strategyStats.entries()) {
    const winRate = stats.total > 0 ? (stats.wins / stats.total) * 100 : 0
    if (winRate > bestStrategy.winRate && stats.total >= 3) {
      bestStrategy = { name: strategy, winRate: Math.round(winRate) }
    }
  }

  // Analyze by time of day
  const timeStats = { morning: { wins: 0, total: 0 }, afternoon: { wins: 0, total: 0 }, evening: { wins: 0, total: 0 } }
  
  closedTrades.forEach(trade => {
    const hour = new Date(trade.opened_at).getHours()
    const timeOfDay = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'
    
    timeStats[timeOfDay].total++
    if (trade.realized_pnl && parseFloat(trade.realized_pnl) > 0) {
      timeStats[timeOfDay].wins++
    }
  })

  // Find worst time
  let worstTime = { period: 'None', winRate: 100 }
  for (const [period, stats] of Object.entries(timeStats)) {
    const winRate = stats.total > 0 ? (stats.wins / stats.total) * 100 : 100
    if (winRate < worstTime.winRate && stats.total >= 3) {
      worstTime = { period, winRate: Math.round(winRate) }
    }
  }

  // Analyze emotional patterns (from tags)
  const emotionStats = new Map<string, { avgPnL: number, count: number }>()
  
  closedTrades.forEach(trade => {
    const tags = Array.isArray(trade.tags) ? trade.tags : []
    const emotion = tags.find((t: string) => ['Calm', 'FOMO', 'Revenge', 'Boredom', 'Confident', 'Anxious'].includes(t))
    
    if (emotion) {
      if (!emotionStats.has(emotion)) {
        emotionStats.set(emotion, { avgPnL: 0, count: 0 })
      }
      
      const stats = emotionStats.get(emotion)!
      stats.count++
      stats.avgPnL += parseFloat(trade.realized_pnl || '0')
    }
  })

  // Find worst emotional pattern
  let worstEmotion = { name: 'None', impact: 0 }
  for (const [emotion, stats] of emotionStats.entries()) {
    if (stats.count >= 3) {
      const avgPnL = stats.avgPnL / stats.count
      if (avgPnL < worstEmotion.impact) {
        worstEmotion = { name: emotion, impact: avgPnL }
      }
    }
  }

  // Calculate risk discipline
  const tradesWithinRisk = closedTrades.filter(trade => {
    const entryPrice = parseFloat(trade.entry_price || '0')
    const stopLoss = parseFloat(trade.stop_loss || '0')
    const riskPercent = stopLoss > 0 ? Math.abs((entryPrice - stopLoss) / entryPrice) * 100 : 0
    return riskPercent > 0 && riskPercent <= 2.0 // Within 2% risk limit
  }).length

  const riskDisciplineScore = closedTrades.length > 0 
    ? Math.round((tradesWithinRisk / closedTrades.length) * 10) 
    : 0

  return [
    {
      id: 'best-setup',
      title: 'Best Setup',
      value: bestStrategy.name !== 'None' 
        ? `${bestStrategy.name}: ${bestStrategy.winRate}% win rate`
        : 'Not enough data yet',
      emoji: '🎯'
    },
    {
      id: 'worst-time',
      title: 'Worst Time',
      value: worstTime.period !== 'None'
        ? `${worstTime.period.charAt(0).toUpperCase() + worstTime.period.slice(1)}: ${worstTime.winRate}% win rate`
        : 'Not enough data yet',
      emoji: '⏰'
    },
    {
      id: 'emotional-pattern',
      title: 'Emotional Pattern',
      value: worstEmotion.name !== 'None'
        ? `${worstEmotion.name} trades lose more`
        : 'Track emotions in trades',
      emoji: '🧠'
    },
    {
      id: 'risk-discipline',
      title: 'Risk Discipline',
      value: `${riskDisciplineScore}/10 trades within limits`,
      emoji: '🛡️'
    }
  ]
}

/**
 * Calculate user achievements
 */
function calculateAchievements(todayTrades: any[], allTrades: any[]) {
  const achievements = []

  // Journal Streak (count consecutive days with trades)
  const uniqueDays = new Set<string>()
  allTrades.forEach(t => uniqueDays.add(t.opened_at.split('T')[0]))
  const journalStreak = uniqueDays.size

  achievements.push({
    id: 'journal-streak',
    title: `Journal Streak: ${journalStreak} days`,
    unlocked: journalStreak >= 3,
    emoji: '📖'
  })

  // Emotion Master (tagged emotions on recent trades)
  const recentWithEmotions = allTrades.slice(0, 10).filter(t => {
    const tags = Array.isArray(t.tags) ? t.tags : []
    return tags.some((tag: string) => ['Calm', 'FOMO', 'Revenge', 'Boredom', 'Confident', 'Anxious'].includes(tag))
  })

  achievements.push({
    id: 'emotion-master',
    title: 'Emotion Master',
    unlocked: recentWithEmotions.length >= 5,
    emoji: '🎭'
  })

  // Calm Trades (today's trades tagged as Calm)
  const calmTrades = todayTrades.filter(t => {
    const tags = Array.isArray(t.tags) ? t.tags : []
    return tags.includes('Calm')
  }).length

  achievements.push({
    id: 'calm-trades',
    title: `${calmTrades} Calm Trades`,
    unlocked: calmTrades >= 3,
    emoji: '😌'
  })

  // Risk Keeper (all trades within risk limits)
  const allWithinRisk = allTrades.slice(0, 10).every(t => {
    const entryPrice = parseFloat(t.entry_price || '0')
    const stopLoss = parseFloat(t.stop_loss || '0')
    const riskPercent = stopLoss > 0 ? Math.abs((entryPrice - stopLoss) / entryPrice) * 100 : 0
    return riskPercent <= 2.0 || riskPercent === 0
  })

  achievements.push({
    id: 'risk-keeper',
    title: 'Risk Keeper',
    unlocked: allWithinRisk && allTrades.length >= 10,
    emoji: '🛡️'
  })

  return achievements
}

/**
 * Generate AI narrative based on trading activity
 */
function generateNarrative(
  tradesCount: number,
  wins: number,
  losses: number,
  totalPnL: number,
  analytics: any[]
): string {
  if (tradesCount === 0) {
    return "No trades today yet. When you start trading, I'll analyze your patterns and provide insights to help improve your performance."
  }

  const performance = totalPnL > 0 ? 'profitable' : totalPnL < 0 ? 'challenging' : 'neutral'
  const bestSetup = analytics.find(a => a.id === 'best-setup')
  
  let narrative = `You took ${tradesCount} trade${tradesCount > 1 ? 's' : ''} today. `

  if (wins > losses) {
    narrative += `Strong performance with ${wins} winner${wins > 1 ? 's' : ''} and ${losses} loss${losses !== 1 ? 'es' : ''}. `
  } else if (losses > wins) {
    narrative += `Challenging session with ${losses} loss${losses !== 1 ? 'es' : ''} and ${wins} win${wins !== 1 ? 's' : ''}. `
  } else {
    narrative += `Balanced session with equal wins and losses. `
  }

  if (bestSetup && !bestSetup.value.includes('Not enough')) {
    narrative += `Consider focusing on your ${bestSetup.value.split(':')[0]} strategy, which has shown strong results.`
  } else {
    narrative += 'Keep tracking your trades to identify your best setups.'
  }

  return narrative
}
