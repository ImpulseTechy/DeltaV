-- =====================================================================
-- Delta V Phase 3: course/cohort management, classroom content, rate limits.
-- Run in Supabase Dashboard > SQL Editor AFTER 20261219_security_hardening.sql.
-- Safe to re-run. Confirm the "destructive operations" prompt if shown.
-- =====================================================================

---------------------------------------------------------------------
-- 1. COURSES: fields the admin Course Manager edits.
---------------------------------------------------------------------
alter table public.courses add column if not exists instructor_name text;
alter table public.courses add column if not exists is_featured boolean not null default false;
alter table public.courses add column if not exists status text not null default 'published';
alter table public.courses add column if not exists updated_at timestamptz not null default now();
alter table public.courses drop constraint if exists courses_status_check;
alter table public.courses add constraint courses_status_check check (status in ('published', 'draft'));

-- Public can only see published courses; admins see all.
drop policy if exists "Allow public read-access for courses" on public.courses;
drop policy if exists "Public reads published courses" on public.courses;
drop policy if exists "Allow admins full control of courses" on public.courses;
drop policy if exists "Admins manage courses" on public.courses;
create policy "Public reads published courses" on public.courses
  for select using (status = 'published' or public.is_admin());
create policy "Admins manage courses" on public.courses
  for all using (public.is_admin()) with check (public.is_admin());

---------------------------------------------------------------------
-- 2. COHORTS: schedule, seats and lifecycle status. Meeting links live on
--    sessions (enrolled students only), never on the public cohorts table.
---------------------------------------------------------------------
alter table public.cohorts add column if not exists schedule_text text;
alter table public.cohorts add column if not exists seats integer check (seats is null or seats > 0);
alter table public.cohorts add column if not exists status text not null default 'enrolling';
alter table public.cohorts drop constraint if exists cohorts_status_check;
alter table public.cohorts add constraint cohorts_status_check
  check (status in ('enrolling', 'active', 'completed'));
alter table public.cohorts drop constraint if exists cohorts_dates_check;
alter table public.cohorts add constraint cohorts_dates_check check (end_date >= start_date);

-- Cohorts that have already ended should not accept enrollments.
update public.cohorts set status = 'completed' where end_date < current_date and status <> 'completed';

drop policy if exists "Allow admins full control of cohorts" on public.cohorts;
drop policy if exists "Admins manage cohorts" on public.cohorts;
create policy "Admins manage cohorts" on public.cohorts
  for all using (public.is_admin()) with check (public.is_admin());

-- Seats taken per cohort without exposing who enrolled.
create or replace function public.cohort_seats_taken(p_cohort_id text)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::int from public.enrollments
  where cohort_id = p_cohort_id and status <> 'suspended';
$$;
grant execute on function public.cohort_seats_taken(text) to anon, authenticated;

---------------------------------------------------------------------
-- 3. CLASSROOM CONTENT (sessions, materials, announcements per cohort)
---------------------------------------------------------------------
create or replace function public.is_enrolled_in(p_cohort_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.enrollments
    where cohort_id = p_cohort_id and user_id = auth.uid() and status <> 'suspended'
  );
$$;

create table if not exists public.course_sessions (
  id uuid primary key default gen_random_uuid(),
  cohort_id text not null references public.cohorts(id) on delete cascade,
  title text not null,
  start_time timestamptz not null,
  duration_minutes integer not null default 60 check (duration_minutes > 0),
  join_link text,
  recording_url text,
  cancelled boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists course_sessions_cohort_idx on public.course_sessions (cohort_id, start_time);

create table if not exists public.course_materials (
  id uuid primary key default gen_random_uuid(),
  cohort_id text not null references public.cohorts(id) on delete cascade,
  title text not null,
  type text not null default 'link' check (type in ('pdf', 'repo', 'link', 'video')),
  url text not null,
  week_number integer not null default 1 check (week_number > 0),
  created_at timestamptz not null default now()
);
create index if not exists course_materials_cohort_idx on public.course_materials (cohort_id, week_number);

create table if not exists public.course_announcements (
  id uuid primary key default gen_random_uuid(),
  cohort_id text not null references public.cohorts(id) on delete cascade,
  title text not null,
  content text not null,
  created_at timestamptz not null default now()
);
create index if not exists course_announcements_cohort_idx on public.course_announcements (cohort_id, created_at desc);

alter table public.course_sessions enable row level security;
alter table public.course_materials enable row level security;
alter table public.course_announcements enable row level security;

do $$
declare t text;
begin
  foreach t in array array['course_sessions', 'course_materials', 'course_announcements'] loop
    execute format('drop policy if exists "Enrolled students read" on public.%I', t);
    execute format('drop policy if exists "Admins manage" on public.%I', t);
    execute format(
      'create policy "Enrolled students read" on public.%I for select using (public.is_enrolled_in(cohort_id) or public.is_admin())', t);
    execute format(
      'create policy "Admins manage" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

---------------------------------------------------------------------
-- 4. RATE LIMITS: index for the per-IP window lookup, and prune old rows.
---------------------------------------------------------------------
create index if not exists rate_limits_lookup_idx
  on public.rate_limits (ip_address, endpoint, created_at desc);
delete from public.rate_limits where created_at < now() - interval '7 days';

notify pgrst, 'reload schema';
