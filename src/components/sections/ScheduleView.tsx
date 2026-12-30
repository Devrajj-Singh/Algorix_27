"use client";
import { useState } from "react";
import { schedule } from "@/config/schedule";
import { Timeline } from "@/components/sections/Timeline";
import { ExportCalendarButton, ScheduleCountLabel } from "@/components/ui/CalendarActions";

const filters = [
  { id: "all" as const, label: "All rounds" },
  { id: "01" as const, label: "01 Ideation" },
  { id: "02" as const, label: "02 Prototype" },
  { id: "03" as const, label: "03 Finale" },
];

export function ScheduleView() {
  const [stage, setStage] = useState<"all" | "01" | "02" | "03">("all");
  const shown = stage === "all" ? schedule.length : schedule.filter((m) => m.stage === stage).length;
  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter milestones by round">
          {filters.map((f) => (
            <button key={f.id} type="button" className="chip" aria-pressed={stage === f.id} onClick={() => setStage(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <ScheduleCountLabel shown={shown} total={schedule.length} />
          <ExportCalendarButton label="Download .ics" />
        </div>
      </div>
      <Timeline heading="h2" filterStage={stage} showCalendar />
    </>
  );
}
