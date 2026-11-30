"use client";

import { useState } from "react";
import Critter from "@/components/Critter";
import { PageTitle } from "@/components/Bits";
import { toast } from "@/components/Toast";
import { supabase } from "@/lib/supabase";
import { CRITTERS, resetAll, setState, useStore, type State } from "@/lib/store";
import { useUser } from "@/lib/useUser";

const TOGGLES: { key: keyof State["settings"]; label: string; detail: string }[] = [
  { key: "hardMode", label: "Hard mode", detail: "Gold letters must stay in place and found letters must be reused. Applies to Daily Dig, Archive and Packs." },
  { key: "highContrast", label: "High-contrast colours", detail: "Orange and blue tiles instead of gold and green." },
  { key: "reduceMotion", label: "Reduce motion", detail: "Turn off tile flips, shakes and sliding panels." },
];

export default function Settings() {
  const settings = useStore((s) => s.settings);
  const profile = useStore((s) => s.profile);
  const user = useUser();
  const [name, setName] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <PageTitle title="Settings" />

      <section className="mb-10 rounded-3xl bg-loam-2 p-5">
        <h2 className="mb-4 font-display text-xl">Profile</h2>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const clean = (name ?? profile.name).trim().slice(0, 24);
            if (!clean) return toast("Name can't be empty");
            setState((s) => ({ ...s, profile: { ...s.profile, name: clean } }));
            setName(null);
            toast("Name saved");
          }}
        >
          <label htmlFor="name" className="sr-only">Display name</label>
          <input id="name" className="field" value={name ?? profile.name} onChange={(e) => setName(e.target.value)} maxLength={24} />
          <button className="btn btn-primary shrink-0" disabled={name === null || name.trim() === profile.name}>Save name</button>
        </form>
        <fieldset className="mt-5">
          <legend className="mb-2 text-sm text-dust">Avatar</legend>
          <div className="flex flex-wrap gap-2">
            {CRITTERS.map((c) => (
              <button
                key={c}
                aria-pressed={profile.critter === c}
                aria-label={c}
                onClick={() => setState((s) => ({ ...s, profile: { ...s.profile, critter: c } }))}
                className={`rounded-2xl p-2 ${profile.critter === c ? "bg-gold" : "bg-loam-3 hover:bg-[#5a4331]"}`}
              >
                <Critter kind={c} size={52} />
              </button>
            ))}
          </div>
        </fieldset>
      </section>

      <section className="mb-10 flex flex-col gap-2">
        {TOGGLES.map((t) => (
          <label key={t.key} className="flex cursor-pointer items-center gap-4 rounded-2xl bg-loam-2 p-4">
            <span className="flex-1">
              <span className="block font-bold">{t.label}</span>
              <span className="block text-sm text-dust">{t.detail}</span>
            </span>
            <input
              type="checkbox"
              role="switch"
              className="peer sr-only"
              checked={settings[t.key]}
              onChange={(e) => setState((s) => ({ ...s, settings: { ...s.settings, [t.key]: e.target.checked } }))}
            />
            <span className="relative h-7 w-12 shrink-0 rounded-full bg-loam-3 transition-colors peer-checked:bg-gem peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-sky after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-chalk after:transition-transform peer-checked:after:translate-x-5" />
          </label>
        ))}
      </section>

      <section className="rounded-3xl border-2 border-loam-3 p-5">
        <h2 className="mb-2 font-display text-xl">Account and data</h2>
        {user && supabase && (
          <button className="btn btn-ghost mb-4" onClick={() => supabase!.auth.signOut().then(() => toast("Signed out"))}>
            Sign out of {user.email}
          </button>
        )}
        <p className="mb-3 text-sm text-dust">Erase every result, streak and setting stored on this device. Synced cloud results stay.</p>
        {confirming ? (
          <div className="flex flex-wrap gap-2">
            <button
              className="btn bg-[#b5483a] text-chalk"
              onClick={() => {
                resetAll();
                setConfirming(false);
                toast("Device data erased");
              }}
            >
              Yes, erase everything
            </button>
            <button className="btn btn-ghost" onClick={() => setConfirming(false)}>Keep my data</button>
          </div>
        ) : (
          <button className="btn btn-ghost" onClick={() => setConfirming(true)}>Erase device data</button>
        )}
      </section>
    </>
  );
}
