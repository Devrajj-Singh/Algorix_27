import type { Milestone } from "@/types";
import { exactInstant, istDate } from "./dates";

export type Status =
  | "UPCOMING" | "LIVE" | "SUBMISSION OPEN" | "SUBMISSION CLOSED"
  | "RESULTS DECLARED" | "COMPLETED" | "TO BE ANNOUNCED";

const openerFor: Partial<Record<Milestone["id"], Milestone["id"]>> = {
  r1Close: "release",
  r2Close: "r2Open",
};

export function milestoneStatus(m: Milestone, all: Milestone[], now: number): Status {
  const today = istDate(now);
  const last = m.endDate ?? m.date;
  const exact = exactInstant(m);

  // A tentative date may move, so it is never reported as finished or closed.
  if (m.dateStatus !== "confirmed") return today < m.date ? "UPCOMING" : "TO BE ANNOUNCED";

  if (m.kind === "deadline") {
    if (exact !== null) {
      if (now >= exact) return "SUBMISSION CLOSED";
      const opener = all.find((x) => x.id === openerFor[m.id]);
      const openedAt = opener ? exactInstant(opener) : null;
      return openedAt !== null && now >= openedAt ? "SUBMISSION OPEN" : "UPCOMING";
    }
    if (today < m.date) return "UPCOMING";
    return today === m.date ? "TO BE ANNOUNCED" : "SUBMISSION CLOSED";
  }

  if (today < m.date) return "UPCOMING";
  if (today > last) return "COMPLETED";
  // On the day itself.
  if (exact !== null && now < exact) return "UPCOMING";
  if (m.kind === "event") return "LIVE";
  if (exact !== null) return m.kind === "start" ? "LIVE" : "COMPLETED";
  return "TO BE ANNOUNCED";
}

export function eventStatus(all: Milestone[], now: number, resultsPublished: boolean): Status {
  if (resultsPublished) return "RESULTS DECLARED";
  const first = all.map((m) => m.date).sort()[0];
  const last = all.map((m) => m.endDate ?? m.date).sort().at(-1)!;
  const today = istDate(now);
  if (today < first) return "UPCOMING";
  return today > last ? "COMPLETED" : "LIVE";
}

/** What the headline countdown should point at. */
export function nextTarget(all: Milestone[], now: number): Milestone | null {
  const today = istDate(now);
  return (
    all.find((m) => {
      if (m.dateStatus !== "confirmed") return false;
      const exact = exactInstant(m);
      // Without a time, a milestone stays current for the whole of its day.
      return exact !== null ? exact > now : m.date >= today;
    }) ?? null
  );
}
