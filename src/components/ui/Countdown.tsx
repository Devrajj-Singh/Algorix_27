"use client";
import { schedule } from "@/config/schedule";
import { results } from "@/config/results";
import { useNow } from "@/hooks/useNow";
import { daysBetween, exactInstant, formatDate, formatTime, istDate, splitDuration } from "@/lib/dates";
import { eventStatus, nextTarget } from "@/lib/status";

/** Hydration-safe countdown (server renders static date; ticking clock appears only for confirmed date+time). */
export function Countdown({ compact = false }: { compact?: boolean }) {
  const now = useNow();
  if (now === null) {
    return (
      <div className={compact ? "countdown-inline" : "countdown-inline border-l border-white/15 pl-4"}>
        <p className="countdown-label">Next milestone</p>
        <p className="countdown-value">{formatDate(schedule[0].date)}</p>
        <p className="countdown-note">{schedule[0].title} · {formatTime(schedule[0])}</p>
      </div>
    );
  }
  const status = eventStatus(schedule, now, results.published);
  const target = nextTarget(schedule, now);
  if (!target || results.published) {
    return (
      <div className={compact ? "countdown-inline" : "countdown-inline border-l border-white/15 pl-4"}>
        <p className="countdown-label">Event status</p>
        <p className="countdown-value">{status}</p>
      </div>
    );
  }
  const exact = exactInstant(target);
  const left = exact === null ? null : splitDuration(exact - now);
  const days = daysBetween(istDate(now), target.date);
  return (
    <div className={compact ? "countdown-inline" : "countdown-inline border-l border-white/15 pl-4"}>
      <p className="countdown-label">
        <span className="inline-flex items-center gap-1.5 text-ink">
          <span className={`live-dot ${status === "LIVE" ? "accent pulse-dot" : "pulse-dot"}`} aria-hidden />
          {status}
        </span>
        <span>· Next: {target.title}</span>
      </p>
      {left ? (
        <p className="countdown-value tabular" role="timer"
          aria-label={`${left.days} days, ${left.hours} hours, ${left.minutes} minutes remaining`}>
          {Object.entries(left).map(([unit, value]) => (
            <span key={unit} aria-hidden className="unit">
              <span key={value} className="digit-roll">{String(value).padStart(2, "0")}</span>
              <small>{unit.slice(0, 1)}</small>
            </span>
          ))}
        </p>
      ) : (
        <p className="countdown-value tabular">
          {days === 0 ? "Today" : `${days} ${days === 1 ? "day" : "days"} to go`}
        </p>
      )}
      <p className="countdown-note">{formatDate(target.date, target.endDate)} · {formatTime(target)}</p>
    </div>
  );
}
