export type RegistrationView =
  | { kind: "pending" }
  | { kind: "closed" }
  | { kind: "open"; url: string };

export function registrationView(url: string, state: "open" | "closed"): RegistrationView {
  if (state === "closed") return { kind: "closed" };
  const trimmed = url.trim();
  if (!trimmed) return { kind: "pending" };
  const parsed = new URL(trimmed); // throws, and so fails the build, on a malformed link
  const ok =
    parsed.protocol === "https:" &&
    (parsed.hostname === "forms.gle" ||
      (parsed.hostname === "docs.google.com" && parsed.pathname.startsWith("/forms/")));
  if (!ok) throw new Error(`googleFormUrl must be a Google Forms https link, got: ${trimmed}`);
  return { kind: "open", url: trimmed };
}
