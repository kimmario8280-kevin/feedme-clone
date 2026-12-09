-- Saved articles: a snapshot of a converted page, owner-only access.
create table public.saved_articles (
  id uuid not null default gen_random_uuid() primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  url text not null,
  title text not null,
  author text not null default '',
  domain text not null,
  content text not null,
  saved_at timestamptz not null default now(),
  -- Saving the same URL again updates the existing row.
  unique (user_id, url)
);

create index saved_articles_user_saved_at_idx
  on public.saved_articles (user_id, saved_at desc);

alter table public.saved_articles enable row level security;

-- Data API access: only signed-in users, and only through RLS.
grant select, insert, update, delete on public.saved_articles to authenticated;

create policy "Users can read their own saved articles"
  on public.saved_articles for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can save their own articles"
  on public.saved_articles for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own saved articles"
  on public.saved_articles for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own saved articles"
  on public.saved_articles for delete
  to authenticated
  using ((select auth.uid()) = user_id);
