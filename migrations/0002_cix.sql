-- CIX exchange ledger. Events are append-only; never update payload or hash.
create table if not exists cix_exchanges (
  id text primary key,
  user_id text not null,
  intent jsonb not null,
  status text not null,
  verdict text,
  summary text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
create index if not exists cix_exchanges_user_id_idx on cix_exchanges (user_id, created_at desc);

create table if not exists cix_events (
  id text primary key,
  user_id text not null,
  exchange_id text not null,
  seq integer not null,
  kind text not null,
  prev_hash text,
  hash text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  unique (exchange_id, seq)
);
create index if not exists cix_events_exchange_idx on cix_events (exchange_id, seq);
create index if not exists cix_events_user_idx on cix_events (user_id, created_at desc);

create table if not exists cix_artifacts (
  id text primary key,
  user_id text not null,
  exchange_id text not null,
  kind text not null,
  ref text not null,
  content text not null,
  hash text not null,
  status text not null,
  created_at timestamptz not null default now()
);
create index if not exists cix_artifacts_user_idx on cix_artifacts (user_id, created_at desc);

create table if not exists cix_evidence (
  id text primary key,
  user_id text not null,
  exchange_id text not null,
  source_kind text not null,
  source_name text not null,
  trust text not null,
  hash text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists cix_evidence_exchange_idx on cix_evidence (exchange_id);
