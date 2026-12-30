"use client";
import { useAuthStatus } from "@/hooks/useAuthStatus";
import { ButtonLink } from "../ui/ButtonLink";

/** Dynamic hero CTA synced with live Supabase auth & registration state. */
export function HeroRegisterButton() {
  const status = useAuthStatus();
  const label =
    status === "registered"
      ? "View My Passes"
      : status === "signed_in"
        ? "Finish Entry"
        : "Register & Pass";

  return (
    <ButtonLink href="/register" variant={status === "registered" ? "accent" : "ghost"}>
      {label}
    </ButtonLink>
  );
}
