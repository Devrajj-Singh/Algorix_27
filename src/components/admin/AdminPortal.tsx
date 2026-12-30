"use client";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { teamsToCsv, triggerFileDownload } from "@/lib/csv";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { friendlyAuthError, type RegistrationPublicStatus, type TeamRecord } from "@/lib/team-validation";

/** Protected organiser admin console guarded strictly by Supabase Auth + Postgres is_admin(). */
export function AdminPortal() {
  const sb = getSupabaseClient();
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);

  // Sign-in form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Admin data
  const [status, setStatus] = useState<RegistrationPublicStatus | null>(null);
  const [openToggle, setOpenToggle] = useState(false);
  const [maxTeamsInput, setMaxTeamsInput] = useState("");
  const [noticeInput, setNoticeInput] = useState("");
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);
  const [teams, setTeams] = useState<TeamRecord[]>([]);
  const [search, setSearch] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    if (!sb) return;
    setActionErr(null);
    const { data: adminFlag, error: adminErr } = await sb.rpc("is_admin");
    if (adminErr) {
      setActionErr(adminErr.message);
      return;
    }
    const allowed = Boolean(adminFlag);
    setIsAdmin(allowed);
    if (!allowed) return;

    const [stRes, tRes] = await Promise.all([
      sb.rpc("get_registration_public_status"),
      sb.rpc("admin_list_teams"),
    ]);

    if (stRes.data) {
      const s = stRes.data as RegistrationPublicStatus;
      setStatus(s);
      setOpenToggle(s.registration_open);
      setMaxTeamsInput(s.max_teams ? String(s.max_teams) : "");
      setNoticeInput(s.notice ?? "");
    }
    if (tRes.error) {
      const msg = tRes.error.message;
      setActionErr(
        msg.includes("admin_list_teams")
          ? "Database migration needed: paste and run supabase/migration_rpc_reads.sql in your Supabase SQL Editor, then click Refresh."
          : `Could not load registered teams: ${msg}`,
      );
      return;
    }
    if (tRes.data) {
      const raw = (tRes.data as TeamRecord[]) ?? [];
      setTeams(raw.map((r) => ({ ...r, members: [...(r.members ?? [])].sort((a, b) => a.slot - b.slot) })));
    }
  }, [sb]);

  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
      if (data.session) loadAdminData();
    });
    const { data: sub } = sb.auth.onAuthStateChange((_ev, s) => {
      setSession(s);
      if (s) loadAdminData();
      else { setIsAdmin(null); setTeams([]); }
    });
    const onVisible = () => {
      if (document.visibilityState === "visible") loadAdminData();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      sub.subscription.unsubscribe();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [sb, loadAdminData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teams.filter((t) => {
      if (!q) return true;
      const hay = [
        t.team_code, t.team_name, t.leader_email,
        ...t.members.flatMap((m) => [m.full_name, m.email, m.roll_number, m.phone, m.department, m.year_of_study, m.pass_role]),
      ].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }, [teams, search]);

  if (!isSupabaseConfigured || !sb) {
    return (
      <div className="bento-cell p-8">
        <p className="status"><span className="live-dot warn" aria-hidden />SUPABASE NOT CONFIGURED</p>
        <h2 className="mt-3 text-2xl font-medium text-ink">Connect Supabase to unlock Admin Portal</h2>
        <p className="mt-2 max-w-xl text-sm text-steel">
          Add <span className="mono text-ink">NEXT_PUBLIC_SUPABASE_URL</span> and <span className="mono text-ink">NEXT_PUBLIC_SUPABASE_ANON_KEY</span> to <span className="mono text-ink">.env.local</span>, run <span className="mono text-ink">supabase/schema.sql</span>, and insert your admin Auth UID into <span className="mono text-ink">public.admin_users</span>. Full walkthrough is in <span className="mono text-ink">docs/SUPABASE_SETUP.md</span>.
        </p>
      </div>
    );
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const { error } = await sb.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
      if (error) setAuthError(friendlyAuthError(error.message));
    } finally {
      setAuthBusy(false);
    }
  };

  if (!authReady) {
    return <div className="bento-cell p-8 text-center mono text-xs text-muted">Checking admin session...</div>;
  }

  if (!session) {
    return (
      <form onSubmit={handleLogin} className="bento-cell max-w-md p-6 sm:p-8 grid gap-4" data-spotlight>
        <p className="eyebrow"><span className="eyebrow-rule" aria-hidden />Organiser Access</p>
        <h2 className="text-2xl font-medium text-ink">Admin sign in</h2>
        <p className="text-sm text-steel">Access is restricted strictly to accounts listed in <span className="mono text-ink">public.admin_users</span>.</p>
        <label className="grid gap-1.5">
          <span className="mono text-[0.68rem] uppercase tracking-[0.1em] text-muted">Admin email</span>
          <input type="email" required className="field-input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="grid gap-1.5">
          <span className="mono text-[0.68rem] uppercase tracking-[0.1em] text-muted">Password</span>
          <input type="password" required className="field-input" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {authError && <p role="alert" className="border-l-2 border-red-400 bg-red-500/10 px-3 py-2 text-xs text-red-200">{authError}</p>}
        <button type="submit" className="btn justify-self-start" disabled={authBusy}>
          {authBusy ? "Signing in..." : "Enter dashboard"}
          <span className="arrow" aria-hidden>→</span>
        </button>
      </form>
    );
  }

  if (isAdmin === false) {
    return (
      <div className="bento-cell max-w-xl p-8">
        <p className="status"><span className="live-dot warn" aria-hidden />UNAUTHORIZED</p>
        <h2 className="mt-3 text-2xl font-medium text-ink">Not an admin account</h2>
        <p className="mt-2 text-sm text-steel">
          Signed in as <span className="mono text-ink">{session.user.email}</span>. To grant this account organiser access, run this in Supabase SQL Editor:
        </p>
        <pre className="mt-4 overflow-x-auto border border-white/10 bg-canvas p-3 mono text-xs text-accent">
          {`insert into public.admin_users (user_id, note) values ('${session.user.id}', 'Organiser');`}
        </pre>
        <button type="button" className="btn btn-ghost btn-small mt-5" onClick={() => sb.auth.signOut()}>Sign out</button>
      </div>
    );
  }

  if (isAdmin === null) {
    return <div className="bento-cell p-8 text-center mono text-xs text-muted">Loading admin console...</div>;
  }

  const saveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSettingsMsg(null);
    setActionErr(null);
    const parsedMax = maxTeamsInput.trim() ? Number.parseInt(maxTeamsInput, 10) : null;
    if (parsedMax !== null && (!Number.isFinite(parsedMax) || parsedMax <= 0)) {
      setActionErr("Max teams must be a positive number or blank for unlimited.");
      return;
    }
    const { data, error } = await sb.rpc("admin_set_registration", {
      p_open: openToggle,
      p_max_teams: parsedMax,
      p_notice: noticeInput.trim(),
    });
    if (error) { setActionErr(error.message); return; }
    if (data) setStatus(data as RegistrationPublicStatus);
    setSettingsMsg("Settings saved live.");
  };

  const deleteTeam = async (teamId: string) => {
    setActionErr(null);
    const { error } = await sb.rpc("admin_delete_team", { p_team_id: teamId });
    if (error) { setActionErr(error.message); return; }
    setTeams((prev) => prev.filter((t) => t.id !== teamId));
    setConfirmDelete(null);
    await loadAdminData();
  };

  const toggleAll = (expand: boolean) => {
    const next: Record<string, boolean> = {};
    for (const t of filtered) next[t.id] = !expand;
    setCollapsed(next);
  };

  const schoolCount = new Set(teams.flatMap((t) => t.members.map((m) => m.department).filter(Boolean))).size;
  const totalParticipants = teams.reduce((sum, t) => sum + t.members.length, 0);

  return (
    <div className="grid gap-8">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-surface px-5 py-3">
        <p className="mono text-[0.7rem] text-steel">
          Admin: <span className="text-ink">{session.user.email}</span>
        </p>
        <div className="flex gap-3">
          <button type="button" className="footer-link mono text-xs" onClick={loadAdminData}>Refresh</button>
          <button type="button" className="footer-link mono text-xs" onClick={() => sb.auth.signOut()}>Sign out</button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-px border border-white/10 bg-white/10 sm:grid-cols-4">
        {[
          ["Registered Teams", status?.max_teams ? `${teams.length} / ${status.max_teams}` : String(teams.length)],
          ["Participants", String(totalParticipants)],
          ["Schools Represented", String(schoolCount)],
          ["Registration", openToggle ? "OPEN" : "STOPPED"],
        ].map(([label, val]) => (
          <div key={label} className="bg-surface p-5">
            <p className="mono text-[0.64rem] uppercase tracking-[0.1em] text-muted">{label}</p>
            <p className="mt-1.5 font-display text-3xl font-medium tracking-[-0.03em] text-ink tabular">{val}</p>
          </div>
        ))}
      </div>

      {actionErr && <p role="alert" className="border-l-2 border-red-400 bg-red-500/10 px-4 py-3 text-sm text-red-200">{actionErr}</p>}

      {/* Registration Controls */}
      <form onSubmit={saveSettings} className="bento-cell p-6 grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">Registration controls</p>
          <span className="status">
            <span className={`live-dot ${openToggle ? "accent pulse-dot" : ""}`} aria-hidden />
            {openToggle ? "OPEN" : "STOPPED"}
          </span>
        </div>
        <label className="flex cursor-pointer items-center gap-3 text-sm text-ink">
          <input type="checkbox" className="h-4 w-4 accent-[#c8ff3d]" checked={openToggle} onChange={(e) => setOpenToggle(e.target.checked)} />
          Accepting new team registrations
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-1.5">
            <span className="mono text-[0.66rem] uppercase tracking-[0.08em] text-muted">Max teams cap (leave blank = unlimited)</span>
            <input type="number" min={1} className="field-input" value={maxTeamsInput} onChange={(e) => setMaxTeamsInput(e.target.value)} placeholder="Unlimited" />
          </label>
          <label className="grid gap-1.5">
            <span className="mono text-[0.66rem] uppercase tracking-[0.08em] text-muted">Public banner notice (optional)</span>
            <input type="text" maxLength={200} className="field-input" value={noticeInput} onChange={(e) => setNoticeInput(e.target.value)} placeholder="e.g. Closing tonight at 11:59 PM IST" />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className="btn btn-small">Save settings</button>
          {settingsMsg && <span className="mono text-xs text-accent">{settingsMsg}</span>}
        </div>
      </form>

      {/* Registered Teams & All Teammate Details */}
      <div className="bento-cell p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-center">
          <div>
            <p className="mono text-[0.68rem] uppercase tracking-[0.12em] text-muted">Registered teams</p>
            <h2 className="mt-1 text-xl font-medium text-ink">Teams &amp; teammate directory ({filtered.length})</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {filtered.length > 0 && (
              <>
                <button type="button" className="chip chip-sm" onClick={() => toggleAll(true)}>Expand all</button>
                <button type="button" className="chip chip-sm" onClick={() => toggleAll(false)}>Collapse all</button>
              </>
            )}
            <button type="button" className="btn btn-ghost btn-small" onClick={() => triggerFileDownload("algorix27-teams.csv", teamsToCsv(filtered), "text/csv;charset=utf-8")} disabled={!filtered.length}>
              Export CSV ({filtered.length})
            </button>
            <button type="button" className="btn btn-ghost btn-small" onClick={() => triggerFileDownload("algorix27-teams.json", JSON.stringify(filtered, null, 2), "application/json")} disabled={!filtered.length}>
              Export JSON
            </button>
          </div>
        </div>

        <input type="search" className="search mt-4" placeholder="Search team name, AX27 code, teammate name, email, roll number, school..." value={search} onChange={(e) => setSearch(e.target.value)} />

        <div className="mt-5 grid gap-4">
          {!filtered.length ? (
            <p className="py-10 text-center text-sm text-steel">
              {teams.length === 0 ? "No teams registered yet." : "No teams match your search."}
            </p>
          ) : filtered.map((t, index) => {
            const isOpen = !collapsed[t.id];
            const dateLabel = new Date(t.created_at).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
              day: "2-digit",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            });
            return (
              <div key={t.id} className="border border-white/10 bg-canvas p-4 sm:p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-medium text-lg text-ink">
                      <span className="mono mr-2 text-xs text-muted">#{String(filtered.length - index).padStart(2, "0")}</span>
                      {t.team_name}
                      <span className="mono ml-2.5 text-xs text-accent">{t.team_code}</span>
                    </p>
                    <p className="mono mt-0.5 text-[0.68rem] text-muted">
                      Leader: {t.leader_email} · {t.members.length} members · Registered {dateLabel} IST
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" className="chip chip-sm" onClick={() => setCollapsed((prev) => ({ ...prev, [t.id]: !prev[t.id] }))}>
                      {isOpen ? "Hide members" : "Show members"}
                    </button>
                    {confirmDelete === t.id ? (
                      <>
                        <button type="button" className="btn btn-small bg-red-600 text-white hover:bg-red-500" onClick={() => deleteTeam(t.id)}>Confirm delete</button>
                        <button type="button" className="chip chip-sm" onClick={() => setConfirmDelete(null)}>Cancel</button>
                      </>
                    ) : (
                      <button type="button" className="chip chip-sm text-red-300" onClick={() => setConfirmDelete(t.id)}>Delete</button>
                    )}
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-4 grid gap-3 border-t border-white/10 pt-4 md:grid-cols-3">
                    {t.members.map((m) => (
                      <div key={m.id} className="border border-white/10 bg-surface p-3.5 text-xs">
                        <p className="mono text-[0.64rem] text-accent">
                          0{m.slot} {m.is_leader ? "· LEADER" : ""} · {m.pass_role.toUpperCase()}
                        </p>
                        <p className="mt-1.5 text-sm font-medium text-ink">{m.full_name}</p>
                        <p className="mt-1 text-steel break-all">{m.email}</p>
                        <p className="text-steel">{m.phone}</p>
                        <p className="mt-1.5 mono text-[0.66rem] text-ink">Roll: {m.roll_number}</p>
                        <p className="mt-0.5 text-[0.72rem] text-muted">{m.department}</p>
                        <p className="mono text-[0.64rem] text-muted">{m.year_of_study}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
