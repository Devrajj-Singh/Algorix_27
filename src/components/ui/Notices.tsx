import { event } from "@/config/event";

export function Notices() {
  if (!event.notices.length) return null;
  return (
    <aside className="notices" aria-label="Important notices">
      <ul className="shell">{event.notices.map((n) => <li key={n}>{n}</li>)}</ul>
    </aside>
  );
}
