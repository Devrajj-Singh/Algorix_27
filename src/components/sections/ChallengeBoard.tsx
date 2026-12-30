import { challenges } from "@/config/challenges";
import { event } from "@/config/event";
import { schedule } from "@/config/schedule";
import { formatDate, formatTime } from "@/lib/dates";
import { ChallengeTabs } from "./ChallengeTabs";
import { ReleaseCountdown } from "./ReleaseCountdown";

/** Server component on purpose: unreleased statements are never sent to the browser. */
export function ChallengeBoard({ heading = "h3" }: { heading?: "h2" | "h3" }) {
  const H = heading;
  const release = schedule.find((m) => m.id === "release")!;

  if (!challenges.released || !challenges.items.length) {
    return (
      <ChallengeTabs
        tabs={[
          {
            id: "overview",
            label: "Overview",
            content: (
              <div data-spotlight>
                <p className="status">{challenges.released ? "TO BE ANNOUNCED" : "NOT YET RELEASED"}</p>
                <H className="mt-4 text-[clamp(1.4rem,2.6vw,2rem)] font-medium tracking-[-0.03em]">
                  Problem statements will be revealed here.
                </H>
                <p className="mt-3 max-w-xl text-sm opacity-75">
                  Scheduled release: {formatDate(release.date)}. {formatTime(release)}. Only confirmed statements are published directly to this portal.
                </p>
                <ReleaseCountdown milestone={release} />
              </div>
            ),
          },
          {
            id: "instructions",
            label: "Instructions",
            content: (
              <div>
                <p className="mono text-[0.7rem] uppercase tracking-[0.1em] opacity-70">Status · Locked</p>
                <p className="mt-3 text-sm opacity-80">
                  Official round instructions appear here as soon as problem statements go live.
                </p>
              </div>
            ),
          },
          {
            id: "submission",
            label: "Submission",
            content: (
              <div>
                <p className="mono text-[0.7rem] uppercase tracking-[0.1em] opacity-70">Submission channel</p>
                {challenges.submission.length > 0 ? (
                  <ul className="bullets mt-3 grid gap-2 text-sm">{challenges.submission.map((t) => <li key={t}>{t}</li>)}</ul>
                ) : (
                  <p className="mt-3 text-sm opacity-80">Submission details will be announced alongside the release.</p>
                )}
                {event.classroomUrl && (
                  <p className="mt-4">
                    <a className="text-link text-sm" href={event.classroomUrl} target="_blank" rel="noopener noreferrer">
                      Open Google Classroom
                    </a>
                  </p>
                )}
              </div>
            ),
          },
        ]}
      />
    );
  }

  return (
    <ChallengeTabs
      tabs={[
        {
          id: "overview",
          label: `Statements (${challenges.items.length})`,
          content: (
            <div className="grid gap-5">
              <p className="status justify-self-start">RELEASED</p>
              <ol className="grid gap-5">
                {challenges.items.map((c, i) => (
                  <li key={c.id} className="border-t border-black/10 pt-5 first:border-t-0 first:pt-0">
                    <p className="mono text-[0.68rem] uppercase tracking-[0.1em] opacity-65">
                      Statement {String(i + 1).padStart(2, "0")}
                    </p>
                    <H className="mt-1.5 text-xl font-medium tracking-[-0.025em]">{c.title}</H>
                    <p className="mt-2 text-sm opacity-80">{c.summary}</p>
                    {c.details && <ul className="bullets mt-3 grid gap-1.5 text-sm">{c.details.map((d) => <li key={d}>{d}</li>)}</ul>}
                    {c.resourceUrl && (
                      <p className="mt-3">
                        <a className="text-link text-sm" href={c.resourceUrl} target="_blank" rel="noopener noreferrer">
                          {c.resourceLabel ?? `Resources for ${c.title}`}
                        </a>
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          ),
        },
        {
          id: "instructions",
          label: "Instructions",
          content: challenges.instructions.length > 0 ? (
            <ul className="bullets grid gap-2 text-sm">{challenges.instructions.map((t) => <li key={t}>{t}</li>)}</ul>
          ) : (
            <p className="text-sm opacity-75">No extra instructions published yet.</p>
          ),
        },
        {
          id: "submission",
          label: "Submission",
          content: (
            <div>
              {challenges.submission.length > 0 ? (
                <ul className="bullets grid gap-2 text-sm">{challenges.submission.map((t) => <li key={t}>{t}</li>)}</ul>
              ) : (
                <p className="text-sm opacity-75">Submission details will be announced.</p>
              )}
              {event.classroomUrl && (
                <p className="mt-4">
                  <a className="text-link text-sm" href={event.classroomUrl} target="_blank" rel="noopener noreferrer">
                    Open Google Classroom
                  </a>
                </p>
              )}
            </div>
          ),
        },
      ]}
    />
  );
}
