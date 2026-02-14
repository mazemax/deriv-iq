import { startOfHour, subHours, format } from 'date-fns'

export interface InstrumentBrief {
  id: string
  ticker: string
  name: string
  price: number
  change: number
  changePercent: number
  volatility: number // 0-100
  volatilityStatus: 'low' | 'medium' | 'high'
  lastUpdated: Date
  sentiment: {
    score: number // -100 to 100
    label: 'Bearish' | 'Neutral' | 'Bullish'
    summary: string
    newsSource?: string
  }
  history: { value: number; time: string }[]
  technicals: {
    rsi: number
    bbWidth: number
    sma20Above50: boolean
    pattern?: string
  }
  nextUpdate: Date
}

const TICKERS = [
  { ticker: 'VTS', name: 'Vanguard Total Stock' },
  { ticker: 'AAPL', name: 'Apple Inc.' },
  { ticker: 'TSLA', name: 'Tesla, Inc.' },
  { ticker: 'BTC', name: 'Bitcoin USD' },
  { ticker: 'NVDA', name: 'Nvidia Corp.' },
  { ticker: 'AMD', name: 'Advanced Micro Devices' },
  { ticker: 'EURUSD', name: 'Euro / US Dollar' },
  { ticker: 'XAUUSD', name: 'Gold Spot / US Dollar' },
]

const PATTERNS = [
  'Bullish Engulfing',
  'Bearish Divergence',
  'Double Bottom',
  'Head and Shoulders',
  'Cup and Handle',
  undefined,
  undefined,
  undefined,
]

const SUMMARIES = [
  '{ticker} is showing strong momentum after breaking key resistance.',
  'Consolidation phase for {ticker} with decreasing volume.',
  'High volatility detected in {ticker} following earnings rumors.',
  '{ticker} bounced off the 200-day moving average.',
  'Institutional selling pressure observed in {ticker} early session.',
  '{ticker} remains in a steady uptrend supported by strong fundamentals.',
  'Oversold conditions suggesting a potential reversal for {ticker}.',
]

function generateRandomHistory(startPrice: number, points: number = 20): { value: number; time: string }[] {
  let currentPrice = startPrice
  const history = []
  const now = new Date()

  for (let i = points; i > 0; i--) {
    const change = (Math.random() - 0.5) * (startPrice * 0.02)
    currentPrice += change
    history.push({
      value: Number(currentPrice.toFixed(2)),
      time: format(subHours(now, i), 'HH:mm'),
    })
  }
  return history
}

export async function getBriefs(): Promise<InstrumentBrief[]> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 800))

  return TICKERS.map((t) => {
    const price = Math.random() * 1000 + 50
    const changePercent = (Math.random() - 0.5) * 5
    const change = price * (changePercent / 100)
    const volatility = Math.floor(Math.random() * 100)

    let volStatus: 'low' | 'medium' | 'high' = 'medium'
    if (volatility < 30) volStatus = 'low'
    if (volatility > 70) volStatus = 'high'

    const rsi = Math.floor(Math.random() * 100)
    const sentimentScore = (Math.random() * 200) - 100 // -100 to 100

    let sentimentLabel: 'Bearish' | 'Neutral' | 'Bullish' = 'Neutral'
    if (sentimentScore > 30) sentimentLabel = 'Bullish'
    if (sentimentScore < -30) sentimentLabel = 'Bearish'

    const summaryTemplate = SUMMARIES[Math.floor(Math.random() * SUMMARIES.length)]
    const summary = summaryTemplate.replace('{ticker}', t.ticker)

    return {
      id: t.ticker,
      ticker: t.ticker,
      name: t.name,
      price: Number(price.toFixed(2)),
      change: Number(change.toFixed(2)),
      changePercent: Number(changePercent.toFixed(2)),
      volatility,
      volatilityStatus: volStatus,
      lastUpdated: new Date(),
      nextUpdate: new Date(Date.now() + 5 * 60 * 1000),
      sentiment: {
        score: Math.floor(sentimentScore),
        label: sentimentLabel,
        summary,
        newsSource: Math.random() > 0.7 ? 'Bloomberg' : Math.random() > 0.5 ? 'Reuters' : undefined,
      },
      history: generateRandomHistory(price),
      technicals: {
        rsi,
        bbWidth: Number((Math.random() * 0.5).toFixed(3)),
        sma20Above50: Math.random() > 0.5,
        pattern: PATTERNS[Math.floor(Math.random() * PATTERNS.length)],
      },
    }
  })
}

export async function searchBrief(ticker: string): Promise<InstrumentBrief> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 600))

  const upperTicker = ticker.toUpperCase()

  // Random generation for new ticker
  const price = Math.random() * 2000 + 10
  const changePercent = (Math.random() - 0.5) * 8
  const change = price * (changePercent / 100)
  const volatility = Math.floor(Math.random() * 100)

  let volStatus: 'low' | 'medium' | 'high' = 'medium'
  if (volatility < 30) volStatus = 'low'
  if (volatility > 70) volStatus = 'high'

  const sentimentScore = (Math.random() * 200) - 100
  let sentimentLabel: 'Bearish' | 'Neutral' | 'Bullish' = 'Neutral'
  if (sentimentScore > 30) sentimentLabel = 'Bullish'
  if (sentimentScore < -30) sentimentLabel = 'Bearish'

  const summary = `New coverage initiated for ${upperTicker} with a ${sentimentLabel.toLowerCase()} outlook.`

  return {
    id: upperTicker,
    ticker: upperTicker,
    name: `${upperTicker} Protocol/Inc.`, // Generic naming
    price: Number(price.toFixed(2)),
    change: Number(change.toFixed(2)),
    changePercent: Number(changePercent.toFixed(2)),
    volatility,
    volatilityStatus: volStatus,
    lastUpdated: new Date(),
    nextUpdate: new Date(Date.now() + 5 * 60 * 1000),
    sentiment: {
      score: Math.floor(sentimentScore),
      label: sentimentLabel,
      summary,
      newsSource: 'MarketWatch',
    },
    history: generateRandomHistory(price),
    technicals: {
      rsi: Math.floor(Math.random() * 100),
      bbWidth: Number((Math.random() * 0.5).toFixed(3)),
      sma20Above50: Math.random() > 0.5,
      pattern: undefined,
    },
  }
}
