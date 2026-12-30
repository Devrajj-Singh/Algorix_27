"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { event } from "@/config/event";
import { schedule } from "@/config/schedule";
import { faq } from "@/config/faq";
import { buildIcs } from "@/lib/calendar";
import { setReducedPreference, useMotionAllowed } from "@/hooks/useDisplayPreferences";

type CmdItem =
  | { id: string; group: string; label: string; hint?: string; kind: "route"; href: string }
  | { id: string; group: string; label: string; hint?: string; kind: "ics" }
  | { id: string; group: string; label: string; hint?: string; kind: "motion" }
  | { id: string; group: string; label: string; hint?: string; kind: "copy"; value: string; message: string };

export function downloadScheduleIcs() {
  const location = event.venue ? `${event.venue}, ${event.institution}` : event.institution;
  const ics = buildIcs(schedule, event.name, location);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "algorix27-schedule.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Global Cmd/Ctrl+K command palette using native <dialog> focus trapping. */
export function CommandPalette() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const motion = useMotionAllowed();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const open = () => {
    setQuery("");
    setActive(0);
    setFeedback(null);
    dialog.current?.showModal();
    requestAnimationFrame(() => input.current?.focus());
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open();
      }
    };
    const onTrigger = () => open();
    window.addEventListener("keydown", onKey);
    window.addEventListener("algorix-open-cmdk", onTrigger);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("algorix-open-cmdk", onTrigger);
    };
  }, []);

  const items = useMemo<CmdItem[]>(() => {
    const list: CmdItem[] = [
      { id: "home", group: "Navigate", label: "Home", hint: "/", kind: "route", href: "/" },
      { id: "about", group: "Navigate", label: "About the event", hint: "/about", kind: "route", href: "/about" },
      { id: "challenges", group: "Navigate", label: "Challenges & submission", hint: "/challenges", kind: "route", href: "/challenges" },
      { id: "schedule", group: "Navigate", label: "Schedule & timeline", hint: "/schedule", kind: "route", href: "/schedule" },
      { id: "announcements", group: "Navigate", label: "Announcements", hint: "/announcements", kind: "route", href: "/announcements" },
      { id: "results", group: "Navigate", label: "Results", hint: "/results", kind: "route", href: "/results" },
      { id: "register", group: "Navigate", label: "Registration & Team Passes", hint: "/register", kind: "route", href: "/register" },
      { id: "faq", group: "Navigate", label: "FAQ", hint: "/faq", kind: "route", href: "/faq" },
      { id: "ics", group: "Actions", label: "Download calendar (.ics)", hint: "IST", kind: "ics" },
      { id: "motion", group: "Preferences", label: motion ? "Enable reduced motion" : "Disable reduced motion", hint: "A11y", kind: "motion" },
    ];
    if (event.contact.email) {
      list.push({
        id: "copy-email", group: "Actions", label: `Copy contact email (${event.contact.email})`,
        kind: "copy", value: event.contact.email, message: "Email copied",
      });
    }
    if (event.registration.googleFormUrl.trim()) {
      list.push({
        id: "copy-reg", group: "Actions", label: "Copy registration form link",
        kind: "copy", value: event.registration.googleFormUrl.trim(), message: "Link copied",
      });
    }
    for (const f of faq) {
      const slug = f.q.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      list.push({ id: `faq-${f.q}`, group: "FAQ", label: f.q, hint: f.category, kind: "route", href: `/faq/#${slug}` });
    }
    return list;
  }, [motion]);

  const runItem = (item: CmdItem) => {
    if (item.kind === "route") {
      dialog.current?.close();
      router.push(item.href);
    } else if (item.kind === "ics") {
      downloadScheduleIcs();
      setFeedback("Calendar downloaded");
      setTimeout(() => dialog.current?.close(), 650);
    } else if (item.kind === "motion") {
      setReducedPreference(motion);
      dialog.current?.close();
    } else if (item.kind === "copy") {
      navigator.clipboard?.writeText(item.value).catch(() => {});
      setFeedback(item.message);
      setTimeout(() => dialog.current?.close(), 650);
    }
  };

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items.slice(0, 12);
    return items.filter((i) => `${i.group} ${i.label} ${i.hint ?? ""}`.toLowerCase().includes(needle)).slice(0, 12);
  }, [items, query]);

  const safeActive = Math.min(active, Math.max(0, filtered.length - 1));

  return (
    <dialog
      ref={dialog}
      className="cmdk-dialog"
      aria-label="Command palette"
      onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); setActive((v) => Math.min(filtered.length - 1, v + 1)); }
        else if (e.key === "ArrowUp") { e.preventDefault(); setActive((v) => Math.max(0, v - 1)); }
        else if (e.key === "Enter" && filtered[safeActive]) { e.preventDefault(); runItem(filtered[safeActive]); }
      }}
    >
      <div data-lenis-prevent>
        <div className="relative border-b border-white/10">
          <input
            ref={input}
            type="search"
            className="cmdk-input pr-12"
            placeholder="Jump to a page, action, or FAQ..."
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActive(0); }}
            aria-label="Search commands"
          />
          {query && (
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted hover:text-ink"
              aria-label="Clear search"
              onClick={() => { setQuery(""); setActive(0); input.current?.focus(); }}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </button>
          )}
        </div>
        <div className="max-h-[55vh] overflow-y-auto py-1.5">
          {filtered.length ? filtered.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className="cmdk-item"
              data-active={i === safeActive}
              onMouseEnter={() => setActive(i)}
              onClick={() => runItem(item)}
            >
              <span><span className="mono mr-2.5 text-[0.65rem] uppercase tracking-[0.08em] text-muted">{item.group}</span>{item.label}</span>
              {item.hint && <span className="mono text-[0.66rem] text-muted">{item.hint}</span>}
            </button>
          )) : (
            <p className="px-4 py-6 text-center text-sm text-steel">No matching commands.</p>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 mono text-[0.65rem] text-muted">
          <span>{feedback ? <span className="text-accent">{feedback}</span> : "↑↓ navigate · ↵ select · esc close"}</span>
          <span>ALGORIX&apos;27</span>
        </div>
      </div>
    </dialog>
  );
}
