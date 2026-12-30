import { Canvas, type RootState } from "@react-three/fiber";
import { useEffect, useRef, type ReactNode } from "react";
import type { QualityMode } from "@/hooks/useDisplayPreferences";

export interface SceneProps {
  active: boolean;
  quality: Exclude<QualityMode, "lite">;
  onReady: () => void;
  onLost: () => void;
}

export function SceneCanvas({
  active,
  quality,
  onReady,
  onLost,
  children,
  z,
}: SceneProps & { children: ReactNode; z: number }) {
  const unmounted = useRef(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    unmounted.current = false;
    return () => {
      // R3F calls forceContextLoss() during unmount; ignore that synthetic loss event.
      unmounted.current = true;
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  const created = ({ gl }: RootState) => {
    const canvas = gl.domElement;
    const handleLost = (e: Event) => {
      if (unmounted.current) return;
      e.preventDefault();
      onLost();
    };
    canvas.addEventListener("webglcontextlost", handleLost);
    cleanupRef.current = () => canvas.removeEventListener("webglcontextlost", handleLost);
    requestAnimationFrame(() => {
      if (!unmounted.current) onReady();
    });
  };

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={quality === "high" ? [1, 2] : [1, 1.5]}
      camera={{ position: [0, 0, z], fov: 36 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={created}
      // the canvas never takes pointer events, so it cannot block scrolling or clicks
      style={{ pointerEvents: "none" }}
    >
      {children}
    </Canvas>
  );
}

/** Deterministic pseudo-random numbers, so scenes look the same on every load. */
export const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
