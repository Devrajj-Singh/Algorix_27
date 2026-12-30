import { event } from "./event";

export const faqCategories = ["The event", "Teams", "Rounds", "Prizes"] as const;

/** Only confirmed information belongs here. */
export const faq: { category: (typeof faqCategories)[number]; q: string; a: string }[] = [
  { category: "The event", q: "What is ALGORIX'27?",
    a: `It is a one-week, in-person hackathon organised by the ${event.organiser} at ${event.institution}.` },
  { category: "The event", q: "When does it take place?",
    a: "It runs from 18 to 23 January 2027. Several times within those days are still to be announced; see the schedule." },
  { category: "The event", q: "Where is it held?",
    a: `It is an in-person event at ${event.institution}. The exact venue is to be announced.` },
  { category: "Teams", q: "How large is a team?", a: `Exactly ${event.teamSize} members.` },
  { category: "Teams", q: "Who can take part?",
    a: `${event.eligibility} Detailed criteria will be announced.` },
  { category: "Teams", q: "How do we register?",
    a: "Through the official Google Form, linked on the Register page with a QR code once it is published." },
  { category: "Rounds", q: "How many rounds are there?",
    a: "Three: Ideation, Prototype and the Grand Finale." },
  { category: "Rounds", q: "Does every team reach every round?",
    a: "No. Round 2 is for shortlisted teams and the Grand Finale is for finalists." },
  { category: "Rounds", q: "When are the problem statements released?",
    a: "On 18 January 2027. The time is to be announced." },
  { category: "Prizes", q: "What are the prizes?",
    a: event.prizes.map((p) => `${p.label}: ₹${p.amount.toLocaleString("en-IN")}`).join(". ") + "." },
];
