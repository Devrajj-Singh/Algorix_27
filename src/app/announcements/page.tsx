import Link from "next/link";
import { announcements } from "@/config/announcements";
import { formatDate } from "@/lib/dates";
import { pageMeta } from "@/lib/meta";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata = pageMeta("/announcements", "Announcements", "Official ALGORIX'27 announcements.");

function SignalGlyph() {
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden>
      <circle cx="28" cy="28" r="26" stroke="rgba(255,255,255,0.12)" />
      <circle cx="28" cy="28" r="17" stroke="rgba(255,255,255,0.22)" strokeDasharray="3 4" />
      <circle cx="28" cy="28" r="8" stroke="#f5f5f7" strokeWidth="1.25" />
      <circle cx="28" cy="28" r="2.5" fill="#c8ff3d" />
    </svg>
  );
}

export default function Announcements() {
  const list = [...announcements].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHeader
        index="04 / Updates"
        title="Announcements"
        intro="Official updates from the organisers. Subscribe via RSS to catch releases immediately."
      >
        <div className="mt-6">
          <a className="btn btn-ghost btn-small" href="/feed.xml">RSS Feed</a>
        </div>
      </PageHeader>
      <div className="shell section-tight max-w-4xl">
        {!list.length ? (
          <div className="empty">
            <SignalGlyph />
            <h2>No new transmissions.</h2>
            <p>Official announcements appear here as soon as the organisers publish them.</p>
          </div>
        ) : list.map((a) => (
          <article key={a.id} id={a.id} className="row">
            <p className="mono text-xs uppercase tracking-[0.1em] text-accent">
              <time dateTime={a.date}>{formatDate(a.date)}</time>
            </p>
            <div>
              <h2 className="text-xl font-medium text-ink">{a.title}</h2>
              {a.body.map((p) => <p key={p} className="mt-3 text-steel">{p}</p>)}
              {a.link && (a.link.href.startsWith("/")
                ? <Link className="text-link mt-3 text-sm" href={a.link.href}>{a.link.label}</Link>
                : <a className="text-link mt-3 text-sm" href={a.link.href} target="_blank" rel="noopener noreferrer">{a.link.label}</a>)}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
