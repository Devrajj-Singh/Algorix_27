import { event } from "@/config/event";
import { pageMeta } from "@/lib/meta";
import { PageHeader } from "@/components/layout/PageHeader";
import { FaqList } from "@/components/ui/FaqList";

export const metadata = pageMeta("/faq", "FAQ", "Answers about ALGORIX'27 teams, rounds, dates and prizes.");

export default function Faq() {
  return (
    <>
      <PageHeader
        index="07 / Help"
        title="Questions"
        intro="Only confirmed details are answered here. Everything else is marked to be announced."
      />
      <div className="shell section-tight max-w-3xl">
        <FaqList />
        <div className="bento-cell mt-12 p-6" data-spotlight>
          <p className="mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">Still have a question?</p>
          <p className="mt-2 text-sm text-steel">
            {event.contact.email
              ? <>Reach the organisers at <a className="text-link text-ink" href={`mailto:${event.contact.email}`}>{event.contact.email}</a>.</>
              : "Official organiser contact channels will be listed here and in the footer once published."}
          </p>
        </div>
      </div>
    </>
  );
}
