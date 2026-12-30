import type { ReactNode } from "react";
import { schedule } from "@/config/schedule";
import { formatDate } from "@/lib/dates";
import { Stage3D } from "../three/Stage3D";
import { ButtonLink } from "../ui/ButtonLink";

const arcs = [
  [82, "36 16", "#0b0b0d", 2.5],
  [110, "86 24", "#5e5e66", 5],
  [140, "140 34", "#0b0b0d", 1.5],
  [168, "16 14", "#8a8a93", 2.5],
] as const;

function PortalSvg() {
  return (
    <svg viewBox="0 0 400 400" className="portal-svg">
      <circle cx="200" cy="200" r="54" fill="none" stroke="rgba(11,11,13,0.16)" strokeWidth="1" />
      <circle cx="200" cy="200" r="30" fill="none" stroke="#0b0b0d" strokeWidth="1.2" strokeDasharray="4 4" />
      <circle cx="200" cy="200" r="9" fill="#0b0b0d" />
      <circle cx="200" cy="200" r="3" fill="#c8ff3d" />
      {arcs.map(([r, dash, c, w], i) => (
        <circle key={r} className="spin-slow" style={{ ["--i" as string]: i }} cx="200" cy="200" r={r} fill="none" stroke={c} strokeWidth={w} strokeDasharray={dash} />
      ))}
    </svg>
  );
}

/** Dramatic warm-paper light polarity-flip section (Optimus signature contrast). */
export function PortalSection({ children }: { children: ReactNode }) {
  const release = schedule.find((m) => m.id === "release");
  return (
    <section id="portal" className="section band-paper portal" aria-labelledby="portal-title">
      <div className="shell">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <p className="eyebrow">
              <span className="pixel-icon" aria-hidden>
                <i className="on" /><i /><i className="on" />
                <i /><i className="on" /><i />
                <i className="on" /><i /><i className="on" />
              </span>
              <span className="eyebrow-rule" aria-hidden />
              The portal
            </p>
            <h2 id="portal-title" className="display mt-4 text-[clamp(2.2rem,5vw,4rem)]">
              Problem <span className="display-stroke-dark">challenges.</span>
            </h2>
            <p className="lead mt-4">
              Three stages converge here. Unreleased problem statements stay locked until published{release ? ` on ${formatDate(release.date)}` : ""}.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/challenges">Open challenge portal</ButtonLink>
              <ButtonLink href="/schedule" variant="ghost">Check release date</ButtonLink>
            </div>
          </div>
          <Stage3D scene="portal" className="portal-stage" fallback={<PortalSvg />} />
        </div>

        <div className="mx-auto mt-10 max-w-4xl">
          {children}
        </div>
      </div>
    </section>
  );
}
