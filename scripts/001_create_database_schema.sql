-- DerivIQ Database Schema
-- Core tables for user profiles, trading data, and AI interactions

-- ============================================
-- USER PROFILES TABLE
-- ============================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  first_name text,
  last_name text,
  display_name text,
  avatar_url text,
  phone text,
  date_of_birth date,
  country text,
  -- KYC fields
  kyc_status text default 'pending' check (kyc_status in ('pending', 'in_review', 'approved', 'rejected')),
  kyc_submitted_at timestamptz,
  kyc_approved_at timestamptz,
  id_document_url text,
  address_proof_url text,
  -- Trading profile
  experience_level text default 'beginner' check (experience_level in ('beginner', 'intermediate', 'advanced', 'expert')),
  risk_tolerance text default 'moderate' check (risk_tolerance in ('low', 'moderate', 'high', 'very_high')),
  trading_style text,
  preferred_assets jsonb default '[]'::jsonb,
  -- Account settings
  notifications_enabled boolean default true,
  email_notifications boolean default true,
  push_notifications boolean default true,
  two_factor_enabled boolean default false,
  -- Timestamps
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================
-- TRADING ACCOUNTS TABLE
-- ============================================
create table if not exists public.trading_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  account_name text not null,
  account_type text not null check (account_type in ('demo', 'live')),
  broker text,
  api_key_encrypted text,
  api_secret_encrypted text,
  balance numeric(15, 2) default 0,
  equity numeric(15, 2) default 0,
  margin_used numeric(15, 2) default 0,
  margin_available numeric(15, 2) default 0,
  currency text default 'USD',
  is_active boolean default true,
  connected_at timestamptz default now(),
  last_synced_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================
-- WATCHLISTS TABLE
-- ============================================
create table if not exists public.watchlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  description text,
  is_default boolean default false,
  symbols jsonb default '[]'::jsonb, -- Array of ticker symbols
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================
-- TRADES TABLE
-- ============================================
create table if not exists public.trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  account_id uuid references public.trading_accounts(id) on delete set null,
  -- Trade details
  symbol text not null,
  trade_type text not null check (trade_type in ('call', 'put', 'stock', 'future')),
  direction text not null check (direction in ('long', 'short')),
  quantity numeric(15, 4) not null,
  entry_price numeric(15, 4) not null,
  exit_price numeric(15, 4),
  stop_loss numeric(15, 4),
  take_profit numeric(15, 4),
  -- Options specific
  strike_price numeric(15, 4),
  expiration_date date,
  contract_type text,
  -- Status and timing
  status text default 'open' check (status in ('open', 'closed', 'cancelled', 'expired')),
  opened_at timestamptz default now(),
  closed_at timestamptz,
  -- Financial metrics
  cost_basis numeric(15, 2),
  current_value numeric(15, 2),
  realized_pnl numeric(15, 2),
  unrealized_pnl numeric(15, 2),
  fees numeric(15, 2) default 0,
  -- AI insights
  ai_confidence_score numeric(3, 2), -- 0.00 to 1.00
  ai_risk_assessment text,
  ai_recommendation jsonb,
  -- Notes
  notes text,
  tags jsonb default '[]'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================
-- PORTFOLIO SNAPSHOTS TABLE
-- ============================================
create table if not exists public.portfolio_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  account_id uuid references public.trading_accounts(id) on delete cascade,
  snapshot_date date not null,
  total_value numeric(15, 2) not null,
  cash_balance numeric(15, 2) not null,
  positions_value numeric(15, 2) not null,
  day_pnl numeric(15, 2),
  total_pnl numeric(15, 2),
  pnl_percentage numeric(8, 4),
  positions_count int default 0,
  created_at timestamptz default now()
);

-- ============================================
-- AI CHAT SESSIONS TABLE
-- ============================================
create table if not exists public.ai_chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text default 'New Conversation',
  context_data jsonb, -- Store relevant market/trade context
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  last_message_at timestamptz default now()
);

-- ============================================
-- AI CHAT MESSAGES TABLE
-- ============================================
create table if not exists public.ai_chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.ai_chat_sessions(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  metadata jsonb, -- Store charts, trade suggestions, etc.
  created_at timestamptz default now()
);

-- ============================================
-- MARKET ALERTS TABLE
-- ============================================
create table if not exists public.market_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  symbol text not null,
  alert_type text not null check (alert_type in ('price', 'volume', 'technical', 'news', 'ai_signal')),
  condition text not null, -- e.g., "price_above", "volume_spike", "bearish_pattern"
  trigger_value numeric(15, 4),
  message text not null,
  is_active boolean default true,
  triggered_at timestamptz,
  created_at timestamptz default now()
);

-- ============================================
-- NEWS FEED TABLE
-- ============================================
create table if not exists public.news_articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text,
  content text,
  source text not null,
  author text,
  url text,
  image_url text,
  published_at timestamptz not null,
  symbols jsonb default '[]'::jsonb, -- Related tickers
  sentiment text check (sentiment in ('bullish', 'bearish', 'neutral')),
  sentiment_score numeric(3, 2), -- -1.00 to 1.00
  category text,
  created_at timestamptz default now()
);

-- ============================================
-- USER NEWS INTERACTIONS TABLE
-- ============================================
create table if not exists public.user_news_interactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  article_id uuid not null references public.news_articles(id) on delete cascade,
  is_read boolean default false,
  is_bookmarked boolean default false,
  read_at timestamptz,
  bookmarked_at timestamptz,
  created_at timestamptz default now(),
  unique(user_id, article_id)
);

-- ============================================
-- BEHAVIORAL COACHING TABLE
-- ============================================
create table if not exists public.behavioral_insights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  insight_type text not null check (insight_type in ('pattern', 'emotion', 'timing', 'risk', 'bias')),
  title text not null,
  description text not null,
  severity text check (severity in ('info', 'warning', 'critical')),
  recommendation text,
  related_trades jsonb, -- Array of trade IDs
  is_acknowledged boolean default false,
  acknowledged_at timestamptz,
  created_at timestamptz default now()
);

-- ============================================
-- MARKET DATA CACHE TABLE (for performance)
-- ============================================
create table if not exists public.market_data_cache (
  id uuid primary key default gen_random_uuid(),
  symbol text not null,
  data_type text not null check (data_type in ('quote', 'chart', 'options_chain', 'fundamentals')),
  timeframe text, -- e.g., "1d", "1h", "5m"
  data jsonb not null,
  created_at timestamptz default now(),
  expires_at timestamptz not null,
  unique(symbol, data_type, timeframe)
);

-- ============================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================
alter table public.profiles enable row level security;
alter table public.trading_accounts enable row level security;
alter table public.watchlists enable row level security;
alter table public.trades enable row level security;
alter table public.portfolio_snapshots enable row level security;
alter table public.ai_chat_sessions enable row level security;
alter table public.ai_chat_messages enable row level security;
alter table public.market_alerts enable row level security;
alter table public.user_news_interactions enable row level security;
alter table public.behavioral_insights enable row level security;

-- News articles and market data cache are public (read-only for all users)
alter table public.news_articles enable row level security;
alter table public.market_data_cache enable row level security;

-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================

-- Profiles
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = id);

-- Trading Accounts
create policy "trading_accounts_select_own" on public.trading_accounts for select using (auth.uid() = user_id);
create policy "trading_accounts_insert_own" on public.trading_accounts for insert with check (auth.uid() = user_id);
create policy "trading_accounts_update_own" on public.trading_accounts for update using (auth.uid() = user_id);
create policy "trading_accounts_delete_own" on public.trading_accounts for delete using (auth.uid() = user_id);

-- Watchlists
create policy "watchlists_select_own" on public.watchlists for select using (auth.uid() = user_id);
create policy "watchlists_insert_own" on public.watchlists for insert with check (auth.uid() = user_id);
create policy "watchlists_update_own" on public.watchlists for update using (auth.uid() = user_id);
create policy "watchlists_delete_own" on public.watchlists for delete using (auth.uid() = user_id);

-- Trades
create policy "trades_select_own" on public.trades for select using (auth.uid() = user_id);
create policy "trades_insert_own" on public.trades for insert with check (auth.uid() = user_id);
create policy "trades_update_own" on public.trades for update using (auth.uid() = user_id);
create policy "trades_delete_own" on public.trades for delete using (auth.uid() = user_id);

-- Portfolio Snapshots
create policy "portfolio_snapshots_select_own" on public.portfolio_snapshots for select using (auth.uid() = user_id);
create policy "portfolio_snapshots_insert_own" on public.portfolio_snapshots for insert with check (auth.uid() = user_id);

-- AI Chat Sessions
create policy "ai_chat_sessions_select_own" on public.ai_chat_sessions for select using (auth.uid() = user_id);
create policy "ai_chat_sessions_insert_own" on public.ai_chat_sessions for insert with check (auth.uid() = user_id);
create policy "ai_chat_sessions_update_own" on public.ai_chat_sessions for update using (auth.uid() = user_id);
create policy "ai_chat_sessions_delete_own" on public.ai_chat_sessions for delete using (auth.uid() = user_id);

-- AI Chat Messages (access via session ownership)
create policy "ai_chat_messages_select_own" on public.ai_chat_messages 
  for select using (
    exists (
      select 1 from public.ai_chat_sessions 
      where ai_chat_sessions.id = ai_chat_messages.session_id 
      and ai_chat_sessions.user_id = auth.uid()
    )
  );
create policy "ai_chat_messages_insert_own" on public.ai_chat_messages 
  for insert with check (
    exists (
      select 1 from public.ai_chat_sessions 
      where ai_chat_sessions.id = ai_chat_messages.session_id 
      and ai_chat_sessions.user_id = auth.uid()
    )
  );

-- Market Alerts
create policy "market_alerts_select_own" on public.market_alerts for select using (auth.uid() = user_id);
create policy "market_alerts_insert_own" on public.market_alerts for insert with check (auth.uid() = user_id);
create policy "market_alerts_update_own" on public.market_alerts for update using (auth.uid() = user_id);
create policy "market_alerts_delete_own" on public.market_alerts for delete using (auth.uid() = user_id);

-- User News Interactions
create policy "user_news_interactions_select_own" on public.user_news_interactions for select using (auth.uid() = user_id);
create policy "user_news_interactions_insert_own" on public.user_news_interactions for insert with check (auth.uid() = user_id);
create policy "user_news_interactions_update_own" on public.user_news_interactions for update using (auth.uid() = user_id);
create policy "user_news_interactions_delete_own" on public.user_news_interactions for delete using (auth.uid() = user_id);

-- Behavioral Insights
create policy "behavioral_insights_select_own" on public.behavioral_insights for select using (auth.uid() = user_id);
create policy "behavioral_insights_insert_own" on public.behavioral_insights for insert with check (auth.uid() = user_id);
create policy "behavioral_insights_update_own" on public.behavioral_insights for update using (auth.uid() = user_id);

-- News Articles (public read)
create policy "news_articles_select_all" on public.news_articles for select using (true);

-- Market Data Cache (public read)
create policy "market_data_cache_select_all" on public.market_data_cache for select using (true);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
create index idx_profiles_email on public.profiles(email);
create index idx_profiles_kyc_status on public.profiles(kyc_status);
create index idx_trading_accounts_user_id on public.trading_accounts(user_id);
create index idx_trading_accounts_is_active on public.trading_accounts(is_active);
create index idx_watchlists_user_id on public.watchlists(user_id);
create index idx_trades_user_id on public.trades(user_id);
create index idx_trades_symbol on public.trades(symbol);
create index idx_trades_status on public.trades(status);
create index idx_trades_opened_at on public.trades(opened_at);
create index idx_portfolio_snapshots_user_id on public.portfolio_snapshots(user_id);
create index idx_portfolio_snapshots_date on public.portfolio_snapshots(snapshot_date);
create index idx_ai_chat_sessions_user_id on public.ai_chat_sessions(user_id);
create index idx_ai_chat_messages_session_id on public.ai_chat_messages(session_id);
create index idx_market_alerts_user_id on public.market_alerts(user_id);
create index idx_market_alerts_symbol on public.market_alerts(symbol);
create index idx_news_articles_published_at on public.news_articles(published_at desc);
create index idx_news_articles_symbols on public.news_articles using gin(symbols);
create index idx_user_news_interactions_user_id on public.user_news_interactions(user_id);
create index idx_behavioral_insights_user_id on public.behavioral_insights(user_id);
create index idx_market_data_cache_symbol on public.market_data_cache(symbol, data_type, timeframe);
create index idx_market_data_cache_expires_at on public.market_data_cache(expires_at);

-- ============================================
-- FUNCTIONS AND TRIGGERS
-- ============================================

-- Update updated_at timestamp automatically
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Apply updated_at trigger to relevant tables
create trigger set_updated_at before update on public.profiles
  for each row execute function public.handle_updated_at();
create trigger set_updated_at before update on public.trading_accounts
  for each row execute function public.handle_updated_at();
create trigger set_updated_at before update on public.watchlists
  for each row execute function public.handle_updated_at();
create trigger set_updated_at before update on public.trades
  for each row execute function public.handle_updated_at();
create trigger set_updated_at before update on public.ai_chat_sessions
  for each row execute function public.handle_updated_at();
