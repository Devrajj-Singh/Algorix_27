"use client";
import { useEffect, useState } from "react";
import { useMotionAllowed } from "@/hooks/useDisplayPreferences";

const WORDS = ["intelligence.", "prototypes.", "systems."];
const GLYPHS = "abcdefghijklmnopqrstuvwxyz/+-_";

/**
 * COMPUTE / Optimus signature cycling scramble highlight word.
 * Deterministic server render prevents React #418 hydration mismatches.
 */
export function ScrambleWord() {
  const motion = useMotionAllowed();
  const [text, setText] = useState(WORDS[0]);

  useEffect(() => {
    if (!motion) return;
    let wordIdx = 0;
    let scrambleTimer: ReturnType<typeof setInterval> | undefined;
    const cycle = setInterval(() => {
      wordIdx = (wordIdx + 1) % WORDS.length;
      const target = WORDS[wordIdx];
      let frame = 0;
      clearInterval(scrambleTimer);
      scrambleTimer = setInterval(() => {
        frame += 1;
        const settled = Math.floor(frame / 2);
        const next = target
          .split("")
          .map((ch, i) => (i < settled || ch === "." ? ch : GLYPHS[(frame * 7 + i * 13) % GLYPHS.length]))
          .join("");
        setText(next);
        if (settled >= target.length) {
          setText(target);
          clearInterval(scrambleTimer);
        }
      }, 36);
    }, 3600);
    return () => {
      clearInterval(cycle);
      clearInterval(scrambleTimer);
    };
  }, [motion]);

  return <span className="serif-accent scramble-word">{motion ? text : WORDS[0]}</span>;
}
