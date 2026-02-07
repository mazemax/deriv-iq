'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, BarChart3 } from 'lucide-react'
import { MarketData } from '@/types/trading'
import { AreaChart, Area, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts'
import { TooltipInfo } from './tooltip-info'

const MOCK_SYMBOLS = ['SPY', 'QQQ', 'AAPL', 'TSLA', 'NVDA', 'MSFT']

// Generate mock price history data
function generatePriceHistory(basePrice: number, points: number = 20) {
  const data = []
  let price = basePrice
  
  for (let i = 0; i < points; i++) {
    const change = (Math.random() - 0.5) * (basePrice * 0.02)
    price += change
    data.push({
      time: i,
      price: price,
    })
  }
  
  return data
}

export function MarketDataPanel() {
  const [marketData, setMarketData] = useState<MarketData[]>([])
  const [selectedSymbol, setSelectedSymbol] = useState('SPY')
  const [priceHistory, setPriceHistory] = useState<Record<string, any[]>>({})
  const [priceFlash, setPriceFlash] = useState<Record<string, 'green' | 'red' | null>>({})

  useEffect(() => {
    const generateMockData = (): MarketData[] => {
      return MOCK_SYMBOLS.map((symbol) => {
        const basePrice = symbol === 'SPY' ? 450 : symbol === 'QQQ' ? 380 : Math.random() * 300 + 100
        const change = (Math.random() - 0.5) * 10
        const changePercent = (change / basePrice) * 100
        
        return {
          symbol,
          price: basePrice + change,
          change,
          changePercent,
          volume: Math.floor(Math.random() * 100000000),
          high: basePrice + Math.abs(change) + Math.random() * 5,
          low: basePrice - Math.abs(change) - Math.random() * 5,
          open: basePrice,
        }
      })
    }

    // Initialize price history for all symbols
    const initialHistory: Record<string, any[]> = {}
    MOCK_SYMBOLS.forEach((symbol) => {
      const basePrice = symbol === 'SPY' ? 450 : symbol === 'QQQ' ? 380 : Math.random() * 300 + 100
      initialHistory[symbol] = generatePriceHistory(basePrice)
    })
    setPriceHistory(initialHistory)

    setMarketData(generateMockData())

    const interval = setInterval(() => {
      const newData = generateMockData()
      
      // Check for price changes and trigger flash animation
      setMarketData((prev) => {
        const flashes: Record<string, 'green' | 'red' | null> = {}
        newData.forEach((newItem) => {
          const oldItem = prev.find((p) => p.symbol === newItem.symbol)
          if (oldItem) {
            if (newItem.price > oldItem.price) {
              flashes[newItem.symbol] = 'green'
            } else if (newItem.price < oldItem.price) {
              flashes[newItem.symbol] = 'red'
            }
          }
        })
        setPriceFlash(flashes)
        setTimeout(() => setPriceFlash({}), 500)
        return newData
      })

      // Update price history
      setPriceHistory((prev) => {
        const updated = { ...prev }
        newData.forEach((item) => {
          if (updated[item.symbol]) {
            updated[item.symbol] = [
              ...updated[item.symbol].slice(1),
              { time: updated[item.symbol].length, price: item.price },
            ]
          }
        })
        return updated
      })
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  return (
    <Card className="h-full flex flex-col">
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
        <Tabs defaultValue={selectedSymbol} onValueChange={setSelectedSymbol} className="w-full">
          <TabsList className="grid grid-cols-3 lg:grid-cols-6 w-full">
            {MOCK_SYMBOLS.map((symbol) => (
              <TabsTrigger key={symbol} value={symbol} className="text-xs">
                {symbol}
              </TabsTrigger>
            ))}
          </TabsList>

          <AnimatePresence mode="wait">
            {MOCK_SYMBOLS.map((symbol) => {
              const data = marketData.find((d) => d.symbol === symbol)
              if (!data) return null

              const isPositive = data.change >= 0
              const emoji = isPositive ? '🐂' : '🐻'
              const flash = priceFlash[symbol]

              return (
                <TabsContent key={symbol} value={symbol} className="mt-4 space-y-4">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div
                      className={`flex items-center justify-between p-4 rounded-lg transition-colors ${
                        flash === 'green'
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
                        <p className="text-sm font-medium">{(data.volume / 1000000).toFixed(2)}M</p>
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
                  </motion.div>
                </TabsContent>
              )
            })}
          </AnimatePresence>
        </Tabs>
      </CardContent>
    </Card>
  )
}
