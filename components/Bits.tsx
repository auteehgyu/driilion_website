"use client";

import { useEffect, useState } from "react";
import { msUntilNextDay } from "@/lib/game";
import { rank, type BotResult } from "@/lib/sample";

export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-6">
      <h1 className="font-display text-3xl text-chalk sm:text-4xl">{title}</h1>
      {sub && <p className="mt-1 max-w-prose text-dust">{sub}</p>}
    </div>
  );
}

export function Countdown() {
  const [ms, setMs] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setMs(msUntilNextDay());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  if (ms === null) return <span className="tabular-nums">--:--:--</span>;
  const s = Math.floor(ms / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return <span className="tabular-nums">{`${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`}</span>;
}

export function StatRow({ items }: { items: [string, string | number][] }) {
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {items.map(([k, v]) => (
        <div key={k} className="rounded-2xl bg-loam-3/60 px-3 py-3 text-center">
          <dd className="font-display text-2xl text-chalk">{v}</dd>
          <dt className="text-xs text-dust">{k}</dt>
        </div>
      ))}
    </dl>
  );
}

export function Distribution({ dist, tries, highlight }: { dist: Record<number, number>; tries: number; highlight?: number }) {
  const max = Math.max(1, ...Object.values(dist));
  return (
    <div className="flex flex-col gap-1" aria-label="Guess distribution">
      {Array.from({ length: tries }, (_, i) => {
        const n = dist[i + 1] ?? 0;
        return (
          <div key={i} className="flex items-center gap-2 text-sm">
            <span className="w-3 tabular-nums text-dust">{i + 1}</span>
            <div
              className={`rounded-md px-2 py-0.5 text-right font-bold tabular-nums ${highlight === i + 1 ? "bg-gold text-loam" : "bg-rock text-chalk"}`}
              style={{ width: `${Math.max(8, (n / max) * 100)}%` }}
            >
              {n}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export type BoardRow = BotResult & { you?: boolean };

export function Leaderboard({ rows, tries }: { rows: BoardRow[]; tries: number }) {
  const sorted = rank(rows);
  return (
    <ol className="flex flex-col gap-1">
      {sorted.map((r, i) => (
        <li key={`${i}-${r.name}`} className={`flex items-center gap-3 rounded-xl px-3 py-2 ${r.you ? "bg-gold text-loam" : "bg-loam-3/60"}`}>
          <span className="w-5 font-display tabular-nums">{i + 1}</span>
          <span className="flex-1 truncate font-semibold">{r.name}</span>
          <span className="tabular-nums">{r.guesses ? `${r.guesses}/${tries}` : "X"}</span>
          <span className={`w-14 text-right text-sm tabular-nums ${r.you ? "" : "text-dust"}`}>
            {Math.floor(r.seconds / 60)}:{String(r.seconds % 60).padStart(2, "0")}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function Pips({ level }: { level: 1 | 2 | 3 }) {
  const label = ["Easy", "Medium", "Hard"][level - 1];
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Difficulty: ${label}`} title={label}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={`h-2 w-2 rotate-45 ${i <= level ? "bg-gold" : "bg-loam-3"}`} />
      ))}
    </span>
  );
}
