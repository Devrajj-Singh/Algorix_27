"use client";
import { useEffect, useState } from "react";
import { event } from "@/config/event";
import { schedule } from "@/config/schedule";
import { scheduleSpanShort } from "@/lib/calendar";
import { renderMemberPassPng, triggerDataUrlDownload } from "@/lib/pass-render";
import type { TeamMemberRecord, TeamRecord } from "@/lib/team-validation";
import { Emblem } from "../branding/Emblem";

function safeFileSlug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "member";
}

function OfficialPassCard({
  team,
  member,
  span,
  onDownload,
  busy,
}: {
  team: TeamRecord;
  member: TeamMemberRecord;
  span: string;
  onDownload: () => void;
  busy: boolean;
}) {
  return (
    <div className="grid gap-3">
      <div className="pass-card max-w-none" data-tilt aria-label={`Official pass for ${member.full_name}`}>
        <div className="pass-grid-bg" aria-hidden />
        <span className="pass-corner tl" aria-hidden />
        <span className="pass-corner tr" aria-hidden />
        <span className="pass-corner bl" aria-hidden />
        <span className="pass-corner br" aria-hidden />

        <div className="relative z-10 flex items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 mono text-[0.6rem] uppercase tracking-[0.12em] text-accent">
              <span className="live-dot accent" aria-hidden />
              OFFICIAL PASS · 0{member.slot}/03
            </p>
            <p className="mono mt-0.5 text-[0.58rem] uppercase tracking-[0.1em] text-muted">
              {team.team_code}
            </p>
          </div>
          <Emblem idPrefix={`off-${member.slot}`} simple className="h-10 w-10 shrink-0" />
        </div>

        <div className="relative z-10 my-2">
          <span className="pass-role-pill">
            {member.is_leader ? `Leader · ${member.pass_role}` : member.pass_role}
          </span>
          <p className="mt-2 font-display text-xl font-medium leading-tight tracking-[-0.03em] text-ink uppercase break-words">
            {member.full_name}
          </p>
          <p className="mono mt-1 text-[0.64rem] uppercase tracking-[0.08em] text-steel">
            {team.team_name}
          </p>
          <p className="mono mt-0.5 text-[0.58rem] uppercase tracking-[0.06em] text-muted">
            {member.roll_number} · {member.department} · {member.year_of_study}
          </p>
        </div>

        <div className="relative z-10 flex items-end justify-between border-t border-white/12 pt-2.5">
          <span className="mono text-[0.58rem] uppercase tracking-[0.08em] text-muted">{span}</span>
          <span className="mono text-[0.58rem] uppercase tracking-[0.08em] text-ink">
            {event.campus}
          </span>
        </div>
      </div>

      <button
        type="button"
        className="btn btn-ghost btn-small w-full"
        onClick={onDownload}
        disabled={busy}
      >
        {busy ? "Rendering PNG..." : `Download Pass #0${member.slot} (${member.full_name.split(" ")[0]})`}
      </button>
    </div>
  );
}

/** Renders all 3 individualized official Team Passes with embedded check-in QR codes. */
export function OfficialPasses({ team }: { team: TeamRecord }) {
  const span = scheduleSpanShort(schedule);
  const members = [...(team.members ?? [])].sort((a, b) => a.slot - b.slot);
  const [busySlot, setBusySlot] = useState<number | "all" | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const exportOne = async (m: TeamMemberRecord) => {
    const dataUrl = await renderMemberPassPng({
      teamCode: team.team_code,
      teamName: team.team_name,
      memberName: m.full_name,
      rollNumber: m.roll_number,
      department: m.department,
      yearOfStudy: m.year_of_study,
      passRole: m.pass_role,
      slot: m.slot,
      isLeader: m.is_leader,
      official: true,
    });
    if (dataUrl) {
      triggerDataUrlDownload(
        dataUrl,
        `algorix27-${team.team_code.toLowerCase()}-0${m.slot}-${safeFileSlug(m.full_name)}.png`,
      );
    }
  };

  const downloadOne = async (m: TeamMemberRecord) => {
    setBusySlot(m.slot);
    try { await exportOne(m); } finally { setBusySlot(null); }
  };

  const downloadAll = async () => {
    setBusySlot("all");
    try {
      for (const m of members) {
        await exportOne(m);
        await new Promise((r) => setTimeout(r, 250));
      }
    } finally {
      setBusySlot(null);
    }
  };

  const copyCode = () => {
    navigator.clipboard?.writeText(team.team_code).then(() => {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1600);
    }).catch(() => {});
  };

  // Auto-save reminder key inside localStorage checklist
  useEffect(() => {
    try { localStorage.setItem("algorix-registered", "true"); } catch {}
  }, []);

  return (
    <div className="bento-cell p-6 sm:p-8" data-spotlight>
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="status">
            <span className="live-dot accent pulse-dot" aria-hidden />
            {team.status === "disqualified" ? "DISQUALIFIED" : "REGISTRATION CONFIRMED"}
          </p>
          <h2 className="mt-3 text-2xl font-medium tracking-[-0.03em] text-ink">
            {team.team_name}
          </h2>
          <p className="mt-1 mono text-xs text-steel">
            Team Code: <strong className="text-accent">{team.team_code}</strong> · {members.length} Official Passes ready
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button type="button" className="btn btn-ghost btn-small" onClick={copyCode}>
            {copiedCode ? "Code copied" : "Copy code"}
          </button>
          <button type="button" className="btn btn-accent btn-small" onClick={downloadAll} disabled={busySlot !== null}>
            {busySlot === "all" ? "Generating 3 PNGs..." : "Download all 3 passes"}
          </button>
        </div>
      </div>

      <p className="mt-4 text-xs text-steel">
        Each pass includes a unique QR code encoding <span className="mono text-ink">{team.team_code}</span>. Forgot to save them? Sign back in anytime with <span className="mono text-ink">{team.leader_email}</span> to re-download all 3 passes.
      </p>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        {members.map((m) => (
          <OfficialPassCard
            key={m.id}
            team={team}
            member={m}
            span={span}
            busy={busySlot !== null}
            onDownload={() => downloadOne(m)}
          />
        ))}
      </div>
    </div>
  );
}
