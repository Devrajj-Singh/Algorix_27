"use client";
import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

interface Tab {
  id: string;
  label: string;
  content: ReactNode;
}

/** WAI-ARIA compliant tab switcher accepting server-rendered content slots (keeps unreleased text off client bundle). */
export function ChallengeTabs({ tabs }: { tabs: Tab[] }) {
  const baseId = useId();
  const [active, setActive] = useState(tabs[0]?.id ?? "");
  const currentIdx = Math.max(0, tabs.findIndex((t) => t.id === active));
  const current = tabs[currentIdx];

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx = -1;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = tabs.length - 1;
    if (nextIdx >= 0) {
      e.preventDefault();
      const target = tabs[nextIdx];
      setActive(target.id);
      document.getElementById(`${baseId}-tab-${target.id}`)?.focus();
    }
  };

  return (
    <div className="bento-cell">
      <div className="portal-tabs" role="tablist" aria-label="Challenge details">
        {tabs.map((t, idx) => {
          const selected = t.id === current?.id;
          return (
            <button
              key={t.id}
              id={`${baseId}-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${t.id}`}
              tabIndex={selected ? 0 : -1}
              className="portal-tab"
              onClick={() => setActive(t.id)}
              onKeyDown={(e) => onKeyDown(e, idx)}
            >
              {t.label}
            </button>
          );
        })}
      </div>
      <div
        id={`${baseId}-panel-${current?.id}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${current?.id}`}
        className="p-6 sm:p-8"
      >
        {current?.content}
      </div>
    </div>
  );
}
