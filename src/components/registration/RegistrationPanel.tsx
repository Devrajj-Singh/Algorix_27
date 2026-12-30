import { event } from "@/config/event";
import { registrationView } from "@/lib/registration";
import { makeQr } from "@/lib/qr";
import { Emblem } from "../branding/Emblem";
import { ButtonLink } from "../ui/ButtonLink";

/** Server component: QR code generated at build time from the configured Google Form URL. */
export async function RegistrationPanel({ id, showPassLink = true }: { id: string; showPassLink?: boolean }) {
  const { googleFormUrl, state, label } = event.registration;
  const view = registrationView(googleFormUrl, state);
  const reminder = `Each team must have exactly ${event.teamSize} members.`;

  if (view.kind !== "open") {
    return (
      <div className="register-panel" data-spotlight data-state={view.kind}>
        <div className="qr-slot" role="img" aria-label="No QR code is available yet">
          <Emblem idPrefix={id} className="h-20 w-20 opacity-75" />
          <span>{view.kind === "closed" ? "Closed" : "QR pending"}</span>
        </div>
        <div>
          <p className="status">
            <span className={`live-dot ${view.kind === "closed" ? "" : "warn"}`} aria-hidden />
            {view.kind === "closed" ? "REGISTRATION CLOSED" : "TO BE ANNOUNCED"}
          </p>
          <p className="mt-3 text-xl font-medium tracking-[-0.02em] text-ink">
            {view.kind === "closed"
              ? "Registration for ALGORIX'27 has closed."
              : "The official registration form will be linked here."}
          </p>
          <p className="mt-2 text-sm text-steel">{reminder}</p>
          {showPassLink && (
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href="/register" variant="ghost">Preview Team Pass</ButtonLink>
            </div>
          )}
          {process.env.NODE_ENV === "development" && view.kind === "pending" && (
            <p className="dev-note">Setup needed: set registration.googleFormUrl in src/config/event.ts</p>
          )}
        </div>
      </div>
    );
  }

  const { svg, png } = await makeQr(view.url);
  return (
    <div className="register-panel" data-spotlight data-state="open">
      <div className="qr-slot is-live" role="img" aria-label={`QR code linking to the registration form at ${view.url}`}
        dangerouslySetInnerHTML={{ __html: svg }} />
      <div>
        <p className="status">
          <span className="live-dot accent pulse-dot" aria-hidden />
          REGISTRATION OPEN
        </p>
        <p className="mt-3 text-xl font-medium tracking-[-0.02em] text-ink">
          Scan with your phone, or open the official form directly.
        </p>
        <p className="mt-2 text-sm text-steel">{reminder}</p>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <ButtonLink href={view.url} external>{label}</ButtonLink>
          <a className="text-link text-sm" href={png} download="algorix27-registration-qr.png">Download QR PNG</a>
        </div>
        <p className="mt-3 break-all mono text-[0.7rem] text-muted">{view.url}</p>
      </div>
    </div>
  );
}
