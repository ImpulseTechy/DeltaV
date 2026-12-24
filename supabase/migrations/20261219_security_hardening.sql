-- =====================================================================
-- Delta V: security hardening for Row Level Security (RLS)
-- Run once in Supabase Dashboard > SQL Editor, after supabase_schema.sql.
-- Safe to re-run.
-- =====================================================================

-- Helper: is the current user an admin? SECURITY DEFINER avoids RLS recursion on profiles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

---------------------------------------------------------------------
-- 1. PROFILES
--    Before: anyone (even signed out) could read every user's email/phone,
--    and any user could set their own role to 'admin'.
---------------------------------------------------------------------
drop policy if exists "Allow public read-access for profiles" on public.profiles;
drop policy if exists "Allow users to upsert their own profile" on public.profiles;
drop policy if exists "Allow users to update their own profile" on public.profiles;
drop policy if exists "Allow users to insert their own profile" on public.profiles;
drop policy if exists "Users read own profile" on public.profiles;
drop policy if exists "Admins read all profiles" on public.profiles;
drop policy if exists "Users insert own profile" on public.profiles;
drop policy if exists "Users update own profile" on public.profiles;

create policy "Users read own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Admins read all profiles" on public.profiles
  for select using (public.is_admin());
create policy "Users insert own profile" on public.profiles
  for insert with check (auth.uid() = id and role = 'student');
create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Block role changes by anyone except an admin or the service role.
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and coalesce(auth.role(), '') <> 'service_role'
     and not public.is_admin() then
    raise exception 'Not allowed to change role';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_role_escalation on public.profiles;
create trigger profiles_prevent_role_escalation
  before update on public.profiles
  for each row execute procedure public.prevent_role_escalation();

-- Make the sign-up trigger idempotent so a retried OAuth sign-up never fails.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, full_name, role, onboarded)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    'student',
    false
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

---------------------------------------------------------------------
-- 2. ENROLLMENTS: before, anyone could insert an enrollment (free course access).
--    Enrollments are created only by the Razorpay webhook (service role bypasses RLS).
---------------------------------------------------------------------
drop policy if exists "Allow insert on checkout (webhook service-level updates)" on public.enrollments;

---------------------------------------------------------------------
-- 3. PAYMENTS: before, anyone could update any payment (e.g. mark it 'captured').
--    Only the webhook (service role) updates payments.
---------------------------------------------------------------------
drop policy if exists "Allow service role updates" on public.payments;
drop policy if exists "Allow public inserts (for checkouts)" on public.payments;
drop policy if exists "Users insert own pending payment" on public.payments;
create policy "Users insert own pending payment" on public.payments
  for insert with check (auth.uid() = user_id and status = 'created');

---------------------------------------------------------------------
-- 4. RATE LIMITS: before, anyone could read every visitor's IP address.
---------------------------------------------------------------------
drop policy if exists "Allow public read access for rate limit checks" on public.rate_limits;
drop policy if exists "Allow public inserts for rate limit logs" on public.rate_limits;

---------------------------------------------------------------------
-- 5. WORKSHOP BOOKINGS: the admin panel uses 'confirmed' and 'completed'.
--    Inserts now go through the server (service role), so public inserts are closed.
---------------------------------------------------------------------
alter table public.workshop_bookings drop constraint if exists workshop_bookings_status_check;
alter table public.workshop_bookings add constraint workshop_bookings_status_check
  check (status in ('pending', 'approved', 'confirmed', 'completed', 'rejected'));
update public.workshop_bookings set status = 'confirmed' where status = 'approved';
drop policy if exists "Allow public inserts for bookings" on public.workshop_bookings;

---------------------------------------------------------------------
-- 6. ROADMAPS: these tables were missing on the live project, so saving progress failed.
---------------------------------------------------------------------
create table if not exists public.roadmap_progress (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  roadmap_slug text not null,
  node_id text not null,
  status text default 'pending' check (status in ('pending','in_progress','done')),
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, roadmap_slug, node_id)
);

create table if not exists public.roadmap_suggestions (
  id uuid default gen_random_uuid() primary key,
  branch_name text not null,
  email text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.roadmap_progress enable row level security;
alter table public.roadmap_suggestions enable row level security;

drop policy if exists "Users manage own progress" on public.roadmap_progress;
drop policy if exists "Service role full access on progress" on public.roadmap_progress;
create policy "Users manage own progress" on public.roadmap_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Admins read all progress" on public.roadmap_progress;
create policy "Admins read all progress" on public.roadmap_progress
  for select using (public.is_admin());

-- Suggestions are inserted by the server with the service role.
drop policy if exists "Allow public inserts for suggestions" on public.roadmap_suggestions;
drop policy if exists "Admins read suggestions" on public.roadmap_suggestions;
create policy "Admins read suggestions" on public.roadmap_suggestions
  for select using (public.is_admin());

-- Ask PostgREST to pick up the new tables immediately.
notify pgrst, 'reload schema';
