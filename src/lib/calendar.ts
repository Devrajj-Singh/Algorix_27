import type { Milestone } from "@/types";
import { toInstant } from "./dates";

const pad = (n: number) => String(n).padStart(2, "0");

/** Format a UTC timestamp as iCalendar basic UTC string (YYYYMMDDTHHMMSSZ). */
function icsUtc(ms: number): string {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
}

/** Format YYYY-MM-DD as iCalendar all-day VALUE=DATE string (YYYYMMDD). */
const icsDate = (date: string) => date.replaceAll("-", "");

/** Add N calendar days to a YYYY-MM-DD string (IST-safe because noon UTC never crosses a date). */
function addDays(date: string, days: number): string {
  const d = new Date(toInstant(date, "12:00") + days * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(d);
}

/** Escape text according to RFC 5545 Section 3.3.11. */
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

/** Build a human-readable span label from the sorted schedule, e.g. "18–23 January 2027". */
export function scheduleSpanLabel(all: Milestone[]): string {
  if (!all.length) return "Dates to be announced";
  const starts = all.map((m) => m.date).sort();
  const ends = all.map((m) => m.endDate ?? m.date).sort();
  const first = starts[0];
  const last = ends.at(-1)!;
  const monthYear = (d: string) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", month: "long", year: "numeric" }).format(toInstant(d, "12:00"));
  const day = (d: string) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", day: "numeric" }).format(toInstant(d, "12:00"));
  if (first === last) return `${day(first)} ${monthYear(first)}`;
  if (first.slice(0, 7) === last.slice(0, 7)) return `${day(first)}–${day(last)} ${monthYear(last)}`;
  return `${day(first)} ${monthYear(first)} – ${day(last)} ${monthYear(last)}`;
}

/** Build a compact uppercase span badge like "18–23 JAN 2027". */
export function scheduleSpanShort(all: Milestone[]): string {
  if (!all.length) return "DATES TBA";
  const starts = all.map((m) => m.date).sort();
  const ends = all.map((m) => m.endDate ?? m.date).sort();
  const first = starts[0];
  const last = ends.at(-1)!;
  const monYr = (d: string) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", month: "short", year: "numeric" }).format(toInstant(d, "12:00")).toUpperCase();
  const day = (d: string) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", day: "numeric" }).format(toInstant(d, "12:00"));
  if (first === last) return `${day(first)} ${monYr(first)}`;
  if (first.slice(0, 7) === last.slice(0, 7)) return `${day(first)}–${day(last)} ${monYr(last)}`;
  return `${day(first)} ${monYr(first)} – ${day(last)} ${monYr(last)}`;
}

/** Generate RFC 5545 .ics calendar text for all or selected milestones. */
export function buildIcs(
  items: Milestone[],
  eventName: string,
  location: string,
): string {
  const stamp = icsUtc(Date.now());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TCS Club//ALGORIX 27//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(eventName)}`,
    "X-WR-TIMEZONE:Asia/Kolkata",
  ];

  for (const m of items) {
    const timed = Boolean(m.time && m.timeStatus === "confirmed");
    const statusNote = m.dateStatus === "confirmed" ? "Date confirmed" : "Tentative date";
    const timeNote = m.timeStatus === "confirmed" && m.time
      ? `${m.time} IST`
      : m.timeStatus === "tentative" && m.time
        ? `About ${m.time} IST (tentative)`
        : "Time to be announced";
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:algorix27-${m.id}@christuniversity.in`);
    lines.push(`DTSTAMP:${stamp}`);
    if (timed) {
      const startMs = toInstant(m.date, m.time!);
      lines.push(`DTSTART:${icsUtc(startMs)}`);
      lines.push(`DTEND:${icsUtc(startMs + 3_600_000)}`);
    } else {
      lines.push(`DTSTART;VALUE=DATE:${icsDate(m.date)}`);
      lines.push(`DTEND;VALUE=DATE:${icsDate(addDays(m.endDate ?? m.date, 1))}`);
    }
    lines.push(`SUMMARY:${esc(`${eventName} — ${m.title}`)}`);
    lines.push(`DESCRIPTION:${esc(`Round ${m.stage.slice(1)} · ${statusNote} · ${timeNote}`)}`);
    if (location) lines.push(`LOCATION:${esc(location)}`);
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}

/** Build a Google Calendar template URL for one milestone. */
export function googleCalendarUrl(m: Milestone, eventName: string, location: string): string {
  const timed = Boolean(m.time && m.timeStatus === "confirmed");
  const dates = timed
    ? (() => {
        const s = toInstant(m.date, m.time!);
        return `${icsUtc(s)}/${icsUtc(s + 3_600_000)}`;
      })()
    : `${icsDate(m.date)}/${icsDate(addDays(m.endDate ?? m.date, 1))}`;
  const details = `${eventName} · Round ${m.stage.slice(1)} (${m.dateStatus === "confirmed" ? "Date confirmed" : "Tentative date"}).`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${eventName} — ${m.title}`,
    dates,
    details,
    ctz: "Asia/Kolkata",
  });
  if (location) params.set("location", location);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
