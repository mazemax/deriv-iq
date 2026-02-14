import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

/**
 * GET /api/news
 * 
 * Returns latest relevant news for the user from pre-populated news_articles table.
 * 
 * NOTE: News is now continuously synced by the sync-news-feed Edge Function every 5 minutes
 * and enriched with AI sentiment by enrich-news-sentiment every 15 minutes.
 */
export async function GET(request: NextRequest) {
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

    // Get user's position symbols for relevance filtering
    const { data: userTrades } = await supabase
      .from('trades')
      .select('symbol')
      .eq('user_id', user.id)
      .eq('status', 'open')

    const userSymbols = [...new Set(userTrades?.map(t => t.symbol) || [])]

    // Fetch latest news from pre-populated database (kept fresh by Edge Function)
    const { data: latestNews, error: newsError } = await supabase
      .from('news_articles')
      .select('*')
      .order('published_at', { ascending: false })
      .limit(50)

    if (newsError) {
      console.error('[API] Error fetching news from database:', newsError)
      return NextResponse.json(
        { error: 'Failed to fetch news' },
        { status: 500 }
      )
    }

    // Compute relevance scores based on user's positions
    const newsWithRelevance = latestNews.map(article => {
      const symbols = Array.isArray(article.symbols) ? article.symbols : []
      const hasRelevantSymbol = symbols.some((s: string) => userSymbols.includes(s))
      
      // Calculate simple impact score
      const hoursSincePublished = (Date.now() - new Date(article.published_at).getTime()) / (1000 * 60 * 60)
      const recencyScore = Math.max(0, 100 - hoursSincePublished * 5)
      const relevanceBoost = hasRelevantSymbol ? 50 : 0
      const impactScore = Math.min(100, recencyScore + relevanceBoost)

      // Map database sentiment values to frontend expected values
      const mappedSentiment = article.sentiment === 'bullish' ? 'positive'
        : article.sentiment === 'bearish' ? 'negative'
        : 'neutral'

      return {
        id: article.id,
        title: article.title,
        summary: article.summary,
        source: article.source,
        url: article.url,
        imageUrl: article.image_url,
        publishedAt: article.published_at,
        symbols: symbols,
        sentiment: mappedSentiment,
        sentimentScore: article.sentiment_score,
        category: article.category,
        impactScore: Math.round(impactScore),
        isRelevant: hasRelevantSymbol,
        timeAgo: getTimeAgo(article.published_at)
      }
    })

    // Sort by relevance and recency
    newsWithRelevance.sort((a, b) => {
      if (a.isRelevant && !b.isRelevant) return -1
      if (!a.isRelevant && b.isRelevant) return 1
      return b.impactScore - a.impactScore
    })

    return NextResponse.json({
      success: true,
      news: newsWithRelevance.slice(0, 20),
      userSymbols,
      timestamp: new Date().toISOString(),
      note: 'News synced by sync-news-feed and enriched by enrich-news-sentiment Edge Functions'
    })

  } catch (error) {
    console.error('[API] Error in news route:', error)
    
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    )
  }
}

/**
 * Helper function to convert timestamp to relative time string
 */
function getTimeAgo(timestamp: string): string {
  const now = Date.now()
  const published = new Date(timestamp).getTime()
  const diffMs = now - published
  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffMins < 60) {
    return `${diffMins}m ago`
  } else if (diffHours < 24) {
    return `${diffHours}h ago`
  } else {
    return `${diffDays}d ago`
  }
}
