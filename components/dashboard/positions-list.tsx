'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TrendingUp, TrendingDown, X, MessageSquare, Clock } from 'lucide-react'
import { Trade } from '@/types/trading'
import { AnimatedCounter } from './animated-counter'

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
  const getDaysUntilExpiration = (expirationDate: string) => {
    const days = Math.ceil((new Date(expirationDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    return days
  }

  const getExpirationUrgency = (days: number) => {
    if (days <= 7) return { color: 'text-red-500', bg: 'bg-red-500/10', emoji: '🔴' }
    if (days <= 14) return { color: 'text-yellow-500', bg: 'bg-yellow-500/10', emoji: '⚠️' }
    return { color: 'text-green-500', bg: 'bg-green-500/10', emoji: '✅' }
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
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0 },
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          Open Positions 📊
        </CardTitle>
      </CardHeader>
      <CardContent>
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="space-y-3"
        >
          {MOCK_POSITIONS.map((position) => {
            const isProfit = (position.profitLoss || 0) >= 0
            const profitPercent = ((position.profitLoss || 0) / (position.entryPrice * position.quantity * 100)) * 100
            const daysLeft = getDaysUntilExpiration(position.expirationDate)
            const urgency = getExpirationUrgency(daysLeft)

            return (
              <motion.div
                key={position.id}
                variants={item}
                whileHover={{ scale: 1.02, y: -2 }}
                className={`relative overflow-hidden rounded-lg border-2 transition-all ${
                  isProfit
                    ? 'border-green-500/30 bg-gradient-to-r from-green-500/5 to-transparent'
                    : 'border-red-500/30 bg-gradient-to-r from-red-500/5 to-transparent'
                }`}
              >
                <div className="flex items-center justify-between p-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-lg">{position.symbol}</span>
                      <Badge variant="outline" className="text-xs">
                        {position.type === 'CALL' ? '📈' : '📉'} {position.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        ${position.strikePrice}
                      </span>
                      {Math.abs(profitPercent) > 20 && isProfit && (
                        <span className="text-xl animate-bounce-in">🔥</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{position.quantity}x contracts</span>
                      <span>{'|'}</span>
                      <div className={`flex items-center gap-1 ${urgency.color}`}>
                        <Clock className="h-3 w-3" />
                        <span>{daysLeft}d left</span>
                        <span>{urgency.emoji}</span>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Exp: {new Date(position.expirationDate).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric',
                        year: 'numeric' 
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right space-y-1">
                      <div className={`text-lg font-bold ${isProfit ? 'text-green-500' : 'text-red-500'}`}>
                        <AnimatedCounter 
                          value={Math.abs(position.profitLoss || 0)} 
                          prefix={isProfit ? '+$' : '-$'} 
                          decimals={2}
                          duration={1}
                        />
                      </div>
                      <div className={`text-xs font-medium ${isProfit ? 'text-green-500' : 'text-red-500'}`}>
                        {isProfit ? '+' : ''}{profitPercent.toFixed(1)}%
                      </div>
                    </div>
                    <motion.div
                      className={`h-12 w-12 rounded-full flex items-center justify-center ${
                        isProfit ? 'bg-green-500/20' : 'bg-red-500/20'
                      }`}
                      animate={{
                        scale: isProfit ? [1, 1.1, 1] : 1,
                      }}
                      transition={{
                        duration: 2,
                        repeat: isProfit ? Infinity : 0,
                      }}
                    >
                      {isProfit ? (
                        <TrendingUp className="h-6 w-6 text-green-500" />
                      ) : (
                        <TrendingDown className="h-6 w-6 text-red-500" />
                      )}
                    </motion.div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="px-4 pb-3 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs"
                    title="Ask AI about this position"
                  >
                    <MessageSquare className="h-3 w-3 mr-1" />
                    Ask AI
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                {/* Gradient overlay for visual appeal */}
                <div className={`absolute inset-0 pointer-events-none ${
                  isProfit 
                    ? 'bg-gradient-to-r from-green-500/5 via-transparent to-transparent' 
                    : 'bg-gradient-to-r from-red-500/5 via-transparent to-transparent'
                }`} />
              </motion.div>
            )
          })}
        </motion.div>
      </CardContent>
    </Card>
  )
}
