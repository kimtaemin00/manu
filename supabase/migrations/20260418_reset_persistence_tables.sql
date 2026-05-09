begin;

create extension if not exists pgcrypto;

drop trigger if exists fan_mom_votes_set_updated_at on public.fan_mom_votes;
drop trigger if exists notification_subscriptions_set_updated_at on public.notification_subscriptions;

drop table if exists public.fan_mom_votes;
drop table if exists public.notification_subscriptions;

create table public.fan_mom_votes (
  id uuid primary key default gen_random_uuid(),
  fixture_id text not null,
  player_id text not null,
  player_name text not null,
  voter_key text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint fan_mom_votes_fixture_voter_key_key unique (fixture_id, voter_key)
);

create index fan_mom_votes_fixture_id_idx
  on public.fan_mom_votes (fixture_id);

create table public.notification_subscriptions (
  id uuid primary key default gen_random_uuid(),
  fixture_id text not null,
  topic text not null check (topic in ('kickoff', 'goal', 'lineup')),
  channel text not null check (channel in ('web-push', 'email')),
  target text,
  subscriber_key text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint notification_subscriptions_unique_subscription
    unique (fixture_id, topic, channel, subscriber_key)
);

create index notification_subscriptions_fixture_id_idx
  on public.notification_subscriptions (fixture_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create trigger fan_mom_votes_set_updated_at
before update on public.fan_mom_votes
for each row execute function public.set_updated_at();

create trigger notification_subscriptions_set_updated_at
before update on public.notification_subscriptions
for each row execute function public.set_updated_at();

commit;
