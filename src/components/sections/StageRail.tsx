"use client";
import { useEffect, useState } from "react";

const stages = [
  ["assemble", "01"], ["network", "02"], ["stages", "03"], ["portal", "04"],
  ["timeline", "05"], ["reward", "06"], ["return", "07"],
] as const;

/** Minimal numbered section scrubber adapting instantaneously between obsidian dark & warm paper bands. */
export function StageRail() {
  const [active, setActive] = useState<string>("assemble");
  const [onPaper, setOnPaper] = useState(false);

  useEffect(() => {
    let raf = 0;
    const syncAtMidpoint = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      for (const [id] of stages) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) {
          setActive(id);
          setOnPaper(el.classList.contains("band-paper"));
          return;
        }
      }
    };
    const onScroll = () => { raf ||= requestAnimationFrame(syncAtMidpoint); };
    syncAtMidpoint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <nav className="stage-rail" data-on-paper={onPaper || undefined} aria-label="Page sections">
      <ul>
        {stages.map(([id, label]) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={active === id ? "true" : undefined}>
              <span>{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
