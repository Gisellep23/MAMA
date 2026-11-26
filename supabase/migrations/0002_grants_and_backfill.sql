-- MAMA — make table privileges explicit and backfill any missing profiles.
-- Safe to run more than once.
grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.children, public.tasks, public.mood_checkins, public.ai_messages to authenticated;
insert into public.profiles (id) select id from auth.users on conflict (id) do nothing;
