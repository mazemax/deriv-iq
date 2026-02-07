'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, BarChart3 } from 'lucide-react'
import { MarketData } from '@/types/trading'

const MOCK_SYMBOLS = ['SPY', 'QQQ', 'AAPL', 'TSLA', 'NVDA', 'MSFT']

export function MarketDataPanel() {
  const [marketData, setMarketData] = useState<MarketData[]>([])
  const [selectedSymbol, setSelectedSymbol] = useState('SPY')

  useEffect(() => {
    // Simulate real-time market data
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

    setMarketData(generateMockData())

    const interval = setInterval(() => {
      setMarketData(generateMockData())
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const selectedData = marketData.find((d) => d.symbol === selectedSymbol)

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Market Data</CardTitle>
          <Badge variant="outline" className="animate-pulse">Live</Badge>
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

          {MOCK_SYMBOLS.map((symbol) => {
            const data = marketData.find((d) => d.symbol === symbol)
            if (!data) return null

            const isPositive = data.change >= 0

            return (
              <TabsContent key={symbol} value={symbol} className="mt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-3xl font-bold">${data.price.toFixed(2)}</h3>
                    <div className={`flex items-center gap-1 mt-1 ${isPositive ? 'text-accent' : 'text-destructive'}`}>
                      {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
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
                    <p className="text-xs text-muted-foreground">Open</p>
                    <p className="text-sm font-medium">${data.open.toFixed(2)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">High</p>
                    <p className="text-sm font-medium text-accent">${data.high.toFixed(2)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Low</p>
                    <p className="text-sm font-medium text-destructive">${data.low.toFixed(2)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Volume</p>
                    <p className="text-sm font-medium">{(data.volume / 1000000).toFixed(2)}M</p>
                  </div>
                </div>

                {/* Placeholder for chart */}
                <div className="h-48 bg-muted rounded-lg flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Price chart coming soon</p>
                  </div>
                </div>
              </TabsContent>
            )
          })}
        </Tabs>
      </CardContent>
    </Card>
  )
}
