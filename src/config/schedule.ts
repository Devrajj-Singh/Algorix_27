import type { Milestone } from "@/types";

/**
 * Every date and time on the site comes from this list. All values are IST.
 *
 * To confirm a time: set time: "17:00" AND timeStatus: "confirmed".
 * A live countdown appears only when both dateStatus and timeStatus are "confirmed".
 */
export const schedule: Milestone[] = [
  { id: "release", stage: "01", kind: "release", title: "Problem statement release",
    date: "2027-01-18", time: null, dateStatus: "confirmed", timeStatus: "unannounced" },
  { id: "r1Close", stage: "01", kind: "deadline", title: "Round 1 submission deadline",
    date: "2027-01-18", time: null, dateStatus: "tentative", timeStatus: "unannounced" },
  { id: "shortlist", stage: "01", kind: "announcement", title: "Round 1 shortlist",
    date: "2027-01-19", time: null, dateStatus: "tentative", timeStatus: "unannounced" },
  { id: "r2Open", stage: "02", kind: "start", title: "Round 2 begins",
    date: "2027-01-19", time: null, dateStatus: "confirmed", timeStatus: "unannounced" },
  { id: "r2Close", stage: "02", kind: "deadline", title: "Round 2 submission deadline",
    date: "2027-01-20", time: null, dateStatus: "tentative", timeStatus: "unannounced" },
  { id: "finalists", stage: "02", kind: "announcement", title: "Finalist announcement",
    date: "2027-01-21", time: null, dateStatus: "confirmed", timeStatus: "unannounced" },
  { id: "finale", stage: "03", kind: "event", title: "Grand Finale project development",
    date: "2027-01-21", endDate: "2027-01-22", time: null, dateStatus: "confirmed", timeStatus: "unannounced" },
  { id: "presentations", stage: "03", kind: "event", title: "Offline presentations",
    date: "2027-01-23", time: null, dateStatus: "confirmed", timeStatus: "unannounced" },
];
