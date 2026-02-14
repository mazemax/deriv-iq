'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Newspaper, ExternalLink, MessageSquare } from 'lucide-react'
import { NewsItem } from '@/types/trading'
import { Button } from '@/components/ui/button'
import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'

const Lottie = dynamic(() => import('lottie-react'), { ssr: false })

export function NewsFeed() {
  const [news, setNews] = useState<NewsItem[]>([])
  const [activeFilter, setActiveFilter] = useState('all')
  const [userPositionSymbols, setUserPositionSymbols] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await fetch('/api/news')
        const data = await response.json()

        if (data.success && data.news) {
          // Transform API data to match NewsItem interface
          const transformedNews: NewsItem[] = data.news.map((item: any) => ({
            id: item.id,
            title: item.title,
            summary: item.summary,
            source: item.source,
            url: item.url,
            publishedAt: item.publishedAt,
            sentiment: item.sentiment as 'positive' | 'negative' | 'neutral',
            relatedSymbols: item.symbols || [],
            impactScore: item.impactScore,
            timeAgo: item.timeAgo
          }))

          setNews(transformedNews)
          setUserPositionSymbols(data.userSymbols || [])
        }
        setIsLoading(false)
      } catch (error) {
        console.error('Error fetching news:', error)
        setIsLoading(false)
      }
    }

    // Initial fetch
    fetchNews()

    // Refresh every 5 minutes
    const interval = setInterval(fetchNews, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])
  
  const filteredNews = news.filter((item) => {
    if (activeFilter === 'all') return true
    if (activeFilter === 'high-impact') return (item.impactScore || 0) > 70
    if (activeFilter === 'my-positions') {
      return item.relatedSymbols.some(symbol => userPositionSymbols.includes(symbol))
    }
    return true
  })

  const getWhyItMatters = (item: NewsItem) => {
    const matchingSymbol = item.relatedSymbols.find(s => userPositionSymbols.includes(s))
    if (matchingSymbol) {
      return `This may affect your ${matchingSymbol} position`
    }
    return 'Market-wide sentiment may shift based on this news'
  }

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

  const isBreaking = (timestamp: string) => {
    const minutes = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000 / 60)
    return minutes < 30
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
    <Card className="h-full flex flex-col glass-panel">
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
        
        {/* Filter Tabs */}
        <div className="mt-4">
          <div className="flex gap-2 p-1 bg-muted rounded-lg">
            {[
              { id: 'all', label: 'All' },
              { id: 'high-impact', label: 'High Impact' },
              { id: 'my-positions', label: 'My Positions' },
            ].map((filter) => (
              <Button
                key={filter.id}
                variant={activeFilter === filter.id ? 'default' : 'ghost'}
                size="sm"
                className="flex-1 text-xs h-7"
                onClick={() => setActiveFilter(filter.id)}
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-sm text-muted-foreground">Loading news...</div>
          </div>
        ) : (
          <ScrollArea className="h-full pr-4 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFilter}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              variants={container}
              className="space-y-4"
            >
              {filteredNews.map((newsItem) => {
                const impact = newsItem.impactScore || 50
                const breaking = isBreaking(newsItem.publishedAt)
                const whyMatters = getWhyItMatters(newsItem)
                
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

                      {/* Why it matters */}
                      <div className="p-2 bg-primary/5 border border-primary/10 rounded text-xs">
                        <strong className="text-primary">Why it matters:</strong> {whyMatters}
                      </div>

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
                          <span className="text-xs text-muted-foreground">{newsItem.timeAgo || 'Just now'}</span>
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
                            <Badge 
                              key={symbol} 
                              variant={userPositionSymbols.includes(symbol) ? 'default' : 'secondary'} 
                              className="text-xs"
                            >
                              {symbol}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )
              })}
              
              {filteredNews.length === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-8"
                >
                  <div className="mx-auto w-24 h-24 mb-3">
                    <Lottie
                      animationData={require('@/public/lottie/empty-state.json')}
                      loop
                      autoplay
                      style={{ width: 96, height: 96 }}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">No news items match this filter</p>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
