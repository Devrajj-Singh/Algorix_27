"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion as m, useScroll } from "motion/react";
import { navigation } from "@/config/navigation";
import { useAuthStatus } from "@/hooks/useAuthStatus";
import { useMotionAllowed } from "@/hooks/useDisplayPreferences";
import { Emblem } from "../branding/Emblem";
import { Wordmark } from "../branding/Wordmark";
import { DisplayOptions } from "./DisplayOptions";
import { MotionToggle } from "./MotionToggle";

export function Header() {
  const path = usePathname().replace(/\/$/, "") || "/";
  const authStatus = useAuthStatus();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [seenPath, setSeenPath] = useState(path);
  const { scrollY, scrollYProgress } = useScroll();
  const motion = useMotionAllowed();
  const toggle = useRef<HTMLButtonElement>(null);

  if (seenPath !== path) { setSeenPath(path); setOpen(false); }

  useEffect(() => {
    const sync = () => setScrolled(window.scrollY > 32);
    sync();
    const unsub = scrollY.on("change", (y) => setScrolled(y > 32));
    window.addEventListener("scroll", sync, { passive: true });
    return () => { unsub(); window.removeEventListener("scroll", sync); };
  }, [scrollY]);

  useEffect(() => {
    if (!open) return;
    const outside = document.querySelectorAll<HTMLElement>("main, footer");
    outside.forEach((el) => (el.inert = true));
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); }
    };
    const wide = window.matchMedia("(min-width: 1080px)");
    const resize = () => { if (wide.matches) setOpen(false); };
    document.addEventListener("keydown", key);
    wide.addEventListener("change", resize);
    return () => {
      outside.forEach((el) => (el.inert = false));
      document.removeEventListener("keydown", key);
      wide.removeEventListener("change", resize);
    };
  }, [open]);

  const openCmdK = () => window.dispatchEvent(new Event("algorix-open-cmdk"));

  const links = (close?: () => void) =>
    navigation.map((n) => {
      const isCurrent = path === n.href;
      return (
        <li key={n.href}>
          <Link href={n.href} className="nav-link" aria-current={isCurrent ? "page" : undefined} onClick={close}>
            {n.label}
            {!close && isCurrent && (
              <m.span layoutId="nav-active-underline" className="nav-underline" transition={motion ? { type: "spring", stiffness: 420, damping: 34 } : { duration: 0 }} />
            )}
          </Link>
        </li>
      );
    });

  return (
    <header className={`site-header ${scrolled || open ? "is-solid" : ""}`}>
      <m.div className="header-progress" style={{ scaleX: scrollYProgress }} aria-hidden />
      <div className="header-inner">
        <Link href="/" className="flex items-center gap-1.5 sm:gap-2 rounded-full px-1 sm:px-2 py-1 shrink-0" aria-label="ALGORIX'27 home">
          <Emblem idPrefix="nav" simple className="h-6 w-6 sm:h-7 sm:w-7" />
          <Wordmark className="text-[0.82rem] sm:text-[0.95rem]" />
        </Link>
        <nav aria-label="Main" className="hidden min-[1080px]:block">
          <ul className="flex items-center gap-6">{links()}</ul>
        </nav>
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button type="button" className="icon-btn hidden sm:inline-flex" onClick={openCmdK} aria-label="Open command palette">
            <span className="opacity-80">Search</span>
            <kbd className="mono rounded border border-white/15 px-1 py-0.5 text-[0.6rem] leading-none text-muted">⌘K</kbd>
          </button>
          <DisplayOptions resetKey={path} />
          <Link
            href="/register"
            className={`btn btn-small ${authStatus === "registered" ? "btn-accent" : ""}`}
            aria-current={path === "/register" ? "page" : undefined}
          >
            {authStatus === "registered" && <span className="h-1.5 w-1.5 rounded-full bg-[#050506] shrink-0" aria-hidden />}
            {authStatus === "registered" ? "My Passes" : authStatus === "signed_in" ? "Finish Entry" : "Register"}
          </Link>
          <button
            ref={toggle}
            type="button"
            className="menu-button min-[1080px]:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <span aria-hidden className={`burger ${open ? "is-open" : ""}`}><i /><i /></span>
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <m.nav
            id="mobile-menu"
            aria-label="Mobile"
            className="mobile-menu min-[1080px]:hidden"
            initial={motion ? { opacity: 0, y: -10 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: motion ? 0.14 : 0 } }}
          >
            <ul className="grid gap-1 px-6 py-5">
              <li><Link href="/" className="nav-link" aria-current={path === "/" ? "page" : undefined} onClick={() => setOpen(false)}>Home</Link></li>
              {links(() => setOpen(false))}
              <li className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <button type="button" className="icon-btn" onClick={() => { setOpen(false); openCmdK(); }}>
                  Quick jump ⌘K
                </button>
                <MotionToggle />
              </li>
            </ul>
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
