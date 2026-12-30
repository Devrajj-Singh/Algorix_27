"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { schedule } from "@/config/schedule";
import { useMotionAllowed } from "@/hooks/useDisplayPreferences";
import { formatDate, formatTime, toInstant } from "@/lib/dates";
import { nextTarget } from "@/lib/status";
import { useNow } from "@/hooks/useNow";
import { StatusBadge } from "../ui/StatusBadge";
import { AddToGoogleLink } from "../ui/CalendarActions";

gsap.registerPlugin(ScrollTrigger);

function shortDay(date: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", day: "2-digit" }).format(toInstant(date, "12:00"));
}
function shortMonth(date: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", month: "short" }).format(toInstant(date, "12:00")).toUpperCase();
}
function shortDayRange(date: string, endDate?: string) {
  return endDate ? `${shortDay(date)}–${shortDay(endDate)}` : shortDay(date);
}

export function Timeline({ heading = "h3", filterStage = "all", showCalendar = false }: {
  heading?: "h2" | "h3";
  filterStage?: "all" | "01" | "02" | "03";
  showCalendar?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();
  const now = useNow();
  const nextId = now === null ? null : nextTarget(schedule, now)?.id ?? null;
  const H = heading;
  const items = filterStage === "all" ? schedule : schedule.filter((m) => m.stage === filterStage);

  useEffect(() => {
    const node = root.current;
    if (!motion || !node) return;
    const ctx = gsap.context((self) => {
      self.selector!(".milestone").forEach((el: Element) => {
        el.classList.add("is-idle");
        ScrollTrigger.create({
          trigger: el,
          start: "top 95%",
          onEnter: () => el.classList.remove("is-idle"),
          onLeaveBack: () => el.classList.add("is-idle"),
        });
      });
    }, root);
    return () => {
      ctx.revert();
      node.querySelectorAll(".milestone").forEach((el) => el.classList.remove("is-idle"));
    };
  }, [motion, filterStage]);

  return (
    <div ref={root} className="timeline">
      <ol>
        {items.map((m) => (
          <li
            key={m.id}
            className={`milestone stage-${m.stage} ${nextId === m.id ? "border-l-2! border-l-[#c8ff3d]!" : ""}`}
            data-spotlight
          >
            <div className="flex items-baseline gap-2.5 whitespace-nowrap">
              <span className="milestone-day">{shortDayRange(m.date, m.endDate)}</span>
              <span className="mono text-[0.7rem] tracking-[0.1em] text-muted">{shortMonth(m.date)}</span>
            </div>

            <div>
              <H className="text-lg font-medium tracking-[-0.02em] text-ink">{m.title}</H>
              <p className="mt-1 mono text-[0.72rem] text-steel">
                Round {m.stage.slice(1)} · {formatDate(m.date, m.endDate)} · {formatTime(m)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 md:justify-end">
              <span className={`tag ${m.dateStatus === "confirmed" ? "tag-confirmed" : "tag-tentative"}`}>
                {m.dateStatus === "confirmed" ? "Confirmed" : "Tentative"}
              </span>
              <StatusBadge milestone={m} />
              {showCalendar && <AddToGoogleLink milestone={m} />}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
