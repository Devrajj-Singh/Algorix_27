import Link from "next/link";
import type { ReactNode } from "react";

export function ButtonLink({
  href, children, variant = "primary", external = false, className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost" | "accent";
  external?: boolean;
  className?: string;
}) {
  const variantCls = variant === "ghost" ? "btn-ghost" : variant === "accent" ? "btn-accent" : "";
  const cls = `btn ${variantCls} ${className}`.trim();
  const inner = <>{children}<span className="arrow" aria-hidden>→</span></>;
  return external ? (
    <a className={cls} href={href} target="_blank" rel="noopener noreferrer">
      {inner}<span className="sr-only"> (opens in a new tab)</span>
    </a>
  ) : (
    <Link className={cls} href={href}>{inner}</Link>
  );
}
