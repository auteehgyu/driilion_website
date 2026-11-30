import type { CritterId } from "@/lib/store";

const BODY: Record<CritterId, string> = { mole: "#7a5a48", worm: "#d98c8c", beetle: "#3e6b5e", badger: "#8a8a8a" };

/** Hard-hat diggers. One drawing, four coats, so the cast reads as a family. */
export default function Critter({ kind = "mole", size = 56, mood = "happy" }: { kind?: CritterId; size?: number; mood?: "happy" | "sad" | "wow" }) {
  const body = BODY[kind];
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      {kind === "worm" ? (
        <path d="M8 56c6-8 14-8 20 0s14 8 20 0" stroke={body} strokeWidth="10" fill="none" strokeLinecap="round" />
      ) : (
        <ellipse cx="32" cy="50" rx="20" ry="11" fill={body} />
      )}
      <circle cx="32" cy="34" r="17" fill={body} />
      {kind === "badger" && <path d="M28 18h8v32h-8z" fill="#f3ebdd" opacity=".85" />}
      {kind === "beetle" && <path d="M22 20l-6-8M42 20l6-8" stroke="#2b1e17" strokeWidth="2.5" strokeLinecap="round" />}
      {/* hard hat + lamp */}
      <path d="M14 26a18 14 0 0 1 36 0z" fill="#e2b33c" />
      <rect x="11" y="24" width="42" height="5" rx="2.5" fill="#c99a25" />
      <circle cx="32" cy="18" r="4" fill="#fff6c8" stroke="#c99a25" strokeWidth="2" />
      {/* face */}
      {mood === "sad" ? (
        <>
          <path d="M23 36l5 1M41 36l-5 1" stroke="#2b1e17" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M27 46q5-4 10 0" stroke="#2b1e17" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="25" cy="36" r="2.6" fill="#2b1e17" />
          <circle cx="39" cy="36" r="2.6" fill="#2b1e17" />
          {mood === "wow" ? (
            <ellipse cx="32" cy="45" rx="3.5" ry="4" fill="#2b1e17" />
          ) : (
            <path d="M27 43q5 5 10 0" stroke="#2b1e17" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          )}
        </>
      )}
      <ellipse cx="32" cy="40.5" rx="3.4" ry="2.4" fill="#e79aa6" />
    </svg>
  );
}
