-- Grants, reflections, and canonical facts. Append-only after insert.
create table if not exists cix_grants (
  id text primary key,
  user_id text not null,
  exchange_id text not null,
  decision_id text not null,
  participant_id text not null,
  artifact_ref text not null,
  allows jsonb not null,
  consumed boolean not null default false,
  issued_at timestamptz not null default now(),
  expires_at timestamptz
);
create index if not exists cix_grants_user_idx on cix_grants (user_id, issued_at desc);

create table if not exists cix_reflections (
  id text primary key,
  user_id text not null,
  exchange_id text not null,
  inbound_kind text not null,
  observation text not null,
  does_not text not null,
  recommends text not null,
  created_at timestamptz not null default now()
);
create index if not exists cix_reflections_user_idx on cix_reflections (user_id, created_at desc);

create table if not exists cix_canonical (
  id text primary key,
  user_id text not null,
  exchange_id text not null,
  kind text not null,
  statement text not null,
  artifact_ref text not null,
  grant_id text not null,
  hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists cix_canonical_user_idx on cix_canonical (user_id, created_at desc);
