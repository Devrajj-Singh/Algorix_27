import Link from "next/link";
import { event } from "@/config/event";
import { schedule } from "@/config/schedule";
import { scheduleSpanShort } from "@/lib/calendar";
import { Emblem } from "../branding/Emblem";
import { Tagline, Wordmark } from "../branding/Wordmark";
import { FooterCalendarButton } from "../ui/CalendarActions";
import { MotionToggle } from "./MotionToggle";
import { FooterStatus } from "./FooterStatus";

export function Footer() {
  const { email, phone, instagram } = event.contact;
  const span = scheduleSpanShort(schedule);

  return (
    <footer className="site-footer">
      <div className="footer-halftone" aria-hidden />
      <div className="shell relative z-10 py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.15fr]">
          <div>
            <div className="flex items-center gap-3">
              <Emblem idPrefix="footer" simple className="h-9 w-9" />
              <Wordmark className="text-xl" />
            </div>
            <Tagline className="mt-4" />
            <p className="mt-4 max-w-xs text-sm text-steel">
              {event.format}. {span}. {event.campus}.
            </p>
          </div>

          <nav aria-label="Footer explore">
            <h2 className="mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">Explore</h2>
            <ul className="mt-4 grid gap-2 text-sm text-steel">
              <li><Link className="footer-link" href="/about">About</Link></li>
              <li><Link className="footer-link" href="/challenges">Challenges</Link></li>
              <li><Link className="footer-link" href="/schedule">Schedule</Link></li>
              <li><Link className="footer-link" href="/results">Results</Link></li>
            </ul>
          </nav>

          <nav aria-label="Footer participate">
            <h2 className="mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">Participate</h2>
            <ul className="mt-4 grid gap-2 text-sm text-steel">
              <li><Link className="footer-link" href="/register">Register &amp; Pass</Link></li>
              <li><Link className="footer-link" href="/announcements">Announcements</Link></li>
              <li><Link className="footer-link" href="/faq">FAQ</Link></li>
              {event.brochureUrl && (
                <li><a className="footer-link" href={event.brochureUrl} target="_blank" rel="noopener noreferrer">Rulebook PDF</a></li>
              )}
            </ul>
          </nav>

          <div>
            <h2 className="mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">Resources</h2>
            <ul className="mt-4 grid gap-2 text-sm text-steel">
              <li><a className="footer-link" href="/feed.xml">RSS Feed</a></li>
              <li><FooterCalendarButton /></li>
              <li><Link className="footer-link" href="/admin">Admin Portal</Link></li>
              {event.classroomUrl && (
                <li><a className="footer-link" href={event.classroomUrl} target="_blank" rel="noopener noreferrer">Google Classroom</a></li>
              )}
              <li><MotionToggle /></li>
            </ul>
          </div>

          <div>
            <h2 className="mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">Organiser</h2>
            <div className="mt-4 grid gap-1.5 text-sm text-steel">
              <p className="text-ink">{event.organiserShort}</p>
              <p>{event.institution}</p>
              <p className="mono text-[0.72rem] text-muted">Venue: {event.venue || "To be announced"}</p>
              {email && <p><a className="footer-link" href={`mailto:${email}`}>{email}</a></p>}
              {phone && <p><a className="footer-link" href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a></p>}
              {instagram && <p><a className="footer-link" href={instagram} target="_blank" rel="noopener noreferrer">Instagram</a></p>}
              {!email && !phone && !instagram && (
                <p className="mono text-[0.72rem] text-muted">Contacts to be announced.</p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <p className="mono text-[0.68rem] tracking-[0.06em] text-muted">
            © 2027 {event.name} · {event.organiser}
          </p>
          <FooterStatus />
        </div>
      </div>
    </footer>
  );
}
