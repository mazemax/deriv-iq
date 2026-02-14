-- ============================================
-- F4: INFOGRAPHICS TABLE
-- ============================================
-- Table for storing AI-generated infographics metadata

create table if not exists public.infographics (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('market-move', 'risk-analysis', 'weekly-summary', 'pattern-spotlight', 'behavioural-insight')),
  prompt text,
  image_url text,
  source_data jsonb, -- Stores query and analysis data
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.infographics enable row level security;

-- RLS Policies: Public read access (since infographics are shareable)
create policy "Allow public read access to infographics"
  on public.infographics
  for select
  using (true);

-- Only authenticated users can insert
create policy "Authenticated users can insert infographics"
  on public.infographics
  for insert
  with check (auth.role() = 'authenticated');

-- Create indexes for better query performance
create index if not exists idx_infographics_type on public.infographics(type);
create index if not exists idx_infographics_created_at on public.infographics(created_at desc);

-- Grant permissions
grant select on public.infographics to anon, authenticated;
grant insert on public.infographics to authenticated;

-- ============================================
-- SUPABASE STORAGE BUCKET SETUP
-- ============================================
-- Note: The "infographics" storage bucket must be created via Supabase Dashboard
-- Steps:
-- 1. Go to Storage in Supabase Dashboard
-- 2. Create a new bucket named "infographics"
-- 3. Set it to "Public" for easy access
-- 4. Configure file size limits as needed (recommended: 10MB max)
