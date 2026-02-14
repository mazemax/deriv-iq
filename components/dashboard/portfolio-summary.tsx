'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, TrendingDown, DollarSign, Activity, Shield } from 'lucide-react'
import { PortfolioMetrics } from '@/types/trading'
import { AnimatedCounter } from './animated-counter'
import { TooltipInfo } from './tooltip-info'
import { BorderBeam } from '@/components/magicui/border-beam'

interface PortfolioSummaryProps {
  metrics: PortfolioMetrics
  riskMetrics?: {
    dailyRiskUsed: number
    dailyRiskLimit: number
    tradesCount: number
    lossesCount: number
  }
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
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

export function PortfolioSummary({ metrics, riskMetrics }: PortfolioSummaryProps) {
  const isPositive = metrics.todayChange >= 0
  const isTotalReturnPositive = metrics.totalReturn >= 0
  
  // Use provided risk metrics or defaults
  const dailyRiskUsed = riskMetrics?.dailyRiskUsed || 0
  const dailyRiskLimit = riskMetrics?.dailyRiskLimit || 6.0
  const tradesCount = riskMetrics?.tradesCount || 0
  const lossesCount = riskMetrics?.lossesCount || 0
  const usagePercent = dailyRiskLimit > 0 ? (dailyRiskUsed / dailyRiskLimit) * 100 : 0
  
  const getRiskColor = () => {
    if (usagePercent >= 80) return { text: 'text-red-500', bg: 'bg-red-500', border: 'border-red-500' }
    if (usagePercent >= 50) return { text: 'text-yellow-500', bg: 'bg-yellow-500', border: 'border-yellow-500' }
    return { text: 'text-green-500', bg: 'bg-green-500', border: 'border-green-500' }
  }
  
  const riskColor = getRiskColor()

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
    >
      {/* Total Value Card */}
      <motion.div variants={item}>
        <Card className="relative overflow-hidden hover:shadow-lg hover:shadow-primary/5 transition-shadow group glass-panel">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <TooltipInfo content="This is your total account value including all open positions and available cash" />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-2xl">💼</span>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <AnimatedCounter value={metrics.totalValue} prefix="$" decimals={2} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Cash: ${metrics.cashBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </CardContent>
          <div className="absolute inset-0 bg-linear-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        </Card>
      </motion.div>

      {/* Today's Change Card */}
      <motion.div variants={item}>
        <Card className={`relative overflow-hidden hover:shadow-lg hover:shadow-primary/5 transition-shadow group glass-panel ${
          isPositive ? 'animate-pulse-glow' : ''
        }`}>
          {isPositive && <BorderBeam />}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-medium">Today's Change</CardTitle>
              <TooltipInfo content="How much your portfolio value changed since yesterday's close" />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-2xl">{isPositive ? '🚀' : '📉'}</span>
              <motion.div
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                {isPositive ? (
                  <TrendingUp className="h-4 w-4 text-accent" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-destructive" />
                )}
              </motion.div>
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${isPositive ? 'text-accent' : 'text-destructive'}`}>
              <AnimatedCounter 
                value={Math.abs(metrics.todayChange)} 
                prefix={isPositive ? '+$' : '-$'} 
                decimals={2} 
              />
            </div>
            <p className={`text-xs mt-1 ${isPositive ? 'text-accent' : 'text-destructive'}`}>
              {isPositive ? '+' : ''}{metrics.todayChangePercent.toFixed(2)}% from yesterday
            </p>
          </CardContent>
          {isPositive && (
            <div className="absolute inset-0 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
          )}
        </Card>
      </motion.div>

      {/* Total Return Card */}
      <motion.div variants={item}>
        <Card className="relative overflow-hidden hover:shadow-lg hover:shadow-primary/5 transition-shadow group glass-panel">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-medium">Total Return</CardTitle>
              <TooltipInfo content="Your all-time profit or loss since you started trading on this platform" />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-2xl">{isTotalReturnPositive ? '🔥' : '📊'}</span>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${isTotalReturnPositive ? 'text-accent' : 'text-destructive'}`}>
              <AnimatedCounter 
                value={Math.abs(metrics.totalReturn)} 
                prefix={isTotalReturnPositive ? '+$' : '-$'} 
                decimals={2} 
              />
            </div>
            <p className={`text-xs mt-1 ${isTotalReturnPositive ? 'text-accent' : 'text-destructive'}`}>
              {isTotalReturnPositive ? '+' : ''}{metrics.totalReturnPercent.toFixed(2)}% all time
            </p>
          </CardContent>
          <div className="absolute inset-0 bg-gradient-to-br from-secondary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        </Card>
      </motion.div>

      {/* Daily Risk Budget Card */}
      <motion.div variants={item}>
        <Card className="relative overflow-hidden hover:shadow-lg hover:shadow-primary/5 transition-shadow group glass-panel">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-medium">Daily Risk Budget</CardTitle>
              <TooltipInfo content="Tracks how much of your daily risk limit you've used. Helps prevent overtrading and excessive losses in a single day." />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-2xl">🛡️</span>
              <Shield className={`h-4 w-4 ${riskColor.text}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              {/* Circular Progress */}
              <div className="relative w-16 h-16 shrink-0">
                <svg className="w-full h-full transform -rotate-90">
                  {/* Background circle */}
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    className="text-muted opacity-20"
                  />
                  {/* Progress circle */}
                  <motion.circle
                    cx="32"
                    cy="32"
                    r="28"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 28}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 28 }}
                    animate={{ 
                      strokeDashoffset: 2 * Math.PI * 28 * (1 - usagePercent / 100)
                    }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className={riskColor.text}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className={`text-sm font-bold ${riskColor.text}`}>
                    {Math.round(usagePercent)}%
                  </span>
                </div>
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="text-lg font-bold">
                  {dailyRiskUsed.toFixed(1)}% of {dailyRiskLimit.toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {tradesCount} trades today | {lossesCount} loss
                </p>
              </div>
            </div>

            {/* Status message */}
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-3 pt-3 border-t"
            >
              <p className={`text-xs ${riskColor.text}`}>
                {usagePercent >= 80 && '⚠️ Approaching daily limit - consider pausing'}
                {usagePercent >= 50 && usagePercent < 80 && '✓ Moderate usage - stay disciplined'}
                {usagePercent < 50 && '✓ Good risk management today'}
              </p>
            </motion.div>
          </CardContent>
          <div className={`absolute inset-0 ${riskColor.bg} opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none`} />
        </Card>
      </motion.div>
    </motion.div>
  )
}
