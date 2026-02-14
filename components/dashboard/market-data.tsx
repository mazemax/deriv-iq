'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, BarChart3, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { MarketData } from '@/types/trading'
import { AreaChart, Area, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts'
import { TooltipInfo } from './tooltip-info'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

const DEFAULT_SYMBOLS = ['SPY', 'QQQ', 'AAPL', 'TSLA', 'NVDA', 'MSFT']

export function MarketDataPanel() {
  const [marketData, setMarketData] = useState<MarketData[]>([])
  const [selectedSymbol, setSelectedSymbol] = useState('SPY')
  const [priceHistory, setPriceHistory] = useState<Record<string, any[]>>({})
  const [priceFlash, setPriceFlash] = useState<Record<string, 'green' | 'red' | null>>({})
  const [showExplainer, setShowExplainer] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [displayedSymbols, setDisplayedSymbols] = useState<string[]>(DEFAULT_SYMBOLS)

  const fetchMarketData = async () => {
    try {
      let symbols = DEFAULT_SYMBOLS

      // Fetch user watchlist first
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        console.log('[MarketData] Fetching watchlist via API for user:', user.id)
        // Use our new API route that bypasses RLS
        const wlResponse = await fetch('/api/watchlist')

        if (wlResponse.ok) {
          const wlData = await wlResponse.json()
          if (wlData.symbols && Array.isArray(wlData.symbols) && wlData.symbols.length > 0) {
            const userSymbols = wlData.symbols as string[]
            console.log('[MarketData] User symbols found via API:', userSymbols)

            symbols = Array.from(new Set([...userSymbols])).slice(0, 10)
            if (symbols.length < 5) {
              symbols = Array.from(new Set([...symbols, ...DEFAULT_SYMBOLS])).slice(0, 10)
            }
          } else {
            console.log('[MarketData] API returned empty symbols')
          }
        } else {
          console.error('[MarketData] API Read Failed with status:', wlResponse.status)
        }
      } else {
        console.log('[MarketData] No authenticated user found')
      }

      setDisplayedSymbols(symbols)

      const symbolsParam = symbols.join(',')
      console.log('[MarketData] Fetching API with symbols:', symbolsParam)
      const response = await fetch(`/api/market-data?symbols=${symbolsParam}`)
      const data = await response.json()

      if (data.success && data.quotes) {
        const formattedData: MarketData[] = Object.entries(data.quotes).map(([symbol, quote]: [string, any]) => ({
          symbol,
          price: quote.price || 0,
          change: quote.change || 0,
          changePercent: quote.changePercent || 0,
          volume: 0, // Finnhub quote endpoint doesn't include volume
          high: quote.high || 0,
          low: quote.low || 0,
          open: quote.open || 0,
        }))

        // Check for price changes and trigger flash animation
        setMarketData((prev) => {
          const flashes: Record<string, 'green' | 'red' | null> = {}
          formattedData.forEach((newItem) => {
            const oldItem = prev.find((p) => p.symbol === newItem.symbol)
            if (oldItem && oldItem.price !== newItem.price) {
              if (newItem.price > oldItem.price) {
                flashes[newItem.symbol] = 'green'
              } else if (newItem.price < oldItem.price) {
                flashes[newItem.symbol] = 'red'
              }
            }
          })
          setPriceFlash(flashes)
          setTimeout(() => setPriceFlash({}), 500)
          return formattedData
        })

        // Update price history
        setPriceHistory((prev) => {
          const updated = { ...prev }
          formattedData.forEach((item) => {
            if (!updated[item.symbol]) {
              updated[item.symbol] = []
            }
            updated[item.symbol] = [
              ...updated[item.symbol].slice(-19), // Keep last 19 points
              { time: updated[item.symbol].length, price: item.price },
            ]
          })
          return updated
        })

        setIsLoading(false)

        // If selected symbol is not in new list, select first available
        if (!symbols.includes(selectedSymbol) && symbols.length > 0) {
          // Only change if the currently selected one is GONE
          setSelectedSymbol(symbols[0])
        }
      }
    } catch (error) {
      console.error('Error fetching market data:', error)
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // Initial fetch
    fetchMarketData()

    // Fetch every 60 seconds (respecting Finnhub rate limits)
    const interval = setInterval(() => {
      fetchMarketData()
    }, 60000)

    return () => clearInterval(interval)
  }, [])

  return (
    <Card className="h-full flex flex-col glass-panel">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            Market Data
            <TooltipInfo content="Live prices updated every few seconds. Charts show recent price movements." />
          </CardTitle>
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
      <CardContent className="flex-1 flex flex-col gap-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-48">
            <div className="text-sm text-muted-foreground">Loading market data...</div>
          </div>
        ) : (
          <Tabs defaultValue={selectedSymbol} value={selectedSymbol} onValueChange={setSelectedSymbol} className="w-full">
            <TabsList className="grid grid-cols-3 lg:grid-cols-6 w-full">
              {displayedSymbols.map((symbol) => (
                <TabsTrigger key={symbol} value={symbol} className="text-xs">
                  {symbol}
                </TabsTrigger>
              ))}
            </TabsList>

            {displayedSymbols.map((symbol) => {
              const data = marketData.find((d) => d.symbol === symbol)
              if (!data) return null

              const isPositive = data.change >= 0
              const emoji = isPositive ? '🐂' : '🐻'
              const flash = priceFlash[symbol]

              return (
                <TabsContent key={symbol} value={symbol} className="mt-4 space-y-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div
                        className={`flex items-center justify-between p-4 rounded-lg transition-colors ${flash === 'green'
                          ? 'animate-price-flash-green'
                          : flash === 'red'
                            ? 'animate-price-flash-red'
                            : ''
                          }`}
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-3xl font-bold">${data.price.toFixed(2)}</h3>
                            <span className="text-2xl">{emoji}</span>
                          </div>
                          <div className={`flex items-center gap-1 ${isPositive ? 'text-accent' : 'text-destructive'}`}>
                            <motion.div
                              animate={{ y: isPositive ? [0, -3, 0] : [0, 3, 0] }}
                              transition={{ duration: 1, repeat: Infinity }}
                            >
                              {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                            </motion.div>
                            <span className="text-sm font-medium">
                              {isPositive ? '+' : ''}{data.change.toFixed(2)} ({isPositive ? '+' : ''}{data.changePercent.toFixed(2)}%)
                            </span>
                          </div>
                        </div>
                        <div className="h-16 w-16 rounded-lg bg-primary/10 flex items-center justify-center">
                          <BarChart3 className="h-8 w-8 text-primary" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="text-xs text-muted-foreground">Open</p>
                            <TooltipInfo content="The price when the market opened today" />
                          </div>
                          <p className="text-sm font-medium">${data.open.toFixed(2)}</p>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="text-xs text-muted-foreground">High</p>
                            <TooltipInfo content="The highest price reached today" />
                          </div>
                          <p className="text-sm font-medium text-accent">${data.high.toFixed(2)}</p>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="text-xs text-muted-foreground">Low</p>
                            <TooltipInfo content="The lowest price reached today" />
                          </div>
                          <p className="text-sm font-medium text-destructive">${data.low.toFixed(2)}</p>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="text-xs text-muted-foreground">Volume</p>
                            <TooltipInfo content="Total number of shares traded today (in millions)" />
                          </div>
                          <p className="text-sm font-medium">{data.volume > 0 ? (data.volume / 1000000).toFixed(2) + 'M' : 'N/A'}</p>
                        </div>
                      </div>

                      <div className="h-48 bg-muted/30 rounded-lg p-2">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={priceHistory[symbol] || []}>
                            <defs>
                              <linearGradient id={`color-${symbol}`} x1="0" y1="0" x2="0" y2="1">
                                <stop
                                  offset="5%"
                                  stopColor={isPositive ? 'rgb(16, 185, 129)' : 'rgb(239, 68, 68)'}
                                  stopOpacity={0.3}
                                />
                                <stop
                                  offset="95%"
                                  stopColor={isPositive ? 'rgb(16, 185, 129)' : 'rgb(239, 68, 68)'}
                                  stopOpacity={0}
                                />
                              </linearGradient>
                            </defs>
                            <XAxis dataKey="time" hide />
                            <YAxis domain={['auto', 'auto']} hide />
                            <RechartsTooltip
                              content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                  const value = payload[0].value
                                  return (
                                    <div className="bg-popover border rounded-md p-2 shadow-lg">
                                      <p className="text-sm font-medium">
                                        ${typeof value === 'number' ? value.toFixed(2) : '0.00'}
                                      </p>
                                    </div>
                                  )
                                }
                                return null
                              }}
                            />
                            <Area
                              type="monotone"
                              dataKey="price"
                              stroke={isPositive ? 'rgb(16, 185, 129)' : 'rgb(239, 68, 68)'}
                              strokeWidth={2}
                              fill={`url(#color-${symbol})`}
                              animationDuration={500}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>

                      {/* What does this mean? Explainer */}
                      <div className="border-t pt-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full flex items-center justify-between text-xs h-8"
                          onClick={() => setShowExplainer(!showExplainer)}
                        >
                          <div className="flex items-center gap-2">
                            <HelpCircle className="h-3 w-3 text-primary" />
                            <span className="font-medium">What does this mean?</span>
                          </div>
                          {showExplainer ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                        </Button>

                        <AnimatePresence>
                          {showExplainer && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className="overflow-hidden"
                            >
                              <div className="p-3 bg-primary/5 border border-primary/10 rounded-lg mt-2 space-y-2">
                                <p className="text-xs leading-relaxed">
                                  <strong>{symbol}</strong> is trading {data.price < data.open ? 'below' : 'above'} today's open price of ${data.open.toFixed(2)},
                                  which may indicate {data.price < data.open ? 'selling pressure' : 'buying momentum'}.
                                  Volume is {data.volume > 50000000 ? 'above average' : 'moderate'},
                                  suggesting {data.volume > 50000000 ? 'strong participation' : 'normal trading activity'}.
                                </p>
                                <p className="text-xs leading-relaxed text-muted-foreground">
                                  💡 <strong>For beginners:</strong> If the current price is above the open, buyers are in control.
                                  If it's below, sellers are pushing the price down. Higher volume means more people are actively trading.
                                </p>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </TabsContent>
              )
            })}
          </Tabs>
        )}
      </CardContent>
    </Card>
  )
}
