# WORD QUEST INFINITY — 苦手単語帳の専用保存設定

The notebook now uses a dedicated Supabase store, separate from the game's main save snapshot.

## One-time Supabase setup

1. Open the Supabase project used by the game.
2. Open **SQL Editor** and create a new query.
3. Open `supabase/migrations/20261203000100_create_player_weak_words.sql` in this repository.
4. Copy the complete SQL file into the SQL Editor and run it.
5. Confirm that these tables exist:
   - `player_weak_words`
   - `player_weak_word_events`
   - `player_weak_word_migrations`
6. Confirm that these RPC functions exist:
   - `record_player_weak_word_mistake`
   - `merge_player_weak_words`

The migration enables row-level security. Every table row is scoped to `auth.uid()`; browser clients cannot read or change another account's notebook.

## What the new flow does

- The battle page records each wrong-answer event in an account-specific local queue immediately.
- A stable event UUID makes retries idempotent, so a delayed network response cannot double-count the same mistake.
- Supabase updates the per-word counter atomically.
- The notebook reads the same repository as the battle page.
- Offline events and mastered-word deletions stay queued until the connection returns.
- A one-time migration imports only legacy entries proven to belong to the signed-in account.
- The main game save remains as a temporary compatibility mirror; it is no longer the notebook's source of truth.

## Important

Do not delete browser data or the existing `word-fall-quest.save.v1` key during migration. The old save is retained as the source for the one-time import. The new repository does not automatically import unowned legacy entries because their account cannot be proven.
