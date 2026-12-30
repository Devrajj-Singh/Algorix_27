import { event } from "@/config/event";
import { pageMeta } from "@/lib/meta";
import { PageHeader } from "@/components/layout/PageHeader";
import { RegistrationPanel } from "@/components/registration/RegistrationPanel";
import { TeamPass } from "@/components/registration/TeamPass";

export const metadata = pageMeta("/register", "Register", "Register a team of three for ALGORIX'27 through the official Google Form.");

export default function Register() {
  return (
    <>
      <PageHeader
        index="06 / Entry"
        title="Register"
        intro="Registration runs on the official Google Form. This website does not collect or store your personal details."
      />
      <div className="shell section-tight max-w-4xl grid gap-10">
        <RegistrationPanel id="page-reg" showPassLink={false} />
        <TeamPass />
        <div className="border-t border-white/10">
          <div className="row"><h2 className="mono text-xs uppercase tracking-[0.12em] text-muted">Team size</h2><p>Exactly {event.teamSize} members per team.</p></div>
          <div className="row"><h2 className="mono text-xs uppercase tracking-[0.12em] text-muted">Eligibility</h2><p>{event.eligibility} Detailed criteria will be announced.</p></div>
        </div>
      </div>
    </>
  );
}
