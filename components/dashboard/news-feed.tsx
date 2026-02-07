'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Newspaper, ExternalLink, MessageSquare } from 'lucide-react'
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
  const [news] = useState<NewsItem[]>(MOCK_NEWS)

  const getSentimentEmoji = (sentiment: NewsItem['sentiment']) => {
    switch (sentiment) {
      case 'positive': return '🚀'
      case 'negative': return '🐻'
      case 'neutral': return '⚖️'
    }
  }

  const getSentimentColor = (sentiment: NewsItem['sentiment']) => {
    switch (sentiment) {
      case 'positive': return 'border-l-green-500'
      case 'negative': return 'border-l-red-500'
      case 'neutral': return 'border-l-gray-500'
    }
  }

  const getSentimentBg = (sentiment: NewsItem['sentiment']) => {
    switch (sentiment) {
      case 'positive': return 'bg-green-500/10'
      case 'negative': return 'bg-red-500/10'
      case 'neutral': return 'bg-gray-500/10'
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

  const isBreaking = (timestamp: string) => {
    const minutes = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000 / 60)
    return minutes < 30
  }

  const getImpactScore = (item: NewsItem) => {
    // Simulate impact score based on sentiment and related symbols
    if (item.sentiment === 'positive') return Math.floor(Math.random() * 30) + 70
    if (item.sentiment === 'negative') return Math.floor(Math.random() * 30) + 70
    return Math.floor(Math.random() * 30) + 40
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Newspaper className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Market News 📰</CardTitle>
          </div>
          <Badge variant="outline" className="relative">
            <motion.span
              className="absolute -left-1 -top-1 h-2 w-2 rounded-full bg-green-500"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [1, 0.5, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
            />
            Live
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0">
        <ScrollArea className="h-full pr-4 custom-scrollbar">
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-4"
          >
            {news.map((newsItem) => {
              const impact = getImpactScore(newsItem)
              const breaking = isBreaking(newsItem.publishedAt)
              
              return (
                <motion.div
                  key={newsItem.id}
                  variants={item}
                  whileHover={{ scale: 1.02 }}
                  className={`p-4 rounded-lg border-l-4 ${getSentimentColor(newsItem.sentiment)} ${getSentimentBg(newsItem.sentiment)} hover:shadow-md transition-all cursor-pointer relative`}
                >
                  {breaking && (
                    <motion.div
                      className="absolute -top-2 -right-2"
                      animate={{
                        scale: [1, 1.1, 1],
                      }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                      }}
                    >
                      <Badge className="bg-red-500 text-white border-none">
                        🔥 BREAKING
                      </Badge>
                    </motion.div>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-medium leading-tight flex-1 flex items-start gap-2">
                        <span className="text-xl shrink-0">{getSentimentEmoji(newsItem.sentiment)}</span>
                        <span>{newsItem.title}</span>
                      </h4>
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {newsItem.summary}
                    </p>

                    {/* Impact score bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Market Impact</span>
                        <span className="font-medium">{impact}%</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full ${
                            impact > 70 ? 'bg-red-500' : impact > 50 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          initial={{ width: 0 }}
                          animate={{ width: `${impact}%` }}
                          transition={{ duration: 1, delay: 0.2 }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-medium text-muted-foreground">{newsItem.source}</span>
                        <span className="text-xs text-muted-foreground">{'|'}</span>
                        <span className="text-xs text-muted-foreground">{getTimeAgo(newsItem.publishedAt)}</span>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          title="Ask AI about this"
                        >
                          <MessageSquare className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6">
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    {newsItem.relatedSymbols.length > 0 && (
                      <div className="flex gap-1 flex-wrap">
                        {newsItem.relatedSymbols.map((symbol) => (
                          <Badge key={symbol} variant="secondary" className="text-xs">
                            {symbol}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
