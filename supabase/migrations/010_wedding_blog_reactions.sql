-- ============================================================================
-- Migration: 010_wedding_blog_reactions.sql
-- Project:   panamawedding2028.com (shared Supabase project: `expatlifepanama`)
-- Purpose:   Adds warm ExpatLifePhilippines-style reactions (heart / thumbs_up)
--            for guest blog posts and comments, restricted strictly to
--            registered wedding members via `public.wedding_is_registered_member()`.
-- ============================================================================

create table if not exists public.wedding_blog_reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references public.wedding_blog_posts (id) on delete cascade,
  comment_id uuid references public.wedding_blog_comments (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  emoji text not null check (emoji in ('heart', 'thumbs_up')),
  created_at timestamptz not null default now(),
  constraint wedding_blog_reactions_single_target check (
    (post_id is not null and comment_id is null)
    or (post_id is null and comment_id is not null)
  )
);

create unique index if not exists wedding_blog_reactions_post_user_emoji_unique
  on public.wedding_blog_reactions (post_id, user_id, emoji)
  where post_id is not null;

create unique index if not exists wedding_blog_reactions_comment_user_emoji_unique
  on public.wedding_blog_reactions (comment_id, user_id, emoji)
  where comment_id is not null;

create index if not exists wedding_blog_reactions_post_id_idx
  on public.wedding_blog_reactions (post_id)
  where post_id is not null;

create index if not exists wedding_blog_reactions_comment_id_idx
  on public.wedding_blog_reactions (comment_id)
  where comment_id is not null;

alter table public.wedding_blog_reactions enable row level security;

drop policy if exists "wedding_blog_reactions_member_select" on public.wedding_blog_reactions;
create policy "wedding_blog_reactions_member_select"
  on public.wedding_blog_reactions
  for select
  to authenticated
  using (public.wedding_is_registered_member());

drop policy if exists "wedding_blog_reactions_member_insert" on public.wedding_blog_reactions;
create policy "wedding_blog_reactions_member_insert"
  on public.wedding_blog_reactions
  for insert
  to authenticated
  with check (
    public.wedding_is_registered_member()
    and user_id = (select auth.uid())
  );

drop policy if exists "wedding_blog_reactions_member_delete" on public.wedding_blog_reactions;
create policy "wedding_blog_reactions_member_delete"
  on public.wedding_blog_reactions
  for delete
  to authenticated
  using (
    public.wedding_is_registered_member()
    and (user_id = (select auth.uid()) or public.wedding_is_admin())
  );

-- Atomic toggle helper scoped to authenticated registered wedding members
create or replace function public.wedding_toggle_blog_reaction(
  p_post_id uuid default null,
  p_comment_id uuid default null,
  p_emoji text default 'heart'
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := (select auth.uid());
  v_existing uuid;
begin
  if v_uid is null or not public.wedding_is_registered_member() then
    raise exception 'Unauthorized.';
  end if;

  if p_emoji not in ('heart', 'thumbs_up') then
    raise exception 'Invalid reaction emoji.';
  end if;

  if (p_post_id is null and p_comment_id is null)
     or (p_post_id is not null and p_comment_id is not null) then
    raise exception 'Provide exactly one of post_id or comment_id.';
  end if;

  if p_post_id is not null then
    select id into v_existing
    from public.wedding_blog_reactions
    where post_id = p_post_id and user_id = v_uid and emoji = p_emoji
    limit 1;
  else
    select id into v_existing
    from public.wedding_blog_reactions
    where comment_id = p_comment_id and user_id = v_uid and emoji = p_emoji
    limit 1;
  end if;

  if v_existing is not null then
    delete from public.wedding_blog_reactions where id = v_existing;
    return jsonb_build_object('active', false);
  end if;

  insert into public.wedding_blog_reactions (post_id, comment_id, user_id, emoji)
  values (p_post_id, p_comment_id, v_uid, p_emoji);

  return jsonb_build_object('active', true);
end;
$$;

revoke all on function public.wedding_toggle_blog_reaction(uuid, uuid, text) from public;
grant execute on function public.wedding_toggle_blog_reaction(uuid, uuid, text) to authenticated;
