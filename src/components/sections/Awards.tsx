"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { event } from "@/config/event";
import { useMotionAllowed } from "@/hooks/useDisplayPreferences";
import { Stage3D } from "../three/Stage3D";
import { SectionHeading } from "./SectionHeading";

gsap.registerPlugin(ScrollTrigger);
const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/**
 * Warm-paper alternating Recognition section (#F6F5F1).
 * First Prize sits in a stark obsidian featured card (#0B0B0D) with Signal Lime (#C8FF3D)
 * numerals (16.8:1 contrast) + subtle rotating octahedron monolith on High quality.
 */
export function Awards() {
  const root = useRef<HTMLElement>(null);
  const motion = useMotionAllowed();
  const totalPool = event.prizes.reduce((sum, p) => sum + p.amount, 0);

  useEffect(() => {
    if (!motion || !root.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".award-card", {
        y: 20,
        opacity: 0,
        stagger: 0.09,
        duration: 0.55,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: ".awards-grid", start: "top 88%", once: true },
      });
    }, root);
    return () => ctx.revert();
  }, [motion]);

  return (
    <section id="reward" ref={root} className="section band-paper" aria-labelledby="reward-title">
      <div className="shell">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            id="reward-title"
            stage="Recognition"
            iconPattern="corner"
            title="Three places to win"
            stroke="prizes."
            text={`Total cash prize pool of ${rupees(totalPool)} across the top three finalist teams at the Grand Finale.`}
          />
          {event.recognition.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {event.recognition.map((r) => <li key={r} className="tag tag-confirmed">{r}</li>)}
            </ul>
          )}
        </div>

        <ol className="awards-grid mt-12">
          {event.prizes.map((p) => (
            <li key={p.place} className={`award-card relative overflow-hidden ${p.place === 1 ? "is-first" : ""}`} data-spotlight>
              {p.place === 1 && (
                <div className="pointer-events-none absolute -right-4 -top-4 h-36 w-36 opacity-85" aria-hidden>
                  <Stage3D scene="monolith" highOnly className="h-full w-full" fallback={null} />
                </div>
              )}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <span className="award-meta mono text-[0.72rem] uppercase tracking-[0.12em]">
                  0{p.place} / {p.label}
                </span>
                {p.place === 1 && <span className="live-dot accent" aria-hidden />}
              </div>
              <div className="relative z-10">
                <p className="award-amount">{rupees(p.amount)}</p>
                <p className="award-desc mt-2.5 text-sm">
                  Awarded to the {p.place === 1 ? "winning" : p.place === 2 ? "runner-up" : "third-place"} team of {event.teamSize}.
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
