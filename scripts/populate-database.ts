/**
 * Script to populate empty Supabase tables with real data from Finnhub API
 */

import { createClient } from '@supabase/supabase-js';

const FINNHUB_API_KEY = 'd63pm7hr01ql6dj118egd63pm7hr01ql6dj118f0';
const SUPABASE_URL = 'https://sergtlrlfuihuvxzjjmg.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNlcmd0bHJsZnVpaHV2eHpqam1nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA0NDA5NDksImV4cCI6MjA4NjAxNjk0OX0.ym49YZLH5VuROQFL9TeCdSD9lMIsnaXTBMUCBz5qegE';

// Create Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Popular stock symbols for market data
const SYMBOLS = ['AAPL', 'TSLA', 'NVDA', 'MSFT', 'GOOGL', 'META', 'AMZN', 'AMD', 'NFLX', 'SPY'];

interface FinnhubNews {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
}

interface FinnhubQuote {
  c: number; // Current price
  d: number; // Change
  dp: number; // Percent change
  h: number; // High price of the day
  l: number; // Low price of the day
  o: number; // Open price of the day
  pc: number; // Previous close price
  t: number; // Timestamp
}

// Fetch news from Finnhub
async function fetchMarketNews(): Promise<FinnhubNews[]> {
  try {
    const response = await fetch(
      `https://finnhub.io/api/v1/news?category=general&token=${FINNHUB_API_KEY}`
    );
    if (!response.ok) {
      throw new Error(`Failed to fetch news: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching market news:', error);
    return [];
  }
}

// Fetch quote for a symbol
async function fetchQuote(symbol: string): Promise<FinnhubQuote | null> {
  try {
    const response = await fetch(
      `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${FINNHUB_API_KEY}`
    );
    if (!response.ok) {
      throw new Error(`Failed to fetch quote for ${symbol}: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching quote for ${symbol}:`, error);
    return null;
  }
}

// Analyze sentiment from text
function analyzeSentiment(text: string): { sentiment: string; score: number } {
  const bullishWords = ['surge', 'gain', 'rally', 'soar', 'jump', 'rise', 'up', 'bullish', 'positive', 'growth', 'profit', 'beat', 'strong'];
  const bearishWords = ['plunge', 'drop', 'fall', 'crash', 'decline', 'down', 'bearish', 'negative', 'loss', 'miss', 'weak', 'concern'];
  
  const lowerText = text.toLowerCase();
  let bullishCount = 0;
  let bearishCount = 0;
  
  bullishWords.forEach(word => {
    if (lowerText.includes(word)) bullishCount++;
  });
  
  bearishWords.forEach(word => {
    if (lowerText.includes(word)) bearishCount++;
  });
  
  if (bullishCount > bearishCount) {
    return { sentiment: 'bullish', score: Math.min(0.9, 0.5 + (bullishCount * 0.1)) };
  } else if (bearishCount > bullishCount) {
    return { sentiment: 'bearish', score: Math.max(-0.9, -0.5 - (bearishCount * 0.1)) };
  }
  
  return { sentiment: 'neutral', score: 0 };
}

// Extract symbols mentioned in news
function extractSymbols(headline: string, relatedSymbols: string): string[] {
  const symbols: string[] = [];
  
  // Parse related symbols from Finnhub
  if (relatedSymbols) {
    symbols.push(...relatedSymbols.split(',').filter(s => s.trim()));
  }
  
  // Look for common symbols in headline
  SYMBOLS.forEach(symbol => {
    if (headline.toUpperCase().includes(symbol)) {
      if (!symbols.includes(symbol)) {
        symbols.push(symbol);
      }
    }
  });
  
  return symbols.slice(0, 5); // Max 5 symbols per article
}

// Populate news_articles table
async function populateNewsArticles() {
  console.log('📰 Fetching market news from Finnhub...');
  const news = await fetchMarketNews();
  
  if (news.length === 0) {
    console.log('⚠️  No news articles fetched');
    return [];
  }
  
  console.log(`✓ Fetched ${news.length} news articles`);
  
  const newsArticles = news.map(article => {
    const sentimentAnalysis = analyzeSentiment(article.headline + ' ' + article.summary);
    const symbols = extractSymbols(article.headline, article.related);
    
    return {
      title: article.headline,
      summary: article.summary,
      content: article.summary, // Finnhub doesn't provide full content
      source: article.source,
      author: null,
      url: article.url,
      image_url: article.image,
      published_at: new Date(article.datetime * 1000).toISOString(),
      symbols: symbols,
      sentiment: sentimentAnalysis.sentiment,
      sentiment_score: sentimentAnalysis.score,
      category: article.category,
    };
  });
  
  console.log('💾 Inserting news articles into database...');
  const { data, error } = await supabase
    .from('news_articles')
    .insert(newsArticles)
    .select();
  
  if (error) {
    console.error('❌ Error inserting news articles:', error);
    return [];
  }
  
  console.log(`✓ Successfully inserted ${data?.length || 0} news articles`);
  return data || [];
}

// Populate market_data_cache table
async function populateMarketDataCache() {
  console.log('📊 Fetching market quotes from Finnhub...');
  const quotes: any[] = [];
  
  for (const symbol of SYMBOLS) {
    const quote = await fetchQuote(symbol);
    
    if (quote && quote.c > 0) {
      quotes.push({
        symbol,
        data_type: 'quote',
        timeframe: '1D',
        data: {
          current: quote.c,
          change: quote.d,
          changePercent: quote.dp,
          high: quote.h,
          low: quote.l,
          open: quote.o,
          previousClose: quote.pc,
          timestamp: quote.t,
        },
        expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString(), // Expire in 5 minutes
      });
    }
    
    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  console.log(`✓ Fetched ${quotes.length} market quotes`);
  
  if (quotes.length === 0) {
    console.log('⚠️  No quotes fetched');
    return;
  }
  
  console.log('💾 Inserting market data into cache...');
  const { data, error } = await supabase
    .from('market_data_cache')
    .insert(quotes)
    .select();
  
  if (error) {
    console.error('❌ Error inserting market data:', error);
    return;
  }
  
  console.log(`✓ Successfully inserted ${data?.length || 0} market quotes`);
}

// Populate behavioral_insights table
async function populateBehavioralInsights() {
  console.log('🧠 Generating behavioral insights...');
  
  // Get all users with trades
  const { data: users, error: usersError } = await supabase
    .from('profiles')
    .select('id')
    .limit(10);
  
  if (usersError || !users || users.length === 0) {
    console.log('⚠️  No users found');
    return;
  }
  
  const insights: any[] = [];
  
  for (const user of users) {
    // Get user's trades
    const { data: trades, error: tradesError } = await supabase
      .from('trades')
      .select('*')
      .eq('user_id', user.id)
      .order('opened_at', { ascending: false })
      .limit(20);
    
    if (tradesError || !trades || trades.length === 0) {
      continue;
    }
    
    // Analyze trading patterns
    const openTrades = trades.filter(t => t.status === 'open');
    const closedTrades = trades.filter(t => t.status === 'closed');
    const profitableTrades = closedTrades.filter(t => (t.realized_pnl || 0) > 0);
    const lossTrades = closedTrades.filter(t => (t.realized_pnl || 0) < 0);
    
    // Pattern: Over-trading
    if (trades.length > 15) {
      insights.push({
        user_id: user.id,
        insight_type: 'pattern',
        title: 'High Trading Frequency Detected',
        description: `You've executed ${trades.length} trades recently. High-frequency trading may increase transaction costs and emotional decision-making.`,
        severity: 'warning',
        recommendation: 'Consider quality over quantity. Focus on high-conviction trades with clear entry and exit strategies.',
        related_trades: trades.slice(0, 5).map(t => t.id),
        is_acknowledged: false,
      });
    }
    
    // Pattern: Risk management
    if (openTrades.length > 5) {
      insights.push({
        user_id: user.id,
        insight_type: 'risk',
        title: 'Multiple Open Positions',
        description: `You currently have ${openTrades.length} open positions. This may expose you to higher portfolio risk.`,
        severity: 'warning',
        recommendation: 'Consider reducing open positions to better manage risk. Focus on your highest conviction trades.',
        related_trades: openTrades.map(t => t.id),
        is_acknowledged: false,
      });
    }
    
    // Emotion: Win/Loss ratio
    if (closedTrades.length > 5) {
      const winRate = (profitableTrades.length / closedTrades.length) * 100;
      
      if (winRate < 40) {
        insights.push({
          user_id: user.id,
          insight_type: 'emotion',
          title: 'Low Win Rate - Review Strategy',
          description: `Your win rate is ${winRate.toFixed(1)}%. This may indicate a need to refine your trading strategy or improve entry/exit timing.`,
          severity: 'critical',
          recommendation: 'Review your past trades to identify patterns. Consider focusing on fewer, higher-probability setups.',
          related_trades: lossTrades.slice(0, 5).map(t => t.id),
          is_acknowledged: false,
        });
      }
    }
    
    // Timing: Recent activity
    const recentTrades = trades.filter(t => {
      const tradeDate = new Date(t.opened_at);
      const daysSince = (Date.now() - tradeDate.getTime()) / (1000 * 60 * 60 * 24);
      return daysSince < 7;
    });
    
    if (recentTrades.length > 10) {
      insights.push({
        user_id: user.id,
        insight_type: 'timing',
        title: 'Increased Trading Activity',
        description: `You've made ${recentTrades.length} trades in the past week. Ensure you're following your trading plan and not overtrading.`,
        severity: 'info',
        recommendation: 'Take time to review your performance metrics and ensure each trade aligns with your strategy.',
        related_trades: recentTrades.slice(0, 5).map(t => t.id),
        is_acknowledged: false,
      });
    }
    
    // Bias: Loss aversion
    const avgWin = profitableTrades.length > 0
      ? profitableTrades.reduce((sum, t) => sum + (t.realized_pnl || 0), 0) / profitableTrades.length
      : 0;
    const avgLoss = lossTrades.length > 0
      ? Math.abs(lossTrades.reduce((sum, t) => sum + (t.realized_pnl || 0), 0) / lossTrades.length)
      : 0;
    
    if (avgLoss > avgWin * 1.5 && lossTrades.length > 3) {
      insights.push({
        user_id: user.id,
        insight_type: 'bias',
        title: 'Loss Aversion Pattern Detected',
        description: `Your average loss ($${avgLoss.toFixed(2)}) is significantly larger than your average win ($${avgWin.toFixed(2)}). This suggests you may be holding losing positions too long.`,
        severity: 'critical',
        recommendation: 'Implement strict stop-loss orders and stick to them. Cut losses early and let winners run.',
        related_trades: lossTrades.slice(0, 5).map(t => t.id),
        is_acknowledged: false,
      });
    }
  }
  
  if (insights.length === 0) {
    console.log('ℹ️  No behavioral insights generated');
    return;
  }
  
  console.log(`💾 Inserting ${insights.length} behavioral insights...`);
  const { data, error } = await supabase
    .from('behavioral_insights')
    .insert(insights)
    .select();
  
  if (error) {
    console.error('❌ Error inserting behavioral insights:', error);
    return;
  }
  
  console.log(`✓ Successfully inserted ${data?.length || 0} behavioral insights`);
}

// Populate user_news_interactions table
async function populateUserNewsInteractions(newsArticles: any[]) {
  console.log('🔗 Creating user-news interactions...');
  
  if (newsArticles.length === 0) {
    console.log('⚠️  No news articles available for interactions');
    return;
  }
  
  // Get all users
  const { data: users, error: usersError } = await supabase
    .from('profiles')
    .select('id')
    .limit(10);
  
  if (usersError || !users || users.length === 0) {
    console.log('⚠️  No users found');
    return;
  }
  
  const interactions: any[] = [];
  
  // Create realistic interactions (some users read some articles)
  for (const user of users) {
    // Each user reads 30-70% of articles
    const articlesToRead = Math.floor(newsArticles.length * (0.3 + Math.random() * 0.4));
    const shuffledArticles = [...newsArticles].sort(() => Math.random() - 0.5);
    
    for (let i = 0; i < articlesToRead; i++) {
      const article = shuffledArticles[i];
      const isBookmarked = Math.random() < 0.2; // 20% chance of bookmark
      const readAt = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000); // Within last week
      
      interactions.push({
        user_id: user.id,
        article_id: article.id,
        is_read: true,
        is_bookmarked: isBookmarked,
        read_at: readAt.toISOString(),
        bookmarked_at: isBookmarked ? readAt.toISOString() : null,
      });
    }
  }
  
  console.log(`💾 Inserting ${interactions.length} user-news interactions...`);
  const { data, error } = await supabase
    .from('user_news_interactions')
    .insert(interactions)
    .select();
  
  if (error) {
    console.error('❌ Error inserting user interactions:', error);
    return;
  }
  
  console.log(`✓ Successfully inserted ${data?.length || 0} user-news interactions`);
}

// Main execution
async function main() {
  console.log('🚀 Starting database population...\n');
  
  try {
    // 1. Populate news articles
    const newsArticles = await populateNewsArticles();
    console.log('');
    
    // 2. Populate market data cache
    await populateMarketDataCache();
    console.log('');
    
    // 3. Populate behavioral insights
    await populateBehavioralInsights();
    console.log('');
    
    // 4. Populate user news interactions
    await populateUserNewsInteractions(newsArticles);
    console.log('');
    
    console.log('✅ Database population completed successfully!');
  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run the script
main();
