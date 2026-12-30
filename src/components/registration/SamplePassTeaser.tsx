import { event } from "@/config/event";
import { schedule } from "@/config/schedule";
import { scheduleSpanShort } from "@/lib/calendar";
import { Emblem } from "../branding/Emblem";

/**
 * Read-only, non-downloadable sample preview of the official ALGORIX'27 Team Pass.
 * Downloadable QR-coded passes unlock strictly after signing in and registering a team.
 */
export function SamplePassTeaser() {
  const span = scheduleSpanShort(schedule);
  return (
    <div className="bento-cell min-w-0 p-4 sm:p-8" data-spotlight>
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-rule" aria-hidden />
            Official Team Passes
          </p>
          <h3 className="mt-3 text-xl font-medium tracking-[-0.03em] text-ink">
            Unlock 3 personalized passes after registering
          </h3>
          <p className="mt-2 max-w-md text-sm text-steel">
            Once your team leader signs in and submits all 3 teammates above, you immediately unlock 3 downloadable high-resolution PNG passes with each member&apos;s name, roll number, role, and a scannable check-in QR code.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 mono text-[0.68rem] uppercase tracking-[0.1em] text-muted">
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <rect x="3" y="7" width="10" height="7" />
              <path d="M5 7V5a3 3 0 0 1 6 0v2" />
            </svg>
            Sign in &amp; register to download
          </p>
        </div>

        <div className="pass-card mx-auto w-full select-none lg:mx-0 lg:ml-auto" data-tilt aria-hidden>
          <div className="pass-grid-bg" />
          <span className="pass-corner tl" />
          <span className="pass-corner tr" />
          <span className="pass-corner bl" />
          <span className="pass-corner br" />

          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 mono text-[0.6rem] sm:text-[0.64rem] uppercase tracking-[0.12em] text-accent">
                <span className="live-dot accent" />
                SAMPLE DESIGN · 01/03
              </p>
              <p className="mono mt-1 text-[0.56rem] sm:text-[0.6rem] uppercase tracking-[0.1em] text-muted">
                AX27-XXXXXX · NOT FOR DOWNLOAD
              </p>
            </div>
            <Emblem idPrefix="sample-pass" className="h-11 w-11 sm:h-16 sm:w-16 shrink-0 opacity-85" />
          </div>

          <div className="relative z-10 my-1 sm:my-2">
            <span className="pass-role-pill">Leader · Builder</span>
            <p className="mt-2 font-display text-[1.25rem] sm:text-[clamp(1.35rem,2.4vw,1.9rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink/85 uppercase">
              Member Full Name
            </p>
            <p className="mono mt-1 text-[0.62rem] sm:text-[0.68rem] uppercase tracking-[0.08em] text-steel">
              Team: Your Team Name
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-end justify-between gap-3 border-t border-white/12 pt-3">
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <div>
                <p className="mono text-[0.55rem] uppercase tracking-[0.1em] text-muted">Dates</p>
                <p className="mono text-[0.64rem] sm:text-[0.68rem] text-ink">{span}</p>
              </div>
              <div>
                <p className="mono text-[0.55rem] uppercase tracking-[0.1em] text-muted">Team</p>
                <p className="mono text-[0.64rem] sm:text-[0.68rem] text-ink">0{event.teamSize} · In-person</p>
              </div>
            </div>
            <span className="border border-white/20 bg-white/5 px-2.5 py-1.5 mono text-[0.56rem] sm:text-[0.58rem] uppercase tracking-[0.08em] text-muted whitespace-nowrap">
              QR Locked
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
