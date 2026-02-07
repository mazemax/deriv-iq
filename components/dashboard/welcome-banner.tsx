'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { X, TrendingUp, Brain, Target } from 'lucide-react'

interface WelcomeBannerProps {
  userName: string
}

export function WelcomeBanner({ userName }: WelcomeBannerProps) {
  const [dismissed, setDismissed] = useState(false)
  const [greeting, setGreeting] = useState('')

  useEffect(() => {
    // Check if banner was previously dismissed
    const isDismissed = localStorage.getItem('welcomeBannerDismissed')
    if (isDismissed === 'true') {
      setDismissed(true)
    }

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

  const floatingEmojis = ['📊', '💰', '🚀', '📈', '💡']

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
          <Card className="relative overflow-hidden border-2 border-primary/20 bg-gradient-to-br from-primary/5 via-background to-secondary/5">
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

            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <motion.h2
                    className="text-2xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent animate-gradient"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    {greeting}, {userName}! 👋
                  </motion.h2>
                  <motion.p
                    className="text-muted-foreground mt-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    Ready to make informed trading decisions? Here's how to get started:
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
                {quickStartSteps.map((step, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    whileHover={{ scale: 1.05, y: -5 }}
                    className="relative"
                  >
                    <div className="p-4 rounded-lg bg-card border border-border hover:border-primary/50 transition-all cursor-pointer group">
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                          {step.icon}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-sm">{step.title}</h3>
                            <span className="text-xl">{step.emoji}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {step.description}
                          </p>
                        </div>
                      </div>
                      <div className="absolute inset-0 rounded-lg bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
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
