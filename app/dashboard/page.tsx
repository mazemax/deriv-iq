'use client'

import { useEffect, useState } from 'react'
import { redirect, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { DashboardHeader } from '@/components/dashboard/dashboard-header'
import { WelcomeBanner } from '@/components/dashboard/welcome-banner'
import { PortfolioSummary } from '@/components/dashboard/portfolio-summary'
import { AICopilot } from '@/components/dashboard/ai-copilot'
import { MarketDataPanel } from '@/components/dashboard/market-data'
import { TradeEntry } from '@/components/dashboard/trade-entry'
import { NewsFeed } from '@/components/dashboard/news-feed'
import { BehavioralInsights } from '@/components/dashboard/behavioral-insights'
import { PositionsList } from '@/components/dashboard/positions-list'
import { PortfolioMetrics } from '@/types/trading'
import type { User } from '@supabase/supabase-js'

import { Suspense } from 'react'

function DashboardContent() {
  const supabase = createClient()
  const [user, setUser] = useState<User | null>(null)
  const [userName, setUserName] = useState('Trader')
  const [metrics, setMetrics] = useState<PortfolioMetrics>({
    totalValue: 100000,
    cashBalance: 100000,
    todayChange: 1234.56,
    todayChangePercent: 1.23,
    totalReturn: 5678.90,
    totalReturnPercent: 5.68,
    openPositions: 12,
  })
  const [portfolioData, setPortfolioData] = useState<any>(null)
  const [unreadAlertsCount, setUnreadAlertsCount] = useState(0)

  const searchParams = useSearchParams()
  const symbol = searchParams.get('symbol') || undefined

  useEffect(() => {
    async function loadUser() {
      const { data: { user: currentUser } } = await supabase.auth.getUser()

      if (!currentUser) {
        window.location.href = '/auth/login'
        return
      }

      setUser(currentUser)

      // Fetch user profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('display_name, first_name, last_name, email')
        .eq('id', currentUser.id)
        .single()

      // Fetch portfolio data from API
      try {
        const response = await fetch('/api/portfolio')
        const data = await response.json()

        if (data.success && data.hasAccount) {
          setMetrics(data.metrics)
          setPortfolioData(data)
        }
      } catch (error) {
        console.error('Error fetching portfolio:', error)
      }

      // Fetch unread alerts count
      const { count } = await supabase
        .from('market_alerts')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', currentUser.id)
        .is('triggered_at', null)
        .eq('is_active', true)

      setUnreadAlertsCount(count || 0)

      const name = profile?.display_name
        || (profile?.first_name && profile?.last_name
          ? `${profile.first_name} ${profile.last_name}`
          : null)
        || currentUser.email?.split('@')[0]
        || 'Trader'

      setUserName(name)
    }

    loadUser()
  }, [])

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader userName={userName} unreadAlerts={unreadAlertsCount} />

      <main className="container px-4 py-6 space-y-6">
        {/* Welcome Banner */}
        <WelcomeBanner
          userName={userName}
          dailyStats={portfolioData?.dailyStats}
          riskMetrics={portfolioData?.riskMetrics}
        />

        {/* Portfolio Summary */}
        <PortfolioSummary
          metrics={metrics}
          riskMetrics={portfolioData?.riskMetrics ? {
            dailyRiskUsed: portfolioData.riskMetrics.dailyRiskUsed,
            dailyRiskLimit: portfolioData.riskMetrics.dailyRiskLimit,
            tradesCount: portfolioData.dailyStats?.tradesCount || 0,
            lossesCount: portfolioData.dailyStats?.losses || 0
          } : undefined}
        />

        {/* Main 3-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - AI Copilot */}
          <div id="ai-copilot-section" className="lg:col-span-1 space-y-6">
            <div className="h-[600px]">
              <AICopilot />
            </div>
            <BehavioralInsights />
          </div>

          {/* Middle Column - Market Data & Positions */}
          <div className="lg:col-span-1 space-y-6">
            <div className="h-[500px]">
              <MarketDataPanel />
            </div>
            <PositionsList />
          </div>

          {/* Right Column - Trade Entry & News */}
          <div className="lg:col-span-1 space-y-6">
            <div className="h-[450px]">
              <TradeEntry
                accountBalance={portfolioData?.account?.balance}
                initialSymbol={symbol}
              />
            </div>
            <div className="h-[450px]">
              <NewsFeed />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading Dashboard...</p>
        </div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  )
}
