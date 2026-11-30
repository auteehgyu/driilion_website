"use client";

import Link from "next/link";
import { PageTitle, Pips } from "@/components/Bits";
import { PACKS } from "@/lib/packs";
import { useStore } from "@/lib/store";

export default function Packs() {
  const results = useStore((s) => s.results);
  return (
    <>
      <PageTitle title="Themed Packs" sub="Twelve words per pack, all on one theme. Clear a level to unlock the next." />
      <ul className="grid gap-3 sm:grid-cols-2">
        {PACKS.map((p) => {
          const cleared = p.words.filter((_, i) => results[`pack-${p.id}-${i}`]?.status === "won").length;
          return (
            <li key={p.id}>
              <Link href={`/packs/${p.id}`} className="block rounded-3xl bg-loam-2 p-5 hover:bg-loam-3">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-xl text-chalk">{p.name}</h2>
                  <Pips level={p.difficulty} />
                </div>
                <p className="mt-1 text-sm text-dust">{p.blurb}</p>
                <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-loam" aria-hidden="true">
                  <div className="h-full rounded-full bg-gem" style={{ width: `${(cleared / p.words.length) * 100}%` }} />
                </div>
                <p className="mt-1.5 text-xs text-dust">
                  {cleared} of {p.words.length} cleared
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
