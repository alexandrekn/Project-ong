-- Migração para projetos que já tinham o banco antigo rodando.
-- Se você rodou database/schema.sql do zero, esta migração não é necessária.

create extension if not exists pgcrypto;

alter table users add column if not exists last_login_at timestamptz;

create table if not exists event_logs (
  id uuid primary key default gen_random_uuid(),
  trace_id uuid,
  event_code varchar(80) not null,
  event_type varchar(80) not null default 'business',
  severity varchar(20) not null default 'info' check (severity in ('debug', 'info', 'warn', 'error')),
  user_id uuid references users(id) on delete set null,
  user_name varchar(180),
  action varchar(180) not null,
  entity_type varchar(80),
  entity_id uuid,
  entity_name varchar(180),
  description text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists adoption_trace_steps (
  id uuid primary key default gen_random_uuid(),
  adoption_request_id uuid not null references adoption_requests(id) on delete cascade,
  pet_id uuid references pets(id) on delete set null,
  ong_id uuid references ongs(id) on delete set null,
  actor_user_id uuid references users(id) on delete set null,
  trace_id uuid,
  step_code varchar(80) not null,
  step_order integer not null,
  title varchar(180) not null,
  description text,
  status varchar(40) not null default 'completed' check (status in ('pending', 'completed', 'failed', 'skipped')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists video_calls (
  id uuid primary key default gen_random_uuid(),
  adoption_request_id uuid references adoption_requests(id) on delete cascade,
  pet_id uuid references pets(id) on delete set null,
  ong_id uuid references ongs(id) on delete set null,
  user_id uuid references users(id) on delete set null,
  scheduled_at timestamptz not null,
  meeting_url text,
  status varchar(40) not null default 'scheduled' check (status in ('scheduled', 'completed', 'cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_users_last_login on users(last_login_at desc);
create index if not exists idx_event_logs_created on event_logs(created_at desc);
create index if not exists idx_event_logs_code on event_logs(event_code, created_at desc);
create index if not exists idx_event_logs_trace on event_logs(trace_id);
create index if not exists idx_adoption_trace_request on adoption_trace_steps(adoption_request_id, step_order, created_at);
create index if not exists idx_video_calls_adoption on video_calls(adoption_request_id, scheduled_at);

drop trigger if exists trg_video_calls_updated_at on video_calls;
create trigger trg_video_calls_updated_at before update on video_calls for each row execute function set_updated_at();
