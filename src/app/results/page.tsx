import { event } from "@/config/event";
import { results } from "@/config/results";
import { pageMeta } from "@/lib/meta";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata = pageMeta("/results", "Results", "ALGORIX'27 results, published by the organisers.");

function PodiumGlyph() {
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden>
      <rect x="8" y="30" width="12" height="18" stroke="rgba(255,255,255,0.28)" />
      <rect x="22" y="18" width="12" height="30" stroke="#f5f5f7" strokeWidth="1.25" />
      <rect x="36" y="36" width="12" height="12" stroke="rgba(255,255,255,0.28)" />
      <circle cx="28" cy="11" r="2.5" fill="#c8ff3d" />
    </svg>
  );
}

export default function Results() {
  const winners = [...results.winners].sort((a, b) => a.place - b.place);
  return (
    <>
      <PageHeader index="05 / Results" title="Results" intro="Official winners of ALGORIX'27." />
      <div className="shell section-tight max-w-4xl">
        {!results.published || !winners.length ? (
          <div className="empty">
            <PodiumGlyph />
            <h2>Results pending.</h2>
            <p>Winners will be published here after the Grand Finale offline presentations.</p>
          </div>
        ) : (
          <>
            <p className="status"><span className="live-dot accent" aria-hidden />RESULTS DECLARED</p>
            <ol className="mt-6">
              {winners.map((w) => {
                const prize = event.prizes.find((p) => p.place === w.place)!;
                return (
                  <li key={`${w.place}-${w.team}`} className="row">
                    <p className="mono text-xs uppercase tracking-[0.1em] text-accent">
                      {prize.label}<br />₹{prize.amount.toLocaleString("en-IN")}
                    </p>
                    <div>
                      <h2 className="text-xl font-medium text-ink">{w.team}</h2>
                      {w.project && <p className="mt-2 text-steel">{w.project}</p>}
                      {w.members && <p className="mt-2 mono text-xs text-muted">{w.members.join(" · ")}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
            {results.note && <p className="mt-6 text-steel">{results.note}</p>}
          </>
        )}
      </div>
    </>
  );
}
