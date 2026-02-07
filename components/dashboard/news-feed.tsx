'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Newspaper, TrendingUp, TrendingDown, Minus, ExternalLink } from 'lucide-react'
import { NewsItem } from '@/types/trading'
import { Button } from '@/components/ui/button'

const MOCK_NEWS: NewsItem[] = [
  {
    id: '1',
    title: 'Fed Signals Potential Rate Cut in Q2',
    summary: 'Federal Reserve officials hint at possible interest rate adjustments following recent economic data.',
    source: 'Reuters',
    url: '#',
    publishedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    sentiment: 'positive',
    relatedSymbols: ['SPY', 'QQQ'],
  },
  {
    id: '2',
    title: 'Tech Sector Shows Strong Earnings Growth',
    summary: 'Major technology companies report better-than-expected quarterly earnings, boosting market sentiment.',
    source: 'CNBC',
    url: '#',
    publishedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    sentiment: 'positive',
    relatedSymbols: ['AAPL', 'MSFT', 'NVDA'],
  },
  {
    id: '3',
    title: 'Oil Prices Decline Amid Supply Concerns',
    summary: 'Crude oil futures drop as global supply outpaces demand projections.',
    source: 'Bloomberg',
    url: '#',
    publishedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    sentiment: 'negative',
    relatedSymbols: ['XLE'],
  },
  {
    id: '4',
    title: 'EV Market Competition Intensifies',
    summary: 'Electric vehicle manufacturers announce new models and pricing strategies in competitive market.',
    source: 'Reuters',
    url: '#',
    publishedAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    sentiment: 'neutral',
    relatedSymbols: ['TSLA'],
  },
  {
    id: '5',
    title: 'Inflation Data Comes in Below Expectations',
    summary: 'Consumer price index shows lower-than-anticipated inflation, easing market concerns.',
    source: 'CNBC',
    url: '#',
    publishedAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    sentiment: 'positive',
    relatedSymbols: ['SPY', 'QQQ'],
  },
]

export function NewsFeed() {
  const [news, setNews] = useState<NewsItem[]>(MOCK_NEWS)

  const getSentimentIcon = (sentiment: NewsItem['sentiment']) => {
    switch (sentiment) {
      case 'positive':
        return <TrendingUp className="h-3 w-3" />
      case 'negative':
        return <TrendingDown className="h-3 w-3" />
      case 'neutral':
        return <Minus className="h-3 w-3" />
    }
  }

  const getSentimentColor = (sentiment: NewsItem['sentiment']) => {
    switch (sentiment) {
      case 'positive':
        return 'text-accent border-accent'
      case 'negative':
        return 'text-destructive border-destructive'
      case 'neutral':
        return 'text-muted-foreground border-muted-foreground'
    }
  }

  const getTimeAgo = (timestamp: string) => {
    const minutes = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000 / 60)
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    return `${days}d ago`
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Newspaper className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Market News</CardTitle>
          </div>
          <Badge variant="outline" className="animate-pulse">Live</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0">
        <ScrollArea className="h-full pr-4">
          <div className="space-y-4">
            {news.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-lg border bg-card hover:bg-accent/5 transition-colors cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-medium leading-tight flex-1">
                      {item.title}
                    </h4>
                    <Badge variant="outline" className={`${getSentimentColor(item.sentiment)} flex items-center gap-1 text-xs`}>
                      {getSentimentIcon(item.sentiment)}
                    </Badge>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.summary}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-medium text-muted-foreground">{item.source}</span>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs text-muted-foreground">{getTimeAgo(item.publishedAt)}</span>
                    </div>
                    <Button variant="ghost" size="icon" className="h-6 w-6">
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </div>

                  {item.relatedSymbols.length > 0 && (
                    <div className="flex gap-1 flex-wrap">
                      {item.relatedSymbols.map((symbol) => (
                        <Badge key={symbol} variant="secondary" className="text-xs">
                          {symbol}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
