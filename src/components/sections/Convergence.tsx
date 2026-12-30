"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionAllowed } from "@/hooks/useDisplayPreferences";
import { Emblem } from "../branding/Emblem";
import { Stage3D } from "../three/Stage3D";

gsap.registerPlugin(ScrollTrigger);

export function Convergence({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const motion = useMotionAllowed();

  useEffect(() => {
    if (!motion || !root.current) return;
    const ctx = gsap.context(() => {
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 82%", end: "top 22%", scrub: 0.5 } })
        .fromTo(".conv-path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, stagger: 0.05 })
        .from(".conv-emblem .facet", { y: 14, opacity: 0.2, duration: 0.7, stagger: 0.04 }, 0.25);
    }, root);
    return () => ctx.revert();
  }, [motion]);

  return (
    <section id="return" ref={root} className="section convergence border-t border-white/10" aria-labelledby="return-title">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] opacity-70" aria-hidden>
        <Stage3D scene="wave" className="h-full w-full" fallback={null} />
      </div>
      <div className="conv-art relative z-10" aria-hidden>
        <svg viewBox="0 0 1200 320" preserveAspectRatio="none" className="conv-lines">
          {[10, 90, 175].map((y, i) => (
            <g key={y} fill="none" strokeWidth={1.5 - i * 0.25} opacity={0.85 - i * 0.22}>
              <path className="conv-path" pathLength={1} strokeDasharray="1" stroke={i === 0 ? "#c8ff3d" : "rgba(255,255,255,0.28)"} d={`M0 ${y} C 320 ${y}, 360 205, 600 205`} />
              <path className="conv-path" pathLength={1} strokeDasharray="1" stroke={i === 0 ? "#f5f5f7" : "rgba(255,255,255,0.2)"} d={`M1200 ${y} C 880 ${y}, 840 205, 600 205`} />
            </g>
          ))}
        </svg>
        <Emblem idPrefix="return" className="conv-emblem" />
      </div>
      <div className="shell relative z-10 text-center">
        <h2 id="return-title" className="display text-[clamp(2.25rem,5.8vw,4.5rem)]">
          Your next idea<br />
          <span className="serif-accent text-accent">starts here.</span>
        </h2>
        <p className="lead mx-auto mt-4">Bring two teammates and one question worth solving.</p>
        <div className="conv-panel">{children}</div>
      </div>
    </section>
  );
}
