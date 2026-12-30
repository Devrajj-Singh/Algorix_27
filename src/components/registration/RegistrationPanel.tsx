import { RegistrationQrCard } from "./RegistrationQr";

/** Shared registration QR card redirecting to this site's native /register/ portal. */
export function RegistrationPanel({ compact = false }: { id?: string; showPassLink?: boolean; compact?: boolean }) {
  return <RegistrationQrCard compact={compact} />;
}
