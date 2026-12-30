export type Certainty = "confirmed" | "tentative" | "unannounced";

export interface Milestone {
  id:
    | "release" | "r1Close" | "shortlist" | "r2Open"
    | "r2Close" | "finalists" | "finale" | "presentations";
  title: string;
  stage: "01" | "02" | "03";
  /** YYYY-MM-DD, Indian Standard Time */
  date: string;
  /** Last day, for milestones spanning several days */
  endDate?: string;
  /** "HH:MM" 24-hour IST, or null when not announced */
  time: string | null;
  dateStatus: Certainty;
  timeStatus: Certainty;
  kind: "release" | "deadline" | "announcement" | "start" | "event";
}

export interface Challenge {
  id: string;
  title: string;
  summary: string;
  details?: string[];
  /** Full https link to a real document. Leave out if there is none. */
  resourceUrl?: string;
  resourceLabel?: string;
}

export interface Announcement {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  title: string;
  body: string[];
  link?: { label: string; href: string };
}

export interface Winner {
  place: 1 | 2 | 3;
  team: string;
  project?: string;
  members?: string[];
}

export interface Track {
  id: string;
  index: string;
  title: string;
  summary: string;
  tags?: string[];
}

export interface RubricCriterion {
  id: string;
  label: string;
  weight: number;
  detail?: string;
}

export interface Person {
  id: string;
  name: string;
  role: string;
  group: "mentor" | "judge" | "organiser" | "faculty";
  org?: string;
  link?: string;
}

export interface Sponsor {
  id: string;
  name: string;
  tier: "title" | "gold" | "partner" | "community";
  url?: string;
  logoPath?: string;
}

export interface Logistics {
  address: string;
  mapUrl: string;
  reportingTime: string;
  requirements: string[];
}
