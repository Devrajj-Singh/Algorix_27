"use client";
import { useEffect } from "react";
import { setReducedPreference, useMotionAllowed, readReducedPreference } from "@/hooks/useDisplayPreferences";

export function MotionToggle() {
  const motion = useMotionAllowed();
  useEffect(() => { if (readReducedPreference()) setReducedPreference(true); }, []);
  return (
    <button
      type="button"
      className="footer-link text-left"
      aria-pressed={!motion}
      onClick={() => setReducedPreference(motion)}
    >
      Reduce motion: {motion ? "off" : "on"}
    </button>
  );
}
