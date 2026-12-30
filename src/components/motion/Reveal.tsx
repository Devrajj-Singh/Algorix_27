"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Content is visible by default. Hidden and revealed only when starting below the fold. */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    el.classList.add("reveal-wait");
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.remove("reveal-wait"); io.disconnect(); }
    }, { rootMargin: "0px 0px -6% 0px" });
    io.observe(el);
    return () => { io.disconnect(); el.classList.remove("reveal-wait"); };
  }, []);
  return (
    <div ref={ref} className={`reveal ${className ?? ""}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
