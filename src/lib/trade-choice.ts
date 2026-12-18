import { useSyncExternalStore } from "react";
import type { TradeArtName } from "@/components/art/TradeArt";

/**
 * The visitor's trade, picked once on the home page ("I run a…") and shared
 * by everything on it that can speak to one trade: the hero phone asks that
 * trade's question and the missed-customer calculator starts on its numbers.
 * Kept for the visit (sessionStorage), never sent anywhere.
 */

const KEY = "towntalk:trade";
let current: TradeArtName | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    current = (sessionStorage.getItem(KEY) as TradeArtName | null) ?? null;
  } catch {
    current = null;
  }
}

export function setTradeChoice(t: TradeArtName | null) {
  load();
  current = t;
  try {
    if (t) sessionStorage.setItem(KEY, t);
    else sessionStorage.removeItem(KEY);
  } catch {
    /* private mode: the choice still holds for this page */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useTradeChoice(): TradeArtName | null {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return current;
    },
    () => null,
  );
}
