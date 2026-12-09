"use client";
import { useSyncExternalStore } from "react";
import { DAY_MAX } from "./myDay";

/** "My day": up to three place ids kept on this phone only. Works without storage by keeping them in memory. */
const KEY = "wlc-day-v1";
let memory: string | null = null;
let cache: { raw: string | null; ids: string[] } = { raw: null, ids: [] };
const EMPTY: string[] = [];
const listeners = new Set<() => void>();
const raw = () => { try { return window.localStorage.getItem(KEY); } catch { return memory; } };

export function getDay(): string[] {
  const r = raw();
  if (r === cache.raw) return cache.ids;
  let ids: string[] = EMPTY;
  try { const v = JSON.parse(r || "[]"); if (Array.isArray(v)) ids = v.filter((x) => typeof x === "string" && /^[a-z0-9-]{2,60}$/i.test(x)).slice(0, DAY_MAX); } catch {}
  cache = { raw: r, ids: ids.length ? ids : EMPTY };
  return cache.ids;
}
export function setDay(ids: string[]) {
  const v = ids.length ? JSON.stringify(ids.slice(0, DAY_MAX)) : null;
  memory = v;
  try { if (v) window.localStorage.setItem(KEY, v); else window.localStorage.removeItem(KEY); } catch {}
  listeners.forEach((l) => l());
}
/** Add or remove one place. "full" when three are already in. */
export function toggleDay(id: string): "added" | "removed" | "full" {
  const d = getDay();
  if (d.includes(id)) { setDay(d.filter((x) => x !== id)); return "removed"; }
  if (d.length >= DAY_MAX) return "full";
  setDay([...d, id]); return "added";
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  const on = (e: StorageEvent) => { if (!e.key || e.key === KEY) cb(); };
  window.addEventListener("storage", on);
  return () => { listeners.delete(cb); window.removeEventListener("storage", on); };
}
export const useDay = () => useSyncExternalStore(subscribe, getDay, () => EMPTY);
