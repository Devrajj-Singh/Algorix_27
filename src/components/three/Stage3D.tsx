"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { useMotionAllowed, useQualityMode } from "@/hooks/useDisplayPreferences";

const scenes = {
  hero: dynamic(() => import("./HeroScene"), { ssr: false }),
  portal: dynamic(() => import("./PortalScene"), { ssr: false }),
  wave: dynamic(() => import("./DotMatrixWave"), { ssr: false }),
  monolith: dynamic(() => import("./PrizeMonolith"), { ssr: false }),
};

class Boundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

let cachedWebGL2: boolean | null = null;
function hasWebGL2(): boolean {
  if (cachedWebGL2 !== null) return cachedWebGL2;
  const gl = document.createElement("canvas").getContext("webgl2");
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  cachedWebGL2 = Boolean(gl);
  return cachedWebGL2;
}

function capable(quality: "auto" | "high" | "lite", requireHigh: boolean): boolean {
  if (quality === "lite") return false;
  if (requireHigh && quality !== "high") return false;
  if (!window.matchMedia("(min-width: 1024px)").matches) return false;
  if (quality === "auto" && (navigator.hardwareConcurrency ?? 8) < 4) return false;
  return hasWebGL2();
}

/**
 * Progressive WebGL2 stage with clean teardown and re-mount support.
 * Switching Lite -> High/Auto or Reduced -> Full resets ready/failed state so WebGL2 reliably restarts.
 */
export function Stage3D({
  scene,
  fallback,
  className,
  highOnly = false,
}: {
  scene: keyof typeof scenes;
  fallback: ReactNode;
  className?: string;
  highOnly?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();
  const quality = useQualityMode();
  const [load, setLoad] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [prevEnabled, setPrevEnabled] = useState(false);
  const [mountKey, setMountKey] = useState(0);
  const Scene = scenes[scene];

  const enabled = motion && quality !== "lite" && (!highOnly || quality === "high");
  if (enabled !== prevEnabled) {
    setPrevEnabled(enabled);
    setReady(false);
    setFailed(false);
    if (enabled) setMountKey((k) => k + 1);
  }

  useEffect(() => {
    const el = ref.current!;
    let idle: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting);
      if (e.isIntersecting && capable(quality, highOnly)) idle ??= setTimeout(() => setLoad(true), 240);
    }, { rootMargin: "140px" });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(idle); };
  }, [quality, motion, highOnly]);

  const live = enabled && load && !failed;
  const shown = live && ready;
  const renderQuality = quality === "high" ? "high" : "auto";

  return (
    <div ref={ref} className={`stage3d ${className ?? ""}`} aria-hidden>
      <div className={`stage-fallback ${shown ? "is-hidden" : ""}`}>{fallback}</div>
      {live && (
        <div className={`stage-canvas ${shown ? "is-ready" : ""}`}>
          <Boundary key={mountKey} onError={() => setFailed(true)}>
            <Scene
              key={`${scene}-${mountKey}-${renderQuality}`}
              active={visible}
              quality={renderQuality}
              onReady={() => setReady(true)}
              onLost={() => setFailed(true)}
            />
          </Boundary>
        </div>
      )}
    </div>
  );
}
