begin;

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.fan_mom_votes (
  id uuid primary key default gen_random_uuid(),
  fixture_id text not null,
  player_id text not null,
  player_name text not null,
  voter_key text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint fan_mom_votes_fixture_voter_key_key unique (fixture_id, voter_key)
);

create index if not exists fan_mom_votes_fixture_id_idx
  on public.fan_mom_votes (fixture_id);

drop trigger if exists fan_mom_votes_set_updated_at on public.fan_mom_votes;
create trigger fan_mom_votes_set_updated_at
before update on public.fan_mom_votes
for each row execute function public.set_updated_at();

create table if not exists public.notification_subscriptions (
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

create index if not exists notification_subscriptions_fixture_id_idx
  on public.notification_subscriptions (fixture_id);

drop trigger if exists notification_subscriptions_set_updated_at on public.notification_subscriptions;
create trigger notification_subscriptions_set_updated_at
before update on public.notification_subscriptions
for each row execute function public.set_updated_at();

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null unique,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  slug text not null unique,
  title text not null,
  content text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

create table if not exists public.community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.community_comments(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

create index if not exists profiles_nickname_idx
  on public.profiles (nickname);

create index if not exists community_posts_slug_idx
  on public.community_posts (slug);

create index if not exists community_posts_created_at_idx
  on public.community_posts (created_at desc);

create index if not exists community_comments_post_id_created_at_idx
  on public.community_comments (post_id, created_at asc);

create index if not exists community_comments_parent_id_idx
  on public.community_comments (parent_id);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists community_posts_set_updated_at on public.community_posts;
create trigger community_posts_set_updated_at
before update on public.community_posts
for each row execute function public.set_updated_at();

drop trigger if exists community_comments_set_updated_at on public.community_comments;
create trigger community_comments_set_updated_at
before update on public.community_comments
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;

drop policy if exists "profiles are publicly readable" on public.profiles;
create policy "profiles are publicly readable"
on public.profiles
for select
using (true);

drop policy if exists "users can insert own profile" on public.profiles;
create policy "users can insert own profile"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

drop policy if exists "users can update own profile" on public.profiles;
create policy "users can update own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "community posts are publicly readable" on public.community_posts;
create policy "community posts are publicly readable"
on public.community_posts
for select
using (deleted_at is null);

drop policy if exists "authenticated users can create community posts" on public.community_posts;
create policy "authenticated users can create community posts"
on public.community_posts
for insert
to authenticated
with check (auth.uid() = author_id);

drop policy if exists "authors can update their community posts" on public.community_posts;
create policy "authors can update their community posts"
on public.community_posts
for update
to authenticated
using (auth.uid() = author_id)
with check (auth.uid() = author_id);

drop policy if exists "authors can delete their community posts" on public.community_posts;
create policy "authors can delete their community posts"
on public.community_posts
for delete
to authenticated
using (auth.uid() = author_id);

drop policy if exists "community comments are publicly readable" on public.community_comments;
create policy "community comments are publicly readable"
on public.community_comments
for select
using (
  exists (
    select 1
    from public.community_posts post
    where post.id = post_id
      and post.deleted_at is null
  )
);

drop policy if exists "authenticated users can create community comments" on public.community_comments;
create policy "authenticated users can create community comments"
on public.community_comments
for insert
to authenticated
with check (
  auth.uid() = author_id
  and exists (
    select 1
    from public.community_posts post
    where post.id = post_id
      and post.deleted_at is null
  )
);

drop policy if exists "authors can update their community comments" on public.community_comments;
create policy "authors can update their community comments"
on public.community_comments
for update
to authenticated
using (auth.uid() = author_id)
with check (auth.uid() = author_id);

drop policy if exists "authors can delete their community comments" on public.community_comments;
create policy "authors can delete their community comments"
on public.community_comments
for delete
to authenticated
using (auth.uid() = author_id);

commit;
