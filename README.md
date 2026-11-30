# Drillion

A daily word-digging game. Guess the hidden five-letter word; each guess drills one layer deeper.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # scoring logic tests
npm run build      # production build
```

## What's in it

| Page | Route | Notes |
|------|-------|-------|
| Daily Dig | `/` | Same word worldwide per UTC day, countdown, streaks, friends board |
| Unlimited | `/unlimited` | Easy (7 tries), Normal (6), Hard (5, found letters locked) |
| Digger Party | `/party`, `/party/<CODE>` | Room code = shared word; invite link; leaderboard |
| Archive | `/archive`, `/archive/<n>` | Every past daily, difficulty pips, finished/unfinished filter |
| Themed Packs | `/packs`, `/packs/<id>` | 6 packs x 12 levels, unlock in order |
| My Drillion | `/me` | Stats, guess spread, achievements, recent digs |
| Friends | `/friends` | Add/remove, weekly points board, challenge to a party |
| Settings | `/settings` | Name, avatar, hard mode, high contrast, reduce motion, erase data |
| FAQ | `/faq` | How to play |
| Sign in | `/login` | Supabase email + password |

Progress is saved in the browser (`localStorage`, key `drillion:v1`).

## Turning on accounts (Supabase)

1. Run `supabase/schema.sql` in your Supabase project's SQL editor.
2. Create `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
   ```
3. Restart. Sign-in appears; finished puzzles sync to the `results` table and merge back on sign-in.

## Sample data

Until a backend for friends and live rooms exists, friends and party rivals are sample players
(`lib/sample.ts`) with deterministic results, so the same rival always scores the same on a given puzzle.
Swapping them for real players means storing friend links and party rooms in Supabase and reading
other users' `results` rows (needs an RLS policy for friends).

## Words

- `lib/data/answers.txt`: hidden-word pool (common words). Edit, then run `npm run words`.
- `lib/data/valid.json`: every accepted guess, generated from `an-array-of-english-words`.
