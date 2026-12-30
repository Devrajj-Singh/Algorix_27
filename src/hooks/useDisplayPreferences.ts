"use client";
import { useSyncExternalStore } from "react";

export type QualityMode = "auto" | "high" | "lite";

const MOTION_KEY = "algorix-motion";
const QUALITY_KEY = "algorix-quality";
const CHANGE_EVENT = "algorix-prefs-change";

const reducedMedia = () => window.matchMedia("(prefers-reduced-motion: reduce)");

function subscribe(cb: () => void) {
  const q = reducedMedia();
  q.addEventListener("change", cb);
  window.addEventListener(CHANGE_EVENT, cb);
  return () => {
    q.removeEventListener("change", cb);
    window.removeEventListener(CHANGE_EVENT, cb);
  };
}

export function readReducedPreference(): boolean {
  try { return localStorage.getItem(MOTION_KEY) === "reduced"; } catch { return false; }
}

export function readQualityPreference(): QualityMode {
  try {
    const v = localStorage.getItem(QUALITY_KEY);
    return v === "high" || v === "lite" ? v : "auto";
  } catch {
    return "auto";
  }
}

export function setReducedPreference(reduced: boolean) {
  try { localStorage.setItem(MOTION_KEY, reduced ? "reduced" : "full"); } catch {}
  document.documentElement.dataset.motion = reduced ? "reduced" : "full";
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function setQualityPreference(quality: QualityMode) {
  try { localStorage.setItem(QUALITY_KEY, quality); } catch {}
  document.documentElement.dataset.quality = quality;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const getMotionSnapshot = () =>
  !reducedMedia().matches && document.documentElement.dataset.motion !== "reduced";

const getQualitySnapshot = (): QualityMode => {
  const q = document.documentElement.dataset.quality;
  return q === "high" || q === "lite" ? q : "auto";
};

/** False during server rendering, so the static page is always calm and hydration-safe. */
export const useMotionAllowed = () => useSyncExternalStore(subscribe, getMotionSnapshot, () => false);

/** Visual quality mode ("auto" | "high" | "lite"). Deterministic "auto" during SSR. */
export const useQualityMode = () => useSyncExternalStore(subscribe, getQualitySnapshot, (): QualityMode => "auto");
