'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TrendingUp, TrendingDown, MessageSquare, BarChart3, Clock, Sparkles, Newspaper, AlertTriangle, Lightbulb, RefreshCw, Zap, ArrowRight, Activity } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { MarketData } from '@/types/trading'
import { PortfolioMetrics } from '@/types/trading'
import { MagicCard } from '@/components/ui/magic-card'
import { BorderBeam } from '@/components/ui/border-beam'
import { NumberTicker } from '@/components/ui/number-ticker'
import { InstrumentChart } from '@/components/dashboard/instrument-chart'

interface RecentTrade {
  id: string
  symbol: string
  type: string
  direction: string
  quantity: number
  entryPrice: number
  openedAt: string
  realizedPnL?: number
  status: string
}

interface ContextPanelProps {
  activeSymbol: string
  onAskAbout: (symbol: string, prompt?: string) => void
  metrics?: PortfolioMetrics
}

interface ErrorState {
  hasError: boolean
  message?: string
}

export function ContextPanel({ activeSymbol, onAskAbout, metrics }: ContextPanelProps) {
  const [marketData, setMarketData] = useState<MarketData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ErrorState>({ hasError: false })
  const [recentTrades, setRecentTrades] = useState<RecentTrade[]>([])
  const [isLoadingTrades, setIsLoadingTrades] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  useEffect(() => {
    if (activeSymbol && activeSymbol.trim()) {
      setError({ hasError: false })
      loadMarketData()
    } else {
      setMarketData(null)
      setIsLoading(false)
      setError({ hasError: false })
    }
  }, [activeSymbol])

  useEffect(() => {
    loadRecentTrades()
  }, [])

  const loadMarketData = async () => {
    setIsLoading(true)
    setError({ hasError: false })
    try {
      const response = await fetch(`/api/market-data?symbols=${activeSymbol}`)

      if (response.ok) {
        const data = await response.json()
        console.log('[ContextPanel] Market data response:', data)
        
        // API returns { quotes: { SYMBOL: {...} } }
        if (data.quotes && data.quotes[activeSymbol]) {
          const quote = data.quotes[activeSymbol]
          
          // Ensure we have valid price data
          const price = quote.regularMarketPrice || quote.price || quote.c || 0
          
          // Only set data if we have a valid price
          if (price > 0) {
            setMarketData({
              symbol: activeSymbol,
              price: price,
              changePercent: quote.regularMarketChangePercent || quote.changePercent || quote.dp || 0,
              change: quote.regularMarketChange || quote.change || quote.d || 0,
              volume: quote.regularMarketVolume || quote.volume || quote.v || 0,
              high: quote.regularMarketDayHigh || quote.high || quote.h || price,
              low: quote.regularMarketDayLow || quote.low || quote.l || price,
              open: quote.regularMarketOpen || quote.open || quote.o || price,
            })
            setLastUpdated(new Date())
            setError({ hasError: false })
          } else {
            console.warn('[ContextPanel] Invalid price data for symbol:', activeSymbol)
            setMarketData(null)
            setError({ 
              hasError: true, 
              message: 'No price data available' 
            })
          }
        } else {
          console.warn('[ContextPanel] No quote data for symbol:', activeSymbol)
          setMarketData(null)
          setError({ 
            hasError: true, 
            message: 'Symbol not found' 
          })
        }
      } else {
        console.error('[ContextPanel] API error:', response.status, response.statusText)
        const errorText = await response.text()
        console.error('[ContextPanel] Error details:', errorText)
        setMarketData(null)
        setError({ 
          hasError: true, 
          message: response.status === 401 ? 'Not authenticated' : 'Failed to load data' 
        })
      }
    } catch (error) {
      console.error('[ContextPanel] Error loading market data:', error)
      setMarketData(null)
      setError({ 
        hasError: true, 
        message: 'Network error' 
      })
    } finally {
      setIsLoading(false)
    }
  }

  const loadRecentTrades = async () => {
    setIsLoadingTrades(true)
    try {
      const response = await fetch('/api/trades')
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.trades) {
          // Get most recent 5 trades
          setRecentTrades(data.trades.slice(0, 5))
        }
      }
    } catch (error) {
      console.error('Error loading recent trades:', error)
    } finally {
      setIsLoadingTrades(false)
    }
  }

  const getTimeAgo = (timestamp: string) => {
    const now = Date.now()
    const time = new Date(timestamp).getTime()
    const diffMs = now - time
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    return `${diffDays}d ago`
  }

  // Format large numbers (volume, etc.)
  const formatVolume = (volume: number): string => {
    if (volume === 0) return 'N/A'
    if (volume >= 1_000_000_000) {
      return `${(volume / 1_000_000_000).toFixed(2)}B`
    }
    if (volume >= 1_000_000) {
      return `${(volume / 1_000_000).toFixed(1)}M`
    }
    if (volume >= 1_000) {
      return `${(volume / 1_000).toFixed(1)}K`
    }
    return volume.toString()
  }

  // Format price with appropriate decimal places
  const formatPrice = (price: number): string => {
    if (price === 0) return '0.00'
    if (price >= 1000) {
      return price.toFixed(2)
    }
    if (price >= 1) {
      return price.toFixed(2)
    }
    // For prices < 1, show more decimals
    return price.toFixed(4)
  }

  const isPositive = marketData ? marketData.changePercent >= 0 : false

  // Generate simple chart data from market data
  const chartData = useMemo(() => {
    if (!marketData) return []
    
    // Create a simple 24h trend simulation from open, low, high, price
    const now = Math.floor(Date.now() / 1000)
    const hoursAgo = 24
    const dataPoints: Array<{ time: number; value: number }> = []
    
    // Generate synthetic data points based on available data
    const points = 20
    for (let i = 0; i < points; i++) {
      const time = now - (hoursAgo * 3600) + (i * (hoursAgo * 3600) / points)
      let value: number
      
      if (i === 0) {
        value = marketData.open
      } else if (i === points - 1) {
        value = marketData.price
      } else {
        // Interpolate between open and current price with some variance
        const progress = i / (points - 1)
        const trend = marketData.open + (marketData.price - marketData.open) * progress
        const variance = (marketData.high - marketData.low) * 0.1
        value = trend + (Math.random() - 0.5) * variance
        // Keep within bounds
        value = Math.max(marketData.low, Math.min(marketData.high, value))
      }
      
      dataPoints.push({ time, value })
    }
    
    return dataPoints
  }, [marketData])

  // Quick action handlers
  const handleQuickAction = (actionType: 'analyze' | 'news' | 'risk' | 'ideas') => {
    const prompts = {
      analyze: `Analyze ${activeSymbol} with technical and fundamental analysis`,
      news: `What's the latest news about ${activeSymbol}?`,
      risk: `What are the risks of trading ${activeSymbol} right now?`,
      ideas: `Give me trade ideas for ${activeSymbol}`,
    }
    onAskAbout(activeSymbol, prompts[actionType])
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {/* Active Instrument Section */}
      <div className="border-b border-border p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Active Instrument
          </h2>
          <div className="flex items-center gap-2">
            {lastUpdated && marketData && !isLoading && (
              <span className="text-[10px] text-muted-foreground">
                {getTimeAgo(lastUpdated.toISOString())}
              </span>
            )}
            {marketData && !isLoading && (
              <button
                onClick={loadMarketData}
                className="p-1 rounded hover:bg-muted/50 transition-colors"
                aria-label="Refresh data"
              >
                <RefreshCw className="h-3 w-3 text-muted-foreground hover:text-foreground" />
              </button>
            )}
            <Badge variant="secondary" className="text-[10px] animate-pulse">
              Live
            </Badge>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {/* Skeleton loading state */}
            <div className="animate-pulse space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-6 w-16 bg-muted rounded"></div>
                <div className="h-5 w-5 bg-muted rounded"></div>
              </div>
              <div className="flex items-baseline gap-2">
                <div className="h-8 w-24 bg-muted rounded"></div>
                <div className="h-5 w-20 bg-muted rounded"></div>
              </div>
              <div className="h-20 w-full bg-muted/50 rounded-lg"></div>
              <div className="grid grid-cols-2 gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-14 bg-muted/50 rounded-lg"></div>
                ))}
              </div>
            </div>
          </div>
        ) : error.hasError ? (
          <div className="text-center py-8">
            <AlertTriangle className="h-10 w-10 text-destructive/50 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground mb-1">
              {error.message || 'Failed to load data'}
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={loadMarketData}
              className="mt-2"
            >
              Retry
            </Button>
          </div>
        ) : marketData ? (
          <MagicCard
            className="relative overflow-hidden rounded-xl"
            gradientSize={200}
            gradientColor={isPositive ? "rgba(34, 197, 94, 0.08)" : "rgba(239, 68, 68, 0.08)"}
            gradientOpacity={0.5}
            gradientFrom={isPositive ? "#22c55e" : "#ef4444"}
            gradientTo={isPositive ? "#3b82f6" : "#f97316"}
          >
            <BorderBeam
              size={60}
              duration={10}
              colorFrom={isPositive ? "#22c55e" : "#ef4444"}
              colorTo={isPositive ? "#3b82f6" : "#f97316"}
              borderWidth={1.5}
              delay={0}
            />
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              {/* Hero Price Section */}
              <div className={cn(
                "relative px-4 pt-4 pb-3",
              )}>
                {/* Subtle sentiment glow behind price */}
                <div className={cn(
                  "absolute top-2 right-4 w-20 h-20 rounded-full blur-2xl opacity-20 pointer-events-none",
                  isPositive ? "bg-success" : "bg-destructive"
                )} />
                
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-foreground tracking-tight">{marketData.symbol}</h3>
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
                      >
                        {isPositive ? (
                          <div className="flex items-center gap-0.5 rounded-full bg-success/10 px-1.5 py-0.5">
                            <TrendingUp className="h-3 w-3 text-success" />
                          </div>
                        ) : (
                          <div className="flex items-center gap-0.5 rounded-full bg-destructive/10 px-1.5 py-0.5">
                            <TrendingDown className="h-3 w-3 text-destructive" />
                          </div>
                        )}
                      </motion.div>
                    </div>
                    <div className={cn(
                      "text-xs font-bold px-2 py-0.5 rounded-full",
                      isPositive 
                        ? "bg-success/10 text-success" 
                        : "bg-destructive/10 text-destructive"
                    )}>
                      {isPositive ? '+' : ''}{marketData.changePercent.toFixed(2)}%
                    </div>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-foreground tracking-tighter leading-none">
                      $<NumberTicker 
                        value={marketData.price} 
                        decimalPlaces={2} 
                        className="text-3xl font-extrabold text-foreground tracking-tighter"
                      />
                    </span>
                    <span className={cn(
                      'text-xs font-semibold',
                      isPositive ? 'text-success' : 'text-destructive'
                    )}>
                      {isPositive ? '+' : ''}{formatPrice(Math.abs(marketData.change))}
                    </span>
                  </div>
                </motion.div>
              </div>

              {/* Chart with seamless integration */}
              {chartData.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.15 }}
                  className="px-1"
                >
                  <InstrumentChart 
                    data={chartData} 
                    isPositive={isPositive}
                    height={70}
                  />
                </motion.div>
              )}

              {/* Day Range - compact */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="px-4 pt-2 pb-1"
              >
                <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
                  <span>Day Range</span>
                  <span className="font-medium tabular-nums">
                    ${formatPrice(marketData.low)} - ${formatPrice(marketData.high)}
                  </span>
                </div>
                <div className="relative h-1 bg-muted/60 rounded-full overflow-hidden">
                  <motion.div 
                    className={cn(
                      "absolute inset-y-0 left-0 rounded-full",
                      isPositive 
                        ? "bg-gradient-to-r from-success/40 via-success to-success" 
                        : "bg-gradient-to-r from-destructive/40 via-destructive to-destructive"
                    )}
                    initial={{ width: 0 }}
                    animate={{
                      width: `${marketData.high > marketData.low ? ((marketData.price - marketData.low) / (marketData.high - marketData.low) * 100).toFixed(1) : '50'}%`
                    }}
                    transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
                  />
                </div>
              </motion.div>

              {/* Compact Metrics Row */}
              <motion.div 
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="grid grid-cols-4 gap-px mx-4 mt-2 rounded-lg overflow-hidden border border-border/60"
              >
                {[
                  { label: 'Open', value: `$${formatPrice(marketData.open)}` },
                  { label: 'High', value: `$${formatPrice(marketData.high)}` },
                  { label: 'Low', value: `$${formatPrice(marketData.low)}` },
                  { label: 'Vol', value: formatVolume(marketData.volume) },
                ].map((metric, i) => (
                  <div key={metric.label} className="bg-muted/30 px-2 py-1.5 text-center">
                    <div className="text-[9px] text-muted-foreground uppercase tracking-wider leading-none mb-0.5">{metric.label}</div>
                    <div className="text-[11px] font-semibold text-foreground tabular-nums leading-none">{metric.value}</div>
                  </div>
                ))}
              </motion.div>

              {/* AI Insight Teaser - drives curiosity */}
              <motion.button
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                onClick={() => handleQuickAction('analyze')}
                className={cn(
                  "mx-4 mt-3 w-[calc(100%-2rem)] flex items-center gap-2 rounded-lg px-3 py-2 text-left transition-all duration-200",
                  "bg-primary/5 hover:bg-primary/10 border border-primary/15 hover:border-primary/30",
                  "group cursor-pointer"
                )}
              >
                <div className="flex items-center justify-center w-6 h-6 rounded-md bg-primary/10 group-hover:bg-primary/20 transition-colors shrink-0">
                  <Zap className="h-3.5 w-3.5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-semibold text-primary leading-tight">AI Quick Insight</div>
                  <div className="text-[10px] text-muted-foreground leading-tight truncate">
                    {isPositive 
                      ? `${marketData.symbol} up ${marketData.changePercent.toFixed(1)}% — Tap to analyze momentum`
                      : `${marketData.symbol} down ${Math.abs(marketData.changePercent).toFixed(1)}% — Tap for risk analysis`
                    }
                  </div>
                </div>
                <ArrowRight className="h-3 w-3 text-primary/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
              </motion.button>

              {/* Action Buttons - clear hierarchy */}
              <motion.div 
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="p-4 pt-3 space-y-2"
              >
                {/* Primary CTA */}
                <Button
                  size="sm"
                  className={cn(
                    "w-full font-semibold text-sm h-9 transition-all duration-200",
                    "bg-primary hover:bg-primary/90 text-primary-foreground",
                    "shadow-sm hover:shadow-md hover:shadow-primary/20",
                    "group"
                  )}
                  onClick={() => handleQuickAction('analyze')}
                >
                  <Sparkles className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform" />
                  Deep Analysis
                  <ArrowRight className="h-3.5 w-3.5 ml-auto opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                </Button>

                {/* Secondary Actions */}
                <div className="grid grid-cols-3 gap-1.5">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 text-xs font-medium hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400 transition-all group rounded-lg"
                    onClick={() => handleQuickAction('news')}
                  >
                    <Newspaper className="h-3 w-3 mr-1 group-hover:scale-110 transition-transform" />
                    News
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 text-xs font-medium hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400 transition-all group rounded-lg"
                    onClick={() => handleQuickAction('risk')}
                  >
                    <AlertTriangle className="h-3 w-3 mr-1 group-hover:scale-110 transition-transform" />
                    Risk
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 text-xs font-medium hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all group rounded-lg"
                    onClick={() => handleQuickAction('ideas')}
                  >
                    <Lightbulb className="h-3 w-3 mr-1 group-hover:scale-110 transition-transform" />
                    Ideas
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          </MagicCard>
        ) : (
          <div className="text-sm text-muted-foreground py-4 text-center">
            Select a symbol to view details
          </div>
        )}
      </div>

      {/* Portfolio Summary Section */}
      {metrics && (
        <div className="border-b border-border p-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Portfolio Summary
          </h2>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Total Value</span>
              <span className="text-sm font-semibold text-foreground">
                ${metrics.totalValue.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Today's Change</span>
              <span
                className={cn(
                  'text-sm font-semibold',
                  metrics.todayChangePercent >= 0 ? 'text-success' : 'text-destructive'
                )}
              >
                {metrics.todayChangePercent >= 0 ? '+' : ''}
                {metrics.todayChangePercent.toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Open Positions</span>
              <span className="text-sm font-semibold text-foreground">
                {metrics.openPositions}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="p-4 flex-1">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Recent Activity
        </h2>
        {isLoadingTrades ? (
          <div className="text-xs text-muted-foreground text-center py-4">Loading...</div>
        ) : recentTrades.length === 0 ? (
          <div className="text-xs text-muted-foreground text-center py-8">
            No recent activity
          </div>
        ) : (
          <div className="space-y-2">
            {recentTrades.map((trade, index) => {
              const isProfitable = trade.realizedPnL ? trade.realizedPnL > 0 : false
              const isClosed = trade.status === 'closed'
              
              return (
                <motion.div
                  key={trade.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="rounded-lg border border-border bg-card/40 p-2 hover:bg-card/60 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-xs font-semibold text-foreground truncate">
                          {trade.symbol}
                        </span>
                        <Badge variant="outline" className="text-[9px] px-1 py-0 h-4">
                          {trade.type}
                        </Badge>
                        {isClosed && (
                          <Badge 
                            variant="secondary" 
                            className={cn(
                              "text-[9px] px-1 py-0 h-4",
                              isProfitable ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
                            )}
                          >
                            {isProfitable ? '+' : ''}{trade.realizedPnL?.toFixed(0)}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <span>{trade.direction === 'long' ? 'BUY' : 'SELL'}</span>
                        <span>•</span>
                        <span>{trade.quantity}x</span>
                        <span>•</span>
                        <span>${trade.entryPrice.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground shrink-0">
                      <Clock className="h-3 w-3" />
                      <span>{getTimeAgo(trade.openedAt)}</span>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
