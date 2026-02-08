-- Enable required extensions for Edge Functions and cron scheduling
-- Run this migration to set up infrastructure for automated Edge Functions

-- ============================================
-- ENABLE EXTENSIONS
-- ============================================

-- Enable pg_cron for scheduled jobs
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;

-- Enable pg_net for HTTP requests from database
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Grant necessary permissions for cron jobs
GRANT USAGE ON SCHEMA cron TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA cron TO postgres;

-- ============================================
-- SETUP VAULT SECRETS FOR EDGE FUNCTIONS
-- ============================================
-- These secrets will be used by pg_cron to invoke Edge Functions
-- and by Edge Functions to call external APIs

-- IMPORTANT: Replace placeholder values with actual keys from your .env.local file
-- You can run these commands directly in the Supabase SQL Editor with real values

-- Store Supabase project URL (replace with your actual project URL)
-- SELECT vault.create_secret('https://sergtlrlfuihuvxzjjmg.supabase.co', 'project_url', 'Supabase project URL for Edge Function invocations');

-- Store Supabase publishable key (replace with actual anon key)
-- SELECT vault.create_secret('YOUR_ANON_KEY_HERE', 'publishable_key', 'Supabase publishable key for authenticated requests');

-- Store Finnhub API key (replace with actual key from FINNHUB_API_KEY)
-- SELECT vault.create_secret('YOUR_FINNHUB_API_KEY_HERE', 'finnhub_api_key', 'Finnhub API key for market data and news');

-- Store OpenAI API key (replace with actual key from OPENAI_API_KEY)
-- SELECT vault.create_secret('YOUR_OPENAI_API_KEY_HERE', 'openai_api_key', 'OpenAI API key for AI analysis and sentiment');

-- ============================================
-- NOTES
-- ============================================
-- After running this migration:
-- 1. Uncomment and run the vault.create_secret() calls above with real API keys
-- 2. Verify secrets are stored: SELECT name, description FROM vault.secrets;
-- 3. Deploy Edge Functions to supabase/functions/
-- 4. Run the next migration to create pg_cron jobs that invoke these Edge Functions
