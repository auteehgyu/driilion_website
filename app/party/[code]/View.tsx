"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import Game from "@/components/Game";
import { Leaderboard, PageTitle, type BoardRow } from "@/components/Bits";
import { toast } from "@/components/Toast";
import { randomCode, wordForSeed } from "@/lib/game";
import { botResult, partyRivals } from "@/lib/sample";
import { useStore } from "@/lib/store";

const TRIES = 6;

export default function PartyRoom({ code: param }: { code: string }) {
  const raw = param;
  const router = useRouter();
  const code = raw.toUpperCase();
  const id = `party-${code}`;
  const mine = useStore((s) => s.results[id]);
  const name = useStore((s) => s.profile.name);
  const friends = useStore((s) => s.friends);
  const done = mine && mine.status !== "playing";

  const rows = useMemo(() => {
    const out: BoardRow[] = partyRivals(code).map((p) => botResult(p, id, TRIES));
    if (done) {
      out.push({ name, you: true, guesses: mine.status === "won" ? mine.guesses.length : null, seconds: Math.round(((mine.finishedAt ?? 0) - mine.startedAt) / 1000) });
    }
    return out;
  }, [code, id, done, mine, name]);

  async function invite(to?: string) {
    const url = `${location.origin}/party/${code}`;
    const text = `${to ? `${to}, ` : ""}join my Digger Party on Drillion. Room ${code}: ${url}`;
    try {
      if (navigator.share) await navigator.share({ text, url });
      else {
        await navigator.clipboard.writeText(text);
        toast(to ? `Invite for ${to} copied` : "Invite link copied");
      }
    } catch {
      // Share sheet dismissed.
    }
  }

  if (!/^[A-Z0-9]{6}$/.test(code)) {
    return (
      <>
        <PageTitle title="That room code doesn't work" sub="Room codes are six letters and numbers." />
        <Link href="/party" className="btn btn-primary">Back to Digger Party</Link>
      </>
    );
  }

  return (
    <>
      <Link href="/party" className="mb-3 inline-block text-sm font-semibold text-sky hover:underline">Digger Party</Link>
      <PageTitle title={`Room ${code}`} sub={done ? "Match over. See where you landed." : `${rows.length} rivals are digging. Beat their guess count.`} />

      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl bg-loam-2 p-3">
        <button className="btn btn-primary" onClick={() => invite()}>Copy invite link</button>
        {friends.map((f) => (
          <button key={f} className="btn btn-ghost text-sm" onClick={() => invite(f)}>
            Invite {f}
          </button>
        ))}
      </div>

      <Game
        id={id}
        answer={wordForSeed(id)}
        tries={TRIES}
        hard={false}
        title={`Drillion Digger Party ${code}`}
        next={{ label: "New room", onClick: () => router.push(`/party/${randomCode()}`) }}
        extra={
          <div>
            <h3 className="mb-2 font-bold">Match results</h3>
            <Leaderboard rows={rows} tries={TRIES} />
          </div>
        }
      />

      <section className="mt-10">
        <h2 className="mb-3 font-display text-xl">Leaderboard</h2>
        {!done && <p className="mb-3 text-sm text-dust">Your row appears when you finish.</p>}
        <Leaderboard rows={rows} tries={TRIES} />
      </section>
    </>
  );
}
