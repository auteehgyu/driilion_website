"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import Critter from "./Critter";
import SkyForPage, { Icon, ICONS } from "./Sky";
import { Toaster } from "./Toast";
import { useStore } from "@/lib/store";
import { useUser } from "@/lib/useUser";

const NAV: {
  href: string;
  label: string;
  icon: keyof typeof ICONS | "party";
}[] = [
  { href: "/", label: "Daily Dig", icon: "dig" },
  { href: "/unlimited", label: "Unlimited", icon: "unlimited" },
  { href: "/party", label: "Digger Party", icon: "party" },
  { href: "/archive", label: "Archive", icon: "archive" },
  { href: "/packs", label: "Themed Packs", icon: "packs" },
  { href: "/me", label: "My Drillion", icon: "me" },
  { href: "/friends", label: "Friends", icon: "friends" },
  { href: "/settings", label: "Settings", icon: "settings" },
  { href: "/faq", label: "FAQ", icon: "faq" },
];

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" : path.startsWith(href);
}

function MenuTiles({ onPick }: { onPick: () => void }) {
  const path = usePathname();
  return (
    <nav className="grid grid-cols-2 gap-3" aria-label="Main">
      {NAV.map((n) => {
        const active = isActive(path, n.href);
        return (
          <Link key={n.href} href={n.href} onClick={onPick} aria-current={active ? "page" : undefined} className={`tile ${active ? "tile-active" : ""}`}>
            <span className="flex h-8 items-center">{n.icon === "party" ? <Critter kind="badger" size={34} /> : <Icon name={n.icon} />}</span>
            <span className="font-display text-xs uppercase tracking-[0.2em]">{n.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Menu({ onClose }: { onClose: () => void }) {
  const profile = useStore((s) => s.profile);
  const user = useUser();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      <motion.div className="fixed inset-0 z-40 bg-black/55" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.aside
        id="menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="menu-panel fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col overflow-y-auto p-6"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 400, damping: 40 }}
      >
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="font-display text-[10px] tracking-[0.3em] text-[#2ec6f2]">DRILLION</p>
            <p className="glitch-sm font-display text-4xl uppercase">Menu</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close menu" autoFocus>
            X
          </button>
        </div>
        <p className="mb-4 flex items-center gap-3 font-display text-[11px] tracking-[0.3em] text-dust">
          DIG IN <span className="flex-1 border-t-2 border-dashed border-loam-3" />
        </p>
        {/* pathname is request data on dynamic routes */}
        <Suspense fallback={null}>
          <MenuTiles onPick={onClose} />
        </Suspense>
        <div className="mt-auto pt-6">
          <Link href="/me" onClick={onClose} className="flex items-center gap-3 border-[3px] border-loam-3 bg-loam p-2 pr-3 hover:border-[#6b5140]">
            <Critter kind={profile.critter} size={40} />
            <span className="min-w-0 text-left">
              <span className="block truncate font-bold">{profile.name}</span>
              <span className="block text-xs text-dust">{user ? user.email : "Playing on this device"}</span>
            </span>
          </Link>
          {!user && (
            <Link href="/login" onClick={onClose} className="mt-3 block text-sm font-semibold text-sky hover:underline">
              Sign in to sync progress
            </Link>
          )}
        </div>
      </motion.aside>
    </>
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
  const menuBtn = useRef<HTMLButtonElement>(null);
  const settings = useStore((s) => s.settings);
  const close = () => {
    setOpen(false);
    // the button is inert until the next frame, so focus it after React re-renders
    requestAnimationFrame(() => menuBtn.current?.focus());
  };
  return (
    <MotionConfig reducedMotion={settings.reduceMotion ? "always" : "user"}>
      <div data-contrast={settings.highContrast ? "high" : undefined} data-motion={settings.reduceMotion ? "reduce" : undefined} className="min-h-screen">
        {/* inert: while the menu is open, keyboard and screen readers stay inside it */}
        <div inert={open}>
          <div className="fixed right-3 top-3 z-30 flex flex-col gap-2">
            <button ref={menuBtn} className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-controls="menu">
              <Icon name="menu" />
            </button>
            <Link href="/settings" className="icon-btn hidden sm:grid" aria-label="Settings">
              <Icon name="settings" />
            </Link>
            <Link href="/me" className="icon-btn hidden sm:grid" aria-label="My Drillion">
              <Icon name="me" />
            </Link>
          </div>

          {/* pathname is request data on dynamic routes */}
          <Suspense fallback={null}>
            <SkyForPage />
          </Suspense>
          <main id="dig" className="mx-auto w-full max-w-3xl scroll-mt-4 px-4 py-8 sm:px-6 lg:py-10">
            {children}
          </main>
        </div>
        <AnimatePresence>{open && <Menu onClose={close} />}</AnimatePresence>
        <Toaster />
      </div>
    </MotionConfig>
  );
}
