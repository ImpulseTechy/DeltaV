-- =====================================================================
-- Delta V: certificate integrity and privacy.
-- Run in Supabase Dashboard > SQL Editor AFTER 20261220_courses_classroom.sql
-- and BEFORE deploying the matching code. Safe to re-run.
-- =====================================================================

-- The name is fixed when a certificate is issued. Before, it was read from the student's
-- profile, which they can edit, so a certificate could be made to show anyone's name.
alter table public.certificates add column if not exists student_name text;

update public.certificates c
set student_name = coalesce(nullif(trim(p.full_name), ''), nullif(trim(p.name), ''))
from public.profiles p
where p.id = c.user_id and c.student_name is null;

-- Before, anyone could list every certificate. Public verification (/verify/<id>) looks up a
-- single ID on the server with the service role, so it does not need this policy.
drop policy if exists "Allow public read-access for certificates (for public verification link)" on public.certificates;
drop policy if exists "Users read own certificates" on public.certificates;
create policy "Users read own certificates" on public.certificates
  for select using (auth.uid() = user_id);

notify pgrst, 'reload schema';
