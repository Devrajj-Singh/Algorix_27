import { event } from "@/config/event";
import { schedule } from "@/config/schedule";
import { scheduleSpanShort } from "@/lib/calendar";

/** Optimus-inspired hairline horizontal metadata ticker. */
export function SignalMarquee() {
  const span = scheduleSpanShort(schedule);
  const items = [
    [span, "IST"],
    [event.organiserShort, "HOST"],
    ["CHRIST DELHI NCR", "CAMPUS"],
    [`TEAMS OF 0${event.teamSize}`, "REQUIRED"],
    [`0${event.rounds.length} STAGES`, "IDEATION → FINALE"],
    ["IN-PERSON", "FORMAT"],
    ["BEYOND THE ALGORITHM", "ALGORIX'27"],
  ] as const;

  const renderSet = (dup: boolean) =>
    items.map(([label, meta], i) => (
      <span key={`${dup ? "b" : "a"}-${i}`} className="marquee-item" aria-hidden={dup || undefined}>
        <strong>{label}</strong>
        <span className="text-muted">{meta}</span>
      </span>
    ));

  return (
    <div className="marquee" aria-label="Event highlights">
      <div className="marquee-track">
        {renderSet(false)}
        {renderSet(true)}
      </div>
    </div>
  );
}
