create extension if not exists pgcrypto;

create table if not exists users (
  uid text primary key,
  email text not null default '',
  display_name text not null default 'Sanskrit Learner',
  photo_url text not null default '',
  auth_provider text not null default 'password',
  preferred_language text not null default 'sanskrit',
  level text not null default 'beginner',
  daily_goal integer not null default 5,
  bio text not null default '',
  timezone text not null default 'Asia/Kolkata',
  created_at timestamptz not null default now(),
  last_login_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists sounds (
  symbol text primary key,
  data jsonb not null
);

create table if not exists practice_items (
  id text primary key,
  level text not null default 'beginner',
  language text not null default 'sanskrit',
  data jsonb not null
);

create table if not exists attempts (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  item_id text not null,
  target_text text not null default '',
  score integer not null,
  errors jsonb not null default '[]'::jsonb,
  char_results jsonb not null default '[]'::jsonb,
  tip text not null default '',
  recognized_text text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_attempts_user_created on attempts (user_id, created_at desc);

create table if not exists translations (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  source_text text not null,
  source_language text not null default 'auto',
  target_language text not null default 'sanskrit',
  detected_language text not null default 'english',
  translated_text text not null default '',
  sanskrit_text text not null default '',
  transliteration text not null default '',
  word_meanings jsonb not null default '[]'::jsonb,
  grammar_note text not null default '',
  provider text not null default 'groq',
  model text not null default '',
  demo_mode boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_translations_user_created on translations (user_id, created_at desc);

create table if not exists translation_cache (
  cache_key text primary key,
  result jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists rate_limits (
  bucket_id text primary key,
  count integer not null default 1,
  expires_at timestamptz not null
);
create index if not exists idx_rate_limits_expires on rate_limits (expires_at);

create or replace function increment_rate_limit(p_bucket_id text, p_expires_at timestamptz)
returns integer
language plpgsql
as $$
declare
  new_count integer;
begin
  delete from rate_limits where expires_at < now();
  insert into rate_limits (bucket_id, count, expires_at)
  values (p_bucket_id, 1, p_expires_at)
  on conflict (bucket_id)
  do update set count = rate_limits.count + 1
  returning count into new_count;
  return new_count;
end;
$$;

alter table users enable row level security;
alter table sounds enable row level security;
alter table practice_items enable row level security;
alter table attempts enable row level security;
alter table translations enable row level security;
alter table translation_cache enable row level security;
alter table rate_limits enable row level security;

-- Defense in depth: only the backend secret key (service_role) may access tables or call the RPC.
grant usage on schema public to service_role;
grant select, insert, update, delete on table
  users,
  sounds,
  practice_items,
  attempts,
  translations,
  translation_cache,
  rate_limits
to service_role;

revoke execute on function increment_rate_limit(text, timestamptz) from public, anon, authenticated;
grant execute on function increment_rate_limit(text, timestamptz) to service_role;

-- =============================================================================
-- Admin Profile & Control Panel (idempotent additions)
-- =============================================================================

-- 1. Role & suspension columns on users (DB role is the single source of truth)
alter table users
  add column if not exists role text not null default 'user',
  add column if not exists is_suspended boolean not null default false,
  add column if not exists timezone text not null default 'Asia/Kolkata';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'users_role_check'
  ) then
    alter table users add constraint users_role_check check (role in ('user', 'admin'));
  end if;
end $$;

create index if not exists idx_users_role on users (role);

-- 2. Append-only admin audit log
create table if not exists admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_uid text not null,
  actor_email text not null default '',
  action text not null,
  target_type text not null,
  target_id text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_admin_audit_created on admin_audit_logs (created_at desc);
create index if not exists idx_admin_audit_actor on admin_audit_logs (actor_uid, created_at desc);

alter table admin_audit_logs enable row level security;
grant usage on schema public to service_role;
grant select, insert on table admin_audit_logs to service_role;
-- Intentionally NO update/delete grant on admin_audit_logs (append-only audit trail)
revoke update, delete on table admin_audit_logs from public, anon, authenticated, service_role;

-- 3. Runtime app settings / feature flags
create table if not exists app_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by text not null default '',
  updated_at timestamptz not null default now()
);
alter table app_settings enable row level security;
grant select, insert, update, delete on table app_settings to service_role;
