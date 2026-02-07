'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, TrendingDown, DollarSign, Activity } from 'lucide-react'
import { PortfolioMetrics } from '@/types/trading'

interface PortfolioSummaryProps {
  metrics: PortfolioMetrics
}

export function PortfolioSummary({ metrics }: PortfolioSummaryProps) {
  const isPositive = metrics.todayChange >= 0

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Value</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            ${metrics.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Cash: ${metrics.cashBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{"Today's Change"}</CardTitle>
          {isPositive ? (
            <TrendingUp className="h-4 w-4 text-accent" />
          ) : (
            <TrendingDown className="h-4 w-4 text-destructive" />
          )}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${isPositive ? 'text-accent' : 'text-destructive'}`}>
            {isPositive ? '+' : ''}${Math.abs(metrics.todayChange).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className={`text-xs mt-1 ${isPositive ? 'text-accent' : 'text-destructive'}`}>
            {isPositive ? '+' : ''}{metrics.todayChangePercent.toFixed(2)}% from yesterday
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Return</CardTitle>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${metrics.totalReturn >= 0 ? 'text-accent' : 'text-destructive'}`}>
            {metrics.totalReturn >= 0 ? '+' : ''}${Math.abs(metrics.totalReturn).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className={`text-xs mt-1 ${metrics.totalReturn >= 0 ? 'text-accent' : 'text-destructive'}`}>
            {metrics.totalReturn >= 0 ? '+' : ''}{metrics.totalReturnPercent.toFixed(2)}% all time
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Open Positions</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{metrics.openPositions}</div>
          <p className="text-xs text-muted-foreground mt-1">
            Active trades
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
