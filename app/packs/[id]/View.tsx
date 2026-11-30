"use client";

import Link from "next/link";
import { useState } from "react";
import Game from "@/components/Game";
import { PageTitle, Pips } from "@/components/Bits";
import { getPack } from "@/lib/packs";
import { useStore } from "@/lib/store";

export default function PackPage({ id: param }: { id: string }) {
  const id = param;
  const pack = getPack(id);
  const results = useStore((s) => s.results);
  const [level, setLevel] = useState<number | null>(null);

  if (!pack) {
    return (
      <>
        <PageTitle title="Pack not found" sub="That pack doesn't exist. Pick one from the list." />
        <Link href="/packs" className="btn btn-primary">All packs</Link>
      </>
    );
  }

  const key = (i: number) => `pack-${pack.id}-${i}`;
  // A level is open once the one before it is finished (won or lost).
  const unlocked = (i: number) => i === 0 || (results[key(i - 1)] && results[key(i - 1)].status !== "playing");
  const firstOpen = pack.words.findIndex((_, i) => unlocked(i) && results[key(i)]?.status !== "won");
  const current = level ?? (firstOpen === -1 ? 0 : firstOpen);

  return (
    <>
      <Link href="/packs" className="mb-3 inline-block text-sm font-semibold text-sky hover:underline">Themed Packs</Link>
      <div className="flex items-center gap-3">
        <PageTitle title={pack.name} sub={pack.blurb} />
      </div>
      <div className="-mt-3 mb-5 flex items-center gap-2 text-sm text-dust">
        Difficulty <Pips level={pack.difficulty} />
      </div>

      <ol className="mb-6 flex flex-wrap gap-2" aria-label="Levels">
        {pack.words.map((_, i) => {
          const r = results[key(i)];
          const open = unlocked(i);
          return (
            <li key={i}>
              <button
                disabled={!open}
                aria-current={i === current ? "step" : undefined}
                aria-label={`Level ${i + 1}${!open ? ", locked" : r?.status === "won" ? ", cleared" : r?.status === "lost" ? ", missed" : ""}`}
                onClick={() => setLevel(i)}
                className={`grid h-11 w-11 place-items-center rounded-xl font-display ${
                  i === current ? "ring-2 ring-sky" : ""
                } ${r?.status === "won" ? "bg-gold text-loam" : r?.status === "lost" ? "bg-rock" : open ? "bg-loam-3" : "bg-loam-2 text-loam-3"}`}
              >
                {i + 1}
              </button>
            </li>
          );
        })}
      </ol>

      <Game
        key={current}
        id={key(current)}
        answer={pack.words[current]}
        tries={6}
        title={`Drillion ${pack.name} ${current + 1}/${pack.words.length}`}
        next={current < pack.words.length - 1 ? { label: "Next level", onClick: () => setLevel(current + 1) } : undefined}
      />
    </>
  );
}
