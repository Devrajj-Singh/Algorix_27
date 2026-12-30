import { event } from "@/config/event";
import { schedule } from "@/config/schedule";
import { scheduleSpanShort } from "@/lib/calendar";
import { Emblem } from "../branding/Emblem";
import { Stage3D } from "../three/Stage3D";
import { ButtonLink } from "../ui/ButtonLink";
import { Countdown } from "../ui/Countdown";
import { HeroRegisterButton } from "../registration/HeroRegisterButton";
import { ScrambleWord } from "./ScrambleWord";

/** Crisp SVG glyph ring + titanium emblem fallback (zero WebGL needed, fast first paint). */
function HeroFallback() {
  const dots = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const rx = 152, ry = 54;
    const x = 180 + Math.cos(a) * rx;
    const y = 180 + Math.sin(a) * ry;
    return { x, y, i };
  });
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <svg viewBox="0 0 360 360" className="ascii-spin absolute inset-0 h-full w-full opacity-55" aria-hidden>
        <g transform="rotate(-17 180 180)">
          <ellipse cx="180" cy="180" rx="152" ry="54" fill="none" stroke="rgba(255,255,255,0.14)" strokeDasharray="2 7" />
          <ellipse cx="180" cy="180" rx="124" ry="124" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="1 10" />
          {dots.filter((d) => d.i % 3 === 0).map((d) => (
            <text
              key={d.i}
              x={d.x}
              y={d.y}
              fill={d.i % 12 === 0 ? "#c8ff3d" : "rgba(245,245,247,0.5)"}
              fontFamily="JetBrains Mono Variable, monospace"
              fontSize="8"
              textAnchor="middle"
            >
              {d.i % 6 === 0 ? "+" : "·"}
            </text>
          ))}
        </g>
      </svg>
      <Emblem idPrefix="hero" animate className="relative h-[74%] max-h-[22rem] w-[74%] max-w-[22rem]" />
    </div>
  );
}

export function Hero() {
  const span = scheduleSpanShort(schedule);
  return (
    <section id="assemble" className="hero" aria-labelledby="hero-title" data-spotlight>
      <div className="arch-grid" aria-hidden />
      <div className="shell hero-grid">
        <div className="hero-copy">
          <p className="eyebrow intro" style={{ ["--d" as string]: "60ms" }}>
            <span className="live-dot accent pulse-dot" aria-hidden />
            <span className="eyebrow-rule" aria-hidden />
            {span} · {event.campus}
          </p>
          <h1 id="hero-title" className="display hero-title">
            <span className="line"><span style={{ ["--d" as string]: "120ms" }}>Where ideas</span></span>
            <span className="line">
              <span style={{ ["--d" as string]: "220ms" }}>
                <span className="tone-steel">become</span> <ScrambleWord />
              </span>
            </span>
          </h1>
          <p className="lead intro" style={{ ["--d" as string]: "320ms" }}>
            A one-week, in-person hackathon by the {event.organiser} at {event.institution}. Teams of {event.teamSize} ship from spark to stage.
          </p>
          <div className="intro mt-7 flex flex-wrap items-center gap-3" style={{ ["--d" as string]: "420ms" }}>
            <ButtonLink href="/#network">Explore event</ButtonLink>
            <HeroRegisterButton />
          </div>
        </div>

        <div className="hero-visual">
          <Stage3D scene="hero" fallback={<HeroFallback />} />
        </div>
      </div>

      <div className="hero-telemetry">
        <div className="shell hero-telemetry-grid">
          <Countdown compact />
          <div className="hero-stat">
            <p className="mono text-[0.65rem] uppercase tracking-[0.1em] text-muted">Team size</p>
            <p className="mt-1 font-display text-2xl font-medium tracking-[-0.03em] tabular">0{event.teamSize}</p>
          </div>
          <div className="hero-stat">
            <p className="mono text-[0.65rem] uppercase tracking-[0.1em] text-muted">Format</p>
            <p className="mt-1 font-display text-2xl font-medium tracking-[-0.03em]">0{event.rounds.length} Rounds</p>
          </div>
          <div className="hero-stat flex items-center justify-between gap-4">
            <div>
              <p className="mono text-[0.65rem] uppercase tracking-[0.1em] text-muted">Mode</p>
              <p className="mt-1 font-display text-2xl font-medium tracking-[-0.03em]">In-person</p>
            </div>
            <a href="#network" className="hidden sm:flex flex-col items-center gap-1.5 mono text-[0.62rem] uppercase tracking-[0.12em] text-muted hover:text-ink" aria-label="Scroll to overview">
              Scroll
              <span className="h-6 w-px bg-white/30" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
