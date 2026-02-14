'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MarketData } from '@/types/trading'
import { createClient } from '@/lib/supabase/client'

const DEFAULT_SYMBOLS = ['SPY', 'QQQ', 'AAPL', 'TSLA', 'NVDA', 'MSFT']

interface WatchlistPanelProps {
  activeSymbol: string
  onSelect: (symbol: string) => void
}

export function WatchlistPanel({ activeSymbol, onSelect }: WatchlistPanelProps) {
  const [search, setSearch] = useState('')
  const [marketData, setMarketData] = useState<MarketData[]>([])
  const [displayedSymbols, setDisplayedSymbols] = useState<string[]>(DEFAULT_SYMBOLS)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadWatchlistAndData()
    const interval = setInterval(loadWatchlistAndData, 60000) // Refresh every minute
    return () => clearInterval(interval)
  }, [])

  const loadWatchlistAndData = async () => {
    try {
      let symbols = DEFAULT_SYMBOLS

      // Fetch user watchlist
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        const wlResponse = await fetch('/api/watchlist')
        if (wlResponse.ok) {
          const wlData = await wlResponse.json()
          if (wlData.symbols && Array.isArray(wlData.symbols) && wlData.symbols.length > 0) {
            symbols = Array.from(new Set([...wlData.symbols])).slice(0, 10)
            if (symbols.length < 5) {
              symbols = Array.from(new Set([...symbols, ...DEFAULT_SYMBOLS])).slice(0, 10)
            }
          }
        }
      }

      setDisplayedSymbols(symbols)

      // Fetch market data
      const response = await fetch('/api/market-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbols }),
      })

      if (response.ok) {
        const data = await response.json()
        setMarketData(data.data || [])
      }
    } catch (error) {
      console.error('Error loading watchlist:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredData = marketData.filter(
    (item) =>
      item.symbol.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex h-full flex-col">
      <div className="px-3 pb-3 pt-3">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Watchlist
        </h2>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search symbols..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 w-full rounded-md border border-border bg-secondary/50 pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30"
            aria-label="Search instruments"
          />
        </div>
      </div>
      <div
        className="flex-1 space-y-1.5 overflow-y-auto px-3 pb-3"
        role="listbox"
        aria-label="Instrument watchlist"
      >
        {isLoading ? (
          <div className="text-xs text-muted-foreground text-center py-4">
            Loading...
          </div>
        ) : filteredData.length === 0 ? (
          <div className="text-xs text-muted-foreground text-center py-4">
            No symbols found
          </div>
        ) : (
          filteredData.map((item, index) => {
            const isActive = activeSymbol === item.symbol
            const isPositive = item.changePercent >= 0
            
            return (
              <motion.button
                key={item.symbol}
                onClick={() => onSelect(item.symbol)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className={cn(
                  'w-full rounded-lg border p-2.5 text-left transition-all duration-150',
                  isActive
                    ? 'border-primary/40 bg-primary/10'
                    : 'border-border bg-card/60 hover:bg-secondary/80 hover:border-primary/20'
                )}
                role="option"
                aria-selected={isActive}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">
                    {item.symbol}
                  </span>
                  {isPositive ? (
                    <TrendingUp className="h-3.5 w-3.5 text-success" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5 text-destructive" />
                  )}
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-sm font-medium text-foreground">
                    ${item.price.toFixed(2)}
                  </span>
                  <span
                    className={cn(
                      'text-xs font-medium',
                      isPositive ? 'text-success' : 'text-destructive'
                    )}
                  >
                    {isPositive ? '+' : ''}
                    {item.changePercent.toFixed(2)}%
                  </span>
                </div>
              </motion.button>
            )
          })
        )}
      </div>
    </div>
  )
}
