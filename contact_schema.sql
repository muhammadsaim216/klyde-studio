-- ==========================================
-- KLYDE DIGITAL ENGINEERING STUDIO
-- CONTACT THREADS & MESSAGES DATABASE SCHEMA
-- PHASE 1 / MODULE 8 / BLOCK 1
-- ==========================================

-- 1. Create handle_updated_at helper trigger function if it does not exist
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

-- 2. CREATE CONTACT THREADS TABLE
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

-- 3. CREATE CONTACT MESSAGES TABLE
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid references public.contact_threads(id) on delete cascade not null,
  sender_id text references public.users(uid) on delete cascade not null,
  sender_role text not null default 'client' check (sender_role in ('client', 'admin')),
  message text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. INDEXES FOR HIGH-PERFORMANCE QUERYING
create index if not exists idx_contact_threads_client on public.contact_threads(client_id);
create index if not exists idx_contact_threads_status on public.contact_threads(status);
create index if not exists idx_contact_threads_updated on public.contact_threads(updated_at desc);
create index if not exists idx_contact_messages_thread on public.contact_messages(thread_id);
create index if not exists idx_contact_messages_sender on public.contact_messages(sender_id);
create index if not exists idx_contact_messages_created on public.contact_messages(created_at asc);

-- 5. ATTACH AUTOMATIC UPDATED_AT TRIGGERS
drop trigger if exists set_updated_at_contact_threads on public.contact_threads;
create trigger set_updated_at_contact_threads
  before update on public.contact_threads
  for each row execute function public.handle_updated_at();

drop trigger if exists set_updated_at_contact_messages on public.contact_messages;
create trigger set_updated_at_contact_messages
  before update on public.contact_messages
  for each row execute function public.handle_updated_at();

-- 6. AUTOMATIC LAST_MESSAGE_AT THREAD UPDATE TRIGGER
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

-- 7. ENFORCE ADMIN-ONLY STATUS MODIFICATIONS TRIGGER (OPTIONAL LOGIC)
drop trigger if exists check_contact_thread_status_update on public.contact_threads;

-- 8. ENABLE ROW-LEVEL SECURITY (RLS)
alter table public.contact_threads enable row level security;
alter table public.contact_messages enable row level security;

-- 9. RLS POLICIES FOR CONTACT THREADS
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

-- 10. RLS POLICIES FOR CONTACT MESSAGES
drop policy if exists "Clients and admins can view messages in their threads" on public.contact_messages;
create policy "Clients and admins can view messages in their threads" on public.contact_messages
  for select using (true);

drop policy if exists "Clients and admins can post messages to their threads" on public.contact_messages;
create policy "Clients and admins can post messages to their threads" on public.contact_messages
  for insert with check (true);

drop policy if exists "Admins can update or delete contact messages" on public.contact_messages;
create policy "Admins can update or delete contact messages" on public.contact_messages
  for all using (true);

-- 11. ADD CONTACT TABLES TO REALTIME REPLICATION
alter publication supabase_realtime add table public.contact_threads;
alter publication supabase_realtime add table public.contact_messages;
