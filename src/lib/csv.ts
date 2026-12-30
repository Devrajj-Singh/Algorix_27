import type { TeamRecord } from "./team-validation";

/** Prevent Excel/Sheets CSV formula injection (=, +, -, @, tab, CR). */
export function csvCell(value: unknown): string {
  const raw = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replaceAll('"', '""')}"`;
}

/** Flatten all teams + 3 members into a clean RFC 4180 CSV spreadsheet string. */
export function teamsToCsv(teams: TeamRecord[]): string {
  const headers = [
    "Team Code",
    "Team Name",
    "Status",
    "Leader Email",
    "Registered At (IST)",
    "Slot",
    "Is Leader",
    "Member Name",
    "Member Email",
    "Phone",
    "Roll Number",
    "Department",
    "Year",
    "Pass Role",
  ];
  const rows: string[] = [headers.map(csvCell).join(",")];

  for (const t of teams) {
    const ist = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(t.created_at));

    const sorted = [...(t.members ?? [])].sort((a, b) => a.slot - b.slot);
    if (!sorted.length) {
      rows.push([t.team_code, t.team_name, t.status, t.leader_email, ist, "", "", "", "", "", "", "", "", ""].map(csvCell).join(","));
      continue;
    }
    for (const m of sorted) {
      rows.push([
        t.team_code,
        t.team_name,
        t.status,
        t.leader_email,
        ist,
        m.slot,
        m.is_leader ? "Yes" : "No",
        m.full_name,
        m.email,
        m.phone,
        m.roll_number,
        m.department,
        m.year_of_study,
        m.pass_role,
      ].map(csvCell).join(","));
    }
  }
  return "\uFEFF" + rows.join("\r\n") + "\r\n"; // UTF-8 BOM for clean Excel opening
}

export function triggerFileDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
