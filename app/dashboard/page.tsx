'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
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
import { ChatTeaser } from '@/components/dashboard/chat-teaser'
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
  Sparkles,
  X,
} from 'lucide-react'

import { Suspense } from 'react'

type TabId = 'chat' | 'market' | 'trade' | 'positions' | 'news' | 'insights'

const TABS: { id: TabId; label: string; shortLabel: string; icon: typeof MessageSquare }[] = [
  { id: 'chat', label: 'Chat', shortLabel: 'Chat', icon: MessageSquare },
  { id: 'market', label: 'Market Data', shortLabel: 'Markets', icon: BarChart3 },
  { id: 'trade', label: 'Trade Entry', shortLabel: 'Trade', icon: TrendingUpIcon },
  { id: 'positions', label: 'Positions', shortLabel: 'Positions', icon: FileText },
  { id: 'news', label: 'News', shortLabel: 'News', icon: Newspaper },
  { id: 'insights', label: 'Insights', shortLabel: 'Insights', icon: Brain },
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
  const [showWelcome, setShowWelcome] = useState(false)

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

  // Show welcome overlay for first-time visitors
  useEffect(() => {
    if (user) {
      const hasSeenWelcome = localStorage.getItem('deriviq-welcome-seen')
      if (!hasSeenWelcome) {
        const timer = setTimeout(() => setShowWelcome(true), 1500)
        return () => clearTimeout(timer)
      }
    }
  }, [user])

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

  const handleDismissWelcome = useCallback(() => {
    setShowWelcome(false)
    localStorage.setItem('deriviq-welcome-seen', 'true')
  }, [])

  const handleWelcomeStartChat = useCallback(() => {
    handleDismissWelcome()
    handleTabChange('chat')
  }, [handleDismissWelcome, handleTabChange])

  if (!user) {
    return <DashboardLoading message="Preparing your dashboard..." />
  }

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-background">
      {/* Particle + Spline 3D background */}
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
          {/* Tab bar with animated active indicator */}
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
              className="flex flex-1 items-center gap-0.5 overflow-x-auto px-1 sm:px-2 scrollbar-hide"
              role="tablist"
              aria-label="Dashboard sections"
            >
              {TABS.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                const isChat = tab.id === 'chat'
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`panel-${tab.id}`}
                    onClick={() => handleTabChange(tab.id)}
                    className={cn(
                      'relative flex items-center gap-1 sm:gap-1.5 whitespace-nowrap px-2 sm:px-3 py-2.5 text-xs font-medium transition-all duration-200',
                      isActive
                        ? 'text-primary'
                        : 'text-muted-foreground hover:text-foreground',
                      isChat && !isActive && 'text-primary/70'
                    )}
                  >
                    <Icon className={cn("h-3.5 w-3.5", isChat && !isActive && "animate-pulse-glow")} />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.shortLabel}</span>
                    {/* Chat badge nudge */}
                    {isChat && !isActive && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex h-1.5 w-1.5 rounded-full bg-primary"
                      />
                    )}
                    {/* Active indicator bar */}
                    {isActive && (
                      <motion.div
                        layoutId="activeTabIndicator"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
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
              className={cn('h-full p-3 sm:p-4', activeTab !== 'trade' && 'hidden')}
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
              className={cn('h-full p-3 sm:p-4 overflow-y-auto', activeTab !== 'positions' && 'hidden')}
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
              className={cn('h-full p-3 sm:p-4 overflow-y-auto', activeTab !== 'insights' && 'hidden')}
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

      {/* Chat teaser nudge - appears after a delay */}
      <ChatTeaser
        onStartChat={() => handleTabChange('chat')}
        activeTab={activeTab}
      />

      {/* Mobile floating action button - enhanced with pulse and label */}
      <div className="fixed bottom-4 right-4 z-50 md:hidden">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5, type: "spring", stiffness: 300 }}
        >
          {/* Ripple effect */}
          {activeTab !== 'chat' && (
            <motion.div
              className="absolute inset-0 rounded-full bg-primary/30"
              animate={{ scale: [1, 1.8], opacity: [0.5, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
            />
          )}
          <button
            onClick={() => handleTabChange('chat')}
            className={cn(
              "relative flex items-center gap-2 rounded-full shadow-lg transition-all",
              activeTab === 'chat'
                ? "h-12 w-12 bg-primary/80 text-primary-foreground justify-center"
                : "h-12 pl-4 pr-5 bg-primary text-primary-foreground shadow-primary/30 hover:shadow-xl hover:shadow-primary/40"
            )}
            aria-label="Quick Ask AI"
          >
            <Sparkles className="h-5 w-5 shrink-0" />
            {activeTab !== 'chat' && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                className="text-xs font-semibold whitespace-nowrap"
              >
                Ask AI
              </motion.span>
            )}
          </button>
        </motion.div>
      </div>

      {/* Welcome overlay for first-time visitors */}
      <AnimatePresence>
        {showWelcome && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
            onClick={handleDismissWelcome}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-2xl border border-primary/20 bg-card shadow-2xl shadow-primary/10"
            >
              {/* Gradient header */}
              <div className="relative overflow-hidden bg-gradient-to-br from-primary/15 via-secondary/10 to-accent/10 px-6 py-8 text-center">
                <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
                  <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-primary/10 blur-2xl" />
                  <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-secondary/10 blur-2xl" />
                </div>

                <motion.div
                  className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/20 mb-4"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <Sparkles className="h-8 w-8 text-primary" />
                  <span className="absolute -top-1 -right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-success" />
                  </span>
                </motion.div>

                <h2 className="relative text-xl font-bold text-foreground mb-2">
                  Welcome to DerivIQ, {userName}!
                </h2>
                <p className="relative text-sm text-muted-foreground">
                  Your AI-powered trading copilot is ready to help you make smarter decisions.
                </p>
              </div>

              {/* Features */}
              <div className="px-6 py-5 space-y-3">
                {[
                  { icon: MessageSquare, title: 'Ask anything about markets', desc: 'Get instant AI analysis on any stock, option, or strategy' },
                  { icon: Brain, title: 'Behavioral insights', desc: 'Understand your trading psychology and improve your edge' },
                  { icon: BarChart3, title: 'Live market data', desc: 'Real-time quotes, charts, and news at your fingertips' },
                ].map((feature, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className="flex items-start gap-3"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <feature.icon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{feature.title}</p>
                      <p className="text-xs text-muted-foreground">{feature.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* CTA */}
              <div className="px-6 pb-6 flex gap-3">
                <button
                  onClick={handleDismissWelcome}
                  className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                >
                  Explore first
                </button>
                <motion.button
                  onClick={handleWelcomeStartChat}
                  className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <MessageSquare className="h-4 w-4" />
                  Start chatting
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
