"use client";
import { useNow } from "@/hooks/useNow";
import { daysBetween, exactInstant, formatDate, formatTime, istDate, splitDuration } from "@/lib/dates";
import type { Milestone } from "@/types";

/**
 * Hydration-safe release countdown rendered inside ChallengeBoard (both #portal paper band and /challenges dark page).
 * Shows a live DD:HH:MM:SS clock when both date and time are confirmed; otherwise shows honest days remaining in IST.
 */
export function ReleaseCountdown({ milestone }: { milestone: Milestone }) {
  const now = useNow();

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="release-countdown-label">
        <span className="live-dot accent pulse-dot" aria-hidden />
        Countdown to release
      </p>
      <p className="release-countdown-date">{formatDate(milestone.date, milestone.endDate)}</p>
    </div>
  );

  if (now === null) {
    return (
      <div className="release-countdown">
        {header}
        <p className="release-countdown-days tabular">{formatDate(milestone.date)}</p>
        <p className="release-countdown-note">{formatTime(milestone)} · IST</p>
      </div>
    );
  }

  const exact = exactInstant(milestone);
  if (exact !== null) {
    const diff = exact - now;
    if (diff <= 0) {
      return (
        <div className="release-countdown">
          {header}
          <p className="release-countdown-days">Awaiting publish</p>
          <p className="release-countdown-note">Scheduled release window reached · Refresh shortly for statements.</p>
        </div>
      );
    }
    const left = splitDuration(diff);
    return (
      <div className="release-countdown">
        {header}
        <div
          className="release-countdown-grid"
          role="timer"
          aria-label={`${left.days} days, ${left.hours} hours, ${left.minutes} minutes, ${left.seconds} seconds until problem statement release`}
        >
          {([
            ["Days", left.days],
            ["Hours", left.hours],
            ["Mins", left.minutes],
            ["Secs", left.seconds],
          ] as const).map(([label, value]) => (
            <div key={label} className="release-countdown-cell" aria-hidden>
              <span key={value} className="release-countdown-num digit-roll tabular">
                {String(value).padStart(2, "0")}
              </span>
              <span className="release-countdown-unit">{label}</span>
            </div>
          ))}
        </div>
        <p className="release-countdown-note">{formatTime(milestone)} · Live IST countdown</p>
      </div>
    );
  }

  const days = daysBetween(istDate(now), milestone.date);
  return (
    <div className="release-countdown">
      {header}
      {days > 0 ? (
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="release-countdown-big tabular">{String(days).padStart(2, "0")}</span>
          <span className="release-countdown-sub">{days === 1 ? "day to go" : "days to go"}</span>
        </div>
      ) : days === 0 ? (
        <p className="release-countdown-days">Releasing today</p>
      ) : (
        <p className="release-countdown-days">Awaiting publish</p>
      )}
      <p className="release-countdown-note">
        {formatTime(milestone)} (IST) · Live timer activates once release time is confirmed.
      </p>
    </div>
  );
}
