import { event } from "@/config/event";
import { pageMeta } from "@/lib/meta";
import { PageHeader } from "@/components/layout/PageHeader";
import { RegistrationPanel } from "@/components/registration/RegistrationPanel";
import { RegistrationPortal } from "@/components/registration/RegistrationPortal";

export const metadata = pageMeta("/register", "Register", "Register your team of three with official Christ University email IDs and unlock all 3 QR-coded Team Passes.");

export default function Register() {
  return (
    <>
      <PageHeader
        index="06 / Entry"
        title="Register"
        intro="One team leader creates an account with a .christuniversity.in email, submits all 3 teammates, and unlocks 3 official QR-coded Team Passes."
      />
      <div className="shell section-tight max-w-5xl grid min-w-0 gap-10">
        <RegistrationPortal />
        <RegistrationPanel compact />
        <div className="border-t border-white/10">
          <div className="row"><h2 className="mono text-xs uppercase tracking-[0.12em] text-muted">Team size</h2><p>Exactly {event.teamSize} members per team. Every official .christuniversity.in email and roll number can belong to one team only.</p></div>
          <div className="row"><h2 className="mono text-xs uppercase tracking-[0.12em] text-muted">Eligibility</h2><p>{event.eligibility} Detailed criteria will be announced.</p></div>
        </div>
      </div>
    </>
  );
}
