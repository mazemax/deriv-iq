'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, MessageSquare, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { MarketData } from '@/types/trading'
import { PortfolioMetrics } from '@/types/trading'

interface ContextPanelProps {
  activeSymbol: string
  onAskAbout: (symbol: string) => void
  metrics?: PortfolioMetrics
}

export function ContextPanel({ activeSymbol, onAskAbout, metrics }: ContextPanelProps) {
  const [marketData, setMarketData] = useState<MarketData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (activeSymbol) {
      loadMarketData()
    }
  }, [activeSymbol])

  const loadMarketData = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/market-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbols: [activeSymbol] }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.data && data.data.length > 0) {
          setMarketData(data.data[0])
        }
      }
    } catch (error) {
      console.error('Error loading market data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const isPositive = marketData ? marketData.changePercent >= 0 : false

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {/* Active Instrument Section */}
      <div className="border-b border-border p-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Active Instrument
          </h2>
          <Badge variant="secondary" className="text-[10px]">
            Live
          </Badge>
        </div>

        {isLoading ? (
          <div className="text-sm text-muted-foreground py-4">Loading...</div>
        ) : marketData ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-xl font-bold text-foreground">{marketData.symbol}</h3>
                {isPositive ? (
                  <TrendingUp className="h-5 w-5 text-success" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-destructive" />
                )}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-foreground">
                  ${marketData.price.toFixed(2)}
                </span>
                <span
                  className={cn(
                    'text-sm font-medium',
                    isPositive ? 'text-success' : 'text-destructive'
                  )}
                >
                  {isPositive ? '+' : ''}
                  {marketData.change.toFixed(2)} ({isPositive ? '+' : ''}
                  {marketData.changePercent.toFixed(2)}%)
                </span>
              </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <div className="rounded-lg bg-muted/50 p-2">
                <div className="text-[10px] text-muted-foreground uppercase">High</div>
                <div className="text-sm font-semibold text-foreground">
                  ${marketData.high.toFixed(2)}
                </div>
              </div>
              <div className="rounded-lg bg-muted/50 p-2">
                <div className="text-[10px] text-muted-foreground uppercase">Low</div>
                <div className="text-sm font-semibold text-foreground">
                  ${marketData.low.toFixed(2)}
                </div>
              </div>
              <div className="rounded-lg bg-muted/50 p-2">
                <div className="text-[10px] text-muted-foreground uppercase">Open</div>
                <div className="text-sm font-semibold text-foreground">
                  ${marketData.open.toFixed(2)}
                </div>
              </div>
              <div className="rounded-lg bg-muted/50 p-2">
                <div className="text-[10px] text-muted-foreground uppercase">Volume</div>
                <div className="text-sm font-semibold text-foreground">
                  {(marketData.volume / 1000000).toFixed(1)}M
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex gap-2 pt-2">
              <Button
                size="sm"
                className="flex-1"
                onClick={() => onAskAbout(activeSymbol)}
              >
                <MessageSquare className="h-3.5 w-3.5 mr-1.5" />
                Ask AI
              </Button>
            </div>
          </motion.div>
        ) : (
          <div className="text-sm text-muted-foreground py-4">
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

      {/* Recent Activity placeholder */}
      <div className="p-4 flex-1">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Recent Activity
        </h2>
        <div className="text-xs text-muted-foreground text-center py-8">
          No recent activity
        </div>
      </div>
    </div>
  )
}
