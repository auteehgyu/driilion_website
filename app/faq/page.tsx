import { PageTitle } from "@/components/Bits";

const QA: [string, React.ReactNode][] = [
  [
    "How do I play?",
    <>
      Guess the hidden five-letter word. Type a real word and press Enter. Each tile shows how close you are:{" "}
      <b className="text-gold">gold</b> means the letter is in the right spot, <b className="text-gem">green</b> means it&apos;s in the word but elsewhere, and{" "}
      <b>grey</b> means it isn&apos;t in the word. Each guess digs one layer deeper.
    </>,
  ],
  ["When does a new Daily Dig open?", "At midnight UTC. Everyone in the world digs the same word that day. The countdown on the Daily Dig page shows how long is left."],
  ["How do streaks work?", "Win the Daily Dig on its own day to grow your streak. Miss a day and it starts again. Puzzles finished later from the Archive count for stats but not for streaks."],
  ["What's the difference between Easy, Normal and Hard?", "Easy gives 7 tries, Normal 6, and Hard 5 with hints locked: letters you found in the right spot must stay there, and other found letters must be used again."],
  ["How does Digger Party work?", "Open a room and send the link. Everyone in the room gets the same word. Fewest guesses wins, and the faster time breaks a tie."],
  ["Where is my progress saved?", "On this device by default. Sign in to sync your results to your account so they follow you to other devices."],
  ["Why was my word rejected?", "Guesses must be real five-letter English words. Names and abbreviations aren't accepted."],
  ["Can I play with a keyboard?", "Yes. Type letters, press Backspace to delete and Enter to submit. Every key on the on-screen keyboard works the same way."],
];

export default function Faq() {
  return (
    <>
      <PageTitle title="FAQ" sub="How Drillion works." />
      <div className="flex flex-col gap-2">
        {QA.map(([q, a]) => (
          <details key={q} className="group rounded-2xl bg-loam-2 p-4 open:bg-loam-3/70">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
              {q}
              <span className="text-gold transition-transform group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <div className="mt-2 text-dust">{a}</div>
          </details>
        ))}
      </div>
    </>
  );
}
