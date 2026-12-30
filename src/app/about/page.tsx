import { event } from "@/config/event";
import { tracks } from "@/config/tracks";
import { rubric } from "@/config/rubric";
import { people } from "@/config/people";
import { sponsors } from "@/config/sponsors";
import { logistics } from "@/config/logistics";
import { pageMeta } from "@/lib/meta";
import { PageHeader } from "@/components/layout/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";

export const metadata = pageMeta("/about", "About", `What ALGORIX'27 is, who organises it, who can take part and how it works.`);

export default function About() {
  const blocks = [
    ["The event", `${event.name} is a one-week, in-person hackathon. Teams of three move from an idea to a prototype to a finished project.`],
    ["The organiser", `The ${event.organiser} organises ${event.name} at ${event.institution}.`],
    ["Eligibility", `${event.eligibility} Detailed criteria will be announced.`],
    ["Teams", `Every team has exactly ${event.teamSize} members.`],
    ["Venue", event.venue ? `${event.venue}, ${event.institution}` : `${event.institution}. Exact room and campus venue to be announced.`],
  ];

  return (
    <>
      <PageHeader
        index="01 / Overview"
        title="About the event"
        intro="Beyond the algorithm: a focused week for computational thinking, engineering craft, and collaborative building."
      />
      <div className="shell section-tight">
        <div className="mb-10 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-3">
          {[
            ["01 / Build", "Turn real problem statements into working prototypes under focused time constraints."],
            ["02 / Collaborate", "Work in teams of three combining engineering, architecture, and product design."],
            ["03 / Present", "Demo finished projects live in person before evaluators on campus."],
          ].map(([title, desc]) => (
            <div key={title} className="bg-surface p-6" data-spotlight>
              <p className="mono text-[0.68rem] uppercase tracking-[0.12em] text-accent">{title}</p>
              <p className="mt-2.5 text-sm text-steel">{desc}</p>
            </div>
          ))}
        </div>

        {blocks.map(([h, p]) => (
          <Reveal key={h} className="row">
            <h2 className="mono text-xs uppercase tracking-[0.12em] text-muted">{h}</h2>
            <p className="text-ink">{p}</p>
          </Reveal>
        ))}

        <Reveal className="row">
          <h2 className="mono text-xs uppercase tracking-[0.12em] text-muted">Format</h2>
          <ol className="grid gap-4 sm:grid-cols-3">
            {event.rounds.map((r) => (
              <li key={r.number} className="bento-cell p-5" data-spotlight>
                <p className="mono text-[0.68rem] uppercase tracking-[0.12em] text-accent">Round {r.number}</p>
                <h3 className="mt-2 text-lg font-medium text-ink">{r.name}</h3>
                <p className="mt-2 text-sm text-steel">{r.text}</p>
                <p className="mt-4 mono text-[0.66rem] uppercase tracking-[0.08em] text-muted">{r.entry}</p>
              </li>
            ))}
          </ol>
        </Reveal>

        {tracks.length > 0 && (
          <Reveal className="row">
            <h2 className="mono text-xs uppercase tracking-[0.12em] text-muted">Tracks</h2>
            <ol className="grid gap-4 sm:grid-cols-2">
              {tracks.map((t) => (
                <li key={t.id} className="bento-cell p-5" data-spotlight>
                  <p className="mono text-[0.68rem] text-accent">{t.index}</p>
                  <h3 className="mt-1.5 text-lg font-medium text-ink">{t.title}</h3>
                  <p className="mt-1.5 text-sm text-steel">{t.summary}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        )}

        {rubric.length > 0 && (
          <Reveal className="row">
            <h2 className="mono text-xs uppercase tracking-[0.12em] text-muted">Judging rubric</h2>
            <ul className="grid gap-4">
              {rubric.map((c) => (
                <li key={c.id}>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-sm font-medium text-ink">{c.label}</span>
                    <span className="mono text-xs text-accent">{c.weight}%</span>
                  </div>
                  <div className="mt-2 h-1.5 bg-white/10">
                    <div className="h-full bg-accent" style={{ width: `${Math.min(100, c.weight)}%` }} />
                  </div>
                  {c.detail && <p className="mt-1.5 text-xs text-steel">{c.detail}</p>}
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        {(logistics.address || logistics.reportingTime || logistics.requirements.length > 0) && (
          <Reveal className="row">
            <h2 className="mono text-xs uppercase tracking-[0.12em] text-muted">Logistics</h2>
            <div className="grid gap-2 text-sm text-steel">
              {logistics.address && <p><strong className="text-ink">Address:</strong> {logistics.address}</p>}
              {logistics.reportingTime && <p><strong className="text-ink">Reporting:</strong> {logistics.reportingTime}</p>}
              {logistics.requirements.length > 0 && (
                <ul className="bullets mt-2 grid gap-1">{logistics.requirements.map((r) => <li key={r}>{r}</li>)}</ul>
              )}
              {logistics.mapUrl && (
                <p className="mt-2"><a className="text-link" href={logistics.mapUrl} target="_blank" rel="noopener noreferrer">Open campus map</a></p>
              )}
            </div>
          </Reveal>
        )}

        {people.length > 0 && (
          <Reveal className="row">
            <h2 className="mono text-xs uppercase tracking-[0.12em] text-muted">People</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {people.map((person) => (
                <li key={person.id} className="bento-cell p-4" data-spotlight>
                  <p className="mono text-[0.65rem] uppercase tracking-[0.1em] text-muted">{person.group}</p>
                  <h3 className="mt-1 text-base font-medium text-ink">{person.name}</h3>
                  <p className="text-xs text-steel">{person.role}{person.org ? ` · ${person.org}` : ""}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        {sponsors.length > 0 && (
          <Reveal className="row">
            <h2 className="mono text-xs uppercase tracking-[0.12em] text-muted">Partners</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sponsors.map((s) => (
                <li key={s.id} className="bento-cell p-5 flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-ink">{s.name}</span>
                  <span className="tag">{s.tier}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        <div className="mt-12 flex flex-wrap gap-3">
          <ButtonLink href="/register">Register &amp; Pass</ButtonLink>
          <ButtonLink href="/schedule" variant="ghost">See the schedule</ButtonLink>
          {event.brochureUrl && <ButtonLink href={event.brochureUrl} external variant="ghost">Download rulebook</ButtonLink>}
        </div>
      </div>
    </>
  );
}
