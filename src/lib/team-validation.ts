export type PassRole = "Builder" | "Architect" | "Designer";
export type TeamStatus = "confirmed" | "checked_in" | "disqualified";

export const CHRIST_EMAIL_SUFFIX = ".christuniversity.in";
export const DEPARTMENTS = [
  "School of Business and Management",
  "School of Commerce, Finance and Accountancy",
  "School of Humanities and Performing Arts",
  "School of Law",
  "School of Psychological Sciences",
  "School of Sciences",
  "School of Social Sciences",
] as const;
export const YEARS_OF_STUDY = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
] as const;
const FULL_CHRIST_EMAIL_RE = /^[^@\s]+@([a-z0-9-]+\.)*christuniversity\.in$/i;
const PERSONAL_DOMAIN_RE = /@(gmail|googlemail|yahoo|outlook|hotmail|icloud|proton|protonmail|live|msn|aol|rediffmail|zoho)\.[a-z0-9.-]*christuniversity\.in$/i;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export interface TeamMemberInput {
  full_name: string;
  email: string;
  phone: string;
  roll_number: string;
  department: string;
  year_of_study: string;
  pass_role: PassRole;
}

export interface TeamMemberRecord extends TeamMemberInput {
  id: string;
  slot: 1 | 2 | 3;
  is_leader: boolean;
}

export interface TeamRecord {
  id: string;
  team_code: string;
  team_name: string;
  leader_email: string;
  status: TeamStatus;
  created_at: string;
  members: TeamMemberRecord[];
}

export interface RegistrationPublicStatus {
  registration_open: boolean;
  max_teams: number | null;
  current_count: number;
  is_full: boolean;
  notice: string;
  updated_at?: string;
}

export interface FieldValidationResult {
  errors: Record<string, string>;
  firstField: string | null;
  summary: string | null;
}

/** True when email belongs strictly to a Christ University domain (e.g. name@bcah.christuniversity.in). */
export function isChristEmail(email: string): boolean {
  const clean = email.trim().toLowerCase();
  return FULL_CHRIST_EMAIL_RE.test(clean) && !PERSONAL_DOMAIN_RE.test(clean);
}

/** True when a student mistakenly typed a personal provider (gmail/yahoo/etc.) before `.christuniversity.in`. */
export function isPersonalDomainWithSuffix(email: string): boolean {
  return PERSONAL_DOMAIN_RE.test(email.trim().toLowerCase());
}

/**
 * Normalizes what a student types/pastes into the left half of a fixed `.christuniversity.in` field.
 * Pasting `devraj.singh@bcah.christuniversity.in` safely strips the suffix so it never doubles up.
 */
export function normalizeChristPrefix(raw: string): string {
  let clean = raw.trim().toLowerCase().replace(/\s+/g, "");
  if (clean.endsWith(CHRIST_EMAIL_SUFFIX)) {
    clean = clean.slice(0, -CHRIST_EMAIL_SUFFIX.length);
  }
  return clean;
}

/** Joins the prefix with the fixed `.christuniversity.in` suffix. */
export function buildChristEmail(prefix: string): string {
  const clean = normalizeChristPrefix(prefix);
  if (!clean) return "";
  return `${clean}${CHRIST_EMAIL_SUFFIX}`;
}

/** Returns exact per-field validation errors so the UI can highlight fields red and scroll/focus the first error. */
export function validateTeamFields(
  teamName: string,
  leaderAccountEmail: string,
  members: TeamMemberInput[],
): FieldValidationResult {
  const errors: Record<string, string> = {};
  const setErr = (field: string, msg: string) => {
    if (!errors[field]) errors[field] = msg;
  };

  const name = teamName.trim();
  if (name.length < 2) setErr("teamName", "Team name must be at least 2 characters.");
  else if (name.length > 40) setErr("teamName", "Team name must be 40 characters or fewer.");

  if (members.length !== 3) {
    setErr("teamName", "Exactly 3 team members are required.");
  }

  const seenEmails = new Map<string, number>();
  const seenRolls = new Map<string, number>();
  const acctEmail = leaderAccountEmail.trim().toLowerCase();

  for (let i = 0; i < Math.min(3, members.length); i++) {
    const m = members[i];
    const p = `m${i}`;
    const email = m.email.trim().toLowerCase();
    const roll = m.roll_number.trim().toLowerCase();
    const digits = m.phone.replace(/\D/g, "");

    if (m.full_name.trim().length < 2) {
      setErr(`${p}.full_name`, "Enter the member's full name (at least 2 characters).");
    }

    if (!email || email === CHRIST_EMAIL_SUFFIX) {
      setErr(`${p}.email`, "Enter the prefix before .christuniversity.in (e.g. name@bcah).");
    } else if (!EMAIL_RE.test(email)) {
      setErr(`${p}.email`, "Include @department before .christuniversity.in (e.g. devraj.singh@bcah).");
    } else if (isPersonalDomainWithSuffix(email)) {
      setErr(`${p}.email`, "Do not use a personal provider (like gmail.com). Enter your department email (e.g. name@bcah).");
    } else if (!isChristEmail(email)) {
      setErr(`${p}.email`, "Only official .christuniversity.in email IDs are accepted.");
    } else if (i === 0 && acctEmail && email !== acctEmail) {
      setErr(`${p}.email`, `Member 1 email must match your signed-in account (${acctEmail}).`);
    } else if (seenEmails.has(email)) {
      setErr(`${p}.email`, `Duplicate email: already used by Member ${seenEmails.get(email)! + 1}.`);
    } else {
      seenEmails.set(email, i);
    }

    if (digits.length < 10 || digits.length > 15) {
      setErr(`${p}.phone`, "Enter a valid mobile number (10–15 digits).");
    }

    if (roll.length < 2) {
      setErr(`${p}.roll_number`, "Enter the university registration / roll number.");
    } else if (seenRolls.has(roll)) {
      setErr(`${p}.roll_number`, `Duplicate roll number: already used by Member ${seenRolls.get(roll)! + 1}.`);
    } else {
      seenRolls.set(roll, i);
    }

    if (!m.department.trim()) {
      setErr(`${p}.department`, "Select a department / school.");
    } else if (!(DEPARTMENTS as readonly string[]).includes(m.department.trim())) {
      setErr(`${p}.department`, "Choose one of the 7 listed schools.");
    }

    if (!m.year_of_study.trim()) {
      setErr(`${p}.year_of_study`, "Select a year of study (1st–4th Year).");
    } else if (!(YEARS_OF_STUDY as readonly string[]).includes(m.year_of_study.trim())) {
      setErr(`${p}.year_of_study`, "Choose a valid year (1st Year to 4th Year).");
    }
  }

  const orderedFields = [
    "teamName",
    ...([0, 1, 2].flatMap((i) => [
      `m${i}.full_name`,
      `m${i}.email`,
      `m${i}.phone`,
      `m${i}.roll_number`,
      `m${i}.department`,
      `m${i}.year_of_study`,
    ])),
  ];
  const firstField = orderedFields.find((k) => errors[k]) ?? Object.keys(errors)[0] ?? null;
  return {
    errors,
    firstField,
    summary: firstField ? errors[firstField] : null,
  };
}

/** Backwards-compatible single-string wrapper. */
export function validateTeamSubmission(
  teamName: string,
  leaderAccountEmail: string,
  members: TeamMemberInput[],
): string | null {
  return validateTeamFields(teamName, leaderAccountEmail, members).summary;
}

/** Friendly mapping for Postgres/Supabase Auth error messages. */
export function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Incorrect email or password.";
  if (m.includes("already registered")) return "An account with this email already exists. Switch to Sign In to access your team or passes.";
  if (m.includes("rate limit")) return "Too many attempts. Please wait a minute and try again.";
  if (m.includes("password should be at least")) return "Password must be at least 6 characters.";
  return message;
}
