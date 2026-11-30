import answers from "./data/answers.json";
import valid from "./data/valid.json";

export const ANSWERS: string[] = answers;
const VALID = new Set<string>(valid as string[]);

export * from "./score";
import { WORD_LEN, hash, score, type Mark } from "./score";

export function isValidWord(w: string) {
  return VALID.has(w.toLowerCase());
}

export function wordForSeed(seed: string, pool: string[] = ANSWERS) {
  return pool[hash(seed) % pool.length];
}

// Day 1 = 2026-01-01 UTC. Same number worldwide, so everyone digs the same daily word.
const EPOCH = Date.UTC(2026, 0, 1);
const DAY = 86_400_000;

export function todayNumber(now = Date.now()) {
  return Math.floor((now - EPOCH) / DAY) + 1;
}

export function dailyWord(n: number) {
  return wordForSeed(`daily-${n}`);
}

export function dateOfDay(n: number) {
  return new Date(EPOCH + (n - 1) * DAY);
}

export function msUntilNextDay(now = Date.now()) {
  return DAY - ((now - EPOCH) % DAY);
}

export const DIFFICULTY = {
  easy: { label: "Easy", tries: 7, hard: false },
  normal: { label: "Normal", tries: 6, hard: false },
  hard: { label: "Hard", tries: 5, hard: true },
} as const;
export type Difficulty = keyof typeof DIFFICULTY;

export function shareText(title: string, guesses: string[], answer: string, tries: number, won: boolean) {
  const icon: Record<Mark, string> = { gold: "🟨", gem: "🟩", rock: "⬛" };
  const rows = guesses.map((g) => score(g, answer).map((m) => icon[m]).join(""));
  return `${title} ${won ? guesses.length : "X"}/${tries} ⛏️\n${rows.join("\n")}`;
}

export function randomCode(len = 6) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

/** Rough difficulty 1-3: rare letters and repeated letters make a word harder to dig. */
export function wordDifficulty(w: string): 1 | 2 | 3 {
  const rare = [...w].filter((c) => "jqxzvkwyfbh".includes(c)).length;
  const repeats = WORD_LEN - new Set(w).size;
  const pts = rare + repeats * 1.5;
  return pts >= 2 ? 3 : pts >= 1 ? 2 : 1;
}
