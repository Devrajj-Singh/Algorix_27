"use client";
import { event } from "@/config/event";
import { schedule } from "@/config/schedule";
import { results } from "@/config/results";
import { useNow } from "@/hooks/useNow";
import { eventStatus } from "@/lib/status";

export function FooterStatus() {
  const now = useNow();
  const status = now === null ? "SYSTEMS READY" : eventStatus(schedule, now, results.published);
  const isLive = status === "LIVE" || status === "RESULTS DECLARED";
  return (
    <span className="inline-flex items-center gap-2 mono text-[0.68rem] tracking-[0.08em] uppercase text-steel">
      <span className={`live-dot ${isLive ? "accent pulse-dot" : "pulse-dot"}`} aria-hidden />
      <span>{event.name} · {status}</span>
    </span>
  );
}
