"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Result } from "./store";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** null until the keys are set in .env.local; the app then runs on device storage only. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

export async function pushResult(puzzleId: string, r: Result) {
  if (!supabase) return;
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  const { error } = await supabase.from("results").upsert({
    user_id: data.user.id,
    puzzle_id: puzzleId,
    answer: r.answer,
    guesses: r.guesses,
    status: r.status,
    tries: r.tries,
    started_at: new Date(r.startedAt).toISOString(),
    finished_at: r.finishedAt ? new Date(r.finishedAt).toISOString() : null,
  });
  if (error) console.warn("Drillion: result not synced", error.message);
}

export async function pullResults(): Promise<Record<string, Result>> {
  if (!supabase) return {};
  const { data, error } = await supabase.from("results").select("*");
  if (error || !data) return {};
  return Object.fromEntries(
    data.map((row) => [
      row.puzzle_id,
      {
        answer: row.answer,
        guesses: row.guesses,
        status: row.status,
        tries: row.tries,
        startedAt: Date.parse(row.started_at),
        finishedAt: row.finished_at ? Date.parse(row.finished_at) : undefined,
      } satisfies Result,
    ]),
  );
}
