"use client";

import { useMemo } from "react";
import Game from "@/components/Game";
import { Countdown, Distribution, Leaderboard, PageTitle, StatRow, type BoardRow } from "@/components/Bits";
import { dailyWord } from "@/lib/game";
import { useToday } from "@/lib/useToday";
import { botResult } from "@/lib/sample";
import { dailyStreaks, statsFor, useStore } from "@/lib/store";

export default function DailyDig() {
  const day = useToday();

  if (day === null) return <PageTitle title="Daily Dig" />;
  return <Daily day={day} />;
}

function Daily({ day }: { day: number }) {
  const id = `daily-${day}`;
  const answer = dailyWord(day);
  const results = useStore((s) => s.results);
  const friends = useStore((s) => s.friends);
  const name = useStore((s) => s.profile.name);
  const stats = useMemo(() => statsFor(results, "daily-"), [results]);
  const streak = useMemo(() => dailyStreaks(results, day), [results, day]);
  const mine = results[id];

  const board = useMemo(() => {
    const rows: BoardRow[] = friends.map((f) => botResult(f, id, 6));
    if (mine && mine.status !== "playing") {
      rows.push({
        name,
        guesses: mine.status === "won" ? mine.guesses.length : null,
        seconds: Math.round(((mine.finishedAt ?? 0) - mine.startedAt) / 1000),
        you: true,
      });
    }
    return rows;
  }, [friends, id, mine, name]);

  return (
    <>
      <PageTitle title={`Daily Dig #${day}`} sub="One word, the same for every digger today. Six tries to reach it." />
      <Game
        id={id}
        answer={answer}
        tries={6}
        title={`Drillion #${day}`}
        extra={
          <div className="flex flex-col gap-5">
            <p className="text-sm text-dust">
              Next dig in <strong className="text-chalk"><Countdown /></strong>
            </p>
            <StatRow items={[["Played", stats.played], ["Win %", stats.winRate], ["Streak", streak.current], ["Best streak", streak.best]]} />
            <Distribution dist={stats.dist} tries={6} highlight={mine?.status === "won" ? mine.guesses.length : undefined} />
            {friends.length > 0 && (
              <div>
                <h3 className="mb-2 font-bold">Friends today</h3>
                <Leaderboard rows={board} tries={6} />
              </div>
            )}
          </div>
        }
      />
      <p className="mt-8 text-center text-sm text-dust">
        Current streak: {streak.current}. Next dig in <Countdown />
      </p>
    </>
  );
}
