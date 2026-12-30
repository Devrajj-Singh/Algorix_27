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
import { csvCell, teamsToCsv } from "@/lib/csv";
import {
  DEPARTMENTS,
  YEARS_OF_STUDY,
  buildChristEmail,
  friendlyAuthError,
  isChristEmail,
  normalizeChristPrefix,
  validateTeamFields,
  validateTeamSubmission,
  type TeamMemberInput,
  type TeamRecord,
} from "@/lib/team-validation";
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

describe("team registration validation and CSV export", () => {
  const validMembers: TeamMemberInput[] = [
    { full_name: "Alice Kumar", email: "alice@bcah.christuniversity.in", phone: "9876543210", roll_number: "2401", department: "School of Sciences", year_of_study: "2nd Year", pass_role: "Builder" },
    { full_name: "Bob Verma", email: "bob@bscds.christuniversity.in", phone: "9876543211", roll_number: "2402", department: "School of Business and Management", year_of_study: "3rd Year", pass_role: "Architect" },
    { full_name: "Carol Rao", email: "carol@aiml.christuniversity.in", phone: "9876543212", roll_number: "2403", department: "School of Law", year_of_study: "4th Year", pass_role: "Designer" },
  ];

  it("exposes all 7 Christ University schools and 1st-4th Year dropdown options", () => {
    expect(DEPARTMENTS).toHaveLength(7);
    expect(DEPARTMENTS).toContain("School of Commerce, Finance and Accountancy");
    expect(YEARS_OF_STUDY).toEqual(["1st Year", "2nd Year", "3rd Year", "4th Year"]);
  });

  it("rejects department or year values outside the approved dropdown lists", () => {
    const badDept = [validMembers[0], { ...validMembers[1], department: "Random Dept" }, validMembers[2]];
    expect(validateTeamFields("Neural Forge", "alice@bcah.christuniversity.in", badDept).errors["m1.department"]).toMatch(/7 listed schools/i);
    const badYear = [validMembers[0], { ...validMembers[1], year_of_study: "5th Year" }, validMembers[2]];
    expect(validateTeamFields("Neural Forge", "alice@bcah.christuniversity.in", badYear).errors["m1.year_of_study"]).toMatch(/1st Year to 4th Year/i);
  });

  it("enforces official .christuniversity.in email helpers cleanly", () => {
    expect(isChristEmail("devraj.singh@bcah.christuniversity.in")).toBe(true);
    expect(isChristEmail("devraj@gmail.com")).toBe(false);
    expect(isChristEmail("devraj@gmail.com.christuniversity.in")).toBe(false);
    expect(normalizeChristPrefix("Devraj.Singh@BCAH.christuniversity.in")).toBe("devraj.singh@bcah");
    expect(buildChristEmail("devraj.singh@bcah.christuniversity.in")).toBe("devraj.singh@bcah.christuniversity.in");
    expect(buildChristEmail("devraj.singh@bcah")).toBe("devraj.singh@bcah.christuniversity.in");
    expect(buildChristEmail("")).toBe("");
  });

  it("accepts a valid 3-member team matching leader email", () => {
    expect(validateTeamSubmission("Neural Forge", "alice@bcah.christuniversity.in", validMembers)).toBeNull();
    expect(validateTeamFields("Neural Forge", "alice@bcah.christuniversity.in", validMembers)).toEqual({
      errors: {},
      firstField: null,
      summary: null,
    });
  });

  it("rejects mismatched leader email, non-Christ email, personal provider prefix, duplicate email, or duplicate roll number", () => {
    expect(validateTeamSubmission("Neural Forge", "other@bcah.christuniversity.in", validMembers)).toMatch(/match your signed-in account/i);
    const nonChrist = [validMembers[0], { ...validMembers[1], email: "bob@gmail.com" }, validMembers[2]];
    expect(validateTeamFields("Neural Forge", "alice@bcah.christuniversity.in", nonChrist).firstField).toBe("m1.email");
    const gmailWithSuffix = [validMembers[0], { ...validMembers[1], email: "bob@gmail.com.christuniversity.in" }, validMembers[2]];
    expect(validateTeamFields("Neural Forge", "alice@bcah.christuniversity.in", gmailWithSuffix).errors["m1.email"]).toMatch(/personal provider/i);
    const dupEmail = [validMembers[0], { ...validMembers[1], email: "ALICE@bcah.christuniversity.in" }, validMembers[2]];
    expect(validateTeamSubmission("Neural Forge", "alice@bcah.christuniversity.in", dupEmail)).toMatch(/duplicate email/i);
    const dupRoll = [validMembers[0], { ...validMembers[1], roll_number: "2401" }, validMembers[2]];
    expect(validateTeamSubmission("Neural Forge", "alice@bcah.christuniversity.in", dupRoll)).toMatch(/duplicate roll/i);
  });

  it("reports the first invalid field in form order", () => {
    const res = validateTeamFields("A", "alice@bcah.christuniversity.in", [
      validMembers[0],
      { ...validMembers[1], phone: "123" },
      validMembers[2],
    ]);
    expect(res.firstField).toBe("teamName");
    expect(res.errors["m1.phone"]).toMatch(/10–15 digits/);
  });

  it("sanitizes CSV formula injection and flattens teams cleanly", () => {
    expect(csvCell("=CMD('calc')")).toBe(`"'=CMD('calc')"`);
    const sample: TeamRecord = {
      id: "t1",
      team_code: "AX27-AB12CD",
      team_name: "=TeamEvil",
      leader_email: "alice@bcah.christuniversity.in",
      status: "confirmed",
      created_at: "2027-01-10T05:30:00Z",
      members: validMembers.map((m, i) => ({ ...m, id: `m${i}`, slot: (i + 1) as 1 | 2 | 3, is_leader: i === 0 })),
    };
    const csv = teamsToCsv([sample]);
    expect(csv).toContain(`"'=TeamEvil"`);
    expect(csv).toContain("AX27-AB12CD");
    expect(csv.trim().split("\r\n")).toHaveLength(4); // header + 3 members
  });

  it("maps Supabase auth errors to friendly guidance", () => {
    expect(friendlyAuthError("Invalid login credentials")).toMatch(/Incorrect email or password/);
    expect(friendlyAuthError("User already registered")).toMatch(/Sign In/i);
  });
});
