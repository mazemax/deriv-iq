'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TrendingUp, TrendingDown, X } from 'lucide-react'
import { Trade } from '@/types/trading'

const MOCK_POSITIONS: Trade[] = [
  {
    id: '1',
    symbol: 'SPY',
    type: 'CALL',
    action: 'BUY',
    strikePrice: 450,
    premium: 2.50,
    expirationDate: '2026-03-20',
    quantity: 5,
    status: 'OPEN',
    entryPrice: 2.50,
    profitLoss: 125,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    symbol: 'AAPL',
    type: 'PUT',
    action: 'BUY',
    strikePrice: 180,
    premium: 3.20,
    expirationDate: '2026-03-15',
    quantity: 3,
    status: 'OPEN',
    entryPrice: 3.20,
    profitLoss: -48,
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    symbol: 'TSLA',
    type: 'CALL',
    action: 'BUY',
    strikePrice: 250,
    premium: 5.00,
    expirationDate: '2026-04-18',
    quantity: 2,
    status: 'OPEN',
    entryPrice: 5.00,
    profitLoss: 200,
    createdAt: new Date().toISOString(),
  },
]

export function PositionsList() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Open Positions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {MOCK_POSITIONS.map((position) => {
            const isProfit = (position.profitLoss || 0) >= 0
            const profitPercent = ((position.profitLoss || 0) / (position.entryPrice * position.quantity * 100)) * 100

            return (
              <div
                key={position.id}
                className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/5 transition-colors"
              >
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{position.symbol}</span>
                    <Badge variant="outline" className="text-xs">
                      {position.type}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      ${position.strikePrice}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{position.quantity}x</span>
                    <span>{'|'}</span>
                    <span>Exp: {new Date(position.expirationDate).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className={`text-sm font-semibold ${isProfit ? 'text-accent' : 'text-destructive'}`}>
                      {isProfit ? '+' : ''}${Math.abs(position.profitLoss || 0).toFixed(2)}
                    </div>
                    <div className={`text-xs ${isProfit ? 'text-accent' : 'text-destructive'}`}>
                      {isProfit ? '+' : ''}{profitPercent.toFixed(2)}%
                    </div>
                  </div>
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${isProfit ? 'bg-accent/10' : 'bg-destructive/10'}`}>
                    {isProfit ? (
                      <TrendingUp className="h-4 w-4 text-accent" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-destructive" />
                    )}
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
