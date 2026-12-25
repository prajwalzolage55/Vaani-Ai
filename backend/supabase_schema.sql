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
