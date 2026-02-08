-- Setup pg_cron Jobs for Edge Functions
-- This migration creates scheduled jobs that invoke all 10 Edge Functions

-- ============================================
-- HELPER: Retrieve secrets from Vault
-- ============================================
-- Note: pg_cron will use these to invoke Edge Functions

-- ============================================
-- CREATE CRON JOBS
-- ============================================

-- 1. sync-market-quotes: Every minute, Mon-Fri (market hours)
SELECT cron.schedule(
  'sync-market-quotes',
  '* * * * 1-5', -- Every minute, Monday to Friday
  $$
  SELECT net.http_post(
    url:= (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url') || '/functions/v1/sync-market-quotes',
    headers:=jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'publishable_key')
    ),
    body:=jsonb_build_object('triggered_at', now())
  ) AS request_id;
  $$
);

-- 2. sync-news-feed: Every 5 minutes
SELECT cron.schedule(
  'sync-news-feed',
  '*/5 * * * *', -- Every 5 minutes
  $$
  SELECT net.http_post(
    url:= (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url') || '/functions/v1/sync-news-feed',
    headers:=jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'publishable_key')
    ),
    body:=jsonb_build_object('triggered_at', now())
  ) AS request_id;
  $$
);

-- 3. snapshot-portfolio: Daily at 00:05 UTC
SELECT cron.schedule(
  'snapshot-portfolio',
  '5 0 * * *', -- Daily at 00:05 UTC
  $$
  SELECT net.http_post(
    url:= (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url') || '/functions/v1/snapshot-portfolio',
    headers:=jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'publishable_key')
    ),
    body:=jsonb_build_object('triggered_at', now())
  ) AS request_id;
  $$
);

-- 4. check-alerts: Every minute, Mon-Fri (market hours)
SELECT cron.schedule(
  'check-alerts',
  '* * * * 1-5', -- Every minute, Monday to Friday
  $$
  SELECT net.http_post(
    url:= (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url') || '/functions/v1/check-alerts',
    headers:=jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'publishable_key')
    ),
    body:=jsonb_build_object('triggered_at', now())
  ) AS request_id;
  $$
);

-- 5. update-open-positions: Every 2 minutes, Mon-Fri
SELECT cron.schedule(
  'update-open-positions',
  '*/2 * * * 1-5', -- Every 2 minutes, Monday to Friday
  $$
  SELECT net.http_post(
    url:= (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url') || '/functions/v1/update-open-positions',
    headers:=jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'publishable_key')
    ),
    body:=jsonb_build_object('triggered_at', now())
  ) AS request_id;
  $$
);

-- 6. expire-contracts: Daily at 21:00 UTC, Mon-Fri
SELECT cron.schedule(
  'expire-contracts',
  '0 21 * * 1-5', -- Daily at 21:00 UTC, Monday to Friday
  $$
  SELECT net.http_post(
    url:= (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url') || '/functions/v1/expire-contracts',
    headers:=jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'publishable_key')
    ),
    body:=jsonb_build_object('triggered_at', now())
  ) AS request_id;
  $$
);

-- 7. generate-insights: Daily at 06:00 UTC
SELECT cron.schedule(
  'generate-insights',
  '0 6 * * *', -- Daily at 06:00 UTC
  $$
  SELECT net.http_post(
    url:= (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url') || '/functions/v1/generate-insights',
    headers:=jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'publishable_key')
    ),
    body:=jsonb_build_object('triggered_at', now())
  ) AS request_id;
  $$
);

-- 8. enrich-news-sentiment: Every 15 minutes
SELECT cron.schedule(
  'enrich-news-sentiment',
  '*/15 * * * *', -- Every 15 minutes
  $$
  SELECT net.http_post(
    url:= (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url') || '/functions/v1/enrich-news-sentiment',
    headers:=jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'publishable_key')
    ),
    body:=jsonb_build_object('triggered_at', now())
  ) AS request_id;
  $$
);

-- 9. daily-digest: Daily at 13:00 UTC, Mon-Fri
SELECT cron.schedule(
  'daily-digest',
  '0 13 * * 1-5', -- Daily at 13:00 UTC, Monday to Friday
  $$
  SELECT net.http_post(
    url:= (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url') || '/functions/v1/daily-digest',
    headers:=jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'publishable_key')
    ),
    body:=jsonb_build_object('triggered_at', now())
  ) AS request_id;
  $$
);

-- 10. cleanup-stale-data: Daily at 03:00 UTC
SELECT cron.schedule(
  'cleanup-stale-data',
  '0 3 * * *', -- Daily at 03:00 UTC
  $$
  SELECT net.http_post(
    url:= (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'project_url') || '/functions/v1/cleanup-stale-data',
    headers:=jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'publishable_key')
    ),
    body:=jsonb_build_object('triggered_at', now())
  ) AS request_id;
  $$
);

-- ============================================
-- VERIFY CRON JOBS
-- ============================================
-- View all scheduled jobs:
-- SELECT * FROM cron.job ORDER BY jobname;

-- View job run history:
-- SELECT * FROM cron.job_run_details ORDER BY start_time DESC LIMIT 50;
