"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Game from "@/components/Game";
import { PageTitle } from "@/components/Bits";
import { dailyWord, dateOfDay } from "@/lib/game";
import { useToday } from "@/lib/useToday";

export default function ArchiveDay({ n: param }: { n: string }) {
  const raw = param;
  const router = useRouter();
  const n = Number(raw);
  const today = useToday();

  if (today === null) return <PageTitle title={`Daily Dig #${raw}`} />;
  // Future days stay locked so nobody can peek ahead.
  if (!Number.isInteger(n) || n < 1 || n > today) {
    return (
      <>
        <PageTitle title="That dig isn't open" sub={`Pick a puzzle between #1 and #${today}.`} />
        <Link href="/archive" className="btn btn-primary">Back to the archive</Link>
      </>
    );
  }

  const date = dateOfDay(n).toLocaleDateString(undefined, { dateStyle: "long", timeZone: "UTC" });
  return (
    <>
      <Link href="/archive" className="mb-3 inline-block text-sm font-semibold text-sky hover:underline">Archive</Link>
      <PageTitle title={`Daily Dig #${n}`} sub={`From ${date}. Archive results don't count toward your streak.`} />
      <Game
        id={`daily-${n}`}
        answer={dailyWord(n)}
        tries={6}
        title={`Drillion #${n}`}
        next={n > 1 ? { label: `Play #${n - 1}`, onClick: () => router.push(`/archive/${n - 1}`) } : undefined}
      />
    </>
  );
}
