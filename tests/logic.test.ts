import { describe, expect, it } from "vitest";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import { schedule } from "@/config/schedule";
import { event } from "@/config/event";
import { challenges } from "@/config/challenges";
import { results } from "@/config/results";
import { exactInstant, formatTime, istDate, splitDuration, toInstant } from "@/lib/dates";
import { eventStatus, milestoneStatus, nextTarget } from "@/lib/status";
import { registrationView } from "@/lib/registration";
import { makeQr } from "@/lib/qr";
import { buildIcs, googleCalendarUrl, scheduleSpanLabel, scheduleSpanShort } from "@/lib/calendar";
import type { Milestone } from "@/types";

const get = (id: Milestone["id"]) => schedule.find((m) => m.id === id)!;
const at = (iso: string) => new Date(iso).getTime();
const confirmed = (m: Milestone, time: string): Milestone =>
  ({ ...m, time, dateStatus: "confirmed", timeStatus: "confirmed" });

describe("India Standard Time", () => {
  it("converts at UTC+05:30", () => {
    expect(toInstant("2027-01-18")).toBe(at("2027-01-17T18:30:00Z"));
  });
  it("changes date at midnight IST, not in the visitor's zone", () => {
    expect(istDate(at("2027-01-17T18:29:59Z"))).toBe("2027-01-17");
    expect(istDate(at("2027-01-17T18:30:00Z"))).toBe("2027-01-18");
  });
  it("has the same offset in January and July (no daylight saving)", () => {
    expect(toInstant("2027-07-01") - at("2027-07-01T00:00:00Z")).toBe(toInstant("2027-01-01") - at("2027-01-01T00:00:00Z"));
  });
  it("splits durations", () => {
    expect(splitDuration(90_061_000)).toEqual({ days: 1, hours: 1, minutes: 1, seconds: 1 });
    expect(splitDuration(-5).seconds).toBe(0);
  });
});

describe("calendar exports", () => {
  it("formats schedule span labels from schedule.ts", () => {
    expect(scheduleSpanLabel(schedule)).toBe("18–23 January 2027");
    expect(scheduleSpanShort(schedule)).toBe("18–23 JAN 2027");
  });
  it("builds valid RFC 5545 .ics output with all milestones", () => {
    const ics = buildIcs(schedule, event.name, event.institution);
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("X-WR-TIMEZONE:Asia/Kolkata");
    expect(ics.match(/BEGIN:VEVENT/g)?.length).toBe(schedule.length);
    expect(ics).toContain("DTSTART;VALUE=DATE:20270118");
    expect(ics).toContain("END:VCALENDAR");
  });
  it("encodes timed milestones in UTC for .ics and Google Calendar", () => {
    const timed = confirmed(get("release"), "09:30");
    const ics = buildIcs([timed], event.name, event.institution);
    expect(ics).toContain("DTSTART:20270118T040000Z");
    const gUrl = googleCalendarUrl(timed, event.name, event.institution);
    expect(gUrl).toContain("20270118T040000Z%2F20270118T050000Z");
    expect(gUrl).toContain("ctz=Asia%2FKolkata");
  });
});

describe("shipped schedule", () => {
  it("is in date order", () => {
    const dates = schedule.map((m) => m.date);
    expect([...dates].sort()).toEqual(dates);
  });
  it("shows no precise countdown for unconfirmed times", () => {
    for (const m of schedule) if (m.timeStatus !== "confirmed") expect(exactInstant(m)).toBeNull();
  });
  it("labels unannounced times", () => {
    expect(formatTime(get("finalists"))).toBe("Time to be announced");
  });
});

describe("status", () => {
  it("event goes upcoming → live → completed → results", () => {
    expect(eventStatus(schedule, at("2027-01-17T23:59:00+05:30"), false)).toBe("UPCOMING");
    expect(eventStatus(schedule, at("2027-01-18T00:00:00+05:30"), false)).toBe("LIVE");
    expect(eventStatus(schedule, at("2027-01-23T23:59:00+05:30"), false)).toBe("LIVE");
    expect(eventStatus(schedule, at("2027-01-24T00:00:00+05:30"), false)).toBe("COMPLETED");
    expect(eventStatus(schedule, at("2027-01-24T00:00:00+05:30"), true)).toBe("RESULTS DECLARED");
  });
  it("never closes a tentative deadline", () => {
    expect(milestoneStatus(get("r1Close"), schedule, at("2027-01-25T12:00:00+05:30"))).toBe("TO BE ANNOUNCED");
  });
  it("does not claim an untimed announcement happened on its own day", () => {
    expect(milestoneStatus(get("finalists"), schedule, at("2027-01-21T12:00:00+05:30"))).toBe("TO BE ANNOUNCED");
    expect(milestoneStatus(get("finalists"), schedule, at("2027-01-22T00:00:00+05:30"))).toBe("COMPLETED");
  });
  it("opens and closes a confirmed deadline to the second", () => {
    const list = [confirmed(get("release"), "09:00"), confirmed(get("r1Close"), "17:00")];
    const status = (t: string) => milestoneStatus(list[1], list, at(`2027-01-18T${t}+05:30`));
    expect(status("08:59:59")).toBe("UPCOMING");
    expect(status("09:00:00")).toBe("SUBMISSION OPEN");
    expect(status("16:59:59")).toBe("SUBMISSION OPEN");
    expect(status("17:00:00")).toBe("SUBMISSION CLOSED");
  });
  it("targets only confirmed dates and keeps an untimed one all day", () => {
    expect(nextTarget(schedule, at("2026-12-30T12:00:00+05:30"))?.id).toBe("release");
    expect(nextTarget(schedule, at("2027-01-18T12:00:00+05:30"))?.id).toBe("release");
    expect(nextTarget(schedule, at("2027-01-19T00:00:00+05:30"))?.id).toBe("r2Open");
    expect(nextTarget(schedule, at("2027-01-24T00:00:00+05:30"))).toBeNull();
  });
});

describe("registration and QR", () => {
  it("has no form until one is configured", () => {
    expect(registrationView("", "open")).toEqual({ kind: "pending" });
    expect(registrationView("https://forms.gle/abc", "closed")).toEqual({ kind: "closed" });
  });
  it("rejects anything that is not a Google Form", () => {
    expect(() => registrationView("https://example.com/form", "open")).toThrow();
    expect(() => registrationView("http://forms.gle/abc", "open")).toThrow();
    expect(() => registrationView("forms.gle/abc", "open")).toThrow();
  });
  it("QR decodes to exactly the configured URL", async () => {
    const url = "https://docs.google.com/forms/d/e/1FAIpQLSc_TEST-fixture_0123456789/viewform?usp=sf_link";
    const { png, svg } = await makeQr(url);
    const img = PNG.sync.read(Buffer.from(png.split(",")[1], "base64"));
    expect(jsQR(new Uint8ClampedArray(img.data), img.width, img.height)?.data).toBe(url);
    expect(svg).toContain("#ffffff");
  });
});

describe("no invented content ships", () => {
  it("has no problem statements or winners unless released", () => {
    if (!challenges.released) expect(challenges.items).toHaveLength(0);
    if (!results.published) expect(results.winners).toHaveLength(0);
  });
  it("keeps the confirmed prizes and team size", () => {
    expect(event.prizes.map((p) => p.amount)).toEqual([1000, 700, 500]);
    expect(event.teamSize).toBe(3);
  });
});
