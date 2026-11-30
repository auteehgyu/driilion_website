-- Drillion: run once in the Supabase SQL editor.
create table if not exists public.results (
  user_id uuid not null references auth.users (id) on delete cascade,
  puzzle_id text not null,
  answer text not null,
  guesses text[] not null default '{}',
  status text not null check (status in ('playing', 'won', 'lost')),
  tries int not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  primary key (user_id, puzzle_id)
);

alter table public.results enable row level security;

create policy "own results: read" on public.results for select using (auth.uid() = user_id);
create policy "own results: insert" on public.results for insert with check (auth.uid() = user_id);
create policy "own results: update" on public.results for update using (auth.uid() = user_id);
