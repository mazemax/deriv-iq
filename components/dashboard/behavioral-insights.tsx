'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Brain, TrendingUp, TrendingDown, Clock, Shield, Target } from 'lucide-react'
import { AnimatedCounter } from './animated-counter'
import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'

const Lottie = dynamic(() => import('lottie-react'), { ssr: false })

interface JournalAnalytic {
  id: string
  title: string
  value: string
  emoji: string
}

interface Achievement {
  id: string
  title: string
  unlocked: boolean
  emoji: string
}

interface SessionStats {
  tradesCount: number
  winRate: number
  totalPnL: number
  avgRisk: number
}

export function BehavioralInsights() {
  const [analytics, setAnalytics] = useState<JournalAnalytic[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [sessionStats, setSessionStats] = useState<SessionStats | null>(null)
  const [narrative, setNarrative] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        const response = await fetch('/api/behavioral-insights')
        const data = await response.json()

        if (data.success) {
          setAnalytics(data.analytics || [])
          setAchievements(data.achievements || [])
          setSessionStats(data.sessionStats)
          setNarrative(data.narrative || '')
        }
        setIsLoading(false)
      } catch (error) {
        console.error('Error fetching behavioral insights:', error)
        setIsLoading(false)
      }
    }

    fetchInsights()

    // Refresh every 5 minutes
    const interval = setInterval(fetchInsights, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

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
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 },
  }

  return (
    <Card className="glass-panel">
      <CardHeader>
        <div className="flex items-center gap-2">
          <motion.div
            className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Brain className="h-5 w-5 text-primary" />
          </motion.div>
          <div>
            <CardTitle className="text-lg">Trading Journal Insights 📊</CardTitle>
            <CardDescription className="text-xs">AI-powered pattern analysis</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="mx-auto w-20 h-20 mb-2">
              <Lottie
                animationData={require('@/public/lottie/ai-processing.json')}
                loop
                autoplay
                style={{ width: 80, height: 80 }}
              />
            </div>
            <p className="text-sm text-muted-foreground">Loading insights...</p>
          </div>
        ) : (
          <ScrollArea className="max-h-[600px]">
            <div className="space-y-6 pr-4">
            {/* Today's Session Summary */}
            {sessionStats && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 bg-primary/5 border border-primary/20 rounded-lg space-y-3"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xl">📈</span>
                  <h3 className="text-sm font-semibold">Today's Session</h3>
                </div>

                <div className="grid grid-cols-4 gap-3">
                  <div className="text-center">
                    <div className="text-lg font-bold">
                      <AnimatedCounter value={sessionStats.tradesCount} decimals={0} />
                    </div>
                    <div className="text-xs text-muted-foreground">Trades</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-lg font-bold ${sessionStats.winRate >= 50 ? 'text-green-500' : 'text-red-500'}`}>
                      <AnimatedCounter value={sessionStats.winRate} decimals={0} suffix="%" />
                    </div>
                    <div className="text-xs text-muted-foreground">Win Rate</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-lg font-bold ${sessionStats.totalPnL >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {sessionStats.totalPnL >= 0 ? '+' : ''}<AnimatedCounter value={sessionStats.totalPnL} decimals={0} prefix="$" />
                    </div>
                    <div className="text-xs text-muted-foreground">Total P&L</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold">
                      <AnimatedCounter value={sessionStats.avgRisk} decimals={1} suffix="%" />
                    </div>
                    <div className="text-xs text-muted-foreground">Avg Risk</div>
                  </div>
                </div>

                <div className="pt-3 border-t border-primary/10">
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    <strong className="text-foreground">AI Insight:</strong> {narrative}
                  </p>
                </div>
              </motion.div>
            )}

            {/* Achievement badges */}
            {achievements.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {achievements.map((achievement, index) => (
                  <motion.div
                    key={achievement.id}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1, type: 'spring' }}
                  >
                    <Badge
                      variant={achievement.unlocked ? 'default' : 'outline'}
                      className={`${achievement.unlocked ? 'animate-bounce-in' : 'opacity-50'}`}
                    >
                      <span className="mr-1">{achievement.emoji}</span>
                      {achievement.title}
                    </Badge>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Pattern Detection Cards */}
            {analytics.length > 0 && (
              <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="space-y-3"
        >
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Brain className="h-4 w-4 text-primary" />
            Pattern Detection
          </h3>

          {analytics.map((analytic, index) => (
            <motion.div
              key={analytic.id}
              variants={item}
              whileHover={{ scale: 1.02, x: 4 }}
              className="p-3 rounded-lg border border-primary/20 bg-primary/5 transition-all cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-full flex items-center justify-center shrink-0 bg-primary/10">
                  <span className="text-xl">{analytic.emoji}</span>
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-medium text-muted-foreground">{analytic.title}</div>
                      <div className="text-sm font-bold">{analytic.value}</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
        )}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
