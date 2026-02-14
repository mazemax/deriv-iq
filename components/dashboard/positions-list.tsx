'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { TrendingUp, TrendingDown, X, MessageSquare, Clock, BookOpen, ChevronDown, ChevronUp } from 'lucide-react'
import { Trade } from '@/types/trading'
import { AnimatedCounter } from './animated-counter'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'

const Lottie = dynamic(() => import('lottie-react'), { ssr: false })

export function PositionsList() {
  const [positions, setPositions] = useState<Trade[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [closingPositionId, setClosingPositionId] = useState<string | null>(null)
  const [journalData, setJournalData] = useState({
    strategyTag: '',
    emotionTag: '',
    note: '',
  })
  const [expandedJournalId, setExpandedJournalId] = useState<string | null>(null)

  useEffect(() => {
    const fetchPositions = async () => {
      try {
        const response = await fetch('/api/trades?status=open')
        const data = await response.json()

        if (data.success && data.trades) {
          // Transform API data to match Trade interface
          const transformedTrades: Trade[] = data.trades.map((trade: any) => ({
            id: trade.id,
            symbol: trade.symbol,
            type: trade.type?.toUpperCase() || 'STOCK',
            action: trade.direction?.toUpperCase() || 'BUY',
            strikePrice: trade.strikePrice || 0,
            premium: trade.premium || trade.entryPrice,
            expirationDate: trade.expirationDate || null,
            quantity: trade.quantity,
            status: trade.status?.toUpperCase() || 'OPEN',
            entryPrice: trade.entryPrice,
            profitLoss: trade.unrealizedPnL || 0,
            createdAt: trade.openedAt,
            strategyTag: trade.tags?.find((t: string) => 
              ['Breakout', 'Pullback', 'Scalp', 'Swing', 'Earnings Play', 'Other'].includes(t)
            ),
            emotionTag: trade.tags?.find((t: string) => 
              ['Calm', 'FOMO', 'Revenge', 'Boredom', 'Confident', 'Anxious'].includes(t)
            ),
            notes: trade.notes
          }))

          setPositions(transformedTrades)
        }
        setIsLoading(false)
      } catch (error) {
        console.error('Error fetching positions:', error)
        setIsLoading(false)
      }
    }

    fetchPositions()

    // Refresh every 30 seconds
    const interval = setInterval(fetchPositions, 30000)
    return () => clearInterval(interval)
  }, [])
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
    <Card className="glass-panel">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            Open Positions 📊
          </CardTitle>
          <Badge variant="secondary" className="text-sm">
            {positions.length} Active
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground text-sm">
            Loading positions...
          </div>
        ) : positions.length === 0 ? (
          <div className="text-center py-8">
            <div className="mx-auto w-24 h-24 mb-3">
              <Lottie
                animationData={require('@/public/lottie/empty-state.json')}
                loop
                autoplay
                style={{ width: 96, height: 96 }}
              />
            </div>
            <p className="text-sm text-muted-foreground">No open positions. Start trading to see your positions here.</p>
          </div>
        ) : (
          <ScrollArea className="max-h-[500px] pr-4">
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="space-y-3"
            >
              {positions.map((position) => {
            const isProfit = (position.profitLoss || 0) >= 0
            const profitPercent = ((position.profitLoss || 0) / (position.entryPrice * position.quantity * 100)) * 100
            const daysLeft = position.expirationDate ? getDaysUntilExpiration(position.expirationDate) : null
            const urgency = daysLeft !== null ? getExpirationUrgency(daysLeft) : null

            return (
              <motion.div
                key={position.id}
                variants={item}
                whileHover={{ scale: 1.02, y: -2 }}
                className={`relative overflow-hidden rounded-lg border-2 transition-all ${
                  isProfit
                    ? 'border-green-500/30 bg-linear-to-r from-green-500/5 to-transparent'
                    : 'border-red-500/30 bg-linear-to-r from-red-500/5 to-transparent'
                }`}
              >
                <div className="flex items-center justify-between p-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-lg">{position.symbol}</span>
                      <Badge variant="outline" className="text-xs">
                        {position.type === 'CALL' ? '📈' : '📉'} {position.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        ${position.strikePrice}
                      </span>
                      {position.strategyTag && (
                        <Badge variant="secondary" className="text-xs">
                          {position.strategyTag}
                        </Badge>
                      )}
                      {position.emotionTag && (
                        <Badge variant="outline" className="text-xs opacity-70">
                          {position.emotionTag}
                        </Badge>
                      )}
                      {Math.abs(profitPercent) > 20 && isProfit && (
                        <span className="text-xl animate-bounce-in">🔥</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{position.quantity}x contracts</span>
                      {urgency && (
                        <>
                          <span>{'|'}</span>
                          <div className={`flex items-center gap-1 ${urgency.color}`}>
                            <Clock className="h-3 w-3" />
                            <span>{daysLeft}d left</span>
                            <span>{urgency.emoji}</span>
                          </div>
                        </>
                      )}
                    </div>
                    {position.expirationDate && (
                      <div className="text-xs text-muted-foreground">
                        Exp: {new Date(position.expirationDate).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric',
                          year: 'numeric' 
                        })}
                      </div>
                    )}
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
                  {(position.strategyTag || position.emotionTag) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex items-center gap-1 text-xs"
                      onClick={() => setExpandedJournalId(expandedJournalId === position.id ? null : position.id)}
                    >
                      <BookOpen className="h-3 w-3" />
                      Journal
                      {expandedJournalId === position.id ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                    </Button>
                  )}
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
                    onClick={() => setClosingPositionId(position.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                {/* Expanded Journal View */}
                <AnimatePresence>
                  {expandedJournalId === position.id && (position.strategyTag || position.emotionTag) && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden border-t"
                    >
                      <div className="p-4 space-y-2 bg-muted/20">
                        <div className="flex items-center gap-2 text-xs">
                          <BookOpen className="h-3 w-3 text-muted-foreground" />
                          <span className="text-muted-foreground">Trade Journal</span>
                        </div>
                        {position.strategyTag && (
                          <div className="text-sm">
                            <span className="text-muted-foreground">Strategy: </span>
                            <strong>{position.strategyTag}</strong>
                          </div>
                        )}
                        {position.emotionTag && (
                          <div className="text-sm">
                            <span className="text-muted-foreground">Emotion: </span>
                            <strong>{position.emotionTag}</strong>
                          </div>
                        )}
                        {position.journalNote && (
                          <div className="text-sm">
                            <span className="text-muted-foreground">Note: </span>
                            <span className="italic">"{position.journalNote}"</span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Close & Rate Journal Panel */}
                <AnimatePresence>
                  {closingPositionId === position.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden border-t"
                    >
                      <div className="p-4 space-y-4 bg-primary/5">
                        <div className="flex items-center gap-2">
                          <BookOpen className="h-4 w-4 text-primary" />
                          <h4 className="text-sm font-semibold">Close & Rate Trade</h4>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <Label className="text-xs">Strategy Tag</Label>
                            <Select
                              value={journalData.strategyTag}
                              onValueChange={(value) => setJournalData({ ...journalData, strategyTag: value })}
                            >
                              <SelectTrigger className="text-xs h-8">
                                <SelectValue placeholder="Select..." />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Breakout">Breakout</SelectItem>
                                <SelectItem value="Pullback">Pullback</SelectItem>
                                <SelectItem value="Scalp">Scalp</SelectItem>
                                <SelectItem value="Swing">Swing</SelectItem>
                                <SelectItem value="Earnings Play">Earnings Play</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-xs">Emotion Tag</Label>
                            <Select
                              value={journalData.emotionTag}
                              onValueChange={(value) => setJournalData({ ...journalData, emotionTag: value })}
                            >
                              <SelectTrigger className="text-xs h-8">
                                <SelectValue placeholder="Select..." />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Calm">😌 Calm</SelectItem>
                                <SelectItem value="FOMO">😰 FOMO</SelectItem>
                                <SelectItem value="Revenge">😤 Revenge</SelectItem>
                                <SelectItem value="Boredom">🥱 Boredom</SelectItem>
                                <SelectItem value="Confident">💪 Confident</SelectItem>
                                <SelectItem value="Anxious">😬 Anxious</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label className="text-xs">Quick Note (Optional)</Label>
                          <Textarea
                            placeholder="What did you learn?"
                            value={journalData.note}
                            onChange={(e) => setJournalData({ ...journalData, note: e.target.value })}
                            className="text-xs h-16 resize-none"
                          />
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 text-xs"
                            onClick={() => {
                              setClosingPositionId(null)
                              setJournalData({ strategyTag: '', emotionTag: '', note: '' })
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs"
                            onClick={() => {
                              // Skip journal and close
                              alert('Position closed without journal entry')
                              setClosingPositionId(null)
                              setJournalData({ strategyTag: '', emotionTag: '', note: '' })
                            }}
                          >
                            Skip & Close
                          </Button>
                          <Button
                            size="sm"
                            className="flex-1 text-xs bg-red-600 hover:bg-red-700"
                            onClick={() => {
                              // Save journal and close position
                              alert(`Position closed with journal: ${JSON.stringify(journalData)}`)
                              setClosingPositionId(null)
                              setJournalData({ strategyTag: '', emotionTag: '', note: '' })
                            }}
                          >
                            Close Trade
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Gradient overlay for visual appeal */}
                <div className={`absolute inset-0 pointer-events-none ${
                  isProfit 
                    ? 'bg-linear-to-r from-green-500/5 via-transparent to-transparent' 
                    : 'bg-linear-to-r from-red-500/5 via-transparent to-transparent'
                }`} />
              </motion.div>
            )
          })}
            </motion.div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
