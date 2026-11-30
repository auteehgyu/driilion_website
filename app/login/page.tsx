"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Critter from "@/components/Critter";
import { PageTitle } from "@/components/Bits";
import { toast } from "@/components/Toast";
import { supabase } from "@/lib/supabase";
import { setState } from "@/lib/store";
import { useUser } from "@/lib/useUser";

export default function Login() {
  const router = useRouter();
  const user = useUser();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!supabase) {
    return (
      <>
        <PageTitle title="Accounts aren't switched on yet" sub="This copy of Drillion has no account server connected, so your progress is saved on this device." />
        <div className="rounded-3xl bg-loam-2 p-5 text-sm text-dust">
          <p>
            To turn on sign-in, add <code className="text-chalk">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="text-chalk">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
            <code className="text-chalk">.env.local</code>, run <code className="text-chalk">supabase/schema.sql</code>, then restart the app.
          </p>
          <Link href="/" className="btn btn-primary mt-4">Keep playing</Link>
        </div>
      </>
    );
  }

  if (user) {
    return (
      <>
        <PageTitle title="You're signed in" sub={`Results sync to ${user.email}.`} />
        <Link href="/me" className="btn btn-primary">Go to My Drillion</Link>
      </>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res =
      mode === "in"
        ? await supabase!.auth.signInWithPassword({ email, password })
        : await supabase!.auth.signUp({ email, password, options: { data: { name } } });
    setBusy(false);
    if (res.error) return setError(res.error.message);
    if (mode === "up" && name.trim()) setState((s) => ({ ...s, profile: { ...s.profile, name: name.trim().slice(0, 24) } }));
    if (mode === "up" && !res.data.session) {
      toast("Check your email to confirm your account");
      return setMode("in");
    }
    toast(mode === "in" ? "Signed in" : "Account created");
    router.push("/me");
  }

  return (
    <div className="mx-auto max-w-sm">
      <div className="mb-4 flex justify-center">
        <Critter size={80} mood="wow" />
      </div>
      <PageTitle title={mode === "in" ? "Sign in" : "Create account"} sub="Sync streaks and stats across your devices." />
      <form onSubmit={submit} className="flex flex-col gap-3">
        {mode === "up" && (
          <label className="text-sm">
            Display name
            <input className="field mt-1" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} autoComplete="nickname" />
          </label>
        )}
        <label className="text-sm">
          Email
          <input className="field mt-1" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
        <label className="text-sm">
          Password
          <input
            className="field mt-1"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "in" ? "current-password" : "new-password"}
          />
        </label>
        {error && (
          <p role="alert" className="rounded-xl bg-[#b5483a]/30 px-3 py-2 text-sm">
            {error}
          </p>
        )}
        <button className="btn btn-primary mt-2" disabled={busy}>
          {busy ? "Working" : mode === "in" ? "Sign in" : "Create account"}
        </button>
      </form>
      <button className="mt-4 w-full text-center text-sm font-semibold text-sky hover:underline" onClick={() => setMode(mode === "in" ? "up" : "in")}>
        {mode === "in" ? "New here? Create an account" : "Already have an account? Sign in"}
      </button>
    </div>
  );
}
