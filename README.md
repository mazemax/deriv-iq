# DerivIQ - AI-Powered Trading Platform

An intelligent trading copilot and analyst platform with AI-powered insights, competing with Deriv and Robinhood.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- Supabase account (free tier works)
- pnpm, npm, or yarn

### Installation

1. **Clone and install dependencies**

```bash
npm install
# or
pnpm install
# or
yarn install
```

2. **Configure Supabase**

The `.env.local` file is already configured with Supabase credentials. However, you need to:

#### a. Configure Email Authentication

Go to your Supabase project dashboard:
- URL: https://app.supabase.com/project/sergtlrlfuihuvxzjjmg
- Navigate to **Authentication** → **Providers** → **Email**
- **Disable "Confirm email"** for instant sign-in (recommended for development)
- Click **Save**

#### b. Add Redirect URLs

In **Authentication** → **URL Configuration**, add:
- Development: `http://localhost:3000/auth/callback`
- Production: `https://yourdomain.com/auth/callback` (replace with your domain)

#### c. Set Site URL

In **Authentication** → **URL Configuration**, set:
- Development: `http://localhost:3000`
- Production: Your production domain

3. **Set up Database Schema**

Run the SQL schema in Supabase SQL Editor:

```bash
# Copy the contents of supabase-schema.sql
# Paste into Supabase Dashboard → SQL Editor → New Query
# Click "Run" to execute
```

Or manually:
1. Go to https://app.supabase.com/project/sergtlrlfuihuvxzjjmg/sql
2. Create a new query
3. Copy and paste contents from `supabase-schema.sql`
4. Click **Run**

4. **Start Development Server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📋 Authentication Features

### ✅ Issues Fixed

1. **Stuck UI after sign-in** - Proper authentication flow with loading states
2. **Localhost redirect issue** - Dynamic origin detection for production/development
3. **Fast and quick logins** - Optimized authentication with instant redirects

### Key Features

- **Instant Sign-In**: < 1 second authentication
- **Dynamic Redirects**: Works in dev, staging, and production
- **Session Persistence**: HTTP-only cookies for security
- **Protected Routes**: Automatic middleware protection
- **Error Handling**: User-friendly error messages

## 🔐 Authentication Routes

| Route | Description |
|-------|-------------|
| `/` | Landing page with sign-in/sign-up buttons |
| `/auth/login` | Sign in page |
| `/auth/sign-up` | Sign up page |
| `/auth/callback` | OAuth callback handler |
| `/auth/error` | Authentication error page |
| `/dashboard` | Protected dashboard (requires authentication) |

## 🧪 Testing

### Test Credentials

Use any email/password combination after signing up. For testing:

1. Go to http://localhost:3000/auth/sign-up
2. Create an account with:
   - Full Name: Test User
   - Email: test@example.com
   - Password: test123

3. Sign in immediately (if email confirmation is disabled)

### Verify Setup

1. Sign up creates a user in Supabase
2. Profile is automatically created via trigger
3. Sign in redirects to `/dashboard`
4. Session persists across page refreshes
5. Sign out redirects to `/auth/login`

## 📁 Project Structure

```
deriv-iq/
├── app/
│   ├── auth/
│   │   ├── login/page.tsx          # Sign in page
│   │   ├── sign-up/page.tsx        # Sign up page
│   │   ├── callback/route.ts       # Auth callback handler
│   │   ├── error/page.tsx          # Error page
│   │   └── sign-out/route.ts       # Sign out route
│   ├── dashboard/page.tsx          # Protected dashboard
│   ├── layout.tsx                  # Root layout
│   ├── page.tsx                    # Landing page
│   └── globals.css                 # Global styles
├── components/
│   └── ui/                         # Shadcn UI components
├── lib/
│   ├── supabase/
│   │   ├── client.ts               # Browser Supabase client
│   │   └── server.ts               # Server Supabase client
│   └── utils.ts                    # Utility functions
├── middleware.ts                   # Auth middleware
├── supabase-schema.sql             # Database schema
├── AUTH_SETUP.md                   # Detailed auth setup guide
└── .env.local                      # Environment variables
```

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router)
- **UI**: React 19.2 + Tailwind CSS
- **Components**: Shadcn/ui + Radix UI
- **Authentication**: Supabase Auth
- **Database**: PostgreSQL (Supabase)
- **Deployment**: Vercel (recommended)

## 🚢 Deployment

### Deploy to Vercel

1. Push your code to GitHub

2. Import to Vercel:
   ```bash
   vercel
   ```

3. Add environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

4. Update Supabase redirect URLs with your Vercel domain:
   - `https://your-app.vercel.app/auth/callback`

5. Update Site URL in Supabase to your Vercel domain

## 📚 Documentation

- [Authentication Setup Guide](./AUTH_SETUP.md) - Detailed Supabase configuration
- [Implementation Plan](./DERIVIQ_IMPLEMENTATION_PLAN.md) - Full product roadmap

## 🔧 Troubleshooting

### "Invalid login credentials"
- Verify email and password are correct
- Check user exists in Supabase Dashboard → Authentication → Users

### "Redirecting to localhost in production"
- Add your production domain to Supabase Redirect URLs
- Clear browser cookies
- Restart the application

### "Session not persisting"
- Check middleware.ts is running
- Verify environment variables are loaded
- Clear browser cookies and try again

For more issues, see [AUTH_SETUP.md](./AUTH_SETUP.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues or questions:
- Check Supabase logs: https://app.supabase.com/project/sergtlrlfuihuvxzjjmg/logs
- Review browser console for errors
- Check network tab for failed requests

---

**Built with ❤️ by the DerivIQ Team**
