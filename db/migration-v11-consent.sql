-- v11: record that a user accepted the privacy policy and terms of use (version = date of the texts)
create table if not exists legal_acceptances (
  user_id     uuid not null references users(id) on delete cascade,
  version     text not null,
  lang        text not null default 'en',
  accepted_at timestamptz not null default now(),
  primary key (user_id, version)
);
alter table legal_acceptances enable row level security;
