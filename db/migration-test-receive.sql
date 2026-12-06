-- Testnet "test de réception" (A2U: application -> pioneer). Replayable. Not needed on Mainnet.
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
