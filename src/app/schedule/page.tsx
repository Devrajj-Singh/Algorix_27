import { schedule } from "@/config/schedule";
import { scheduleSpanLabel } from "@/lib/calendar";
import { pageMeta } from "@/lib/meta";
import { PageHeader } from "@/components/layout/PageHeader";
import { ScheduleView } from "@/components/sections/ScheduleView";
import { Countdown } from "@/components/ui/Countdown";

export const metadata = pageMeta("/schedule", "Schedule", `ALGORIX'27 dates and milestones, ${scheduleSpanLabel(schedule)}, in IST.`);

export default function Schedule() {
  return (
    <>
      <PageHeader
        index="03 / Timeline"
        title="Schedule"
        intro="All dates follow Indian Standard Time. Tentative entries may change, and unannounced times are clearly marked."
      >
        <div className="mt-8"><Countdown /></div>
      </PageHeader>
      <div className="shell section-tight">
        <ScheduleView />
      </div>
    </>
  );
}
