-- v10: Testnet test module (testers list, feedback) and the payment incident queue. Replayable.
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
