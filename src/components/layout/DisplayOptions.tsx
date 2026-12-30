"use client";
import { useEffect, useRef, useState } from "react";
import {
  setQualityPreference,
  setReducedPreference,
  useMotionAllowed,
  useQualityMode,
  type QualityMode,
} from "@/hooks/useDisplayPreferences";

const qualities: { value: QualityMode; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "high", label: "High" },
  { value: "lite", label: "Lite" },
];

/**
 * Compact display & accessibility control with clear segmented toggles for both
 * Motion (Full / Reduced) and Visual Quality (Auto / High / Lite).
 * Resets open state on route change so it never leaks across pages.
 */
export function DisplayOptions({ resetKey }: { resetKey: string }) {
  const [open, setOpen] = useState(false);
  const [seenKey, setSeenKey] = useState(resetKey);
  const ref = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();
  const quality = useQualityMode();

  if (seenKey !== resetKey) { setSeenKey(resetKey); setOpen(false); }

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        className="icon-btn"
        aria-expanded={open}
        aria-controls="display-options-popover"
        aria-label="Display options"
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="M2 4h12M2 8h12M2 12h12" />
          <circle cx="5.5" cy="4" r="1.5" fill="#0b0b0d" />
          <circle cx="10.5" cy="8" r="1.5" fill="#0b0b0d" />
          <circle cx="6.5" cy="12" r="1.5" fill="#0b0b0d" />
        </svg>
      </button>
      {open && (
        <div id="display-options-popover" className="display-popover" role="group" aria-label="Display preferences">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="mono text-[0.68rem] tracking-[0.1em] uppercase text-muted">Display</span>
            <button type="button" className="mono text-[0.65rem] text-steel hover:text-ink" onClick={() => setOpen(false)}>ESC</button>
          </div>

          <div className="mt-3">
            <p className="text-xs text-ink">Motion</p>
            <div className="mt-2 grid grid-cols-2 gap-1.5" role="group" aria-label="Motion preference">
              <button
                type="button"
                className="chip chip-sm"
                aria-pressed={motion}
                onClick={() => setReducedPreference(false)}
              >
                Full
              </button>
              <button
                type="button"
                className="chip chip-sm"
                aria-pressed={!motion}
                onClick={() => setReducedPreference(true)}
              >
                Reduced
              </button>
            </div>
          </div>

          <div className="mt-3.5">
            <p className="text-xs text-ink">Visual quality</p>
            <div className="mt-2 grid grid-cols-3 gap-1.5" role="group" aria-label="Visual quality">
              {qualities.map((q) => (
                <button
                  key={q.value}
                  type="button"
                  className="chip chip-sm"
                  aria-pressed={quality === q.value}
                  onClick={() => setQualityPreference(q.value)}
                >
                  {q.label}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-[0.68rem] leading-snug text-steel">
              High increases 3D detail &amp; DPR. Lite turns off WebGL and grain texture for battery life.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
