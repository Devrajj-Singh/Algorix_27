"use client";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { notifyTeamRegistered } from "@/hooks/useAuthStatus";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  CHRIST_EMAIL_SUFFIX,
  DEPARTMENTS,
  YEARS_OF_STUDY,
  buildChristEmail,
  friendlyAuthError,
  isChristEmail,
  isPersonalDomainWithSuffix,
  validateTeamFields,
  type PassRole,
  type RegistrationPublicStatus,
  type TeamMemberInput,
  type TeamRecord,
} from "@/lib/team-validation";
import { ChristEmailInput } from "./ChristEmailInput";
import { OfficialPasses } from "./OfficialPasses";
import { SamplePassTeaser } from "./SamplePassTeaser";

const emptyMember = (role: PassRole, email = ""): TeamMemberInput => ({
  full_name: "",
  email,
  phone: "",
  roll_number: "",
  department: "",
  year_of_study: "",
  pass_role: role,
});

function StepProgress({ active }: { active: 1 | 2 | 3 | 4 }) {
  const steps = [
    [1, "Account"],
    [2, "Team Details"],
    [3, "Review & Confirm"],
    [4, "3 Passes"],
  ] as const;
  return (
    <ol className="reg-steps" aria-label="Registration progress">
      {steps.map(([num, label]) => {
        const state = num < active ? "done" : num === active ? "active" : "upcoming";
        return (
          <li key={num} className={`reg-step is-${state}`}>
            <span className="reg-step-num">{num < active ? "✓" : `0${num}`}</span>
            <span className="reg-step-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Refined native registration portal:
 * - Clear 2-path entry (Create Account vs Sign In) with cross-links & Christ University email suffix
 * - Never shows registration fields while checking team state or after a team is already registered
 * - Per-field red validation highlights + auto-scroll/focus to the first invalid field
 * - Mandatory immutable pre-submission confirmation modal before calling atomic register_team() RPC
 * - Unlocks downloadable 3-member Official Passes strictly after registration
 */
export function RegistrationPortal() {
  const sb = getSupabaseClient();
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [status, setStatus] = useState<RegistrationPublicStatus | null>(null);
  const [team, setTeam] = useState<TeamRecord | null>(null);
  const [teamCheckState, setTeamCheckState] = useState<"idle" | "checking" | "loaded" | "error">("idle");
  const [teamFetchError, setTeamFetchError] = useState<string | null>(null);

  // Auth form state
  const [authMode, setAuthMode] = useState<"signup" | "signin">("signup");
  const [authEmail, setAuthEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authFieldErrors, setAuthFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Registration form state
  const [teamName, setTeamName] = useState("");
  const [members, setMembers] = useState<TeamMemberInput[]>([
    emptyMember("Builder"),
    emptyMember("Architect"),
    emptyMember("Designer"),
  ]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [regError, setRegError] = useState<string | null>(null);
  const [regBusy, setRegBusy] = useState(false);

  // Final immutable verification modal
  const confirmDialog = useRef<HTMLDialogElement>(null);
  const [confirmAck, setConfirmAck] = useState(false);

  const focusField = (fieldKey: string) => {
    const id = `reg-${fieldKey}`;
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.focus({ preventScroll: true });
      }
    });
  };

  const fetchMyTeam = useCallback(async () => {
    if (!sb) return;
    setTeamCheckState("checking");
    setTeamFetchError(null);
    const { data, error } = await sb.rpc("get_my_team");

    if (error) {
      setTeamFetchError(`Could not load your registration status (${error.message}). Please retry or run supabase/migration_rpc_reads.sql in Supabase SQL Editor.`);
      setTeamCheckState("error");
      return;
    }

    if (data) {
      const record = data as TeamRecord;
      setTeam({
        ...record,
        members: [...(record.members ?? [])].sort((a, b) => a.slot - b.slot),
      });
      notifyTeamRegistered();
    } else {
      setTeam(null);
    }
    setTeamCheckState("loaded");
  }, [sb]);

  useEffect(() => {
    if (!sb) return;
    sb.rpc("get_registration_public_status").then(({ data }) => {
      if (data) setStatus(data as RegistrationPublicStatus);
    });
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
      if (data.session?.user) {
        setMembers((prev) => [{ ...prev[0], email: data.session!.user.email ?? "" }, prev[1], prev[2]]);
        fetchMyTeam();
      } else {
        setTeamCheckState("idle");
      }
    });
    const { data: sub } = sb.auth.onAuthStateChange((_ev, s) => {
      setSession(s);
      if (s?.user) {
        setMembers((prev) => [{ ...prev[0], email: s.user.email ?? prev[0].email }, prev[1], prev[2]]);
        fetchMyTeam();
      } else {
        setTeam(null);
        setTeamCheckState("idle");
        setTeamFetchError(null);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [sb, fetchMyTeam]);

  if (!isSupabaseConfigured || !sb) {
    return (
      <div className="grid gap-8">
        <div className="bento-cell p-6 sm:p-8" data-spotlight>
          <p className="status"><span className="live-dot warn" aria-hidden />BACKEND SETUP PENDING</p>
          <h2 className="mt-3 text-2xl font-medium tracking-[-0.03em] text-ink">
            Online team registration launches shortly.
          </h2>
          <p className="mt-2 max-w-xl text-sm text-steel">
            Once connected to Supabase, one team leader signs in with a <span className="mono text-ink">{CHRIST_EMAIL_SUFFIX}</span> email, enters all 3 teammates, and unlocks all 3 official QR-coded Team Passes.
          </p>
          {process.env.NODE_ENV === "development" && (
            <p className="dev-note">
              Setup: add NEXT_PUBLIC_SUPABASE_URL &amp; NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local and run supabase/schema.sql.
            </p>
          )}
        </div>
        <SamplePassTeaser />
      </div>
    );
  }

  const handleAuth = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);
    const errs: { email?: string; password?: string } = {};

    const cleanEmail = authEmail.trim().toLowerCase();
    if (!cleanEmail || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) {
      errs.email = `Include @department before ${CHRIST_EMAIL_SUFFIX} (e.g. devraj.singh@bcah).`;
    } else if (isPersonalDomainWithSuffix(cleanEmail)) {
      errs.email = "Do not enter a personal provider (like gmail.com). Use your department email (e.g. devraj.singh@bcah).";
    } else if (!isChristEmail(cleanEmail)) {
      errs.email = `Only official ${CHRIST_EMAIL_SUFFIX} email IDs are accepted.`;
    }
    if (password.length < 6) {
      errs.password = "Password must be at least 6 characters.";
    }

    setAuthFieldErrors(errs);
    if (errs.email || errs.password) {
      const targetId = errs.email ? "auth-email" : "auth-password";
      document.getElementById(targetId)?.focus();
      return;
    }

    setAuthBusy(true);
    try {
      if (authMode === "signup") {
        const { data, error } = await sb.auth.signUp({ email: cleanEmail, password });
        if (error) { setAuthError(friendlyAuthError(error.message)); return; }
        if (!data.session) {
          setAuthInfo("Account created! Please verify your email or ask the organiser to disable 'Confirm email' in Supabase Auth.");
        }
      } else {
        const { error } = await sb.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) { setAuthError(friendlyAuthError(error.message)); return; }
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await sb.auth.signOut();
    setTeam(null);
    setTeamCheckState("idle");
    setAuthError(null);
    setAuthInfo(null);
    setRegError(null);
    setFieldErrors({});
  };

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const updateMember = (idx: number, patch: Partial<TeamMemberInput>) => {
    setMembers((prev) => prev.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
    Object.keys(patch).forEach((k) => clearFieldError(`m${idx}.${k}`));
    setRegError(null);
  };

  // Validate all fields first -> highlight red & focus first error OR open immutable confirmation modal
  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!session?.user || regBusy) return;
    setRegError(null);
    const leaderEmail = session.user.email ?? "";
    const result = validateTeamFields(teamName, leaderEmail, members);
    setFieldErrors(result.errors);
    if (result.firstField) {
      setRegError(`Please fix the highlighted field${Object.keys(result.errors).length > 1 ? "s" : ""} below: ${result.summary}`);
      focusField(result.firstField);
      return;
    }
    setConfirmAck(false);
    confirmDialog.current?.showModal();
  };

  // Final atomic DB write after user confirms no edits can be made afterwards
  const handleConfirmedSubmit = async () => {
    if (!session?.user || regBusy || !confirmAck) return;
    setRegBusy(true);
    setRegError(null);
    try {
      const { data, error } = await sb.rpc("register_team", {
        p_team_name: teamName.trim(),
        p_members: members.map((m) => ({
          ...m,
          full_name: m.full_name.trim(),
          email: m.email.trim().toLowerCase(),
          phone: m.phone.trim(),
          roll_number: m.roll_number.trim(),
          department: m.department.trim(),
          year_of_study: m.year_of_study.trim(),
        })),
      });
      if (error) {
        confirmDialog.current?.close();
        setRegError(error.message);
        // Highlight relevant field if Postgres reports a duplicate conflict
        const msg = error.message.toLowerCase();
        if (msg.includes("team name")) { setFieldErrors({ teamName: error.message }); focusField("teamName"); }
        else if (msg.includes("member 1")) { setFieldErrors({ "m0.email": error.message }); focusField("m0.email"); }
        else if (msg.includes("member 2")) { setFieldErrors({ "m1.email": error.message }); focusField("m1.email"); }
        else if (msg.includes("member 3")) { setFieldErrors({ "m2.email": error.message }); focusField("m2.email"); }
        const { data: st } = await sb.rpc("get_registration_public_status");
        if (st) setStatus(st as RegistrationPublicStatus);
        return;
      }
      if (data) {
        confirmDialog.current?.close();
        setTeam(data as TeamRecord);
        setTeamCheckState("loaded");
        notifyTeamRegistered();
        const { data: st } = await sb.rpc("get_registration_public_status");
        if (st) setStatus(st as RegistrationPublicStatus);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } finally {
      setRegBusy(false);
    }
  };

  if (!authReady || (session && (teamCheckState === "idle" || teamCheckState === "checking"))) {
    return (
      <div className="bento-cell p-10 text-center">
        <p className="mono text-xs uppercase tracking-[0.12em] text-muted">Checking your registration status...</p>
      </div>
    );
  }

  // Guard against transient read errors so an already-registered user is NEVER shown blank entry fields!
  if (session && teamCheckState === "error") {
    return (
      <div className="bento-cell p-8 grid gap-4">
        <p className="status"><span className="live-dot warn" aria-hidden />CONNECTION ISSUE</p>
        <p className="text-sm text-steel">{teamFetchError}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn btn-small" onClick={() => fetchMyTeam()}>Retry</button>
          <button type="button" className="btn btn-ghost btn-small" onClick={handleSignOut}>Sign out</button>
        </div>
      </div>
    );
  }

  // Signed in AND already registered -> Show ONLY the 3 official downloadable passes (zero entry fields!)
  if (session && team) {
    return (
      <div className="grid gap-6">
        <StepProgress active={4} />
        <div className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-surface px-5 py-3">
          <p className="mono text-[0.7rem] text-steel">
            Leader account: <span className="text-ink">{session.user.email}</span> · Registered
          </p>
          <button type="button" className="footer-link mono text-xs" onClick={handleSignOut}>Sign out</button>
        </div>
        <OfficialPasses team={team} />
      </div>
    );
  }

  const closed = status !== null && (!status.registration_open || status.is_full);

  // Not signed in -> Crystal-clear 2-path Auth Card + non-downloadable Sample Pass Teaser
  if (!session) {
    return (
      <div className="grid min-w-0 gap-8">
        <StepProgress active={1} />

        <div className="bento-cell min-w-0 p-4 sm:p-8" data-spotlight>
          <div className="grid grid-cols-2 border border-white/10 bg-canvas p-1 max-w-md" role="tablist" aria-label="Choose account action">
            <button
              type="button"
              role="tab"
              aria-selected={authMode === "signup"}
              className={`py-2.5 px-3 mono text-[0.72rem] uppercase tracking-[0.08em] transition cursor-pointer ${
                authMode === "signup" ? "bg-ink text-[#050506] font-semibold" : "text-steel hover:text-ink"
              }`}
              onClick={() => { setAuthMode("signup"); setAuthError(null); setAuthFieldErrors({}); }}
            >
              Create Account
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authMode === "signin"}
              className={`py-2.5 px-3 mono text-[0.72rem] uppercase tracking-[0.08em] transition cursor-pointer ${
                authMode === "signin" ? "bg-ink text-[#050506] font-semibold" : "text-steel hover:text-ink"
              }`}
              onClick={() => { setAuthMode("signin"); setAuthError(null); setAuthFieldErrors({}); }}
            >
              Sign In
            </button>
          </div>

          <div className="mt-6">
            <h2 className="text-2xl font-medium tracking-[-0.03em] text-ink">
              {authMode === "signup" ? "New team? Create your leader account" : "Returning team leader? Sign in"}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-steel">
              {authMode === "signup"
                ? "Only ONE person per team creates an account using their official Christ University email ID. You will enter all 3 teammates on the next step."
                : "Sign in with your leader Christ University email and password to complete your registration or re-download your 3 official Team Passes."}
            </p>
          </div>

          {closed && authMode === "signup" && (
            <p className="mt-5 border-l-2 border-[#fbbf24] bg-white/5 px-4 py-3 text-sm text-ink">
              {status?.is_full
                ? "Registration has reached maximum team capacity. Already registered? Switch to Sign In to download your 3 passes."
                : "Registration is currently closed. Already registered? Switch to Sign In to download your 3 passes."}
            </p>
          )}

          <form onSubmit={handleAuth} noValidate className="mt-6 grid max-w-lg min-w-0 gap-4">
            <div className="grid min-w-0 gap-1.5">
              <label htmlFor="auth-email" className="mono text-[0.68rem] uppercase tracking-[0.1em] text-muted">
                Official Christ University Email
              </label>
              <ChristEmailInput
                id="auth-email"
                value={authEmail}
                placeholder="devraj.singh@bcah"
                invalid={Boolean(authFieldErrors.email)}
                describedBy={authFieldErrors.email ? "auth-email-err" : "auth-email-hint"}
                onChange={(full) => {
                  setAuthEmail(full);
                  setAuthFieldErrors((prev) => ({ ...prev, email: undefined }));
                  setAuthError(null);
                }}
              />
              {authFieldErrors.email ? (
                <p id="auth-email-err" role="alert" className="field-error">{authFieldErrors.email}</p>
              ) : (
                <p id="auth-email-hint" className="text-xs text-muted break-words">
                  Type only the part before <span className="mono text-steel">{CHRIST_EMAIL_SUFFIX}</span> (personal Gmail/Yahoo IDs are not allowed).
                </p>
              )}
            </div>

            <div className="grid min-w-0 gap-1.5">
              <label htmlFor="auth-password" className="mono text-[0.68rem] uppercase tracking-[0.1em] text-muted">
                Password (min 6 characters)
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={authMode === "signup" ? "new-password" : "current-password"}
                  className={`field-input pr-16 ${authFieldErrors.password ? "is-invalid" : ""}`}
                  value={password}
                  aria-invalid={Boolean(authFieldErrors.password) || undefined}
                  aria-describedby={authFieldErrors.password ? "auth-pass-err" : undefined}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setAuthFieldErrors((prev) => ({ ...prev, password: undefined }));
                    setAuthError(null);
                  }}
                />
                <button
                  type="button"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex min-h-[2rem] min-w-[3rem] items-center justify-center px-2 mono text-[0.65rem] uppercase tracking-[0.08em] text-steel hover:text-ink cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {authFieldErrors.password && (
                <p id="auth-pass-err" role="alert" className="field-error">{authFieldErrors.password}</p>
              )}
            </div>

            {authError && (
              <p role="alert" className="border-l-2 border-red-400 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">{authError}</p>
            )}
            {authInfo && (
              <p role="status" className="border-l-2 border-accent bg-white/5 px-3.5 py-2.5 text-xs text-ink">{authInfo}</p>
            )}

            <div className="mt-1 flex flex-wrap items-center gap-4">
              <button type="submit" className="btn" disabled={authBusy}>
                {authBusy ? "Please wait..." : authMode === "signup" ? "Create account & continue" : "Sign in"}
                <span className="arrow" aria-hidden>→</span>
              </button>
              <button
                type="button"
                className="text-sm text-steel underline underline-offset-4 hover:text-ink cursor-pointer"
                onClick={() => { setAuthMode(authMode === "signup" ? "signin" : "signup"); setAuthError(null); setAuthFieldErrors({}); }}
              >
                {authMode === "signup" ? "Already have an account? Sign in" : "First time here? Create account"}
              </button>
            </div>
          </form>
        </div>

        <SamplePassTeaser />
      </div>
    );
  }

  // Signed in with non-Christ account? Block cleanly with instructions
  const leaderEmail = (session.user.email ?? "").trim().toLowerCase();
  if (!isChristEmail(leaderEmail)) {
    return (
      <div className="bento-cell p-8 grid gap-4">
        <p className="status"><span className="live-dot warn" aria-hidden />UNIVERSITY EMAIL REQUIRED</p>
        <h2 className="text-2xl font-medium text-ink">Please use your official Christ University email</h2>
        <p className="max-w-xl text-sm text-steel">
          You are currently signed in as <span className="mono text-ink">{leaderEmail}</span>. Only official <span className="mono text-accent">{CHRIST_EMAIL_SUFFIX}</span> email accounts can register a team for ALGORIX&apos;27.
        </p>
        <div>
          <button type="button" className="btn btn-small" onClick={handleSignOut}>Sign out &amp; switch account</button>
        </div>
      </div>
    );
  }

  // Signed in + NOT registered yet -> 3-Member Team Form + Immutable Confirmation Dialog
  return (
    <div className="grid gap-6">
      <StepProgress active={2} />

      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-surface px-5 py-3">
        <p className="mono text-[0.7rem] text-steel">
          Leader account: <span className="text-ink">{leaderEmail}</span>
        </p>
        <button type="button" className="footer-link mono text-xs" onClick={handleSignOut}>Sign out</button>
      </div>

      {closed ? (
        <div className="bento-cell p-8">
          <p className="status"><span className="live-dot warn" aria-hidden />{status?.is_full ? "CAPACITY REACHED" : "REGISTRATION CLOSED"}</p>
          <h2 className="mt-3 text-2xl font-medium text-ink">
            {status?.is_full ? "All team slots are currently filled." : "Registration is currently paused."}
          </h2>
          <p className="mt-2 text-sm text-steel">
            {status?.notice || "Check announcements or contact the organisers if you need help."}
          </p>
        </div>
      ) : (
        <form onSubmit={handleReviewSubmit} noValidate className="bento-cell p-6 sm:p-8 grid min-w-0 gap-8" data-spotlight>
          <div className="min-w-0">
            <p className="eyebrow"><span className="eyebrow-rule" aria-hidden />Step 02 · Team Details</p>
            <h2 className="mt-2.5 text-2xl font-medium tracking-[-0.03em] text-ink">Register your team of 3</h2>
            <p className="mt-1.5 text-sm text-steel">
              All 3 teammates must use unique official <span className="mono text-ink">{CHRIST_EMAIL_SUFFIX}</span> email IDs and roll numbers. You will review everything on the next screen before final submission — <strong className="text-ink">no edits are allowed afterwards</strong>.
            </p>
            <div className="mt-5 grid max-w-md min-w-0 gap-1.5">
              <label htmlFor="reg-teamName" className="mono text-[0.68rem] uppercase tracking-[0.1em] text-muted">Team name</label>
              <input
                id="reg-teamName"
                type="text"
                maxLength={40}
                className={`field-input ${fieldErrors.teamName ? "is-invalid" : ""}`}
                value={teamName}
                aria-invalid={Boolean(fieldErrors.teamName) || undefined}
                aria-describedby={fieldErrors.teamName ? "err-teamName" : undefined}
                onChange={(e) => { setTeamName(e.target.value); clearFieldError("teamName"); setRegError(null); }}
                placeholder="e.g. Neural Forge"
              />
              {fieldErrors.teamName && <p id="err-teamName" role="alert" className="field-error">{fieldErrors.teamName}</p>}
            </div>
          </div>

          {members.map((m, idx) => {
            const p = `m${idx}`;
            return (
              <fieldset key={idx} className="border-t border-white/10 pt-6 grid min-w-0 gap-4">
                <legend className="mono text-xs uppercase tracking-[0.12em] text-accent pr-3">
                  Member 0{idx + 1} {idx === 0 ? "· Team Leader (You)" : "· Teammate"}
                </legend>
                <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                  <div className="grid min-w-0 gap-1.5">
                    <label htmlFor={`reg-${p}.full_name`} className="mono text-[0.66rem] uppercase tracking-[0.08em] text-muted">Full name</label>
                    <input
                      id={`reg-${p}.full_name`}
                      type="text"
                      className={`field-input ${fieldErrors[`${p}.full_name`] ? "is-invalid" : ""}`}
                      value={m.full_name}
                      aria-invalid={Boolean(fieldErrors[`${p}.full_name`]) || undefined}
                      onChange={(e) => updateMember(idx, { full_name: e.target.value })}
                      placeholder="Full name as on ID card"
                    />
                    {fieldErrors[`${p}.full_name`] && <p role="alert" className="field-error">{fieldErrors[`${p}.full_name`]}</p>}
                  </div>

                  <div className="grid min-w-0 gap-1.5">
                    <label htmlFor={`reg-${p}.email`} className="mono text-[0.66rem] uppercase tracking-[0.08em] text-muted">
                      Christ University Email
                    </label>
                    <ChristEmailInput
                      id={`reg-${p}.email`}
                      value={m.email}
                      readOnly={idx === 0}
                      invalid={Boolean(fieldErrors[`${p}.email`])}
                      placeholder="firstname.lastname@dept"
                      onChange={(full) => updateMember(idx, { email: full })}
                    />
                    {fieldErrors[`${p}.email`] && <p role="alert" className="field-error">{fieldErrors[`${p}.email`]}</p>}
                  </div>

                  <div className="grid min-w-0 gap-1.5">
                    <label htmlFor={`reg-${p}.phone`} className="mono text-[0.66rem] uppercase tracking-[0.08em] text-muted">Phone number</label>
                    <input
                      id={`reg-${p}.phone`}
                      type="tel"
                      inputMode="tel"
                      className={`field-input ${fieldErrors[`${p}.phone`] ? "is-invalid" : ""}`}
                      value={m.phone}
                      aria-invalid={Boolean(fieldErrors[`${p}.phone`]) || undefined}
                      onChange={(e) => updateMember(idx, { phone: e.target.value })}
                      placeholder="10-digit mobile number"
                    />
                    {fieldErrors[`${p}.phone`] && <p role="alert" className="field-error">{fieldErrors[`${p}.phone`]}</p>}
                  </div>

                  <div className="grid min-w-0 gap-1.5">
                    <label htmlFor={`reg-${p}.roll_number`} className="mono text-[0.66rem] uppercase tracking-[0.08em] text-muted">Registration / Roll No.</label>
                    <input
                      id={`reg-${p}.roll_number`}
                      type="text"
                      className={`field-input ${fieldErrors[`${p}.roll_number`] ? "is-invalid" : ""}`}
                      value={m.roll_number}
                      aria-invalid={Boolean(fieldErrors[`${p}.roll_number`]) || undefined}
                      onChange={(e) => updateMember(idx, { roll_number: e.target.value })}
                      placeholder="e.g. 2412345"
                    />
                    {fieldErrors[`${p}.roll_number`] && <p role="alert" className="field-error">{fieldErrors[`${p}.roll_number`]}</p>}
                  </div>

                  <div className="grid min-w-0 gap-1.5">
                    <label htmlFor={`reg-${p}.department`} className="mono text-[0.66rem] uppercase tracking-[0.08em] text-muted">Department / School</label>
                    <select
                      id={`reg-${p}.department`}
                      className={`field-input field-select ${fieldErrors[`${p}.department`] ? "is-invalid" : ""}`}
                      value={m.department}
                      aria-invalid={Boolean(fieldErrors[`${p}.department`]) || undefined}
                      onChange={(e) => updateMember(idx, { department: e.target.value })}
                    >
                      <option value="">Select school / department</option>
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                    {fieldErrors[`${p}.department`] && <p role="alert" className="field-error">{fieldErrors[`${p}.department`]}</p>}
                  </div>

                  <div className="grid min-w-0 gap-1.5">
                    <label htmlFor={`reg-${p}.year_of_study`} className="mono text-[0.66rem] uppercase tracking-[0.08em] text-muted">Year of study</label>
                    <select
                      id={`reg-${p}.year_of_study`}
                      className={`field-input field-select ${fieldErrors[`${p}.year_of_study`] ? "is-invalid" : ""}`}
                      value={m.year_of_study}
                      aria-invalid={Boolean(fieldErrors[`${p}.year_of_study`]) || undefined}
                      onChange={(e) => updateMember(idx, { year_of_study: e.target.value })}
                    >
                      <option value="">Select year</option>
                      {YEARS_OF_STUDY.map((yr) => (
                        <option key={yr} value={yr}>{yr}</option>
                      ))}
                    </select>
                    {fieldErrors[`${p}.year_of_study`] && <p role="alert" className="field-error">{fieldErrors[`${p}.year_of_study`]}</p>}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="mono mr-2 text-[0.66rem] uppercase tracking-[0.08em] text-muted">Pass role</span>
                  {(["Builder", "Architect", "Designer"] as const).map((r) => (
                    <button key={r} type="button" className="chip chip-sm" aria-pressed={m.pass_role === r} onClick={() => updateMember(idx, { pass_role: r })}>
                      {r}
                    </button>
                  ))}
                </div>
              </fieldset>
            );
          })}

          {regError && (
            <p role="alert" className="border-l-2 border-red-400 bg-red-500/10 px-4 py-3 text-sm text-red-200">{regError}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
            <p className="text-xs text-muted">Next step: verify every detail before final lock. No edits are allowed after submitting.</p>
            <button type="submit" className="btn btn-accent" disabled={regBusy}>
              Review &amp; Submit
              <span className="arrow" aria-hidden>→</span>
            </button>
          </div>
        </form>
      )}

      {/* Immutable Final Confirmation Modal (<dialog>) */}
      <dialog
        ref={confirmDialog}
        className="confirm-dialog"
        aria-labelledby="confirm-title"
        onClick={(e) => { if (e.target === confirmDialog.current && !regBusy) confirmDialog.current.close(); }}
      >
        <div data-lenis-prevent className="grid gap-5 p-6 sm:p-7">
          <div className="border-b border-white/10 pb-4">
            <p className="mono text-[0.66rem] uppercase tracking-[0.12em] text-accent">Step 03 · Review &amp; Confirm</p>
            <h3 id="confirm-title" className="mt-1.5 text-xl font-medium text-ink">
              Confirm your team details
            </h3>
          </div>

          <div className="border-l-2 border-[#fbbf24] bg-[#fbbf24]/10 px-4 py-3 text-xs leading-relaxed text-[#fde68a]">
            <strong>Important:</strong> No changes, edits, or teammate replacements can be made after you submit. Your 3 official Team Passes will be generated using this exact information.
          </div>

          <div className="border border-white/10 bg-canvas p-4">
            <p className="mono text-[0.62rem] uppercase tracking-[0.1em] text-muted">Team name</p>
            <p className="mt-1 font-display text-lg font-medium text-ink">{teamName.trim()}</p>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {members.map((m, idx) => (
              <div key={idx} className="border border-white/10 bg-canvas p-3.5 text-xs">
                <p className="mono text-[0.62rem] uppercase tracking-[0.1em] text-accent">
                  Member 0{idx + 1} {idx === 0 ? "· Leader" : ""}
                </p>
                <p className="mt-1.5 text-sm font-medium text-ink">{m.full_name.trim()}</p>
                <p className="mt-1 text-steel break-all">{buildChristEmail(m.email) || m.email}</p>
                <p className="text-steel">{m.phone.trim()}</p>
                <p className="mt-1.5 mono text-[0.64rem] text-muted">
                  {m.roll_number.trim()} · {m.department.trim()} · {m.year_of_study.trim()}
                </p>
                <p className="mt-1 mono text-[0.62rem] uppercase text-ink">Role: {m.pass_role}</p>
              </div>
            ))}
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-xs text-steel">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#c8ff3d]"
              checked={confirmAck}
              onChange={(e) => setConfirmAck(e.target.checked)}
            />
            <span>
              I have verified every name, <span className="mono text-ink">.christuniversity.in</span> email, phone number, and roll number above, and understand that no edits can be made after submission.
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              className="btn btn-ghost btn-small"
              disabled={regBusy}
              onClick={() => confirmDialog.current?.close()}
            >
              ← Edit details
            </button>
            <button
              type="button"
              className="btn btn-accent btn-small"
              disabled={!confirmAck || regBusy}
              onClick={handleConfirmedSubmit}
            >
              {regBusy ? "Locking & generating passes..." : "Confirm & generate 3 passes"}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
