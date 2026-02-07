'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, TrendingDown, DollarSign, Activity } from 'lucide-react'
import { PortfolioMetrics } from '@/types/trading'
import { AnimatedCounter } from './animated-counter'
import { TooltipInfo } from './tooltip-info'

interface PortfolioSummaryProps {
  metrics: PortfolioMetrics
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

export function PortfolioSummary({ metrics }: PortfolioSummaryProps) {
  const isPositive = metrics.todayChange >= 0
  const isTotalReturnPositive = metrics.totalReturn >= 0

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
    >
      {/* Total Value Card */}
      <motion.div variants={item}>
        <Card className="relative overflow-hidden hover:shadow-lg transition-shadow group">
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
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        </Card>
      </motion.div>

      {/* Today's Change Card */}
      <motion.div variants={item}>
        <Card className={`relative overflow-hidden hover:shadow-lg transition-shadow group ${
          isPositive ? 'animate-pulse-glow' : ''
        }`}>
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
        <Card className="relative overflow-hidden hover:shadow-lg transition-shadow group">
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

      {/* Open Positions Card */}
      <motion.div variants={item}>
        <Card className="relative overflow-hidden hover:shadow-lg transition-shadow group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-medium">Open Positions</CardTitle>
              <TooltipInfo content="Number of trades you currently have open and active in the market" />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-2xl">📈</span>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <AnimatedCounter value={metrics.openPositions} decimals={0} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Active trades
            </p>
          </CardContent>
          <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        </Card>
      </motion.div>
    </motion.div>
  )
}
