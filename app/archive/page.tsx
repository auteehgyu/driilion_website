"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PageTitle, Pips } from "@/components/Bits";
import { dailyWord, dateOfDay, wordDifficulty } from "@/lib/game";
import { useToday } from "@/lib/useToday";
import { useStore } from "@/lib/store";

type Filter = "all" | "open" | "done";

export default function Archive() {
  const [filter, setFilter] = useState<Filter>("all");
  const results = useStore((s) => s.results);
  const today = useToday();

  const months = useMemo(() => {
    if (!today) return [];
    const groups = new Map<string, number[]>();
    for (let n = today; n >= 1; n--) {
      const r = results[`daily-${n}`];
      const done = r && r.status !== "playing";
      if (filter === "open" && done) continue;
      if (filter === "done" && !done) continue;
      const key = dateOfDay(n).toLocaleDateString(undefined, { month: "long", year: "numeric", timeZone: "UTC" });
      groups.set(key, [...(groups.get(key) ?? []), n]);
    }
    return [...groups];
  }, [today, results, filter]);

  const doneCount = Object.keys(results).filter((k) => k.startsWith("daily-") && results[k].status !== "playing").length;

  return (
    <>
      <PageTitle title="Archive" sub={today ? `Every past Daily Dig. You've finished ${doneCount} of ${today}.` : "Every past Daily Dig."} />
      <div className="mb-6 flex gap-2" role="radiogroup" aria-label="Show">
        {(["all", "open", "done"] as Filter[]).map((f) => (
          <button key={f} role="radio" aria-checked={filter === f} className={`btn ${filter === f ? "btn-primary" : "btn-ghost"}`} onClick={() => setFilter(f)}>
            {{ all: "All", open: "Not finished", done: "Finished" }[f]}
          </button>
        ))}
      </div>

      {months.length === 0 && today && <p className="text-dust">Nothing here yet. Switch the filter to see more puzzles.</p>}

      {months.map(([month, days]) => (
        <section key={month} className="mb-8">
          <h2 className="mb-3 font-display text-lg text-dust">{month}</h2>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {days.map((n) => {
              const r = results[`daily-${n}`];
              const state = !r || r.guesses.length === 0 ? "new" : r.status;
              return (
                <li key={n}>
                  <Link
                    href={n === today ? "/" : `/archive/${n}`}
                    className="flex items-center justify-between rounded-2xl bg-loam-2 px-4 py-3 hover:bg-loam-3"
                  >
                    <span>
                      <span className="block font-bold">#{n}{n === today ? " (today)" : ""}</span>
                      <span className="block text-xs text-dust">
                        {dateOfDay(n).toLocaleDateString(undefined, { day: "numeric", month: "short", timeZone: "UTC" })}
                      </span>
                    </span>
                    <span className="flex flex-col items-end gap-1.5">
                      <Pips level={wordDifficulty(dailyWord(n))} />
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          state === "won" ? "bg-gold text-loam" : state === "lost" ? "bg-rock" : state === "playing" ? "bg-gem text-loam" : "bg-loam-3 text-dust"
                        }`}
                      >
                        {state === "won" ? `${r!.guesses.length}/${r!.tries}` : state === "lost" ? "Missed" : state === "playing" ? "Started" : "New"}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
