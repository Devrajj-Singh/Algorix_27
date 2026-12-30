"use client";
import Link from "next/link";
import { event } from "@/config/event";
import { schedule } from "@/config/schedule";
import { useNow } from "@/hooks/useNow";
import { eventStatus, nextTarget } from "@/lib/status";

/** Renders organiser notices plus an auto-activating live event strip during 18–23 Jan 2027 IST. */
export function Notices() {
  const now = useNow();
  const isLive = now !== null && eventStatus(schedule, now, false) === "LIVE";
  const next = now !== null ? nextTarget(schedule, now) : null;

  if (!event.notices.length && !isLive) return null;
  return (
    <aside className="notices" aria-label="Important notices">
      <ul className="shell">
        {isLive && (
          <li className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 mono text-xs">
              <span className="live-dot accent pulse-dot" aria-hidden />
              ALGORIX&apos;27 IS LIVE{next ? ` · Next: ${next.title}` : ""}
            </span>
            <Link href="/challenges" className="mono text-xs text-accent underline underline-offset-4">
              Open challenges →
            </Link>
          </li>
        )}
        {event.notices.map((n) => <li key={n}>{n}</li>)}
      </ul>
    </aside>
  );
}
