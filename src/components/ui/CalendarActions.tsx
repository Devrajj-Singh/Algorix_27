"use client";
import { event } from "@/config/event";
import { schedule } from "@/config/schedule";
import { googleCalendarUrl } from "@/lib/calendar";
import type { Milestone } from "@/types";
import { downloadScheduleIcs } from "../ui/CommandPalette";

export function ExportCalendarButton({ label = "Export .ics" }: { label?: string }) {
  return (
    <button type="button" className="btn btn-ghost btn-small" onClick={downloadScheduleIcs}>
      {label}
    </button>
  );
}

export function AddToGoogleLink({ milestone }: { milestone: Milestone }) {
  const location = event.venue ? `${event.venue}, ${event.institution}` : event.institution;
  const href = googleCalendarUrl(milestone, event.name, location);
  return (
    <a className="mono text-[0.65rem] uppercase tracking-[0.08em] text-muted underline underline-offset-4 hover:text-ink" href={href} target="_blank" rel="noopener noreferrer">
      + Google Cal
    </a>
  );
}

export function FooterCalendarButton() {
  return (
    <button type="button" className="footer-link text-left" onClick={downloadScheduleIcs}>
      Calendar (.ics)
    </button>
  );
}

export function ScheduleCountLabel({ shown, total }: { shown?: number; total?: number }) {
  const count = total ?? schedule.length;
  const label = shown !== undefined && shown !== count
    ? `${shown} of ${count} milestones`
    : `${count} milestones`;
  return (
    <span className="mono text-[0.7rem] text-muted">
      {label} · Asia/Kolkata (IST)
    </span>
  );
}
