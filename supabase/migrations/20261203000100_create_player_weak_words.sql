-- Independent, account-scoped weak-word notebook.
-- One aggregate row per account + word; miss events are idempotent across retries.
create table if not exists public.player_weak_words (
  user_id uuid not null references auth.users(id) on delete cascade,
  word_code text not null,
  mistakes integer not null check (mistakes > 0),
  first_missed_at bigint not null check (first_missed_at >= 0),
  last_missed_at bigint not null check (last_missed_at >= first_missed_at),
  primary key (user_id, word_code)
);

create table if not exists public.player_weak_word_events (
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id uuid not null,
  word_code text not null,
  occurred_at bigint not null check (occurred_at >= 0),
  primary key (user_id, event_id)
);

create table if not exists public.player_weak_word_migrations (
  user_id uuid primary key references auth.users(id) on delete cascade,
  legacy_imported_at timestamptz not null default now()
);

alter table public.player_weak_words enable row level security;
alter table public.player_weak_word_events enable row level security;
alter table public.player_weak_word_migrations enable row level security;

revoke all on public.player_weak_words from anon, public;
revoke all on public.player_weak_word_events from anon, public;
revoke all on public.player_weak_word_migrations from anon, public;
grant select, insert, update, delete on public.player_weak_words to authenticated;
grant select, insert on public.player_weak_word_events to authenticated;
grant select, insert on public.player_weak_word_migrations to authenticated;

drop policy if exists "Players read their weak words" on public.player_weak_words;
create policy "Players read their weak words" on public.player_weak_words
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Players delete their weak words" on public.player_weak_words;
create policy "Players delete their weak words" on public.player_weak_words
  for delete to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Players insert their weak words" on public.player_weak_words;
create policy "Players insert their weak words" on public.player_weak_words
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Players update their weak words" on public.player_weak_words;
create policy "Players update their weak words" on public.player_weak_words
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Players read their weak word events" on public.player_weak_word_events;
create policy "Players read their weak word events" on public.player_weak_word_events
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Players record their weak word events" on public.player_weak_word_events;
create policy "Players record their weak word events" on public.player_weak_word_events
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Players read their weak word migration" on public.player_weak_word_migrations;
create policy "Players read their weak word migration" on public.player_weak_word_migrations
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Players claim their weak word migration" on public.player_weak_word_migrations;
create policy "Players claim their weak word migration" on public.player_weak_word_migrations
  for insert to authenticated with check ((select auth.uid()) = user_id);

create or replace function public.record_player_weak_word_mistake(
  p_event_id uuid,
  p_word_code text,
  p_occurred_at bigint
)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_inserted integer;
begin
  if v_user_id is null then
    raise exception 'authentication required';
  end if;
  if p_word_code !~ '^WQI-[A-Z0-9-]+$' or p_occurred_at < 0 then
    raise exception 'invalid weak word event';
  end if;

  insert into public.player_weak_word_events(user_id, event_id, word_code, occurred_at)
  values (v_user_id, p_event_id, p_word_code, p_occurred_at)
  on conflict (user_id, event_id) do nothing;

  get diagnostics v_inserted = row_count;
  if v_inserted = 0 then
    return;
  end if;

  insert into public.player_weak_words(
    user_id, word_code, mistakes, first_missed_at, last_missed_at
  ) values (
    v_user_id, p_word_code, 1, p_occurred_at, p_occurred_at
  )
  on conflict (user_id, word_code) do update set
    mistakes = public.player_weak_words.mistakes + 1,
    first_missed_at = least(public.player_weak_words.first_missed_at, excluded.first_missed_at),
    last_missed_at = greatest(public.player_weak_words.last_missed_at, excluded.last_missed_at);
end;
$$;

revoke all on function public.record_player_weak_word_mistake(uuid, text, bigint) from public, anon;
grant execute on function public.record_player_weak_word_mistake(uuid, text, bigint) to authenticated;

create or replace function public.merge_player_weak_words(p_entries jsonb)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_entry jsonb;
  v_code text;
  v_mistakes integer;
  v_first bigint;
  v_last bigint;
  v_inserted integer;
begin
  if v_user_id is null then raise exception 'authentication required'; end if;
  if jsonb_typeof(p_entries) <> 'array' or jsonb_array_length(p_entries) > 1516 then
    raise exception 'invalid legacy weak word import';
  end if;
  insert into public.player_weak_word_migrations(user_id)
  values (v_user_id) on conflict (user_id) do nothing;
  get diagnostics v_inserted = row_count;
  if v_inserted = 0 then return; end if;
  for v_entry in select value from jsonb_array_elements(p_entries)
  loop
    v_code := v_entry->>'wordCode';
    v_mistakes := (v_entry->>'mistakes')::integer;
    v_first := (v_entry->>'firstMissedAt')::bigint;
    v_last := (v_entry->>'lastMissedAt')::bigint;
    if v_code !~ '^WQI-[A-Z0-9-]+$' or v_mistakes < 1 or
       v_first < 0 or v_last < v_first then
      raise exception 'invalid legacy weak word entry';
    end if;
    insert into public.player_weak_words(
      user_id, word_code, mistakes, first_missed_at, last_missed_at
    ) values (v_user_id, v_code, v_mistakes, v_first, v_last)
    on conflict (user_id, word_code) do update set
      mistakes = greatest(public.player_weak_words.mistakes, excluded.mistakes),
      first_missed_at = least(public.player_weak_words.first_missed_at, excluded.first_missed_at),
      last_missed_at = greatest(public.player_weak_words.last_missed_at, excluded.last_missed_at);
  end loop;
end;
$$;
revoke all on function public.merge_player_weak_words(jsonb) from public, anon;
grant execute on function public.merge_player_weak_words(jsonb) to authenticated;
