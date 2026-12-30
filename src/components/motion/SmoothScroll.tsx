"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionAllowed } from "@/hooks/useDisplayPreferences";

gsap.registerPlugin(ScrollTrigger);

/**
 * Inertial smooth scroll synced tightly with GSAP's ticker.
 * Automatically disabled when reduced motion is active or on touch-only mobile viewports.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const motion = useMotionAllowed();

  useEffect(() => {
    if (!motion || !window.matchMedia("(pointer: fine)").matches) return;
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      prevent: (node) => Boolean(node.closest("dialog, #mobile-menu, [data-lenis-prevent]")),
    });

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [motion]);

  return <>{children}</>;
}
