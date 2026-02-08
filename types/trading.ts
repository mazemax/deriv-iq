export interface MarketData {
  symbol: string
  price: number
  change: number
  changePercent: number
  volume: number
  high: number
  low: number
  open: number
}

export interface Trade {
  id: string
  symbol: string
  type: 'CALL' | 'PUT'
  action: 'BUY' | 'SELL'
  strikePrice: number
  premium: number
  expirationDate: string
  quantity: number
  status: 'OPEN' | 'CLOSED' | 'EXPIRED'
  entryPrice: number
  exitPrice?: number
  profitLoss?: number
  createdAt: string
  stopLoss?: number
  takeProfit?: number
  riskPercent?: number
  strategyTag?: string
  emotionTag?: string
  journalNote?: string
}

export interface PortfolioMetrics {
  totalValue: number
  cashBalance: number
  todayChange: number
  todayChangePercent: number
  totalReturn: number
  totalReturnPercent: number
  openPositions: number
}

export interface NewsItem {
  id: string
  title: string
  summary: string
  source: string
  url: string
  publishedAt: string
  sentiment: 'positive' | 'negative' | 'neutral'
  relatedSymbols: string[]
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface AIInsight {
  type: 'opportunity' | 'risk' | 'sentiment' | 'technical'
  title: string
  description: string
  confidence: number
  symbols: string[]
  timestamp: string
}

export interface Alert {
  id: string
  type: 'price' | 'volume' | 'news' | 'risk'
  severity: 'low' | 'medium' | 'high'
  title: string
  message: string
  symbol?: string
  timestamp: string
  read: boolean
}

export interface RiskSettings {
  defaultRiskPercent: number
  maxRiskPerTrade: number
  maxDailyLoss: number
  maxOpenRisk: number
  consecutiveLossLimit: number
}

export interface JournalEntry {
  id: string
  tradeId: string
  strategyTag: 'Breakout' | 'Pullback' | 'Scalp' | 'Swing' | 'Earnings Play' | 'Other'
  emotionTag: 'Calm' | 'FOMO' | 'Revenge' | 'Boredom' | 'Confident' | 'Anxious'
  note?: string
  timestamp: string
  outcome: 'win' | 'loss' | 'breakeven'
  profitLoss: number
}

export interface DailyRiskBudget {
  usedPercent: number
  limitPercent: number
  tradesCount: number
  lossesCount: number
  consecutiveLosses: number
}
