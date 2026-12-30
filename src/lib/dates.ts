import type { Milestone } from "@/types";

/** India has a fixed UTC+05:30 offset and no daylight saving time. */
export const IST_OFFSET = "+05:30";
const DAY = 86_400_000;

export const toInstant = (date: string, time = "00:00") =>
  new Date(`${date}T${time}:00${IST_OFFSET}`).getTime();

/** Calendar date in Asia/Kolkata, whatever the visitor's own time zone is. */
export function istDate(now: number): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
}

export const daysBetween = (from: string, to: string) =>
  Math.round((toInstant(to) - toInstant(from)) / DAY);

const fmt = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", ...options }).format(toInstant(date, "12:00"));

export function formatDate(date: string, endDate?: string): string {
  const full = { day: "numeric", month: "long", year: "numeric" } as const;
  if (!endDate) return fmt(date, full);
  return `${fmt(date, { day: "numeric" })}–${fmt(endDate, full)}`;
}

export function formatTime(m: Milestone): string {
  if (!m.time || m.timeStatus === "unannounced") return "Time to be announced";
  const [h, min] = m.time.split(":").map(Number);
  const text = `${h % 12 || 12}:${String(min).padStart(2, "0")} ${h < 12 ? "AM" : "PM"} IST`;
  return m.timeStatus === "tentative" ? `About ${text} (tentative)` : text;
}

/** An exact instant exists only when both the date and the time are confirmed. */
export const exactInstant = (m: Milestone): number | null =>
  m.dateStatus === "confirmed" && m.timeStatus === "confirmed" && m.time
    ? toInstant(m.date, m.time)
    : null;

export function splitDuration(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}
