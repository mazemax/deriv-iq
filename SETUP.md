# Local Development Setup Guide

This guide will help you get DerivIQ running on your localhost environment.

## Prerequisites

- Node.js 18+ installed
- pnpm installed (`npm install -g pnpm`)
- A Supabase account (free tier works fine)

## Step 1: Set Up Supabase

### 1.1 Create a Supabase Project

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in:
   - **Name**: deriv-iq (or any name you prefer)
   - **Database Password**: Create a strong password (save it!)
   - **Region**: Choose closest to you
5. Click "Create new project" (takes 1-2 minutes)

### 1.2 Get Your Supabase Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. You'll see:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)
   - **service_role key** (starts with `eyJ...`) - Click "Reveal" to see it

### 1.3 Update Environment Variables

1. Open `.env.local` in the project root
2. Replace the placeholder values:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/dashboard
   ```

## Step 2: Set Up Database Schema

### 2.1 Run Database Migrations

1. In your Supabase dashboard, go to **SQL Editor**
2. Open the file `scripts/001_create_database_schema.sql` from this project
3. Copy the entire contents
4. Paste into the SQL Editor in Supabase
5. Click "Run" to execute the schema
6. Repeat for `scripts/002_create_profile_trigger.sql`

**OR** use the Supabase CLI:
```bash
# Install Supabase CLI (if not installed)
npm install -g supabase

# Link to your project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push
```

## Step 3: Install Dependencies (if needed)

Dependencies are already installed, but if you need to reinstall:

```bash
pnpm install
```

## Step 4: Start Development Server

```bash
pnpm run dev
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **API Routes**: http://localhost:3000/api/*

## Step 5: Verify Setup

1. Open http://localhost:3000 in your browser
2. You should see the landing page
3. Click "Sign Up" to create an account
4. After signing up, you'll be redirected to the dashboard

## Troubleshooting

### Error: "Missing environment variables"
- Make sure `.env.local` exists and has all required variables
- Restart the dev server after updating `.env.local`

### Error: "Database connection failed"
- Verify your Supabase credentials are correct
- Check that the database schema has been created
- Ensure your Supabase project is active (not paused)

### Error: "Authentication failed"
- Make sure you've run the database migration scripts
- Check that Row Level Security (RLS) policies are set up correctly

### Port 3000 already in use
- Stop the process using port 3000, or
- Run on a different port: `pnpm run dev -- -p 3001`

## Next Steps

Once the app is running:
1. Create a test account
2. Explore the dashboard
3. Try the AI Copilot feature
4. Enter a test trade

## Database Schema Files

- `scripts/001_create_database_schema.sql` - Main database tables
- `scripts/002_create_profile_trigger.sql` - Auto-create user profiles

Make sure both are executed in your Supabase database.

## Support

If you encounter issues:
1. Check the browser console for errors
2. Check the terminal output for server errors
3. Verify all environment variables are set correctly
4. Ensure database migrations have been run
