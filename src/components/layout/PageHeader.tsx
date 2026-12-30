import type { ReactNode } from "react";
import { Emblem } from "../branding/Emblem";

export function PageHeader({ title, intro, index, children }: { title: string; intro: string; index?: string; children?: ReactNode }) {
  return (
    <header className="page-header">
      <div className="arch-grid" aria-hidden />
      <Emblem idPrefix="page" className="page-emblem" />
      <div className="shell relative">
        <p className="eyebrow">
          <span aria-hidden className="eyebrow-rule" />
          {index ?? "ALGORIX'27"}
        </p>
        <h1 className="display mt-4 text-[clamp(2.25rem,6vw,4.5rem)]">{title}</h1>
        <p className="lead mt-5">{intro}</p>
        {children}
      </div>
    </header>
  );
}
