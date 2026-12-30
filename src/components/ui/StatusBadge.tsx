"use client";
import { schedule } from "@/config/schedule";
import { useNow } from "@/hooks/useNow";
import { milestoneStatus } from "@/lib/status";
import type { Milestone } from "@/types";

export function StatusBadge({ milestone }: { milestone: Milestone }) {
  const now = useNow();
  if (now === null) return <span className="status" aria-hidden>&nbsp;</span>;
  return <span className="status">{milestoneStatus(milestone, schedule, now)}</span>;
}
