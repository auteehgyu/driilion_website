"use client";

import type { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { setState } from "./store";
import { pullResults, supabase } from "./supabase";

export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === "SIGNED_IN") {
        // Merge cloud history into this device; device wins on conflicts it already has.
        pullResults().then((remote) => setState((s) => ({ ...s, results: { ...remote, ...s.results } })));
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return user;
}
