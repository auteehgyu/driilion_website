"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Critter from "./Critter";
import { useToday } from "@/lib/useToday";

// Tiny pixel-art renderer: each string is a row, each char a palette key ("." = empty).
export function Pixels({ rows, palette, px, className }: { rows: string[]; palette: Record<string, string>; px: number; className?: string }) {
  const w = Math.max(...rows.map((r) => r.length));
  return (
    <svg className={className} width={w * px} height={rows.length * px} viewBox={`0 0 ${w} ${rows.length}`} shapeRendering="crispEdges" aria-hidden="true">
      {rows.flatMap((r, y) => [...r].map((c, x) => (palette[c] ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={palette[c]} /> : null)))}
    </svg>
  );
}

// One-colour icons drawn in currentColor so they follow the text colour.
export const ICONS: Record<string, string[]> = {
  dig: ["..KKK..", "..KKK..", "..KKK..", "KKKKKKK", ".KKKKK.", "..KKK..", "...K..."],
  unlimited: [".KKK...KKK.", "K...K.K...K", "K....K....K", "K...K.K...K", ".KKK...KKK."],
  archive: ["..KKK..", ".K...K.", "K..K..K", "K..KK.K", "K.....K", ".K...K.", "..KKK.."],
  packs: ["KK.KK", "KK.KK", ".....", "KK.KK", "KK.KK"],
  me: ["..KKK..", "..KKK..", "..KKK..", ".......", ".KKKKK.", "KKKKKKK", "KKKKKKK"],
  friends: [".KK...KK.", ".KK...KK.", ".........", "KKKK.KKKK", "KKKK.KKKK", "KKKK.KKKK"],
  settings: [".K.K.K.", "KKKKKKK", ".KK.KK.", "KK...KK", ".KK.KK.", "KKKKKKK", ".K.K.K."],
  faq: [".KKK.", "K...K", "...K.", "..K..", "..K..", ".....", "..K.."],
  menu: ["KKKKKKK", ".......", "KKKKKKK", ".......", "KKKKKKK"],
};

export function Icon({ name, px = 3 }: { name: keyof typeof ICONS; px?: number }) {
  return <Pixels rows={ICONS[name]} palette={{ K: "currentColor" }} px={px} />;
}

const CLOUD = [
  "......WWWW..........",
  "....WWWWWWWW...WWW..",
  "..WWWWWWWWWWWWWWWWW.",
  ".WWWWWWWWWWWWWWWWWWW",
  "WWWWWWWWWWWWWWWWWWWW",
  "SSWWWWWWWWWWWWWWWWSS",
  ".SSSSSSSSSSSSSSSSSS.",
];
const CLOUD_COLORS = { W: "#ffffff", S: "#cfe5f2" };

const RIG = [
  "..............K.......",
  "..............KPPPP...",
  "..............KPPP....",
  "..............K.......",
  ".............KKK......",
  ".............K.K......",
  "............KK.KK.....",
  "............K.K.K.....",
  "...........KK...KK....",
  "...........K.K.K.K....",
  "..........KK..K..KK...",
  "..........K..K.K..K...",
  "..KKKKKK.KK.K...K.KK..",
  "..KKWWKK.K.K.....K.K..",
  "..KKWWKK.KK.......KK..",
  "KKKKKKKKKKKKKKKKKKKKKK",
];
const RIG_COLORS = { K: "#1b2233", P: "#ff4f79", W: "#7fd3f5" };

export function Sky({ big, children }: { big: boolean; children?: React.ReactNode }) {
  return (
    <div className={`sky relative overflow-hidden ${big ? "min-h-[19rem] flex-1" : "h-28 sm:h-32"}`}>
      <Pixels rows={CLOUD} palette={CLOUD_COLORS} px={big ? 7 : 4} className="cloud absolute left-[4%] top-[8%]" />
      <Pixels rows={CLOUD} palette={CLOUD_COLORS} px={big ? 5 : 3} className="cloud cloud-slow absolute right-[12%] top-[14%]" />
      {big && <Pixels rows={CLOUD} palette={CLOUD_COLORS} px={4} className="cloud absolute bottom-[18%] right-[24%] opacity-90" />}
      {children}
      <Pixels rows={RIG} palette={RIG_COLORS} px={big ? 4 : 3} className="absolute bottom-2 left-[6%] z-10" />
      <div className="ground absolute inset-x-0 bottom-0 h-2" />
    </div>
  );
}

/** Home screen: the whole first view is the sky, the ground line and the way in. */
function HomeHero() {
  const day = useToday();
  return (
    <section className="flex min-h-[100svh] flex-col">
      <Sky big>
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 pb-16 pt-14 text-center">
          <p className="glitch font-display text-5xl uppercase leading-none sm:text-8xl md:text-9xl">Drillion</p>
          <p className="mt-4 font-display text-sm uppercase tracking-[0.4em] text-[#1597cf] sm:text-lg">The daily dig</p>
          <p className="mt-4 font-display text-xs tracking-widest text-[#3b5a85] sm:text-sm">5 letters · 6 tries · one hidden word every day</p>
        </div>
        <Link href="/faq" className="absolute bottom-4 left-[calc(6%+5.5rem)] z-10 font-display text-xs tracking-[0.25em] text-[#1b2233] hover:underline sm:left-[calc(6%+7rem)]">
          ▸ How to play
        </Link>
      </Sky>

      <div className="px-4 pb-5 pt-8 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-6">
          <Link href="/party" className="frame relative flex items-center gap-3 self-start px-4 py-3 pr-5 hover:bg-loam-3">
            <span className="absolute -top-3 left-4 bg-[#2ec6f2] px-2 py-0.5 font-display text-[10px] tracking-widest text-[#1b2233]">PLAY WITH FRIENDS</span>
            <Critter kind="badger" size={40} />
            <span className="font-display text-lg tracking-[0.2em] text-chalk sm:text-2xl">Digger party</span>
            <span className="hidden text-sm text-dust sm:inline">Race live</span>
          </Link>

          <a href="#dig" className="frame flex items-center justify-center gap-4 py-5 font-display text-lg uppercase tracking-[0.3em] text-chalk hover:bg-loam-3 sm:text-3xl">
            <span aria-hidden="true">▼</span> Start digging <span aria-hidden="true">▼</span>
          </a>

          <div className="flex flex-wrap items-center justify-between gap-3 font-display text-xs tracking-[0.2em] text-dust">
            <span>DIG #{day ?? "-"}</span>
            <nav className="flex flex-wrap gap-2" aria-label="Game modes">
              {[["/archive", "Archive"], ["/packs", "Themed packs"], ["/unlimited", "Unlimited"]].map(([href, label]) => (
                <Link key={href} href={href} className="border-2 border-loam-3 px-3 py-2 uppercase hover:bg-loam-3 hover:text-chalk">
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function SkyForPage() {
  if (usePathname() === "/") return <HomeHero />;
  return (
    <Sky big={false}>
      <Link href="/" className="glitch-sm absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 font-display text-2xl uppercase sm:text-4xl">
        Drillion
      </Link>
    </Sky>
  );
}
