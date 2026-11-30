"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import Critter from "@/components/Critter";
import { PageTitle } from "@/components/Bits";
import { randomCode } from "@/lib/game";
import { botResult, partyRivals, rank } from "@/lib/sample";
import { useStore } from "@/lib/store";

export default function PartyLobby() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const results = useStore((s) => s.results);
  const name = useStore((s) => s.profile.name);

  const matches = useMemo(
    () =>
      Object.entries(results)
        .filter(([k, r]) => k.startsWith("party-") && r.status !== "playing")
        .sort(([, a], [, b]) => (b.finishedAt ?? 0) - (a.finishedAt ?? 0))
        .map(([k, r]) => {
          const room = k.slice(6);
          const you = { name, you: true, guesses: r.status === "won" ? r.guesses.length : null, seconds: Math.round(((r.finishedAt ?? 0) - r.startedAt) / 1000) };
          const table = rank([...partyRivals(room).map((p) => botResult(p, k, r.tries)), you]);
          return { room, place: table.findIndex((x) => "you" in x) + 1, of: table.length, r };
        }),
    [results, name],
  );

  const clean = code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);

  return (
    <>
      <PageTitle title="Digger Party" sub="Everyone in a room digs the same word. Fewest guesses wins; time breaks ties." />

      <div className="grid gap-3 sm:grid-cols-2">
        <section className="flex flex-col rounded-3xl bg-loam-2 p-5">
          <div className="flex items-center gap-3">
            <Critter kind="badger" size={48} />
            <h2 className="font-display text-xl">Start a party</h2>
          </div>
          <p className="mt-2 flex-1 text-sm text-dust">Open a fresh room, then send the link to your friends.</p>
          <button className="btn btn-primary mt-4" onClick={() => router.push(`/party/${randomCode()}`)}>
            Open a room
          </button>
        </section>

        <form
          className="flex flex-col rounded-3xl bg-loam-2 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (clean.length === 6) router.push(`/party/${clean}`);
          }}
        >
          <div className="flex items-center gap-3">
            <Critter kind="beetle" size={48} />
            <h2 className="font-display text-xl">Join with a code</h2>
          </div>
          <label htmlFor="code" className="mt-2 text-sm text-dust">Six letters and numbers from your friend&apos;s invite.</label>
          <input id="code" className="field mt-2 font-display tracking-[0.3em] uppercase" value={clean} onChange={(e) => setCode(e.target.value)} placeholder="K7PQ2M" autoComplete="off" />
          <button className="btn btn-ghost mt-3" disabled={clean.length !== 6}>
            Join room
          </button>
        </form>
      </div>

      <section className="mt-10">
        <h2 className="mb-3 font-display text-xl">Your matches</h2>
        {matches.length === 0 ? (
          <p className="text-dust">No matches yet. Open a room to play your first.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {matches.map((m) => (
              <li key={m.room}>
                <Link href={`/party/${m.room}`} className="flex items-center gap-4 rounded-2xl bg-loam-2 px-4 py-3 hover:bg-loam-3">
                  <span className={`grid h-10 w-10 place-items-center rounded-full font-display ${m.place === 1 ? "bg-gold text-loam" : "bg-loam-3"}`}>{m.place}</span>
                  <span className="flex-1">
                    <span className="block font-bold">Room {m.room}</span>
                    <span className="block text-xs text-dust">
                      {m.r.answer.toUpperCase()}, {m.r.status === "won" ? `${m.r.guesses.length} guesses` : "not found"}
                    </span>
                  </span>
                  <span className="text-sm text-dust">
                    {m.place} of {m.of}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
