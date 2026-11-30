"use client";

import { useMemo } from "react";
import Game from "@/components/Game";
import { Distribution, PageTitle, StatRow } from "@/components/Bits";
import { DIFFICULTY, randomCode, wordForSeed, type Difficulty } from "@/lib/game";
import { setState, statsFor, useStore } from "@/lib/store";

function newDig(diff: Difficulty) {
  setState((s) => ({ ...s, unlimited: { seed: randomCode(8), diff } }));
}

export default function Unlimited() {
  const cur = useStore((s) => s.unlimited);
  const results = useStore((s) => s.results);
  const stats = useMemo(() => statsFor(results, "unl-"), [results]);

  const picker = (
    <div className="mb-6 flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Difficulty">
      {(Object.keys(DIFFICULTY) as Difficulty[]).map((k) => (
        <button
          key={k}
          role="radio"
          aria-checked={cur?.diff === k}
          className={`btn ${cur?.diff === k ? "btn-primary" : "btn-ghost"}`}
          onClick={() => k !== cur?.diff && newDig(k)}
        >
          {DIFFICULTY[k].label}
          <span className="text-xs font-semibold opacity-75">
            {DIFFICULTY[k].tries} tries{DIFFICULTY[k].hard ? ", hints locked" : ""}
          </span>
        </button>
      ))}
      {cur && (
        <button className="btn btn-ghost ml-auto" onClick={() => newDig(cur.diff)}>
          {results[`unl-${cur.diff}-${cur.seed}`]?.status === "playing" ? "Give up and restart" : "New word"}
        </button>
      )}
    </div>
  );

  if (!cur) {
    return (
      <>
        <PageTitle title="Unlimited" sub="Dig as many words as you like. Pick how deep the rock goes to start." />
        {picker}
      </>
    );
  }

  const d = DIFFICULTY[cur.diff];
  const id = `unl-${cur.diff}-${cur.seed}`;
  return (
    <>
      <PageTitle title="Unlimited" sub="Dig as many words as you like. Pick how deep the rock goes." />
      {picker}
      <Game
        id={id}
        answer={wordForSeed(cur.seed)}
        tries={d.tries}
        hard={d.hard}
        title={`Drillion Unlimited (${d.label})`}
        next={{ label: "Dig another", onClick: () => newDig(cur.diff) }}
        extra={
          <div className="flex flex-col gap-4">
            <StatRow items={[["Played", stats.played], ["Win %", stats.winRate], ["Won", stats.won], ["Avg guesses", stats.avg ? stats.avg.toFixed(1) : "-"]]} />
            <Distribution dist={stats.dist} tries={7} highlight={results[id]?.status === "won" ? results[id].guesses.length : undefined} />
          </div>
        }
      />
    </>
  );
}
