'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useReducedMotion } from 'framer-motion'
import { DashboardHeader } from '@/components/dashboard/dashboard-header'
import { WatchlistPanel } from '@/components/dashboard/watchlist-panel'
import { ContextPanel } from '@/components/dashboard/context-panel'
import { AICopilot } from '@/components/dashboard/ai-copilot'
import { MarketDataPanel } from '@/components/dashboard/market-data'
import { TradeEntry } from '@/components/dashboard/trade-entry'
import { NewsFeed } from '@/components/dashboard/news-feed'
import { BehavioralInsights } from '@/components/dashboard/behavioral-insights'
import { PositionsList } from '@/components/dashboard/positions-list'
import { DashboardLoading } from '@/components/dashboard/dashboard-loading'
import { DashboardParticles } from '@/components/dashboard/dashboard-particles'
import { PortfolioMetrics } from '@/types/trading'
import type { User } from '@supabase/supabase-js'
import { cn } from '@/lib/utils'
import {
  MessageSquare,
  BarChart3,
  TrendingUp as TrendingUpIcon,
  FileText,
  Newspaper,
  Brain,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react'

import { Suspense } from 'react'

type TabId = 'chat' | 'market' | 'trade' | 'positions' | 'news' | 'insights'

const TABS: { id: TabId; label: string; icon: typeof MessageSquare }[] = [
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'market', label: 'Market Data', icon: BarChart3 },
  { id: 'trade', label: 'Trade Entry', icon: TrendingUpIcon },
  { id: 'positions', label: 'Positions', icon: FileText },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'insights', label: 'Insights', icon: Brain },
]

function DashboardContent() {
  const supabase = createClient()
  const prefersReducedMotion = useReducedMotion()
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
  const [chatInitialPrompt, setChatInitialPrompt] = useState<string | null>(null)
  
  // Three-panel layout state
  const [activeTab, setActiveTab] = useState<TabId>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dashboard-active-tab')
      return (saved as TabId) || 'chat'
    }
    return 'chat'
  })
  const [activeSymbol, setActiveSymbol] = useState('SPY')
  const [leftPanelOpen, setLeftPanelOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dashboard-left-panel-open')
      return saved === null ? true : saved === 'true'
    }
    return true
  })
  const [rightPanelOpen, setRightPanelOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dashboard-right-panel-open')
      return saved === null ? true : saved === 'true'
    }
    return true
  })

  const searchParams = useSearchParams()
  const symbolParam = searchParams.get('symbol')

  useEffect(() => {
    if (symbolParam) {
      setActiveSymbol(symbolParam)
    }
  }, [symbolParam])

  useEffect(() => {
    loadUser()
  }, [])

  const loadUser = async () => {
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

  const handleAskAbout = useCallback((symbol: string, prompt?: string) => {
    setActiveSymbol(symbol)
    setActiveTab('chat')
    localStorage.setItem('dashboard-active-tab', 'chat')
    if (prompt) {
      setChatInitialPrompt(prompt)
    }
  }, [])

  const handleSymbolSelect = useCallback((symbol: string) => {
    setActiveSymbol(symbol)
    setActiveTab('market')
    localStorage.setItem('dashboard-active-tab', 'market')
  }, [])

  const handleTabChange = useCallback((tabId: TabId) => {
    setActiveTab(tabId)
    localStorage.setItem('dashboard-active-tab', tabId)
  }, [])

  const handleLeftPanelToggle = useCallback(() => {
    setLeftPanelOpen(prev => {
      const newValue = !prev
      localStorage.setItem('dashboard-left-panel-open', String(newValue))
      return newValue
    })
  }, [])

  const handleRightPanelToggle = useCallback(() => {
    setRightPanelOpen(prev => {
      const newValue = !prev
      localStorage.setItem('dashboard-right-panel-open', String(newValue))
      return newValue
    })
  }, [])

  if (!user) {
    return <DashboardLoading message="Preparing your dashboard..." />
  }

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-background">
      {/* Particle background */}
      {!prefersReducedMotion && <DashboardParticles />}

      {/* Header */}
      <DashboardHeader userName={userName} unreadAlerts={unreadAlertsCount} />

      {/* Main content - Three panel layout */}
      <div className="relative z-10 flex flex-1 overflow-hidden">
        {/* Left Panel - Watchlist */}
        <aside
          className={cn(
            'hidden border-r border-border bg-card/60 backdrop-blur-sm transition-all duration-300 md:block',
            leftPanelOpen ? 'w-56 lg:w-64' : 'w-0 overflow-hidden'
          )}
          aria-label="Instrument watchlist"
        >
          {leftPanelOpen && (
            <WatchlistPanel
              activeSymbol={activeSymbol}
              onSelect={handleSymbolSelect}
            />
          )}
        </aside>

        {/* Center Content */}
        <main className="flex flex-1 flex-col overflow-hidden">
          {/* Tab bar */}
          <div className="flex items-center border-b border-border bg-card/40 backdrop-blur-sm">
            <button
              onClick={handleLeftPanelToggle}
              className="hidden md:flex h-10 w-10 items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              aria-label={leftPanelOpen ? 'Close left panel' : 'Open left panel'}
            >
              {leftPanelOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeftOpen className="h-4 w-4" />
              )}
            </button>

            <nav
              className="flex flex-1 items-center gap-0.5 overflow-x-auto px-2"
              role="tablist"
              aria-label="Dashboard sections"
            >
              {TABS.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    aria-controls={`panel-${tab.id}`}
                    onClick={() => handleTabChange(tab.id)}
                    className={cn(
                      'flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-medium transition-all duration-200',
                      activeTab === tab.id
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:border-primary/20 hover:text-foreground'
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                )
              })}
            </nav>

            <button
              onClick={handleRightPanelToggle}
              className="hidden lg:flex h-10 w-10 items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              aria-label={rightPanelOpen ? 'Close right panel' : 'Open right panel'}
            >
              {rightPanelOpen ? (
                <PanelRightClose className="h-4 w-4" />
              ) : (
                <PanelRightOpen className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-hidden">
            <div
              id="panel-chat"
              role="tabpanel"
              aria-labelledby="tab-chat"
              className={cn('h-full', activeTab !== 'chat' && 'hidden')}
            >
              <AICopilot 
                initialPrompt={chatInitialPrompt}
                onPromptUsed={() => setChatInitialPrompt(null)}
              />
            </div>
            <div
              id="panel-market"
              role="tabpanel"
              aria-labelledby="tab-market"
              className={cn('h-full', activeTab !== 'market' && 'hidden')}
            >
              <MarketDataPanel />
            </div>
            <div
              id="panel-trade"
              role="tabpanel"
              aria-labelledby="tab-trade"
              className={cn('h-full p-4', activeTab !== 'trade' && 'hidden')}
            >
              <div className="h-full max-w-4xl mx-auto">
                <TradeEntry
                  accountBalance={portfolioData?.account?.balance}
                  initialSymbol={activeSymbol}
                />
              </div>
            </div>
            <div
              id="panel-positions"
              role="tabpanel"
              aria-labelledby="tab-positions"
              className={cn('h-full p-4 overflow-y-auto', activeTab !== 'positions' && 'hidden')}
            >
              <div className="max-w-6xl mx-auto">
                <PositionsList />
              </div>
            </div>
            <div
              id="panel-news"
              role="tabpanel"
              aria-labelledby="tab-news"
              className={cn('h-full', activeTab !== 'news' && 'hidden')}
            >
              <NewsFeed />
            </div>
            <div
              id="panel-insights"
              role="tabpanel"
              aria-labelledby="tab-insights"
              className={cn('h-full p-4 overflow-y-auto', activeTab !== 'insights' && 'hidden')}
            >
              <div className="max-w-4xl mx-auto">
                <BehavioralInsights />
              </div>
            </div>
          </div>
        </main>

        {/* Right Panel - Context */}
        <aside
          className={cn(
            'hidden border-l border-border bg-card/60 backdrop-blur-sm transition-all duration-300 lg:block',
            rightPanelOpen ? 'w-72 xl:w-80' : 'w-0 overflow-hidden'
          )}
          aria-label="Context panel"
        >
          {rightPanelOpen && (
            <ContextPanel
              activeSymbol={activeSymbol}
              onAskAbout={handleAskAbout}
              metrics={metrics}
            />
          )}
        </aside>
      </div>

      {/* Mobile floating action button */}
      <div className="fixed bottom-4 right-4 z-50 md:hidden">
        <button
          onClick={() => handleTabChange('chat')}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition-transform hover:scale-105 active:scale-95"
          aria-label="Quick Ask AI"
        >
          <MessageSquare className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading message="Loading Dashboard..." />}>
      <DashboardContent />
    </Suspense>
  )
}
