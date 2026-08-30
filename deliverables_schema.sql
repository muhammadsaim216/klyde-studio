-- ==========================================
-- KLYDE DIGITAL ENGINEERING STUDIO
-- DELIVERABLE STREAMS DATABASE SCHEMA
-- ==========================================

-- 1. Create updated_at trigger function if it doesn't exist
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

-- 2. CREATE DELIVERABLE STREAMS TABLE
create table if not exists public.deliverable_streams (
  id uuid primary key default gen_random_uuid(),
  project_id text references public.projects(id) on delete cascade,
  client_id text references public.users(uid) on delete cascade,
  title text not null,
  description text,
  status text not null default 'Active' check (status in ('Planning', 'Active', 'On Hold', 'Completed', 'Cancelled')),
  current_phase text not null default 'Briefing' check (current_phase in ('Briefing', 'Design', 'Development', 'QA', 'Launch')),
  progress_percentage integer not null default 0 check (progress_percentage >= 0 and progress_percentage <= 100),
  start_date text,
  target_date text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. CREATE DELIVERABLES / MILESTONES TABLE
create table if not exists public.deliverables (
  id uuid primary key default gen_random_uuid(),
  stream_id uuid references public.deliverable_streams(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'Pending' check (status in ('Pending', 'Active', 'Completed', 'Cancelled')),
  due_date text,
  sort_order integer not null default 0,
  completed_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. CREATE INDEXES FOR OPTIMIZED ACCESS
create index if not exists idx_deliverable_streams_client on public.deliverable_streams(client_id);
create index if not exists idx_deliverable_streams_project on public.deliverable_streams(project_id);
create index if not exists idx_deliverables_stream on public.deliverables(stream_id);

-- 5. ATTACH TRIGGER FOR AUTO UPDATED_AT
drop trigger if exists set_updated_at_deliverable_streams on public.deliverable_streams;
create trigger set_updated_at_deliverable_streams
  before update on public.deliverable_streams
  for each row execute function public.handle_updated_at();

drop trigger if exists set_updated_at_deliverables on public.deliverables;
create trigger set_updated_at_deliverables
  before update on public.deliverables
  for each row execute function public.handle_updated_at();

-- 6. ENABLE ROW-LEVEL SECURITY (RLS)
alter table public.deliverable_streams enable row level security;
alter table public.deliverables enable row level security;

-- 7. DEFINE RLS POLICIES FOR DELIVERABLE STREAMS
drop policy if exists "Clients can read their own deliverable streams" on public.deliverable_streams;
create policy "Clients can read their own deliverable streams" on public.deliverable_streams
  for select using (
    client_id = auth.uid()::text or 
    exists (
      select 1 from public.users 
      where users.uid = auth.uid()::text and users.role = 'admin'
    )
  );

drop policy if exists "Admins can manage deliverable streams" on public.deliverable_streams;
create policy "Admins can manage deliverable streams" on public.deliverable_streams
  for all using (
    exists (
      select 1 from public.users 
      where users.uid = auth.uid()::text and users.role = 'admin'
    )
  ) with check (
    exists (
      select 1 from public.users 
      where users.uid = auth.uid()::text and users.role = 'admin'
    )
  );

-- 8. DEFINE RLS POLICIES FOR MILESTONE DELIVERABLES
drop policy if exists "Clients can read deliverables for their streams" on public.deliverables;
create policy "Clients can read deliverables for their streams" on public.deliverables
  for select using (
    exists (
      select 1 from public.deliverable_streams ds
      where ds.id = deliverables.stream_id and (
        ds.client_id = auth.uid()::text or
        exists (
          select 1 from public.users u 
          where u.uid = auth.uid()::text and u.role = 'admin'
        )
      )
    )
  );

drop policy if exists "Admins can manage deliverables" on public.deliverables;
create policy "Admins can manage deliverables" on public.deliverables
  for all using (
    exists (
      select 1 from public.users 
      where users.uid = auth.uid()::text and users.role = 'admin'
    )
  ) with check (
    exists (
      select 1 from public.users 
      where users.uid = auth.uid()::text and users.role = 'admin'
    )
  );

-- 9. ADD TABLES TO REALTIME PUBLICATION
alter publication supabase_realtime add table public.deliverable_streams;
alter publication supabase_realtime add table public.deliverables;
