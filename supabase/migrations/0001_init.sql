-- MAMA — Phase 1 schema
-- Run in Supabase: SQL Editor → paste → Run (or `supabase db push`).
-- Every table uses row-level security: a user can only ever read or write her own rows.

-- ───────────────────────── profiles ─────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text,
  chapter text not null default 'cycle'
    check (chapter in ('cycle', 'ttc', 'pregnant', 'postpartum')),
  last_period_start date,
  cycle_length int not null default 28 check (cycle_length between 15 and 60),
  due_date date,
  timezone text not null default 'America/New_York',
  food_preferences text not null default '',
  -- Which context MAMA AI may use. Every key defaults to on; the user can switch any off.
  ai_context jsonb not null default
    '{"chapter": true, "children": true, "tasks": true, "food": true, "mood": true}'::jsonb,
  plan text not null default 'free' check (plan in ('free', 'plus', 'family')),
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ───────────────────────── children ─────────────────────────
create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  status text not null default 'born' check (status in ('born', 'expecting')),
  -- birth date when born, due date when expecting
  date date not null,
  created_at timestamptz not null default now()
);
create index if not exists children_user_idx on public.children (user_id);

-- ───────────────────────── tasks (family plan) ─────────────────────────
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  date date not null,
  time time,
  kind text not null default 'todo' check (kind in ('appt', 'school', 'todo', 'family', 'self')),
  who text not null default 'me' check (who in ('me', 'family', 'child')),
  child_id uuid references public.children (id) on delete set null,
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists tasks_user_date_idx on public.tasks (user_id, date);

-- ───────────────────────── mood check-ins ─────────────────────────
create table if not exists public.mood_checkins (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  mood text not null check (mood in ('Good', 'Okay', 'Tired', 'Overwhelmed', 'Low')),
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);

-- ───────────────────────── MAMA AI conversation ─────────────────────────
create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);
create index if not exists ai_messages_user_time_idx on public.ai_messages (user_id, created_at);

-- ───────────────────────── row-level security ─────────────────────────
alter table public.profiles enable row level security;
alter table public.children enable row level security;
alter table public.tasks enable row level security;
alter table public.mood_checkins enable row level security;
alter table public.ai_messages enable row level security;

create policy "own profile: select" on public.profiles for select using ((select auth.uid()) = id);
create policy "own profile: update" on public.profiles for update using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "own children" on public.children for all
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own tasks" on public.tasks for all
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own moods" on public.mood_checkins for all
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own ai messages" on public.ai_messages for all
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- The plan column is changed only by the server (billing), never by the user directly.
revoke update on public.profiles from anon, authenticated;
grant update (first_name, chapter, last_period_start, cycle_length, due_date, timezone, food_preferences, ai_context, onboarded_at)
  on public.profiles to authenticated;
-- Profiles are created by the trigger below, never inserted by the client.
revoke insert, delete on public.profiles from anon, authenticated;

-- ───────────────────────── automatic profile on sign-up ─────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
