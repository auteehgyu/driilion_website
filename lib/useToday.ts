"use client";

import { useSyncExternalStore } from "react";
import { todayNumber } from "./game";

function subscribe(cb: () => void) {
  const t = setInterval(cb, 30_000);
  return () => clearInterval(t);
}

/** Today's puzzle number from the client clock; null during server render. Rolls over at UTC midnight. */
export function useToday(): number | null {
  return useSyncExternalStore(subscribe, () => todayNumber(), () => null);
}
