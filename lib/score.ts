// Pure scoring logic, no data imports, so it can be tested with plain node.
export type Mark = "gold" | "gem" | "rock";
export type Status = "playing" | "won" | "lost";

export const WORD_LEN = 5;

/** Two-pass scoring so repeated letters are counted correctly. */
export function score(guess: string, answer: string): Mark[] {
  const marks: Mark[] = Array(WORD_LEN).fill("rock");
  const left: Record<string, number> = {};
  for (let i = 0; i < WORD_LEN; i++) {
    if (guess[i] === answer[i]) marks[i] = "gold";
    else left[answer[i]] = (left[answer[i]] ?? 0) + 1;
  }
  for (let i = 0; i < WORD_LEN; i++) {
    if (marks[i] !== "gold" && left[guess[i]]) {
      marks[i] = "gem";
      left[guess[i]]--;
    }
  }
  return marks;
}

/** Best mark per letter, for keyboard colouring. */
export function letterMarks(guesses: string[], answer: string) {
  const rank: Record<Mark, number> = { rock: 0, gem: 1, gold: 2 };
  const out: Record<string, Mark> = {};
  for (const g of guesses) {
    score(g, answer).forEach((m, i) => {
      const prev = out[g[i]];
      if (!prev || rank[m] > rank[prev]) out[g[i]] = m;
    });
  }
  return out;
}

/** Hard mode: found gold letters stay put, found gems must be reused. Returns an error or null. */
export function hardModeError(guess: string, guesses: string[], answer: string): string | null {
  for (const g of guesses) {
    const marks = score(g, answer);
    for (let i = 0; i < WORD_LEN; i++) {
      if (marks[i] === "gold" && guess[i] !== g[i]) return `Letter ${i + 1} must be ${g[i].toUpperCase()}`;
    }
    for (let i = 0; i < WORD_LEN; i++) {
      if (marks[i] === "gem" && !guess.includes(g[i])) return `Guess must contain ${g[i].toUpperCase()}`;
    }
  }
  return null;
}

/** FNV-1a: stable string hash so every player gets the same word for a seed. */
export function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

