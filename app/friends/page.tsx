"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import Critter from "@/components/Critter";
import { PageTitle, type BoardRow } from "@/components/Bits";
import { toast } from "@/components/Toast";
import { hash, randomCode } from "@/lib/game";
import { useToday } from "@/lib/useToday";
import { SAMPLE_PLAYERS, botResult } from "@/lib/sample";
import { CRITTERS, setState, useStore } from "@/lib/store";

export default function Friends() {
  const router = useRouter();
  const friends = useStore((s) => s.friends);
  const results = useStore((s) => s.results);
  const name = useStore((s) => s.profile.name);
  const [draft, setDraft] = useState("");
  const day = useToday();

  const suggestions = SAMPLE_PLAYERS.filter((p) => !friends.includes(p)).slice(0, 4);

  function add(n: string) {
    const clean = n.trim().slice(0, 20);
    if (!clean) return;
    if (friends.some((f) => f.toLowerCase() === clean.toLowerCase())) return toast(`${clean} is already a friend`);
    setState((s) => ({ ...s, friends: [...s.friends, clean] }));
    toast(`Added ${clean}`);
    setDraft("");
  }

  function remove(n: string) {
    setState((s) => ({ ...s, friends: s.friends.filter((f) => f !== n) }));
    toast(`Removed ${n}`);
  }

  // Weekly board: each friend's last 7 daily results, summed as points (7 minus guesses; a miss is 0).
  const weekly = useMemo(() => {
    if (!day) return [];
    const days = Array.from({ length: 7 }, (_, i) => day - i).filter((d) => d >= 1);
    const points = (g: number | null) => (g ? 7 - g : 0);
    const rows: BoardRow[] = friends.map((f) => {
      const pts = days.reduce((a, d) => a + points(botResult(f, `daily-${d}`, 6).guesses), 0);
      return { name: f, guesses: pts, seconds: 0 };
    });
    const mine = days.reduce((a, d) => {
      const r = results[`daily-${d}`];
      return a + (r?.status === "won" ? points(r.guesses.length) : 0);
    }, 0);
    rows.push({ name, guesses: mine, seconds: 0, you: true });
    return rows.sort((a, b) => (b.guesses ?? 0) - (a.guesses ?? 0));
  }, [friends, results, name, day]);

  return (
    <>
      <PageTitle title="Friends" sub="Add diggers, compare this week's Daily Digs and challenge them to a party." />

      <form
        className="mb-6 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          add(draft);
        }}
      >
        <label htmlFor="friend" className="sr-only">Friend&apos;s name</label>
        <input id="friend" className="field" placeholder="Friend's name" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={20} />
        <button className="btn btn-primary shrink-0" disabled={!draft.trim()}>Add friend</button>
      </form>

      {suggestions.length > 0 && (
        <div className="mb-8 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-dust">Suggested:</span>
          {suggestions.map((s) => (
            <button key={s} className="btn btn-ghost px-3 py-1.5 text-sm" onClick={() => add(s)}>
              Add {s}
            </button>
          ))}
        </div>
      )}

      {friends.length === 0 ? (
        <p className="text-dust">No friends yet. Add someone above to see how they dig.</p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {friends.map((f) => {
            const today = day ? botResult(f, `daily-${day}`, 6) : null;
            return (
              <li key={f} className="flex items-center gap-3 rounded-2xl bg-loam-2 p-3">
                <Critter kind={CRITTERS[hash(f) % CRITTERS.length]} size={44} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold">{f}</span>
                  <span className="block text-xs text-dust">{today ? (today.guesses ? `Today: ${today.guesses}/6` : "Today: missed") : ""}</span>
                </span>
                <button className="btn btn-ghost px-3 py-1.5 text-sm" onClick={() => router.push(`/party/${randomCode()}`)}>
                  Challenge
                </button>
                <button className="btn btn-ghost px-3 py-1.5 text-sm text-dust" aria-label={`Remove ${f}`} onClick={() => remove(f)}>
                  Remove
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {weekly.length > 1 && (
        <section className="mt-10">
          <h2 className="mb-1 font-display text-xl">This week</h2>
          <p className="mb-3 text-sm text-dust">Points from the last 7 Daily Digs: 6 for a first-try find, down to 1 for a sixth.</p>
          <ol className="flex flex-col gap-1">
            {weekly.map((r, i) => (
              <li key={`${i}-${r.name}`} className={`flex items-center gap-3 rounded-xl px-3 py-2 ${r.you ? "bg-gold text-loam" : "bg-loam-3/60"}`}>
                <span className="w-5 font-display tabular-nums">{i + 1}</span>
                <span className="flex-1 truncate font-semibold">{r.name}</span>
                <span className="tabular-nums">{r.guesses} pts</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
