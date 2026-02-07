'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Brain } from 'lucide-react'
import { useCountUp } from './animated-counter'
import { useState } from 'react'

interface BehavioralInsight {
  category: string
  score: number
  status: 'excellent' | 'good' | 'needs-improvement'
  recommendation: string
}

const MOCK_INSIGHTS: BehavioralInsight[] = [
  {
    category: 'Risk Management',
    score: 85,
    status: 'excellent',
    recommendation: 'You consistently follow position sizing rules. Keep maintaining discipline.',
  },
  {
    category: 'Emotional Control',
    score: 72,
    status: 'good',
    recommendation: 'Good progress. Consider taking breaks after consecutive losses.',
  },
  {
    category: 'Trade Planning',
    score: 65,
    status: 'needs-improvement',
    recommendation: 'Set clear entry and exit points before entering trades.',
  },
  {
    category: 'Portfolio Diversification',
    score: 78,
    status: 'good',
    recommendation: 'Diversification is solid. Consider adding more sectors.',
  },
]

const ACHIEVEMENTS = [
  { title: '5-Trade Streak', emoji: '🔥', unlocked: true },
  { title: 'Risk Master', emoji: '🛡️', unlocked: true },
  { title: 'Market Analyst', emoji: '📊', unlocked: false },
]

interface CircularProgressProps {
  score: number
  status: BehavioralInsight['status']
  size?: number
}

function CircularProgress({ score, status, size = 80 }: CircularProgressProps) {
  const animatedScore = useCountUp(score, 1.5)
  const circumference = 2 * Math.PI * 28
  const offset = circumference - (animatedScore / 100) * circumference

  const getColor = () => {
    switch (status) {
      case 'excellent': return 'text-green-500'
      case 'good': return 'text-blue-500'
      case 'needs-improvement': return 'text-yellow-500'
    }
  }

  const getStrokeColor = () => {
    switch (status) {
      case 'excellent': return 'rgb(34, 197, 94)'
      case 'good': return 'rgb(59, 130, 246)'
      case 'needs-improvement': return 'rgb(234, 179, 8)'
    }
  }

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={28}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-muted opacity-20"
        />
        {/* Animated progress circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={28}
          fill="none"
          stroke={getStrokeColor()}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
      </svg>
      <div className={`absolute inset-0 flex items-center justify-center ${getColor()} font-bold text-lg`}>
        {animatedScore}
      </div>
    </div>
  )
}

export function BehavioralInsights() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null)

  const getStatusEmoji = (status: BehavioralInsight['status']) => {
    switch (status) {
      case 'excellent': return '🏆'
      case 'good': return '✅'
      case 'needs-improvement': return '⚠️'
    }
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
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
        <div className="flex items-center gap-2">
          <motion.div
            className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Brain className="h-5 w-5 text-primary" />
          </motion.div>
          <div>
            <CardTitle className="text-lg">Behavioral Insights 🧠</CardTitle>
            <CardDescription className="text-xs">AI-powered trading psychology analysis</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Achievement badges */}
        <div className="flex flex-wrap gap-2">
          {ACHIEVEMENTS.map((achievement, index) => (
            <motion.div
              key={index}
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

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="space-y-6"
        >
          {MOCK_INSIGHTS.map((insight, index) => (
            <motion.div
              key={index}
              variants={item}
              className="space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CircularProgress score={insight.score} status={insight.status} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{insight.category}</span>
                      <span className="text-xl">{getStatusEmoji(insight.status)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {insight.status === 'excellent' && 'Excellent performance'}
                      {insight.status === 'good' && 'Good progress'}
                      {insight.status === 'needs-improvement' && 'Needs attention'}
                    </p>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
                  className="text-primary hover:text-primary/80 text-sm"
                >
                  {expandedIndex === index ? '▼' : '▶'}
                </motion.button>
              </div>

              <motion.div
                initial={false}
                animate={{
                  height: expandedIndex === index ? 'auto' : 0,
                  opacity: expandedIndex === index ? 1 : 0,
                }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    💡 <span className="font-medium">Tip:</span> {insight.recommendation}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>
      </CardContent>
    </Card>
  )
}
