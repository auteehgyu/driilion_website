"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import Critter from "./Critter";
import { Toaster } from "./Toast";
import { useStore } from "@/lib/store";
import { useUser } from "@/lib/useUser";

const NAV = [
  { href: "/", label: "Daily Dig" },
  { href: "/unlimited", label: "Unlimited" },
  { href: "/party", label: "Digger Party" },
  { href: "/archive", label: "Archive" },
  { href: "/packs", label: "Themed Packs" },
  { href: "/me", label: "My Drillion" },
  { href: "/friends", label: "Friends" },
  { href: "/settings", label: "Settings" },
  { href: "/faq", label: "FAQ" },
];

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" : path.startsWith(href);
}

function Nav({ onPick }: { onPick?: () => void }) {
  const path = usePathname();
  const profile = useStore((s) => s.profile);
  const user = useUser();
  return (
    <div className="flex h-full flex-col">
      <Link href="/" onClick={onPick} className="mb-8 flex items-center gap-2 px-3">
        <DrillBit />
        <span className="font-display text-2xl tracking-wide text-gold">Drillion</span>
      </Link>
      <nav className="flex flex-col gap-1" aria-label="Main">
        {NAV.map((n) => {
          const active = isActive(path, n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              onClick={onPick}
              aria-current={active ? "page" : undefined}
              className={`relative rounded-xl px-3 py-2.5 font-semibold transition-colors ${active ? "text-loam" : "text-dust hover:bg-loam-3 hover:text-chalk"}`}
            >
              {active && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-xl bg-gold" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <span className="relative">{n.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto pt-6">
        <Link href="/me" onClick={onPick} className="flex items-center gap-3 rounded-2xl bg-loam-3/60 p-2 pr-3 hover:bg-loam-3">
          <Critter kind={profile.critter} size={40} />
          <span className="min-w-0">
            <span className="block truncate font-bold">{profile.name}</span>
            <span className="block text-xs text-dust">{user ? user.email : "Playing on this device"}</span>
          </span>
        </Link>
        {!user && (
          <Link href="/login" onClick={onPick} className="mt-2 block px-3 text-sm font-semibold text-sky hover:underline">
            Sign in to sync progress
          </Link>
        )}
      </div>
    </div>
  );
}

export function DrillBit({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="10" y="2" width="12" height="8" rx="2" fill="var(--rock)" />
      <path d="M9 10h14l-7 20z" fill="var(--gold)" />
      <path d="M11 14l10 2M12 19l8 2M14 24l4 1" stroke="var(--loam)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const settings = useStore((s) => s.settings);
  return (
    <MotionConfig reducedMotion={settings.reduceMotion ? "always" : "user"}>
      <div data-contrast={settings.highContrast ? "high" : undefined} className="min-h-screen lg:flex">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-loam-3 bg-loam-2 p-4 lg:block">
          {/* pathname is request data on dynamic routes */}
          <Suspense fallback={null}>
            <Nav />
          </Suspense>
        </aside>

        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-loam-3 bg-loam-2/95 px-4 py-3 backdrop-blur lg:hidden">
          <Link href="/" className="flex items-center gap-2">
            <DrillBit size={24} />
            <span className="font-display text-xl text-gold">Drillion</span>
          </Link>
          <button className="btn btn-ghost px-4 py-2" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="drawer">
            Menu
          </button>
        </header>

        <AnimatePresence>
          {open && (
            <>
              <motion.div className="fixed inset-0 z-40 bg-black/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
              <motion.aside
                id="drawer"
                className="fixed inset-y-0 left-0 z-50 w-72 bg-loam-2 p-4 lg:hidden"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 400, damping: 40 }}
              >
                <button className="absolute right-3 top-3 btn btn-ghost px-3 py-1.5 text-sm" onClick={() => setOpen(false)}>
                  Close
                </button>
                <Suspense fallback={null}>
                  <Nav onPick={() => setOpen(false)} />
                </Suspense>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6 lg:py-10">{children}</main>
        <Toaster />
      </div>
    </MotionConfig>
  );
}
