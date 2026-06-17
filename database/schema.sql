-- PetConecta - PostgreSQL local
-- Rode este arquivo uma vez no banco petconecta.

create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  full_name varchar(160) not null,
  email varchar(180) not null unique,
  password_hash text not null,
  phone varchar(40),
  city varchar(120),
  state varchar(2) default 'RS',
  role varchar(30) not null default 'adopter' check (role in ('adopter', 'ong_admin', 'admin', 'volunteer', 'partner')),
  avatar_url text,
  points integer not null default 0,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists ongs (
  id uuid primary key default gen_random_uuid(),
  name varchar(180) not null,
  slug varchar(180) not null unique,
  city varchar(120),
  state varchar(2) default 'RS',
  image_url text,
  rescued_count integer not null default 0,
  pix_key varchar(180),
  whatsapp varchar(40),
  email varchar(180),
  website_url text,
  social_url text,
  description text,
  history text,
  theme_color varchar(20) default '#929FC1',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists pets (
  id uuid primary key default gen_random_uuid(),
  ong_id uuid references ongs(id) on delete set null,
  name varchar(120) not null,
  slug varchar(160) not null unique,
  species varchar(60) not null default 'Cachorro',
  breed varchar(120),
  gender varchar(30),
  age_years integer,
  age_months integer,
  size varchar(60),
  city varchar(120),
  state varchar(2) default 'RS',
  image_url text,
  video_url text,
  status varchar(40) not null default 'available' check (status in ('available', 'adoption_process', 'adopted', 'urgent', 'inactive')),
  status_label varchar(60),
  is_featured boolean not null default false,
  is_urgent boolean not null default false,
  vaccinated boolean not null default false,
  neutered boolean not null default false,
  description text,
  history text,
  tags text[] not null default array[]::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists pet_media (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references pets(id) on delete cascade,
  media_type varchar(20) not null check (media_type in ('image', 'video')),
  url text not null,
  caption text,
  sort_order integer default 0,
  created_at timestamptz not null default now()
);

create table if not exists campaigns (
  id uuid primary key default gen_random_uuid(),
  ong_id uuid references ongs(id) on delete set null,
  title varchar(180) not null,
  campaign_type varchar(60) not null default 'adoption' check (campaign_type in ('adoption', 'donation', 'veterinary_partner', 'store_partner', 'event', 'general')),
  description text,
  goal_text text,
  goal_amount numeric(12,2),
  raised_amount numeric(12,2) not null default 0,
  image_url text,
  starts_at date,
  ends_at date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists partners (
  id uuid primary key default gen_random_uuid(),
  name varchar(180) not null,
  partner_type varchar(60) not null check (partner_type in ('veterinary', 'petshop', 'store', 'sponsor', 'other')),
  city varchar(120),
  state varchar(2) default 'RS',
  description text,
  discount_description text,
  contact_url text,
  whatsapp varchar(40),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists adoption_requests (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references pets(id) on delete cascade,
  adopter_id uuid not null references users(id) on delete cascade,
  ong_id uuid references ongs(id) on delete set null,
  status varchar(40) not null default 'analysis' check (status in ('draft', 'analysis', 'approved', 'rejected', 'completed', 'cancelled')),
  current_step integer not null default 1,
  motivation text,
  home_type varchar(80),
  has_other_pets boolean,
  has_children boolean,
  responsibility_term_accepted_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists adoption_documents (
  id uuid primary key default gen_random_uuid(),
  adoption_request_id uuid not null references adoption_requests(id) on delete cascade,
  document_type varchar(80) not null,
  file_url text,
  status varchar(40) not null default 'pending' check (status in ('pending', 'sent', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists donations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  ong_id uuid references ongs(id) on delete set null,
  campaign_id uuid references campaigns(id) on delete set null,
  amount numeric(12,2) not null,
  payment_method varchar(60) default 'pix',
  status varchar(40) not null default 'pending' check (status in ('pending', 'paid', 'cancelled', 'refunded')),
  donor_name varchar(160),
  donor_email varchar(180),
  message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists favorites (
  user_id uuid not null references users(id) on delete cascade,
  pet_id uuid not null references pets(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, pet_id)
);

create table if not exists forum_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references users(id) on delete set null,
  category varchar(80) default 'Dica',
  title varchar(180),
  body text not null,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists forum_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references forum_posts(id) on delete cascade,
  author_id uuid references users(id) on delete set null,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  ong_id uuid references ongs(id) on delete set null,
  pet_id uuid references pets(id) on delete set null,
  conversation_type varchar(60) not null default 'adoption',
  status varchar(40) not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  sender_id uuid references users(id) on delete set null,
  body text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  title varchar(180) not null,
  body text,
  notification_type varchar(60) default 'general',
  link_url text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists volunteer_slots (
  id uuid primary key default gen_random_uuid(),
  ong_id uuid references ongs(id) on delete set null,
  title varchar(180) not null,
  description text,
  slot_date date not null,
  start_time time,
  end_time time,
  max_volunteers integer default 10,
  created_at timestamptz not null default now()
);

create table if not exists volunteer_signups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  slot_id uuid references volunteer_slots(id) on delete set null,
  ong_id uuid references ongs(id) on delete set null,
  status varchar(40) not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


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

create index if not exists idx_pets_ong_id on pets(ong_id);
create index if not exists idx_pets_species on pets(species);
create index if not exists idx_pets_status on pets(status);
create index if not exists idx_pets_featured on pets(is_featured);
create index if not exists idx_adoption_adopter on adoption_requests(adopter_id);
create index if not exists idx_donations_user on donations(user_id);
create index if not exists idx_forum_created on forum_posts(created_at desc);
create index if not exists idx_messages_conversation on messages(conversation_id, created_at);
create index if not exists idx_notifications_user on notifications(user_id, created_at desc);
create index if not exists idx_users_last_login on users(last_login_at desc);
create index if not exists idx_event_logs_created on event_logs(created_at desc);
create index if not exists idx_event_logs_code on event_logs(event_code, created_at desc);
create index if not exists idx_event_logs_trace on event_logs(trace_id);
create index if not exists idx_adoption_trace_request on adoption_trace_steps(adoption_request_id, step_order, created_at);
create index if not exists idx_video_calls_adoption on video_calls(adoption_request_id, scheduled_at);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_users_updated_at on users;
create trigger trg_users_updated_at before update on users for each row execute function set_updated_at();

drop trigger if exists trg_ongs_updated_at on ongs;
create trigger trg_ongs_updated_at before update on ongs for each row execute function set_updated_at();

drop trigger if exists trg_pets_updated_at on pets;
create trigger trg_pets_updated_at before update on pets for each row execute function set_updated_at();

drop trigger if exists trg_adoption_updated_at on adoption_requests;
create trigger trg_adoption_updated_at before update on adoption_requests for each row execute function set_updated_at();

drop trigger if exists trg_video_calls_updated_at on video_calls;
create trigger trg_video_calls_updated_at before update on video_calls for each row execute function set_updated_at();
