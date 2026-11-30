import { hash } from "./game";

// Sample diggers used for leaderboards until real friends sync through Supabase.
export const SAMPLE_PLAYERS = ["Pebble", "Marlo", "Quinn", "Juno", "Basalt", "Tamsin", "Rook", "Ines", "Ottilie", "Kade"];

export type BotResult = { name: string; guesses: number | null; seconds: number };

/** Deterministic: the same player always gets the same result for the same puzzle. */
export function botResult(name: string, puzzleId: string, tries: number): BotResult {
  const h = hash(`${name}:${puzzleId}`);
  const roll = h % 100;
  // Rough real-world spread: most solve in 3-5.
  const guesses = roll < 4 ? 2 : roll < 26 ? 3 : roll < 62 ? 4 : roll < 84 ? 5 : roll < 93 ? 6 : null;
  return {
    name,
    guesses: guesses !== null && guesses <= tries ? guesses : null,
    seconds: 40 + ((h >>> 8) % 260),
  };
}

export function rank<T extends { guesses: number | null; seconds: number }>(rows: T[]) {
  return [...rows].sort((a, b) => (a.guesses ?? 99) - (b.guesses ?? 99) || a.seconds - b.seconds);
}

/** Rivals in a Digger Party room: 3-5 sample players picked from the room code. */
export function partyRivals(code: string) {
  const h = hash(`room:${code}`);
  const count = 3 + (h % 3);
  const start = (h >>> 4) % SAMPLE_PLAYERS.length;
  return Array.from({ length: count }, (_, i) => SAMPLE_PLAYERS[(start + i * 3) % SAMPLE_PLAYERS.length]);
}
