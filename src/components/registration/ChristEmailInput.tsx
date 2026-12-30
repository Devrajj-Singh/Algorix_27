"use client";
import { CHRIST_EMAIL_SUFFIX, normalizeChristPrefix } from "@/lib/team-validation";

/**
 * Christ University email input with a locked `.christuniversity.in` right suffix.
 * Users type only `firstname.lastname@dept` (e.g. `devraj.singh@bcah`).
 * Pasting a full `.christuniversity.in` email safely strips the duplicate suffix.
 */
export function ChristEmailInput({
  id,
  value,
  onChange,
  readOnly = false,
  invalid = false,
  describedBy,
  placeholder = "name@dept",
  autoComplete = "email",
}: {
  id: string;
  value: string;
  onChange: (fullEmail: string) => void;
  readOnly?: boolean;
  invalid?: boolean;
  describedBy?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  const prefix = normalizeChristPrefix(value);

  return (
    <div
      className={`christ-email-wrap ${invalid ? "is-invalid" : ""} ${readOnly ? "opacity-70" : ""}`}
    >
      <input
        id={id}
        type="text"
        inputMode="email"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        autoComplete={autoComplete}
        readOnly={readOnly}
        value={prefix}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(e) => {
          const nextPrefix = normalizeChristPrefix(e.target.value);
          onChange(nextPrefix ? `${nextPrefix}${CHRIST_EMAIL_SUFFIX}` : "");
        }}
        className="christ-email-input"
      />
      <span className="christ-email-suffix" aria-hidden>
        {CHRIST_EMAIL_SUFFIX}
      </span>
    </div>
  );
}
