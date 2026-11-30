"use client";

import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Critter from "./Critter";
import { DrillBit } from "./Shell";
import { toast } from "./Toast";
import { WORD_LEN, hardModeError, isValidWord, letterMarks, score, shareText, type Mark } from "@/lib/game";
import { saveResult, useStore, type Result } from "@/lib/store";

const FLIP_MS = 260; // per tile
const KEYS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

const MARK_BG: Record<Mark, string> = { gold: "bg-gold text-loam", gem: "bg-gem text-loam", rock: "bg-rock text-chalk" };
const MARK_WORD: Record<Mark, string> = { gold: "right spot", gem: "in the word", rock: "not in the word" };

// Each row is one layer deeper: topsoil to bedrock.
const STRATA = ["#5b4130", "#533b2c", "#4b3528", "#433024", "#3c2a20", "#35251c", "#2f211a"];

export type GameProps = {
  id: string;
  answer: string;
  tries: number;
  hard?: boolean;
  title: string;
  /** Shown in the finish panel, e.g. a leaderboard or countdown. */
  extra?: React.ReactNode;
  next?: { label: string; onClick: () => void };
};

// Keyed by puzzle id so typing, reveal and panel state reset when the puzzle changes.
export default function Game(props: GameProps) {
  return <Board key={props.id} {...props} />;
}

function Board({ id, answer, tries, hard: hardProp, title, extra, next }: GameProps) {
  const saved = useStore((s) => s.results[id]);
  const hardSetting = useStore((s) => s.settings.hardMode);
  const hard = hardProp ?? hardSetting;
  const result: Result = saved?.answer === answer ? saved : { answer, guesses: [], status: "playing", tries, startedAt: 0 };
  const { guesses, status } = result;

  const [input, setInput] = useState("");
  const [revealing, setRevealing] = useState<number | null>(null); // row index mid-flip
  // Opening an already-finished puzzle shows the board with a "Show results" button.
  const [showEnd, setShowEnd] = useState(false);
  const shake = useAnimationControls();
  const busy = revealing !== null;

  const keyMarks = useMemo(
    () => letterMarks(busy ? guesses.slice(0, -1) : guesses, answer),
    [guesses, answer, busy],
  );

  const reject = useCallback(
    (msg: string) => {
      toast(msg);
      shake.start({ x: [0, -10, 10, -7, 7, -3, 0], transition: { duration: 0.4 } });
    },
    [shake],
  );

  const submit = useCallback(() => {
    if (input.length < WORD_LEN) return reject("Not enough letters");
    if (!isValidWord(input)) return reject("Not in the word list");
    if (hard) {
      const err = hardModeError(input, guesses, answer);
      if (err) return reject(err);
    }
    const nextGuesses = [...guesses, input];
    const won = input === answer;
    const nextStatus = won ? "won" : nextGuesses.length >= tries ? "lost" : "playing";
    const row = guesses.length;
    setRevealing(row);
    setInput("");
    saveResult(id, {
      answer,
      guesses: nextGuesses,
      tries,
      status: nextStatus,
      startedAt: result.startedAt || Date.now(),
      finishedAt: nextStatus === "playing" ? undefined : Date.now(),
    });
    setTimeout(() => {
      setRevealing(null);
      if (nextStatus === "won") toast(["Gusher!", "Struck gold!", "Deep find!", "Nice dig!", "Solid!", "Phew!", "Just in time!"][Math.min(row, 6)]);
      if (nextStatus !== "playing") setTimeout(() => setShowEnd(true), 900);
    }, FLIP_MS * WORD_LEN + 150);
  }, [input, guesses, answer, tries, hard, id, reject, result.startedAt]);

  const press = useCallback(
    (k: string) => {
      if (status !== "playing" || busy) return;
      if (k === "enter") submit();
      else if (k === "back") setInput((s) => s.slice(0, -1));
      else if (/^[a-z]$/.test(k)) setInput((s) => (s.length < WORD_LEN ? s + k : s));
    },
    [status, busy, submit],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select")) return;
      if (e.key === "Enter") {
        // Don't double-fire when a focused on-screen key is "clicked" by Enter.
        if (t.closest("button")) return;
        press("enter");
      } else if (e.key === "Backspace") press("back");
      else if (/^[a-zA-Z]$/.test(e.key)) press(e.key.toLowerCase());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press]);

  async function share() {
    const text = shareText(title, guesses, answer, tries, status === "won");
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        toast("Copied results");
      }
    } catch {
      // Share sheet dismissed: nothing to do.
    }
  }

  const activeRow = status === "playing" ? guesses.length : -1;

  return (
    <div className="flex flex-col items-center">
      <p className="mb-4 text-sm text-dust" aria-live="polite">
        {status === "playing" ? `Try ${guesses.length + 1} of ${tries}${hard ? " · hard mode" : ""}` : status === "won" ? `Found in ${guesses.length}` : `The word was ${answer.toUpperCase()}`}
      </p>

      {/* Ground cross-section */}
      <div className="relative w-full max-w-[22rem] overflow-hidden rounded-3xl border-4 border-loam-3 shadow-[0_10px_0_#1d140f]">
        <div className="relative h-12 bg-sky sm:h-14">
          <svg className="absolute -bottom-px left-0 w-full" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 10V6q8-4 16 0t16 0 16 0 16 0 16 0 20 0V10z" fill={STRATA[0]} />
          </svg>
          <motion.div
            className="absolute bottom-1 left-1/2 -translate-x-1/2"
            key={status}
            initial={{ y: 6 }}
            animate={{ y: status === "won" ? [6, -10, 0] : 0 }}
            transition={{ duration: 0.6 }}
          >
            <Critter size={44} mood={status === "won" ? "wow" : status === "lost" ? "sad" : "happy"} />
          </motion.div>
        </div>

        {Array.from({ length: tries }, (_, r) => {
          const guess = guesses[r];
          const typed = r === activeRow ? input : "";
          const marks = guess ? score(guess, answer) : null;
          const animate = r === revealing;
          return (
            <motion.div
              key={r}
              animate={r === activeRow ? shake : undefined}
              className="relative flex items-center gap-1.5 px-3 py-1.5 sm:gap-2"
              style={{ background: STRATA[Math.min(r, STRATA.length - 1)] }}
              aria-label={guess ? `Guess ${r + 1}: ${guess.split("").map((c, i) => `${c.toUpperCase()} ${MARK_WORD[marks![i]]}`).join(", ")}` : undefined}
            >
              <span className="w-8 shrink-0 text-right text-[11px] font-semibold tabular-nums text-dust/70">-{(r + 1) * 2}m</span>
              {Array.from({ length: WORD_LEN }, (_, c) => {
                const ch = guess?.[c] ?? typed[c] ?? "";
                return <Tile key={`${r}-${c}-${guess ?? ""}`} ch={ch} mark={marks?.[c]} flip={animate} delay={c * FLIP_MS} />;
              })}
              <span className="w-8 shrink-0">
                {r === activeRow && (
                  <motion.span layoutId="drill" className="block" transition={{ type: "spring", stiffness: 300, damping: 25 }}>
                    <DrillBit size={26} />
                  </motion.span>
                )}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Keyboard */}
      <div className="mt-6 flex w-full max-w-lg flex-col gap-1.5 select-none" aria-label="Keyboard">
        {KEYS.map((row, i) => (
          <div key={row} className="flex justify-center gap-1.5">
            {i === 2 && <Key label="Enter" wide onClick={() => press("enter")} />}
            {row.split("").map((k) => (
              <Key key={k} label={k} mark={keyMarks[k]} onClick={() => press(k)} />
            ))}
            {i === 2 && <Key label="⌫" aria="Delete letter" wide onClick={() => press("back")} />}
          </div>
        ))}
      </div>

      {status !== "playing" && !showEnd && !busy && (
        <button className="btn btn-ghost mt-6" onClick={() => setShowEnd(true)}>
          Show results
        </button>
      )}

      <AnimatePresence>
        {showEnd && status !== "playing" && (
          <EndPanel won={status === "won"} answer={answer} used={guesses.length} tries={tries} onClose={() => setShowEnd(false)} onShare={share} extra={extra} next={next} />
        )}
      </AnimatePresence>
    </div>
  );
}

function Tile({ ch, mark, flip, delay }: { ch: string; mark?: Mark; flip: boolean; delay: number }) {
  const filled = ch !== "";
  const color = mark ? MARK_BG[mark] : filled ? "border-2 border-chalk/70 bg-loam-2" : "border-2 border-dashed border-loam-3 bg-black/10";
  if (mark && flip) {
    // Flip: show the plain tile, then the coloured face from halfway through.
    return (
      <motion.div
        className={`grid aspect-square flex-1 place-items-center rounded-xl font-display text-2xl uppercase ${MARK_BG[mark]}`}
        initial={{ rotateX: 0 }}
        animate={{ rotateX: [0, 90, 0] }}
        transition={{ duration: (FLIP_MS * 2) / 1000, delay: delay / 1000, times: [0, 0.5, 1] }}
      >
        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: (delay + FLIP_MS) / 1000, duration: 0 }}>
          {ch}
        </motion.span>
      </motion.div>
    );
  }
  return (
    <motion.div
      className={`grid aspect-square flex-1 place-items-center rounded-xl font-display text-2xl uppercase ${color}`}
      animate={filled && !mark ? { scale: [1, 1.08, 1] } : undefined}
      transition={{ duration: 0.12 }}
    >
      {ch}
    </motion.div>
  );
}

function Key({ label, mark, wide, onClick, aria }: { label: string; mark?: Mark; wide?: boolean; onClick: () => void; aria?: string }) {
  const color = mark ? MARK_BG[mark] : "bg-loam-3 text-chalk hover:bg-[#5a4331]";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={aria ?? (mark ? `${label}, ${MARK_WORD[mark]}` : label)}
      className={`h-12 rounded-lg font-bold uppercase sm:h-14 transition-colors active:translate-y-px ${wide ? "flex-[1.6] text-xs" : "flex-1 text-base"} max-w-[3.2rem] ${wide ? "max-w-[4.6rem]" : ""} ${color}`}
    >
      {label}
    </button>
  );
}

function EndPanel({
  won,
  answer,
  used,
  tries,
  onClose,
  onShare,
  extra,
  next,
}: {
  won: boolean;
  answer: string;
  used: number;
  tries: number;
  onClose: () => void;
  onShare: () => void;
  extra?: React.ReactNode;
  next?: GameProps["next"];
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div className="fixed inset-0 z-40 grid place-items-end bg-black/60 sm:place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="end-title"
        className="relative max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-loam-2 p-6 sm:max-w-md sm:rounded-3xl"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", stiffness: 350, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button ref={closeRef} className="btn btn-ghost absolute right-4 top-4 px-3 py-1.5 text-sm" onClick={onClose}>
          Close
        </button>
        <div className="flex items-center gap-4">
          <motion.div initial={{ y: 30, rotate: -10 }} animate={{ y: 0, rotate: 0 }} transition={{ type: "spring", bounce: 0.6 }}>
            <Critter size={72} mood={won ? "wow" : "sad"} />
          </motion.div>
          <div>
            <h2 id="end-title" className="font-display text-2xl text-gold">
              {won ? "You struck it" : "Hit bedrock"}
            </h2>
            <p className="text-dust">
              {won ? `Dug up ${answer.toUpperCase()} in ${used} of ${tries}.` : `The word was ${answer.toUpperCase()}.`}
            </p>
          </div>
        </div>
        {extra && <div className="mt-5">{extra}</div>}
        <div className="mt-6 flex flex-wrap gap-2">
          <button className="btn btn-primary flex-1" onClick={onShare}>
            Share result
          </button>
          {next && (
            <button className="btn btn-ghost flex-1" onClick={next.onClick}>
              {next.label}
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
