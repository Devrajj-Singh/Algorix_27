"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { event } from "@/config/event";
import { schedule } from "@/config/schedule";
import { useMotionAllowed } from "@/hooks/useDisplayPreferences";
import { formatDate } from "@/lib/dates";
import { RoundTerminal } from "./RoundScenes";
import { SectionHeading } from "./SectionHeading";

gsap.registerPlugin(ScrollTrigger);

export function Rounds() {
  const root = useRef<HTMLElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const motion = useMotionAllowed();

  useEffect(() => {
    if (!motion) return;
    const mm = gsap.matchMedia(root);
    mm.add("(min-width: 1024px) and (min-height: 700px)", () => {
      const section = root.current!;
      section.classList.add("is-horizontal");
      const track = section.querySelector<HTMLElement>(".round-track")!;
      const view = section.querySelector<HTMLElement>(".round-view")!;
      const distance = () => Math.max(0, track.scrollWidth - view.clientWidth);
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section, start: "top top", end: () => `+=${distance()}`,
          pin: true, scrub: 0.65, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: (self) => {
            const active = Math.round(self.progress * 2);
            section.querySelectorAll(".stage-step").forEach((s, i) => s.classList.toggle("is-active", i <= active));
          },
        },
      });
      triggerRef.current = tl.scrollTrigger ?? null;
      tl.to(track, { x: () => -distance(), ease: "none" })
        .fromTo(".stage-fill", { scaleX: 0.08 }, { scaleX: 1, ease: "none" }, 0);
      return () => {
        triggerRef.current = null;
        section.classList.remove("is-horizontal");
      };
    });
    return () => mm.revert();
  }, [motion]);

  const jumpToStage = (idx: number) => {
    const st = triggerRef.current;
    if (st) {
      const targetY = st.start + (st.end - st.start) * (idx / (event.rounds.length - 1));
      window.scrollTo({ top: targetY, behavior: "smooth" });
      return;
    }
    const target = root.current?.querySelectorAll<HTMLElement>(".round")[idx];
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section id="stages" ref={root} className="section rounds border-t border-white/10" aria-labelledby="stages-title">
      <div className="shell">
        <SectionHeading
          id="stages-title"
          stage="Three stages"
          iconPattern="diag"
          title="From spark"
          steel="to stage."
        />
        <div className="stage-meter" role="group" aria-label="Jump to stage">
          <span className="stage-fill" aria-hidden />
          {event.rounds.map((r, i) => (
            <button
              key={r.number}
              type="button"
              onClick={() => jumpToStage(i)}
              className={`stage-step text-left cursor-pointer hover:text-ink ${i === 0 ? "is-active" : ""}`}
            >
              {r.number} / {r.name}
            </button>
          ))}
        </div>
      </div>

      <div className="round-view shell">
        <ol className="round-track">
          {event.rounds.map((round, i) => {
            const first = schedule.find((m) => m.id === round.milestones[0]);
            const progress = ((i + 1) / event.rounds.length) * 100;
            return (
              <li key={round.number} className="round">
                <div>
                  <p className="round-num">STAGE {round.number} {"//"} {round.phase}</p>
                  <h3><span className="sr-only">Round {round.number}: </span>{round.name}</h3>
                  <p className="lead mt-3">{round.text}</p>

                  <ol className="mt-6 grid gap-2 border-t border-white/10 pt-5">
                    {round.steps.map((step, sIdx) => (
                      <li key={step} className="flex items-center gap-3 text-sm text-steel">
                        <span className="mono text-[0.68rem] text-accent">0{sIdx + 1}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>

                  <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/10 pt-4 text-xs">
                    <div>
                      <dt className="mono uppercase tracking-[0.08em] text-muted">Access</dt>
                      <dd className="mt-0.5 text-ink">{round.entry}</dd>
                    </div>
                    {first && (
                      <div>
                        <dt className="mono uppercase tracking-[0.08em] text-muted">Opens</dt>
                        <dd className="mt-0.5 text-ink">{formatDate(first.date)}</dd>
                      </div>
                    )}
                    <div>
                      <dt className="mono uppercase tracking-[0.08em] text-muted">Gate</dt>
                      <dd className="mt-0.5 text-ink">{round.gate}</dd>
                    </div>
                  </dl>
                </div>

                <RoundTerminal
                  filename={`round-${round.number}.config.ts`}
                  lines={round.code}
                  progress={progress}
                />
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
