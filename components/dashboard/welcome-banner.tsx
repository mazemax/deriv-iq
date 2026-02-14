'use client'

import { useState, useEffect, Suspense } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { X, TrendingUp, Brain, Target, Shield, TrendingDown } from 'lucide-react'
import { SparklesText } from '@/components/magicui/sparkles-text'
import { MagicCard } from '@/components/magicui/magic-card'
import dynamic from 'next/dynamic'

const SplineScene = dynamic(() => import('@/components/info/spline-scene').then(mod => mod.SplineScene), {
  ssr: false,
  loading: () => null,
})

interface WelcomeBannerProps {
  userName: string
  dailyStats?: {
    tradesCount: number
    wins: number
    losses: number
    pnl: number
    winRate: number
  }
  riskMetrics?: {
    dailyRiskUsed: number
    dailyRiskLimit: number
  }
}

export function WelcomeBanner({ userName, dailyStats, riskMetrics }: WelcomeBannerProps) {
  const [dismissed, setDismissed] = useState(false)
  const [greeting, setGreeting] = useState('')
  const [isReturningUser, setIsReturningUser] = useState(false)

  useEffect(() => {
    // Check if banner was previously dismissed
    const isDismissed = localStorage.getItem('welcomeBannerDismissed')
    if (isDismissed === 'true') {
      setDismissed(true)
    }

    // Check if user has visited before
    const visitCount = parseInt(localStorage.getItem('visitCount') || '0')
    if (visitCount > 2) {
      setIsReturningUser(true)
    }
    localStorage.setItem('visitCount', (visitCount + 1).toString())

    // Set time-based greeting
    const hour = new Date().getHours()
    if (hour < 12) setGreeting('Good morning')
    else if (hour < 18) setGreeting('Good afternoon')
    else setGreeting('Good evening')
  }, [])

  const handleDismiss = () => {
    setDismissed(true)
    localStorage.setItem('welcomeBannerDismissed', 'true')
  }

  const quickStartSteps = [
    {
      icon: <Brain className="h-5 w-5" />,
      title: 'Chat with AI',
      description: 'Ask for market insights or trade ideas',
      emoji: '🤖',
    },
    {
      icon: <TrendingUp className="h-5 w-5" />,
      title: 'Check Markets',
      description: 'View live prices and trends',
      emoji: '📈',
    },
    {
      icon: <Target className="h-5 w-5" />,
      title: 'Place a Trade',
      description: 'Start with paper trading to learn',
      emoji: '🎯',
    },
  ]

  // Context-aware daily recap cards for returning users
  const dailyRecapCards = [
    {
      icon: <Shield className="h-5 w-5 text-green-500" />,
      title: 'Daily Risk Budget',
      description: riskMetrics 
        ? `${riskMetrics.dailyRiskUsed.toFixed(1)}% of ${riskMetrics.dailyRiskLimit.toFixed(1)}% used`
        : 'Not enough data yet',
      detail: riskMetrics && riskMetrics.dailyRiskUsed < riskMetrics.dailyRiskLimit * 0.5
        ? 'Good discipline today' 
        : riskMetrics 
        ? 'Watch your risk exposure'
        : 'Start trading to track',
      emoji: '🛡️',
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      icon: dailyStats && dailyStats.pnl >= 0 ? <TrendingUp className="h-5 w-5 text-accent" /> : <TrendingDown className="h-5 w-5 text-destructive" />,
      title: 'Last Session',
      description: dailyStats && dailyStats.tradesCount > 0
        ? `${dailyStats.wins} wins, ${dailyStats.losses} loss${dailyStats.losses !== 1 ? 'es' : ''}, ${dailyStats.pnl >= 0 ? '+' : ''}$${Math.abs(dailyStats.pnl).toFixed(0)}`
        : 'No trades today yet',
      detail: dailyStats && dailyStats.tradesCount > 0
        ? `${dailyStats.winRate}% win rate today`
        : 'Start trading to see stats',
      emoji: dailyStats && dailyStats.pnl >= 0 ? '📈' : '📉',
      color: dailyStats && dailyStats.pnl >= 0 ? 'text-accent' : 'text-destructive',
      bgColor: dailyStats && dailyStats.pnl >= 0 ? 'bg-accent/10' : 'bg-destructive/10',
    },
    {
      icon: <Target className="h-5 w-5 text-primary" />,
      title: 'Best Strategy',
      description: 'Track your patterns',
      detail: 'Journal trades for insights',
      emoji: '🎯',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
  ]

  const floatingEmojis = ['📊', '💰', '🚀', '📈', '💡']

  const scrollToAICopilot = () => {
    const section = document.getElementById('ai-copilot-section')
    const input = document.getElementById('ai-copilot-input')
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setTimeout(() => input?.focus(), 400)
  }

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="relative"
        >
          <Card className="relative overflow-hidden border-2 border-primary/20 bg-linear-to-br from-primary/5 via-background to-secondary/5 glass-panel">
            {/* Floating emojis background */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {floatingEmojis.map((emoji, index) => (
                <motion.div
                  key={index}
                  className="absolute text-4xl opacity-10"
                  initial={{ x: Math.random() * 100 + '%', y: -20 }}
                  animate={{
                    y: '120%',
                    x: `${Math.random() * 100}%`,
                    rotate: Math.random() * 360,
                  }}
                  transition={{
                    duration: 15 + Math.random() * 10,
                    repeat: Infinity,
                    delay: index * 2,
                  }}
                  style={{
                    left: `${Math.random() * 80}%`,
                  }}
                >
                  {emoji}
                </motion.div>
              ))}
            </div>

            {/* Spline 3D decorative accent - hidden on mobile */}
            <div className="absolute right-0 top-0 h-full w-1/3 pointer-events-none opacity-20 hidden lg:block overflow-hidden">
              <Suspense fallback={null}>
                <SplineScene
                  scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
                  className="w-full h-full"
                />
              </Suspense>
            </div>

            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <SparklesText
                    text={`${greeting}, ${userName}! 👋`}
                    className="text-2xl font-bold"
                  />
                  <motion.p
                    className="text-muted-foreground mt-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    {isReturningUser 
                      ? "Here's your daily trading recap:"
                      : "Ready to make informed trading decisions? Here's how to get started:"
                    }
                  </motion.p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleDismiss}
                  className="shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(isReturningUser ? dailyRecapCards : quickStartSteps).map((step, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    whileHover={{ scale: 1.05, y: -5 }}
                    className="relative"
                  >
                    <MagicCard className="p-0">
                    <div
                      className={`p-4 rounded-lg bg-card/60 border border-border hover:border-primary/50 transition-all cursor-pointer group ${
                        isReturningUser && 'bgColor' in step ? step.bgColor : ''
                      }`}
                      onClick={!isReturningUser && step.title === 'Chat with AI' ? scrollToAICopilot : undefined}
                      role={!isReturningUser && step.title === 'Chat with AI' ? 'button' : undefined}
                      tabIndex={!isReturningUser && step.title === 'Chat with AI' ? 0 : undefined}
                      onKeyDown={!isReturningUser && step.title === 'Chat with AI' ? (e) => e.key === 'Enter' && scrollToAICopilot() : undefined}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors ${
                          isReturningUser && 'bgColor' in step ? step.bgColor : 'bg-primary/10'
                        }`}>
                          {step.icon}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className={`font-semibold text-sm ${
                              isReturningUser && 'color' in step ? step.color : ''
                            }`}>{step.title}</h3>
                            <span className="text-xl">{step.emoji}</span>
                          </div>
                          <p className="text-xs font-medium mb-0.5">
                            {step.description}
                          </p>
                          {isReturningUser && 'detail' in step && (
                            <p className="text-xs text-muted-foreground">
                              {step.detail}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="absolute inset-0 rounded-lg bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    </div>
                    </MagicCard>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
