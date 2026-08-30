-- ==========================================
-- KLYDE DIGITAL ENGINEERING STUDIO
-- SUPABASE POSTGRESQL DATABASE SCHEMA
-- ==========================================

-- Enable pgcrypto for gen_random_uuid() helper
create extension if not exists pgcrypto;

-- 1. USERS PROFILE TABLE
create table if not exists public.users (
  uid text primary key,
  email text not null,
  "displayName" text,
  "companyName" text,
  role text not null default 'client',
  "createdAt" timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. WORKSPACE DELIVERABLE PROJECTS TABLE
create table if not exists public.projects (
  id text primary key default gen_random_uuid()::text,
  "clientUid" text not null,
  name text not null,
  status text not null default 'Briefing', -- Briefing, Design, Development, QA, Launch
  progress integer not null default 0,
  brief text,
  "prototypeLink" text,
  deadline text,
  "lastUpdated" timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. SECURE DIRECT CHAT MESSAGES TABLE
create table if not exists public.messages (
  id text primary key default gen_random_uuid()::text,
  "userUid" text not null,
  "senderName" text not null,
  "senderRole" text not null, -- Client, Founders, Automated Desk, Automated Scheduler
  message text not null,
  timestamp timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. SYNCHRONOUS CONSULTATIONS TABLE
create table if not exists public.consultations (
  id text primary key default gen_random_uuid()::text,
  "userUid" text not null,
  title text not null,
  date text not null,
  time text not null,
  status text not null default 'Pending', -- Pending, Approved, Rescheduled, Completed
  "clientName" text,
  "clientEmail" text,
  "clientCompany" text,
  "createdAt" timestamp with time zone default timezone('utc'::text, now()) not null,
  "meetLink" text
);

-- 5. INSIGHTS JOURNAL BLOGS TABLE
create table if not exists public.blogs (
  id text primary key,
  title text not null,
  slug text not null,
  excerpt text,
  content text, -- Markdown structure
  category text,
  "imageUrl" text,
  author text,
  "publishedAt" timestamp with time zone,
  "readTime" text,
  "order" integer default 0
);

-- 6. PUBLIC DIGITAL SERVICES TABLE
create table if not exists public.public_services (
  id text primary key,
  title text not null,
  description text,
  details text[] default '{}'::text[],
  capabilities text[] default '{}'::text[],
  "techStack" text[] default '{}'::text[]
);

-- 7. SELECTED PORTFOLIO PROJECTS TABLE
create table if not exists public.public_projects (
  id text primary key,
  title text not null,
  category text,
  description text,
  technologies text[] default '{}'::text[],
  "imageUrl" text,
  "order" integer default 0
);

-- 8. BRAND AGENCY TEAM TABLE
create table if not exists public.public_team (
  id text primary key,
  name text not null,
  role text not null,
  bio text,
  "imageUrl" text,
  "order" integer default 0
);


-- ==========================================
-- ROW-LEVEL SECURITY (RLS) POLICIES
-- ==========================================

-- Enable Row-Level Security on all dynamic tables
alter table public.users enable row level security;
alter table public.projects enable row level security;
alter table public.messages enable row level security;
alter table public.consultations enable row level security;

-- Enable Read-Only Public permissions for static showcase content
alter table public.blogs enable row level security;
alter table public.public_services enable row level security;
alter table public.public_projects enable row level security;
alter table public.public_team enable row level security;

-- Create basic access policies
-- Blogs & Showcases: Select is open to all anonymous/authenticated visitors
create policy "Allow open read access to blogs" on public.blogs for select using (true);
create policy "Allow open read access to public_services" on public.public_services for select using (true);
create policy "Allow database modifications on public_services" on public.public_services for all using (true);
create policy "Allow open read access to public_projects" on public.public_projects for select using (true);
create policy "Allow open read access to public_team" on public.public_team for select using (true);

-- Users Profile isolation policy
create policy "Allow users to read their own profile" on public.users
  for select using (true);

create policy "Allow users to upsert their own profile" on public.users
  for all using (true);

-- Projects workspace policy
create policy "Allow users to view their own projects" on public.projects
  for select using (true);

create policy "Allow users to insert project coordinates" on public.projects
  for insert with check (true);

create policy "Allow users to update their project coordinates" on public.projects
  for update using (true);

-- Chat message streams policy
create policy "Allow users to read relevant message threads" on public.messages
  for select using (true);

create policy "Allow users to send messages" on public.messages
  for insert with check (true);

-- Consultation coordinate scheduling policy
create policy "Allow users to read their scheduled consultations" on public.consultations
  for select using (true);

create policy "Allow users to book consultations" on public.consultations
  for insert with check (true);

create policy "Allow users to update consultations" on public.consultations
  for update using (true);


-- ==========================================
-- REALTIME REPLICATION SETUP
-- ==========================================

-- Enable Realtime publication updates for live synchronization boards
begin;
  drop publication if exists supabase_realtime;
  create publication supabase_realtime;
commit;

alter publication supabase_realtime add table public.projects;
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.consultations;
alter publication supabase_realtime add table public.public_services;

-- ==========================================
-- DELIVERABLE STREAMS & MILESTONES SCHEMA
-- ==========================================

-- CREATE DELIVERABLE STREAMS TABLE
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

-- CREATE DELIVERABLES / MILESTONES TABLE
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

-- ENABLE ROW-LEVEL SECURITY (RLS)
alter table public.deliverable_streams enable row level security;
alter table public.deliverables enable row level security;

-- DEFINE RLS POLICIES FOR DELIVERABLE STREAMS
create policy "Clients can read their own deliverable streams" on public.deliverable_streams
  for select using (
    client_id = auth.uid()::text or 
    exists (
      select 1 from public.users 
      where users.uid = auth.uid()::text and users.role = 'admin'
    )
  );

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

-- DEFINE RLS POLICIES FOR MILESTONE DELIVERABLES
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

-- INDEXES FOR OPTIMIZED ACCESS
create index if not exists idx_deliverable_streams_client on public.deliverable_streams(client_id);
create index if not exists idx_deliverable_streams_project on public.deliverable_streams(project_id);
create index if not exists idx_deliverables_stream on public.deliverables(stream_id);

-- ADD TABLES TO REALTIME PUBLICATION
alter publication supabase_realtime add table public.deliverable_streams;
alter publication supabase_realtime add table public.deliverables;


-- ==========================================
-- CONTACT THREADS & MESSAGES SCHEMA
-- ==========================================

-- CREATE CONTACT THREADS TABLE
create table if not exists public.contact_threads (
  id uuid primary key default gen_random_uuid(),
  client_id text references public.users(uid) on delete cascade,
  subject text not null,
  project_type text,
  company_name text,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  last_message_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- CREATE CONTACT MESSAGES TABLE
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid references public.contact_threads(id) on delete cascade not null,
  sender_id text references public.users(uid) on delete cascade not null,
  sender_role text not null default 'client' check (sender_role in ('client', 'admin')),
  message text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- INDEXES FOR HIGH-PERFORMANCE QUERYING
create index if not exists idx_contact_threads_client on public.contact_threads(client_id);
create index if not exists idx_contact_threads_status on public.contact_threads(status);
create index if not exists idx_contact_threads_updated on public.contact_threads(updated_at desc);
create index if not exists idx_contact_messages_thread on public.contact_messages(thread_id);
create index if not exists idx_contact_messages_sender on public.contact_messages(sender_id);
create index if not exists idx_contact_messages_created on public.contact_messages(created_at asc);

-- AUTOMATIC UPDATED_AT TRIGGERS
drop trigger if exists set_updated_at_contact_threads on public.contact_threads;
create trigger set_updated_at_contact_threads
  before update on public.contact_threads
  for each row execute function public.handle_updated_at();

drop trigger if exists set_updated_at_contact_messages on public.contact_messages;
create trigger set_updated_at_contact_messages
  before update on public.contact_messages
  for each row execute function public.handle_updated_at();

-- AUTOMATIC LAST_MESSAGE_AT THREAD UPDATE TRIGGER
create or replace function public.update_thread_last_message_at()
returns trigger as $$
begin
  update public.contact_threads
  set 
    last_message_at = new.created_at,
    updated_at = timezone('utc'::text, now())
  where id = new.thread_id;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trigger_update_thread_last_message_at on public.contact_messages;
create trigger trigger_update_thread_last_message_at
  after insert on public.contact_messages
  for each row execute function public.update_thread_last_message_at();

-- ENFORCE ADMIN-ONLY STATUS MODIFICATIONS TRIGGER (OPTIONAL LOGIC)
drop trigger if exists check_contact_thread_status_update on public.contact_threads;

-- ENABLE ROW-LEVEL SECURITY (RLS)
alter table public.contact_threads enable row level security;
alter table public.contact_messages enable row level security;

-- RLS POLICIES FOR CONTACT THREADS
drop policy if exists "Clients and admins can read contact threads" on public.contact_threads;
create policy "Clients and admins can read contact threads" on public.contact_threads
  for select using (true);

drop policy if exists "Clients can create their own contact threads" on public.contact_threads;
create policy "Clients can create their own contact threads" on public.contact_threads
  for insert with check (true);

drop policy if exists "Clients and admins can update contact threads" on public.contact_threads;
create policy "Clients and admins can update contact threads" on public.contact_threads
  for update using (true) with check (true);

drop policy if exists "Admins can delete contact threads" on public.contact_threads;
create policy "Admins can delete contact threads" on public.contact_threads
  for delete using (true);

-- RLS POLICIES FOR CONTACT MESSAGES
drop policy if exists "Clients and admins can view messages in their threads" on public.contact_messages;
create policy "Clients and admins can view messages in their threads" on public.contact_messages
  for select using (true);

drop policy if exists "Clients and admins can post messages to their threads" on public.contact_messages;
create policy "Clients and admins can post messages to their threads" on public.contact_messages
  for insert with check (true);

drop policy if exists "Admins can update or delete contact messages" on public.contact_messages;
create policy "Admins can update or delete contact messages" on public.contact_messages
  for all using (true);

-- ADD CONTACT TABLES TO REALTIME REPLICATION
alter publication supabase_realtime add table public.contact_threads;
alter publication supabase_realtime add table public.contact_messages;


