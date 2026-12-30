"use client";
import { useEffect, useRef, useState } from "react";
import { useMotionAllowed } from "@/hooks/useDisplayPreferences";

function highlightLine(line: string) {
  // Clean IDE token coloring strictly inside the Obsidian Monograph palette.
  const kw = line.match(/^(export const )(\w+)( = \{)$/);
  if (kw) {
    return (
      <>
        <span className="text-muted">{kw[1]}</span>
        <span className="text-ink font-medium">{kw[2]}</span>
        <span className="text-steel">{kw[3]}</span>
      </>
    );
  }
  const propStr = line.match(/^(\s+)(\w+)(:\s*)("[^"]*")([,]?)$/);
  if (propStr) {
    return (
      <>
        {propStr[1]}
        <span className="text-ink">{propStr[2]}</span>
        <span className="text-muted">{propStr[3]}</span>
        <span className="text-accent">{propStr[4]}</span>
        <span className="text-muted">{propStr[5]}</span>
      </>
    );
  }
  const propNum = line.match(/^(\s+)(\w+)(:\s*)(\d+)([,]?)$/);
  if (propNum) {
    return (
      <>
        {propNum[1]}
        <span className="text-ink">{propNum[2]}</span>
        <span className="text-muted">{propNum[3]}</span>
        <span className="text-[#e4e4e7]">{propNum[4]}</span>
        <span className="text-muted">{propNum[5]}</span>
      </>
    );
  }
  return <span className="text-steel">{line}</span>;
}

/**
 * Optimus-style sharp-corner macOS-dot code terminal displaying syntax-highlighted round config specs.
 * Server renders complete code cleanly (zero layout shift / zero hydration mismatch).
 */
export function RoundTerminal({ filename, lines, progress }: { filename: string; lines: string[]; progress: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();
  const fullText = lines.join("\n");
  const [typed, setTyped] = useState(fullText.length);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!motion || !ref.current) return;
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setStarted(true); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [motion]);

  useEffect(() => {
    if (!motion || !started) return;
    let i = 0;
    const timer = setInterval(() => {
      i += 4;
      setTyped(Math.min(fullText.length, i));
      if (i >= fullText.length) clearInterval(timer);
    }, 18);
    return () => clearInterval(timer);
  }, [fullText, motion, started]);

  const shown = motion && started ? fullText.slice(0, typed) : fullText;
  const shownLines = shown.split("\n");

  return (
    <div ref={ref} className="terminal" data-spotlight>
      <div className="terminal-bar">
        <span className="terminal-dots" aria-hidden><i /><i /><i /></span>
        <span>{filename}</span>
        <span className="inline-flex items-center gap-1.5 text-ink">
          <span className="live-dot accent" aria-hidden />
          spec
        </span>
      </div>
      <div className="pipeline-progress" aria-hidden>
        <span style={{ width: `${progress}%` }} />
      </div>
      <pre className="terminal-code">
        <code>
          {shownLines.map((ln, idx) => (
            <span key={idx} className="block">
              <span className="mr-4 inline-block w-4 select-none text-right text-white/25">{idx + 1}</span>
              {highlightLine(ln)}
              {motion && idx === shownLines.length - 1 && (
                <span className="cursor-blink ml-0.5 text-accent" aria-hidden>▍</span>
              )}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
