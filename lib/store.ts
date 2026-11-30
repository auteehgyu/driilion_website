"use client";

import { useSyncExternalStore } from "react";
import { todayNumber, type Difficulty, type Status } from "./game";
import { pushResult } from "./supabase";

export type Result = {
  answer: string;
  guesses: string[];
  status: Status;
  tries: number;
  startedAt: number;
  finishedAt?: number;
};

export type State = {
  profile: { name: string; critter: CritterId };
  results: Record<string, Result>; // keys: daily-<n>, unl-<seed>, pack-<id>-<i>, party-<CODE>
  settings: { hardMode: boolean; highContrast: boolean; reduceMotion: boolean };
  friends: string[];
  /** The open Unlimited puzzle, so a reload resumes it. */
  unlimited: { seed: string; diff: Difficulty } | null;
};

export const CRITTERS = ["mole", "worm", "beetle", "badger"] as const;
export type CritterId = (typeof CRITTERS)[number];

const KEY = "drillion:v1";
const DEFAULT: State = {
  profile: { name: "New digger", critter: "mole" },
  results: {},
  settings: { hardMode: false, highContrast: false, reduceMotion: false },
  friends: ["Pebble", "Marlo", "Quinn"],
  unlimited: null,
};

let state: State = DEFAULT;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...DEFAULT, ...JSON.parse(raw) };
  } catch {
    // Corrupt storage: keep defaults rather than crash the page.
  }
}

export function getState() {
  load();
  return state;
}

export function setState(fn: (s: State) => State) {
  load();
  state = fn(state);
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

export function saveResult(id: string, r: Result) {
  setState((s) => ({ ...s, results: { ...s.results, [id]: r } }));
  if (r.status !== "playing") void pushResult(id, r);
}

export function resetAll() {
  setState(() => DEFAULT);
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      load();
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** Server render sees defaults; the client swaps in saved data after hydration. */
export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => select(getState()), () => select(DEFAULT));
}

// ---------- stats ----------

export function statsFor(results: Record<string, Result>, prefix: string) {
  const done = Object.entries(results).filter(([k, r]) => k.startsWith(prefix) && r.status !== "playing");
  const won = done.filter(([, r]) => r.status === "won");
  const dist: Record<number, number> = {};
  for (const [, r] of won) dist[r.guesses.length] = (dist[r.guesses.length] ?? 0) + 1;
  const avg = won.length ? won.reduce((a, [, r]) => a + r.guesses.length, 0) / won.length : 0;
  return { played: done.length, won: won.length, winRate: done.length ? Math.round((won.length / done.length) * 100) : 0, dist, avg };
}

export function dailyStreaks(results: Record<string, Result>, today: number) {
  const won = new Set(
    Object.entries(results)
      // Only wins finished on the puzzle's own day count; archive catch-up doesn't build streaks.
      .filter(([k, r]) => k.startsWith("daily-") && r.status === "won" && r.finishedAt && todayNumber(r.finishedAt) === Number(k.slice(6)))
      .map(([k]) => Number(k.slice(6))),
  );
  // Today's puzzle still open doesn't break the streak.
  let d = won.has(today) ? today : today - 1;
  let current = 0;
  while (won.has(d)) {
    current++;
    d--;
  }
  let best = 0;
  let run = 0;
  for (const n of [...won].sort((a, b) => a - b)) {
    run = won.has(n - 1) ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return { current, best };
}

export type Achievement = { id: string; name: string; detail: string; earned: boolean };

export function achievements(results: Record<string, Result>, today: number): Achievement[] {
  const all = Object.entries(results).filter(([, r]) => r.status !== "playing");
  const wins = all.filter(([, r]) => r.status === "won");
  const { best } = dailyStreaks(results, today);
  const packs = all.filter(([k, r]) => k.startsWith("pack-") && r.status === "won").length;
  const parties = all.filter(([k]) => k.startsWith("party-")).length;
  return [
    { id: "first", name: "First strike", detail: "Win any puzzle", earned: wins.length >= 1 },
    { id: "ace", name: "Gusher", detail: "Win in 2 guesses or fewer", earned: wins.some(([, r]) => r.guesses.length <= 2) },
    { id: "streak3", name: "Steady drill", detail: "Reach a 3-day daily streak", earned: best >= 3 },
    { id: "streak7", name: "Bedrock", detail: "Reach a 7-day daily streak", earned: best >= 7 },
    { id: "ten", name: "Ten deep", detail: "Win 10 puzzles", earned: wins.length >= 10 },
    { id: "packs", name: "Collector", detail: "Win 12 themed pack puzzles", earned: packs >= 12 },
    { id: "party", name: "Party digger", detail: "Finish a Digger Party match", earned: parties >= 1 },
    { id: "clutch", name: "Last gasp", detail: "Win on your final try", earned: wins.some(([, r]) => r.guesses.length === r.tries) },
  ];
}
