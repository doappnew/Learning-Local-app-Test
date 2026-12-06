-- Learning Local Academy v2: per-course subscriptions paid in Pi (2 weeks / 1 month / 3 months),
-- enrollments with learner profile, daily schedule + notifications, progress, memory, quizzes.
-- Idempotent. The course catalog itself lives in code (server/academy/catalog.js).
-- v1 (message packs) never held real data: its tables are dropped.
drop table if exists ai_ledger cascade;
drop table if exists ai_wallets cascade;
drop table if exists ai_purchases cascade;

create table if not exists ai_enrollments (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references users(id),
  course_id   text not null,
  lang        text not null default 'en' check (lang in ('en','fr')),
  created_at  timestamptz not null default now(),
  last_unit   int not null default 0,
  unique (user_id, course_id)
);
alter table ai_enrollments add column if not exists level text not null default 'beginner';
alter table ai_enrollments add column if not exists age int;
alter table ai_enrollments add column if not exists goal text not null default '';
alter table ai_enrollments add column if not exists tz text not null default 'UTC';
alter table ai_enrollments add column if not exists sched_minutes int;
alter table ai_enrollments add column if not exists next_due_at timestamptz;
alter table ai_enrollments add column if not exists sched_slots jsonb;

create table if not exists ai_subscriptions (
  id             uuid primary key default gen_random_uuid(),
  enrollment_id  uuid not null references ai_enrollments(id) on delete cascade,
  user_id        uuid not null references users(id),
  plan_id        text not null,
  price_pi       numeric(14,7) not null check (price_pi > 0),
  days           int not null check (days > 0),
  daily_cap      int not null check (daily_cap > 0),
  status         text not null default 'pending' check (status in ('pending','paid','cancelled')),
  pi_payment_id  text unique,
  txid           text,
  created_at     timestamptz not null default now(),
  paid_at        timestamptz,
  starts_at      timestamptz,
  ends_at        timestamptz
);
create index if not exists ai_subs_enroll_idx on ai_subscriptions (enrollment_id, status, ends_at desc);
create index if not exists ai_subs_user_idx on ai_subscriptions (user_id, created_at desc);

create table if not exists ai_usage (
  enrollment_id  uuid not null references ai_enrollments(id) on delete cascade,
  day            date not null,
  used           int not null default 0 check (used >= 0),
  primary key (enrollment_id, day)
);

create table if not exists ai_notifications (
  id             bigserial primary key,
  user_id        uuid not null references users(id),
  enrollment_id  uuid not null references ai_enrollments(id) on delete cascade,
  kind           text not null default 'lesson_time',
  due_at         timestamptz not null,
  read_at        timestamptz,
  created_at     timestamptz not null default now(),
  unique (enrollment_id, kind, due_at)
);
create index if not exists ai_notif_user_idx on ai_notifications (user_id, read_at, id desc);

create table if not exists ai_unit_material (
  course_id   text not null,
  unit_index  int not null,
  level       text not null check (level in ('beginner','intermediate','advanced')),
  lang        text not null check (lang in ('en','fr')),
  content     text not null,
  created_at  timestamptz not null default now(),
  primary key (course_id, unit_index, level, lang)
);

create table if not exists ai_unit_progress (
  enrollment_id  uuid not null references ai_enrollments(id) on delete cascade,
  unit_index     int not null check (unit_index >= 0),
  status         text not null default 'learning' check (status in ('learning','mastered')),
  best_score     int not null default 0,
  updated_at     timestamptz not null default now(),
  primary key (enrollment_id, unit_index)
);

create table if not exists ai_messages (
  id             bigserial primary key,
  enrollment_id  uuid not null references ai_enrollments(id) on delete cascade,
  unit_index     int not null,
  role           text not null check (role in ('user','assistant')),
  content        text not null,
  created_at     timestamptz not null default now()
);
create index if not exists ai_messages_idx on ai_messages (enrollment_id, unit_index, id);

create table if not exists ai_memory (
  enrollment_id  uuid primary key references ai_enrollments(id) on delete cascade,
  summary        text not null default '',
  turns_since    int not null default 0,
  updated_at     timestamptz not null default now()
);

create table if not exists ai_quizzes (
  id             uuid primary key default gen_random_uuid(),
  enrollment_id  uuid not null references ai_enrollments(id) on delete cascade,
  unit_index     int not null,
  questions      jsonb not null,
  answers        jsonb,
  score          int,
  created_at     timestamptz not null default now(),
  submitted_at   timestamptz
);

create table if not exists ai_reports (
  id          bigserial primary key,
  user_id     uuid not null references users(id),
  message_id  bigint not null references ai_messages(id) on delete cascade,
  note        text not null default '' check (char_length(note) <= 500),
  created_at  timestamptz not null default now()
);

alter table ai_enrollments   enable row level security;
alter table ai_unit_progress enable row level security;
alter table ai_messages      enable row level security;
alter table ai_memory        enable row level security;
alter table ai_quizzes       enable row level security;
alter table ai_reports       enable row level security;

alter table ai_subscriptions enable row level security;
alter table ai_usage         enable row level security;
alter table ai_notifications enable row level security;
alter table ai_unit_material enable row level security;

-- v8: owner settings (prices, tutor instructions, teacher names) and custom module pictures
create table if not exists academy_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists academy_images (
  domain_key text primary key,
  mime text not null,
  data bytea not null,
  updated_at timestamptz not null default now()
);
alter table academy_settings enable row level security;
alter table academy_images   enable row level security;

-- v10 (also in db/migration-v10-test-module.sql)
create table if not exists test_testers (
  id          uuid primary key default gen_random_uuid(),
  pi_username text not null unique,
  label       text not null default '',
  added_at    timestamptz not null default now()
);
create table if not exists test_feedback (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references users(id) on delete cascade,
  category    text not null check (category in ('login','payment','tutor','display','other')),
  text        text not null check (char_length(text) between 1 and 500),
  app_version text not null default '',
  created_at  timestamptz not null default now()
);
create index if not exists test_feedback_user_idx on test_feedback (user_id, created_at desc);
create table if not exists ai_payment_incidents (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references users(id) on delete cascade,
  subscription_id uuid references ai_subscriptions(id) on delete set null,
  pi_payment_id   text,
  txid            text,
  kind            text not null,
  status          text not null default 'open' check (status in ('open','resolved','cancelled')),
  note            text not null default '',
  created_at      timestamptz not null default now()
);
create index if not exists ai_payment_incidents_idx on ai_payment_incidents (status, created_at desc);
alter table test_testers          enable row level security;
alter table test_feedback         enable row level security;
alter table ai_payment_incidents  enable row level security;

-- Testnet test-receive (also in db/migration-test-receive.sql)
create table if not exists test_receive (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  amount numeric(14,7) not null check (amount > 0 and amount <= 1),
  status text not null default 'reserved' check (status in ('reserved','created','submitted','completed','failed')),
  pi_payment_id text unique,
  to_address text,
  txid text,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);
create unique index if not exists test_receive_one_per_user on test_receive (user_id) where status <> 'failed';
create table if not exists test_receive_settings (id int primary key default 1 check (id = 1), closed boolean not null default false, closed_at timestamptz, closed_by text);
insert into test_receive_settings (id) values (1) on conflict do nothing;
-- one-time in-app notices per account (kind: 'invite' | 'received')
create table if not exists test_receive_notices (user_id uuid not null references users(id) on delete cascade, kind text not null, created_at timestamptz not null default now(), primary key (user_id, kind));
alter table test_receive enable row level security;
alter table test_receive_settings enable row level security;
alter table test_receive_notices enable row level security;
-- v11: record that a user accepted the privacy policy and terms of use (version = date of the texts)
create table if not exists legal_acceptances (
  user_id     uuid not null references users(id) on delete cascade,
  version     text not null,
  lang        text not null default 'en',
  accepted_at timestamptz not null default now(),
  primary key (user_id, version)
);
alter table legal_acceptances enable row level security;
