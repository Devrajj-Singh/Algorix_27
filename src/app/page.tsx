import { event } from "@/config/event";
import { schedule } from "@/config/schedule";
import { scheduleSpanLabel } from "@/lib/calendar";
import { pageMeta } from "@/lib/meta";
import { siteUrl, basePath } from "@/lib/asset";
import { Hero } from "@/components/sections/Hero";
import { SignalMarquee } from "@/components/sections/SignalMarquee";
import { Network } from "@/components/sections/Network";
import { Rounds } from "@/components/sections/Rounds";
import { PortalSection } from "@/components/sections/PortalSection";
import { ChallengeBoard } from "@/components/sections/ChallengeBoard";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { Timeline } from "@/components/sections/Timeline";
import { Awards } from "@/components/sections/Awards";
import { Convergence } from "@/components/sections/Convergence";
import { StageRail } from "@/components/sections/StageRail";
import { RegistrationPanel } from "@/components/registration/RegistrationPanel";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ExportCalendarButton } from "@/components/ui/CalendarActions";

const span = scheduleSpanLabel(schedule);

export const metadata = pageMeta("/", "ALGORIX'27 | Beyond the Algorithm",
  `${event.format} by the ${event.organiser} at ${event.institution}, ${span}.`);

const jsonLd = {
  "@context": "https://schema.org", "@type": "Event", name: event.name,
  description: event.summary,
  startDate: schedule[0].date, endDate: schedule.at(-1)!.endDate ?? schedule.at(-1)!.date,
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  location: { "@type": "Place", name: event.institution, address: { "@type": "PostalAddress", addressCountry: "IN" } },
  organizer: { "@type": "Organization", name: event.organiser },
  ...(siteUrl ? { url: `${siteUrl}${basePath}/`, image: `${siteUrl}${basePath}/og.png` } : {}),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <StageRail />
      <Hero />
      <SignalMarquee />
      <Network />
      <Rounds />
      <PortalSection><ChallengeBoard /></PortalSection>
      <section id="timeline" className="section" aria-labelledby="timeline-title">
        <div className="shell">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              id="timeline-title"
              stage="The timeline"
              iconPattern="cross"
              title="Schedule across"
              steel={`${span}.`}
              text="All dates follow Indian Standard Time. Tentative entries are clearly marked and never closed prematurely."
            />
            <div className="flex flex-wrap gap-3 shrink-0">
              <ExportCalendarButton />
              <ButtonLink href="/schedule" variant="ghost">Full schedule</ButtonLink>
            </div>
          </div>
          <Timeline showCalendar />
        </div>
      </section>
      <Awards />
      <Convergence><RegistrationPanel id="home-reg" /></Convergence>
    </>
  );
}
