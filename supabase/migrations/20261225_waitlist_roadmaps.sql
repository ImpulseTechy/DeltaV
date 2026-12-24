-- =====================================================================
-- Delta V: course waitlist and roadmap student counts.
-- Run in Supabase Dashboard > SQL Editor AFTER 20261224_certificate_integrity.sql
-- and BEFORE deploying the matching code. Safe to re-run.
-- =====================================================================

-- "Notify Me" on courses had no table to save to, so every request was lost.
create table if not exists public.course_waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  course_id text not null,
  created_at timestamptz not null default now(),
  unique (email, course_id)
);

-- Written by the server and read in the admin panel (service role). No public access.
alter table public.course_waitlist enable row level security;

-- Counts students, not saved topics. Only the server may call it.
create or replace function public.roadmap_student_count(p_slug text)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(distinct user_id)::int from public.roadmap_progress where roadmap_slug = p_slug;
$$;
revoke execute on function public.roadmap_student_count(text) from public, anon, authenticated;
grant execute on function public.roadmap_student_count(text) to service_role;

notify pgrst, 'reload schema';
