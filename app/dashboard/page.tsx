import { redirect } from 'next/navigation'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/server'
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

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Fetch user profile
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Fetch portfolio metrics
  const { data: accounts } = await supabase
    .from('trading_accounts')
    .select('*')
    .eq('user_id', user.id)

  const defaultAccount = accounts?.[0]

  const mockMetrics: PortfolioMetrics = {
    totalValue: defaultAccount?.balance || 100000,
    cashBalance: defaultAccount?.balance || 100000,
    todayChange: 1234.56,
    todayChangePercent: 1.23,
    totalReturn: 5678.90,
    totalReturnPercent: 5.68,
    openPositions: 12,
  }

  const userName = profile
    ? `${profile.first_name} ${profile.last_name}`
    : user.email?.split('@')[0] || 'Trader'

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader userName={userName} unreadAlerts={3} />
      
      <main className="container px-4 py-6 space-y-6">
        {/* Welcome Banner */}
        <WelcomeBanner userName={userName} />

        {/* Portfolio Summary */}
        <PortfolioSummary metrics={mockMetrics} />

        {/* Main 3-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - AI Copilot */}
          <div className="lg:col-span-1 space-y-6">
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
              <TradeEntry />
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
