"use client";

import Link from "next/link";
import { useMemo } from "react";
import Critter from "@/components/Critter";
import { Distribution, PageTitle, StatRow } from "@/components/Bits";
import { score } from "@/lib/game";
import { achievements, dailyStreaks, statsFor, useStore } from "@/lib/store";
import { useToday } from "@/lib/useToday";
import { useUser } from "@/lib/useUser";

const MODE: [string, string][] = [
  ["daily-", "Daily Dig"],
  ["unl-", "Unlimited"],
  ["pack-", "Themed Packs"],
  ["party-", "Digger Party"],
];

function modeOf(id: string) {
  return MODE.find(([p]) => id.startsWith(p))?.[1] ?? "";
}

function linkOf(id: string) {
  if (id.startsWith("daily-")) return `/archive/${id.slice(6)}`;
  if (id.startsWith("party-")) return `/party/${id.slice(6)}`;
  if (id.startsWith("pack-")) return `/packs/${id.split("-")[1]}`;
  return "/unlimited";
}

export default function MyDrillion() {
  const results = useStore((s) => s.results);
  const profile = useStore((s) => s.profile);
  const user = useUser();
  const all = useMemo(() => statsFor(results, ""), [results]);
  const today = useToday() ?? 0; // 0 during server render: no streak shown until the client clock is known
  const streak = useMemo(() => dailyStreaks(results, today), [results, today]);
  const badges = useMemo(() => achievements(results, today), [results, today]);
  const history = useMemo(
    () =>
      Object.entries(results)
        .filter(([, r]) => r.status !== "playing")
        .sort(([, a], [, b]) => (b.finishedAt ?? 0) - (a.finishedAt ?? 0))
        .slice(0, 25),
    [results],
  );

  return (
    <>
      <div className="mb-8 flex items-center gap-4">
        <Critter kind={profile.critter} size={84} />
        <div>
          <PageTitle title={profile.name} sub={user ? `Synced as ${user.email}` : "Progress is saved on this device."} />
          <div className="-mt-4 flex gap-3 text-sm">
            <Link href="/settings" className="font-semibold text-sky hover:underline">Edit profile</Link>
            {!user && <Link href="/login" className="font-semibold text-sky hover:underline">Sign in to sync</Link>}
          </div>
        </div>
      </div>

      <StatRow items={[["Played", all.played], ["Win %", all.winRate], ["Daily streak", streak.current], ["Best streak", streak.best]]} />

      <section className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <h2 className="mb-3 font-display text-xl">Guess spread</h2>
          <Distribution dist={all.dist} tries={7} />
        </div>
        <div>
          <h2 className="mb-3 font-display text-xl">By mode</h2>
          <ul className="flex flex-col gap-1.5">
            {MODE.map(([p, label]) => {
              const s = statsFor(results, p);
              return (
                <li key={p} className="flex justify-between rounded-xl bg-loam-2 px-3 py-2">
                  <span>{label}</span>
                  <span className="tabular-nums text-dust">
                    {s.won}/{s.played} won
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 font-display text-xl">
          Achievements <span className="text-base text-dust">{badges.filter((b) => b.earned).length}/{badges.length}</span>
        </h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {badges.map((b) => (
            <li key={b.id} className={`rounded-2xl p-3 ${b.earned ? "bg-gold text-loam" : "bg-loam-2 text-dust"}`}>
              <span className="block font-bold">{b.name}</span>
              <span className="block text-xs">{b.detail}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 font-display text-xl">Recent digs</h2>
        {history.length === 0 ? (
          <p className="text-dust">
            Nothing dug yet. <Link href="/" className="font-semibold text-sky hover:underline">Play today&apos;s Daily Dig</Link>.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {history.map(([id, r]) => (
              <li key={id}>
                <Link href={linkOf(id)} className="flex items-center gap-3 rounded-2xl bg-loam-2 px-4 py-3 hover:bg-loam-3">
                  <span className="flex-1">
                    <span className="block font-bold uppercase">{r.answer}</span>
                    <span className="block text-xs text-dust">
                      {modeOf(id)}, {r.finishedAt ? new Date(r.finishedAt).toLocaleDateString() : ""}
                    </span>
                  </span>
                  <span className="flex gap-0.5" aria-label={r.status === "won" ? `Won in ${r.guesses.length}` : "Missed"}>
                    {r.guesses.map((g, i) => (
                      <span key={i} className={`h-3 w-1.5 rounded-sm ${score(g, r.answer).every((m) => m === "gold") ? "bg-gold" : "bg-rock"}`} />
                    ))}
                  </span>
                  <span className="w-10 text-right tabular-nums">{r.status === "won" ? `${r.guesses.length}/${r.tries}` : "X"}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
