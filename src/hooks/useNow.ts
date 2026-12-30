"use client";
import { useSyncExternalStore } from "react";

/** Current time, ticking once a second. Null on the server so no stale value is baked into the build. */
let now = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(cb: () => void) {
  listeners.add(cb);
  timer ??= setInterval(() => { now = Math.floor(Date.now() / 1000) * 1000; listeners.forEach((l) => l()); }, 1000);
  return () => {
    listeners.delete(cb);
    if (!listeners.size) { clearInterval(timer); timer = undefined; }
  };
}
const snapshot = () => (now ||= Math.floor(Date.now() / 1000) * 1000);

export function useNow(): number | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}
