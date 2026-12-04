-- Learning Local database schema (PostgreSQL / Supabase)
-- The server connects with a privileged role, so Row Level Security is enabled
-- with no public policies: nothing is reachable through the public API.

create table if not exists users (
  id          uuid primary key default gen_random_uuid(),
  pi_uid      text unique not null,
  username    text not null,
  created_at  timestamptz not null default now(),
  last_login  timestamptz not null default now()
);

create extension if not exists btree_gist;

-- Cities (general location only; exact meeting places are never stored on public rows).
create table if not exists cities (
  id       serial primary key,
  name     text not null,
  country  text not null,
  lat      double precision not null,
  lng      double precision not null,
  tz       text not null default 'Africa/Porto-Novo',
  unique (name, country)
);
insert into cities (name, country, lat, lng, tz) values
  ('Cotonou','Benin',6.3703,2.3912,'Africa/Porto-Novo'),
  ('Porto-Novo','Benin',6.4969,2.6289,'Africa/Porto-Novo'),
  ('Abomey-Calavi','Benin',6.4485,2.3557,'Africa/Porto-Novo'),
  ('Ouidah','Benin',6.3629,2.0851,'Africa/Porto-Novo'),
  ('Bohicon','Benin',7.1783,2.0667,'Africa/Porto-Novo'),
  ('Abomey','Benin',7.1829,1.9912,'Africa/Porto-Novo'),
  ('Parakou','Benin',9.3372,2.6303,'Africa/Porto-Novo'),
  ('Djougou','Benin',9.7085,1.6660,'Africa/Porto-Novo'),
  ('Natitingou','Benin',10.3042,1.3796,'Africa/Porto-Novo'),
  ('Lokossa','Benin',6.6386,1.7167,'Africa/Porto-Novo'),
  ('Lome','Togo',6.1725,1.2314,'Africa/Lome'),
  ('Accra','Ghana',5.6037,-0.1870,'Africa/Accra'),
  ('Lagos','Nigeria',6.5244,3.3792,'Africa/Lagos'),
  ('Abidjan','Cote d''Ivoire',5.3600,-4.0083,'Africa/Abidjan'),
  ('Dakar','Senegal',14.7167,-17.4677,'Africa/Dakar'),
  ('Paris','France',48.8566,2.3522,'Europe/Paris'),
  ('Manila','Philippines',14.5995,120.9842,'Asia/Manila'),
  ('Jakarta','Indonesia',-6.2088,106.8456,'Asia/Jakarta')
on conflict do nothing;

alter table users add column if not exists display_name text not null default '' check (char_length(display_name) <= 40);
alter table users add column if not exists bio text not null default '' check (char_length(bio) <= 600);
alter table users add column if not exists skills text not null default '' check (char_length(skills) <= 200);
alter table users add column if not exists city_id int references cities(id);
alter table users add column if not exists photo text;

create table if not exists lessons (
  id            uuid primary key default gen_random_uuid(),
  tutor_id      uuid not null references users(id),
  title         text not null check (char_length(title) between 3 and 80),
  description   text not null check (char_length(description) between 10 and 1500),
  category      text not null,
  level         text not null default 'all',
  language      text not null default 'English',
  mode          text not null default 'online' check (mode in ('online','in_person','both')),
  location      text not null default '',
  city_id       int references cities(id),
  price_pi      numeric(14,7) not null check (price_pi > 0),
  duration_min  int not null check (duration_min between 15 and 600),
  active        boolean not null default true,
  created_at    timestamptz not null default now()
);
create index if not exists lessons_active_idx on lessons (active, category, created_at desc);
create index if not exists lessons_tutor_idx on lessons (tutor_id);
create index if not exists lessons_city_idx on lessons (city_id);

-- Weekly availability in the tutor's local time (minutes from midnight).
create table if not exists availability (
  id         uuid primary key default gen_random_uuid(),
  tutor_id   uuid not null references users(id),
  weekday    int not null check (weekday between 0 and 6),   -- 0 = Sunday
  start_min  int not null check (start_min between 0 and 1439),
  end_min    int not null check (end_min between 1 and 1440),
  check (end_min > start_min)
);
create index if not exists availability_tutor_idx on availability (tutor_id);

-- status: pending (awaiting payment) -> paid (awaiting teacher) -> confirmed -> completed
--         cancelled / refunded / disputed
create table if not exists bookings (
  id             uuid primary key default gen_random_uuid(),
  lesson_id      uuid not null references lessons(id),
  learner_id     uuid not null references users(id),
  tutor_id       uuid not null references users(id),
  price_pi       numeric(14,7) not null check (price_pi > 0),
  starts_at      timestamptz not null,
  ends_at        timestamptz not null,
  status         text not null default 'pending'
                 check (status in ('pending','paid','confirmed','completed','cancelled','refunded','disputed')),
  note           text not null default '',
  meeting_info   text not null default '',
  hold_expires_at timestamptz,
  pi_payment_id  text unique,
  txid           text,
  payout_pi      numeric(14,7) not null default 0,
  payout_status  text not null default 'none' check (payout_status in ('none','pending','paid')),
  payout_txid    text,
  refund_pi      numeric(14,7) not null default 0,
  refund_status  text not null default 'none' check (refund_status in ('none','pending','paid')),
  refund_txid    text,
  cancel_reason  text not null default '',
  created_at     timestamptz not null default now(),
  paid_at        timestamptz,
  confirmed_at   timestamptz,
  completed_at   timestamptz,
  check (ends_at > starts_at),
  -- A teacher can never be booked twice for overlapping time (pending holds, paid, confirmed...).
  exclude using gist (tutor_id with =, tstzrange(starts_at, ends_at, '[)') with &&)
    where (status in ('pending','paid','confirmed','completed','disputed'))
);
create index if not exists bookings_learner_idx on bookings (learner_id, created_at desc);
create index if not exists bookings_tutor_idx on bookings (tutor_id, created_at desc);
create index if not exists bookings_lesson_idx on bookings (lesson_id);
create index if not exists bookings_status_idx on bookings (status);

-- Transparent audit trail shown to both parties.
create table if not exists booking_events (
  id          bigserial primary key,
  booking_id  uuid not null references bookings(id),
  kind        text not null,
  actor       text not null default 'system',
  detail      text not null default '',
  created_at  timestamptz not null default now()
);
create index if not exists booking_events_idx on booking_events (booking_id, id);

create table if not exists disputes (
  id           uuid primary key default gen_random_uuid(),
  booking_id   uuid not null references bookings(id),
  opened_by    uuid not null references users(id),
  reason       text not null check (char_length(reason) between 5 and 800),
  status       text not null default 'open' check (status in ('open','resolved')),
  outcome      text check (outcome in ('refund','pay_tutor')),
  admin_note   text not null default '',
  created_at   timestamptz not null default now(),
  resolved_at  timestamptz
);
create unique index if not exists disputes_one_open on disputes (booking_id) where status = 'open';

create table if not exists reviews (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid unique not null references bookings(id),
  lesson_id   uuid not null references lessons(id),
  learner_id  uuid not null references users(id),
  rating      int not null check (rating between 1 and 5),
  comment     text not null default '' check (char_length(comment) <= 600),
  created_at  timestamptz not null default now()
);
create index if not exists reviews_lesson_idx on reviews (lesson_id, created_at desc);

create table if not exists favorites (
  user_id    uuid not null references users(id),
  tutor_id   uuid not null references users(id),
  created_at timestamptz not null default now(),
  primary key (user_id, tutor_id)
);

create table if not exists requests (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references users(id),
  title        text not null check (char_length(title) between 3 and 80),
  description  text not null default '' check (char_length(description) <= 800),
  category     text not null,
  budget_pi    numeric(14,7) check (budget_pi is null or budget_pi > 0),
  status       text not null default 'open' check (status in ('open','closed')),
  created_at   timestamptz not null default now()
);
create index if not exists requests_open_idx on requests (status, created_at desc);

alter table users           enable row level security;
alter table cities          enable row level security;
alter table lessons         enable row level security;
alter table availability    enable row level security;
alter table bookings        enable row level security;
alter table booking_events  enable row level security;
alter table disputes        enable row level security;
alter table reviews         enable row level security;
alter table favorites       enable row level security;
alter table requests        enable row level security;
