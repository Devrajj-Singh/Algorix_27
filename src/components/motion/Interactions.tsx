"use client";
import { useEffect } from "react";
import { useMotionAllowed } from "@/hooks/useDisplayPreferences";
import { pointerState } from "@/lib/pointer";

/**
 * Single delegated pointer listener driving:
 * - Shared normalized pointer store (read by HeroScene without duplicate listeners)
 * - Radial border/surface spotlights on [data-spotlight] bento cells
 * - Subtle 3D tilt on [data-tilt] cards (e.g. Digital Team Pass)
 * - Gentle magnetic pull on .btn pill CTAs
 */
export function Interactions() {
  const motion = useMotionAllowed();

  useEffect(() => {
    if (!motion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    let last: PointerEvent | null = null;
    let magnet: HTMLElement | null = null;
    let tilt: HTMLElement | null = null;

    const release = (el: HTMLElement | null, props: string[]) => props.forEach((p) => el?.style.removeProperty(p));

    const apply = () => {
      frame = 0;
      const e = last!;
      pointerState.clientX = e.clientX;
      pointerState.clientY = e.clientY;
      pointerState.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerState.y = (e.clientY / window.innerHeight) * 2 - 1;

      const target = e.target instanceof Element ? e.target : null;
      const at = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
      };

      const spot = target?.closest<HTMLElement>("[data-spotlight]");
      if (spot) {
        const p = at(spot);
        spot.style.setProperty("--mx", `${p.x * 100}%`);
        spot.style.setProperty("--my", `${p.y * 100}%`);
      }

      const nextTilt = target?.closest<HTMLElement>("[data-tilt]") ?? null;
      if (tilt !== nextTilt) release(tilt, ["--rx", "--ry", "--mx", "--my"]);
      tilt = nextTilt;
      if (tilt) {
        const p = at(tilt);
        tilt.style.setProperty("--rx", `${(0.5 - p.y) * 9}deg`);
        tilt.style.setProperty("--ry", `${(p.x - 0.5) * 11}deg`);
        tilt.style.setProperty("--mx", `${p.x * 100}%`);
        tilt.style.setProperty("--my", `${p.y * 100}%`);
      }

      const nextMagnet = target?.closest<HTMLElement>(".btn") ?? null;
      if (magnet !== nextMagnet) release(magnet, ["translate"]);
      magnet = nextMagnet;
      if (magnet) {
        const p = at(magnet);
        magnet.style.translate = `${(p.x - 0.5) * 6}px ${(p.y - 0.5) * 4}px`;
      }
    };

    const move = (e: PointerEvent) => { last = e; frame ||= requestAnimationFrame(apply); };
    const leave = () => {
      release(magnet, ["translate"]);
      release(tilt, ["--rx", "--ry"]);
      pointerState.x = 0;
      pointerState.y = 0;
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      release(magnet, ["translate"]);
      release(tilt, ["--rx", "--ry"]);
    };
  }, [motion]);

  return null;
}
