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
