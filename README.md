# DerivIQ - AI-Powered Derivatives Trading Platform

A comprehensive derivatives trading platform powered by AI, built with Next.js 16, React 19.2, Supabase, and GPT-4.

## Features

### Core Platform
- **AI Copilot**: Intelligent trading assistant powered by GPT-4
- **Real-Time Market Data**: Live market data and price tracking
- **Trade Entry System**: Options trading with AI-powered risk assessment
- **Portfolio Management**: Comprehensive portfolio tracking and analytics
- **News Feed**: Real-time market news from Reuters, CNBC, and OpenBB
- **Behavioral Insights**: AI-powered trading psychology analysis

### Technical Features
- **Authentication**: Secure email/password auth with Supabase
- **Database**: PostgreSQL with Row Level Security (RLS)
- **Real-Time Updates**: Live market data and notifications
- **Responsive Design**: Mobile-first, fully responsive UI
- **Dark Mode**: System-aware theme switching
- **Type Safety**: Full TypeScript implementation

## Tech Stack

### Frontend
- **Next.js 16**: App Router, Server Components, React 19.2
- **Tailwind CSS v4**: Utility-first styling with design tokens
- **shadcn/ui**: High-quality component library
- **Lucide Icons**: Beautiful, consistent iconography

### Backend
- **Supabase**: PostgreSQL database with real-time capabilities
- **Authentication**: Supabase Auth with email/password
- **Row Level Security**: Database-level security policies

### AI Integration
- **GPT-4**: Via Vercel AI Gateway (zero-config)
- **Market Analysis**: AI-powered insights and recommendations
- **Risk Assessment**: Intelligent trade evaluation
- **Behavioral Coaching**: Trading psychology analysis

### Data Sources
- **OpenBB**: Open-source financial data platform
- **Yahoo Finance**: Market data and quotes
- **Reuters**: News and analysis
- **CNBC**: Financial news and insights

## Database Schema

The platform uses a comprehensive PostgreSQL schema with the following tables:

- `user_profiles`: User information and preferences
- `trading_accounts`: Trading account details and balances
- `trades`: Options trades with full details
- `trade_history`: Historical trade records
- `portfolio_snapshots`: Daily portfolio valuations
- `ai_chat_sessions`: AI copilot conversation history
- `market_alerts`: Price and news alerts
- `news_articles`: Cached news articles
- `behavioral_insights`: Trading psychology metrics
- `watchlists`: User-defined symbol watchlists

All tables implement Row Level Security (RLS) for data protection.

## Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn/pnpm
- Supabase account (connected via v0)
- Vercel account (for AI Gateway)

### Environment Variables

The following environment variables are managed via v0's integration system:

```bash
# Supabase (auto-configured via integration)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Optional: Development redirect URL
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/dashboard
```

### Installation

1. **Connect Supabase Integration**
   - Use v0's Connect sidebar to add Supabase
   - Database schema will be automatically created

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Run Development Server**
   ```bash
   npm run dev
   ```

4. **Open Application**
   - Navigate to `http://localhost:3000`
   - Sign up for a new account
   - Start trading!

## Project Structure

```
app/
├── api/
│   ├── chat/           # AI copilot chat endpoint
│   └── trades/         # Trade CRUD operations
├── auth/
│   ├── login/          # Login page
│   ├── sign-up/        # Registration page
│   └── sign-up-success/# Email confirmation
├── dashboard/          # Main trading dashboard
└── page.tsx            # Landing page

components/
├── dashboard/
│   ├── ai-copilot.tsx          # AI chat interface
│   ├── behavioral-insights.tsx # Psychology metrics
│   ├── dashboard-header.tsx    # Top navigation
│   ├── market-data.tsx         # Real-time market data
│   ├── news-feed.tsx           # News articles
│   ├── portfolio-summary.tsx   # Portfolio metrics
│   ├── positions-list.tsx      # Open positions
│   └── trade-entry.tsx         # Trade entry form
└── theme-provider.tsx  # Dark mode provider

lib/
├── supabase/          # Supabase client utilities
├── ai-utils.ts        # AI integration helpers
├── market-data.ts     # Market data fetching
└── utils.ts           # General utilities

types/
└── trading.ts         # TypeScript type definitions

scripts/
├── 001_create_database_schema.sql  # Database setup
└── 002_create_profile_trigger.sql  # Auto-create profiles
```

## Key Components

### Dashboard Layout
The dashboard uses a 3-column layout:
- **Left**: AI Copilot + Behavioral Insights
- **Middle**: Market Data + Open Positions
- **Right**: Trade Entry + News Feed

### AI Copilot
Provides intelligent assistance for:
- Market analysis and trends
- Trade recommendations
- Risk assessment
- Portfolio optimization
- Question answering

### Trade Entry
Features include:
- Symbol selection
- Call/Put option type
- Strike price and premium
- Expiration date
- Quantity management
- AI-powered risk scoring
- Real-time cost calculation

### Market Data
Real-time data includes:
- Current price and change
- Open, high, low values
- Trading volume
- Multiple symbol tabs
- Live updates every 3 seconds

## API Routes

### POST /api/chat
AI copilot chat endpoint for trading assistance.

**Request:**
```json
{
  "messages": [
    { "role": "user", "content": "What are good trades today?" }
  ]
}
```

**Response:**
```json
{
  "message": "AI response with analysis and recommendations"
}
```

### POST /api/trades
Create a new options trade.

**Request:**
```json
{
  "symbol": "AAPL",
  "type": "CALL",
  "action": "BUY",
  "strikePrice": 180,
  "premium": 2.50,
  "quantity": 5,
  "expirationDate": "2026-03-21"
}
```

### GET /api/trades
Fetch user's trade history.

## Security

### Authentication
- Email/password authentication via Supabase
- Secure session management with HTTP-only cookies
- Automatic token refresh via middleware

### Database Security
- Row Level Security (RLS) on all tables
- Users can only access their own data
- Service role key protected server-side

### API Security
- All API routes verify authentication
- User ID extracted from JWT token
- Database queries filtered by user_id

## Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Connect repository to Vercel
3. Environment variables auto-configured via integrations
4. Deploy automatically

### Database Migration

The database schema is automatically created when you execute the migration scripts via v0.

## Roadmap

### Phase 1 (Complete)
- User authentication and profiles
- AI copilot interface
- Market data display
- Trade entry system
- News feed
- Behavioral insights

### Phase 2 (Next)
- Real-time price charts with TradingView
- Advanced options analytics (Greeks, IV)
- Multi-account support
- Paper trading mode
- Mobile app (React Native)

### Phase 3 (Future)
- Social trading features
- Advanced backtesting
- Algorithmic trading strategies
- Options strategy builder
- Live webinar integration

## Contributing

This is a production application built with v0. For questions or issues, please refer to the v0 documentation.

## License

Copyright 2026 DerivIQ. All rights reserved.

## Support

For technical support or questions:
- Visit the v0 documentation
- Check Supabase docs for database questions
- Review OpenBB documentation for market data

---

Built with v0 - Ship production-ready apps faster.
