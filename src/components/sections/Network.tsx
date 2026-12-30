"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { event } from "@/config/event";
import { useMotionAllowed } from "@/hooks/useDisplayPreferences";
import { useNow } from "@/hooks/useNow";
import { ButtonLink } from "../ui/ButtonLink";
import { SectionHeading } from "./SectionHeading";

gsap.registerPlugin(ScrollTrigger);

function IstClockTile() {
  const now = useNow();
  const timeStr = now === null
    ? "--:--:-- IST"
    : `${new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
      }).format(now)} IST`;
  return (
    <div>
      <p className="mono text-[0.66rem] uppercase tracking-[0.12em] text-muted">Campus clock · Asia/Kolkata</p>
      <p className="mt-2 font-mono text-2xl font-medium tracking-[-0.02em] text-ink tabular">{timeStr}</p>
      <p className="mt-1.5 text-xs text-steel">All published deadlines and schedules strictly follow IST.</p>
    </div>
  );
}

/**
 * Warm-paper alternating bento section (#F6F5F1) using the exact Obsidian Monograph palette.
 * Sequential execution graph accurately mirrors the real round progression & shortlist gates.
 */
export function Network() {
  const root = useRef<HTMLElement>(null);
  const motion = useMotionAllowed();

  useEffect(() => {
    if (!motion || !root.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".net-path", { strokeDashoffset: 1 }, {
        strokeDashoffset: 0,
        stagger: 0.1,
        duration: 0.85,
        ease: "power2.out",
        scrollTrigger: { trigger: ".net-graph", start: "top 86%", end: "center 50%", scrub: 0.5 },
      });
      gsap.from(".bento-cell-anim", {
        y: 18,
        opacity: 0,
        stagger: 0.06,
        duration: 0.55,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: ".overview-bento", start: "top 88%", once: true },
      });
    }, root);
    return () => ctx.revert();
  }, [motion]);

  return (
    <section id="network" ref={root} className="section band-paper" aria-labelledby="network-title">
      <div className="shell">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            id="network-title"
            stage="Overview"
            iconPattern="grid"
            title="One idea,"
            steel="connected."
            text={`${event.name} brings teams of three from computational concept to working prototype to live stage presentation in one focused week.`}
          />
          <div className="shrink-0">
            <ButtonLink href="/about" variant="ghost">About the event</ButtonLink>
          </div>
        </div>

        <div className="overview-bento mt-12">
          {/* Wide sequential execution graph (7 cols) */}
          <div className="bento-cell bento-cell-anim span-7 p-6 sm:p-8" data-spotlight>
            <div className="flex items-center justify-between gap-3">
              <span className="mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">Sequential pipeline</span>
              <span className="status-dark-pill">
                <span className="live-dot accent pulse-dot" aria-hidden />
                <span>03 stages · 02 gates</span>
              </span>
            </div>
            <div className="net-graph mt-6">
              <svg viewBox="0 0 640 164" className="w-full h-auto" aria-hidden>
                {/* subtle baseline grid */}
                {[36, 82, 128].map((y) => (
                  <line key={y} x1="0" y1={y} x2="640" y2={y} stroke="rgba(11,11,13,0.06)" />
                ))}

                {/* Sequential connector lines between rounds and gates */}
                <line className="net-path" pathLength={1} strokeDasharray="1" x1="126" y1="82" x2="156" y2="82" stroke="#0b0b0d" strokeWidth="1.5" />
                <line className="net-path" pathLength={1} strokeDasharray="1" x1="234" y1="82" x2="262" y2="82" stroke="#0b0b0d" strokeWidth="1.5" />
                <line className="net-path" pathLength={1} strokeDasharray="1" x1="378" y1="82" x2="406" y2="82" stroke="#0b0b0d" strokeWidth="1.5" />
                <line className="net-path" pathLength={1} strokeDasharray="1" x1="484" y1="82" x2="512" y2="82" stroke="#0b0b0d" strokeWidth="1.5" />

                {/* Animated flow overlay */}
                <line className="signal-flow" x1="126" y1="82" x2="512" y2="82" stroke="#5e5e66" strokeWidth="1.4" opacity="0.4" />

                {/* 01 Ideation */}
                <g transform="translate(10, 52)">
                  <rect width="116" height="60" fill="#ffffff" stroke="rgba(11,11,13,0.28)" />
                  <text x="12" y="23" fill="#5e5e66" fontFamily="JetBrains Mono Variable, monospace" fontSize="9">STAGE 01</text>
                  <text x="12" y="43" fill="#0b0b0d" fontFamily="Instrument Sans Variable, sans-serif" fontSize="13.5" fontWeight="600">Ideation</text>
                </g>

                {/* Gate 1: Shortlist */}
                <g transform="translate(156, 62)">
                  <rect width="78" height="40" fill="#f6f5f1" stroke="rgba(11,11,13,0.28)" strokeDasharray="3 3" />
                  <text x="39" y="17" fill="#5e5e66" fontFamily="JetBrains Mono Variable, monospace" fontSize="7.5" textAnchor="middle">GATE</text>
                  <text x="39" y="30" fill="#0b0b0d" fontFamily="JetBrains Mono Variable, monospace" fontSize="8.5" fontWeight="600" textAnchor="middle">Shortlist</text>
                </g>

                {/* 02 Prototype (featured obsidian node) */}
                <g transform="translate(262, 52)">
                  <rect width="116" height="60" fill="#0b0b0d" stroke="#0b0b0d" />
                  <text x="12" y="23" fill="#c8ff3d" fontFamily="JetBrains Mono Variable, monospace" fontSize="9">STAGE 02</text>
                  <text x="12" y="43" fill="#f5f5f7" fontFamily="Instrument Sans Variable, sans-serif" fontSize="13.5" fontWeight="500">Prototype</text>
                </g>

                {/* Gate 2: Finalists */}
                <g transform="translate(406, 62)">
                  <rect width="78" height="40" fill="#f6f5f1" stroke="rgba(11,11,13,0.28)" strokeDasharray="3 3" />
                  <text x="39" y="17" fill="#5e5e66" fontFamily="JetBrains Mono Variable, monospace" fontSize="7.5" textAnchor="middle">GATE</text>
                  <text x="39" y="30" fill="#0b0b0d" fontFamily="JetBrains Mono Variable, monospace" fontSize="8.5" fontWeight="600" textAnchor="middle">Finalists</text>
                </g>

                {/* 03 Grand Finale */}
                <g transform="translate(512, 52)">
                  <rect width="118" height="60" fill="#ffffff" stroke="#0b0b0d" strokeWidth="1.4" />
                  <text x="12" y="23" fill="#0b0b0d" fontFamily="JetBrains Mono Variable, monospace" fontSize="9">STAGE 03</text>
                  <text x="12" y="43" fill="#0b0b0d" fontFamily="Instrument Sans Variable, sans-serif" fontSize="13.5" fontWeight="600">Grand Finale</text>
                </g>
              </svg>
            </div>
            <p className="mt-4 max-w-lg text-sm text-steel">
              All teams enter Ideation together. Shortlisted teams advance sequentially to Prototype, and selected finalists present in person at the Grand Finale.
            </p>
          </div>

          {/* Right stacked spec cells (5 cols) */}
          <div className="bento-cell bento-cell-anim span-5 flex flex-col justify-between p-6 sm:p-8" data-spotlight>
            <div>
              <p className="mono text-[0.66rem] uppercase tracking-[0.12em] text-muted">Host &amp; Eligibility</p>
              <h3 className="mt-3 text-2xl font-medium tracking-[-0.03em] text-ink">{event.organiserShort}</h3>
              <p className="mt-2 text-sm text-steel">{event.organiser} at {event.institution}.</p>
            </div>
            <div className="mt-8 border-t border-black/10 pt-5">
              <p className="mono text-[0.66rem] uppercase tracking-[0.12em] text-muted">Eligibility</p>
              <p className="mt-1.5 text-sm text-ink">{event.eligibility}</p>
            </div>
          </div>

          {/* Bottom 3 equal tiles */}
          <div className="bento-cell bento-cell-anim span-4 p-6 sm:p-7" data-spotlight>
            <p className="mono text-[0.66rem] uppercase tracking-[0.12em] text-muted">Team structure</p>
            <p className="mt-2 font-display text-4xl font-normal tracking-[-0.045em] text-ink tabular">0{event.teamSize} <span className="tone-steel text-2xl">members</span></p>
            <p className="mt-2 text-sm text-steel">Every registered team consists of exactly {event.teamSize} participants.</p>
          </div>

          <div className="bento-cell bento-cell-anim span-4 p-6 sm:p-7" data-spotlight>
            <IstClockTile />
          </div>

          <div className="bento-cell bento-cell-anim span-4 p-6 sm:p-7" data-spotlight>
            <p className="mono text-[0.66rem] uppercase tracking-[0.12em] text-muted">Venue</p>
            <p className="mt-2 font-display text-2xl font-medium tracking-[-0.03em] text-ink">
              {event.venue || "To be announced"}
            </p>
            <p className="mt-2 text-sm text-steel">{event.institution}. Exact room and reporting info follow confirmation.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
