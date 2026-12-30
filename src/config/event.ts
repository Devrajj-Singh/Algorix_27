/**
 * ALGORIX'27 — main event settings.
 * Edit this file for names, venue, contacts, registration, prizes and notices.
 * Dates live in ./schedule.ts
 */
export const event = {
  name: "ALGORIX'27",
  tagline: "BEYOND THE ALGORITHM.",
  organiser: "Technical Club of Sciences (TCS Club)",
  organiserShort: "TCS Club",
  institution: "CHRIST (Deemed to be University), Delhi NCR Campus",
  campus: "Delhi NCR Campus",
  format: "One-week, in-person hackathon",
  teamSize: 3,
  summary:
    "A one-week, in-person hackathon by the Technical Club of Sciences. Teams of three move from an idea to a prototype to a finished project.",

  /* TODO(official): exact eligibility wording (programmes, years). */
  eligibility: "Campus-specific: for CHRIST (Deemed to be University), Delhi NCR Campus.",

  /* TODO(official): venue inside the campus. Leave "" until confirmed. */
  venue: "",

  /* TODO(official): contacts. Leave "" to hide. */
  contact: { email: "", phone: "", instagram: "" },

  /* TODO(official): Google Classroom link. Leave "" until it exists. */
  classroomUrl: "",

  /* TODO(official): link to the official rulebook or brochure PDF. Leave "" to hide. */
  brochureUrl: "",

  /* TODO(official): additional confirmed non-cash recognition (e.g. ["Official certificate", "Trophy"]). */
  recognition: [] as string[],

  registration: {
    /* TODO(official): paste the Google Form link, e.g. "https://forms.gle/your-id" */
    googleFormUrl: "",
    /** "open" or "closed". While the link above is empty, the site shows "not yet open". */
    state: "open" as "open" | "closed",
    label: "Register your team",
  },

  prizes: [
    { place: 1 as const, label: "First Prize", amount: 1000 },
    { place: 2 as const, label: "Second Prize", amount: 700 },
    { place: 3 as const, label: "Third Prize", amount: 500 },
  ],

  /** Short banner messages shown under the navigation. Empty list = no banner. */
  notices: [] as string[],

  rounds: [
    {
      number: "01",
      name: "Ideation",
      phase: "IDEATION",
      text: "Teams receive the problem statements and develop their proposed solution.",
      entry: "All teams",
      gate: "Shortlist advances to Round 02",
      milestones: ["release", "r1Close", "shortlist"],
      steps: ["Receive problem statements", "Frame core problem & approach", "Submit proposed solution"],
      code: [
        `export const round01 = {`,
        `  stage: "ideation",`,
        `  entry: "all_teams",`,
        `  teamSize: 3,`,
        `  input: "problem_statements",`,
        `  output: "proposed_solution",`,
        `  gate: "round_1_shortlist",`,
        `};`,
      ],
    },
    {
      number: "02",
      name: "Prototype",
      phase: "PROTOTYPE",
      text: "Shortlisted teams develop their concepts into working prototypes.",
      entry: "Shortlisted teams",
      gate: "Finalists advance to Grand Finale",
      milestones: ["r2Open", "r2Close", "finalists"],
      steps: ["Begin build sprint", "Validate core technical loop", "Submit working prototype"],
      code: [
        `export const round02 = {`,
        `  stage: "prototype",`,
        `  entry: "shortlisted_teams",`,
        `  teamSize: 3,`,
        `  input: "proposed_solution",`,
        `  output: "working_prototype",`,
        `  gate: "finalist_selection",`,
        `};`,
      ],
    },
    {
      number: "03",
      name: "Grand Finale",
      phase: "FINALE",
      text: "Finalists build out their projects and present them in person.",
      entry: "Finalist teams",
      gate: "Final in-person presentations",
      milestones: ["finale", "presentations"],
      steps: ["Complete project build", "Refine live demonstration", "Present offline on campus"],
      code: [
        `export const round03 = {`,
        `  stage: "grand_finale",`,
        `  entry: "finalist_teams",`,
        `  mode: "in_person",`,
        `  input: "working_prototype",`,
        `  output: "finished_project",`,
        `  gate: "offline_presentations",`,
        `};`,
      ],
    },
  ],
};
