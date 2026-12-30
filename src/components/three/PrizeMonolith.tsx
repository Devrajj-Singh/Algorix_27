"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";
import { theme } from "@/lib/theme";
import { SceneCanvas, type SceneProps } from "./shared";

function Monolith() {
  const outer = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (outer.current) { outer.current.rotation.y = t * 0.25; outer.current.rotation.x = t * 0.14; }
    if (inner.current) { inner.current.rotation.y = -t * 0.42; inner.current.rotation.z = t * 0.2; }
  });
  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[2, 3, 4]} intensity={1.8} />
      <mesh ref={outer}>
        <octahedronGeometry args={[1.35, 0]} />
        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.16} />
      </mesh>
      <mesh ref={inner}>
        <octahedronGeometry args={[0.72, 0]} />
        <meshStandardMaterial color={theme.accent} metalness={0.5} roughness={0.25} emissive={theme.accent} emissiveIntensity={0.22} flatShading />
      </mesh>
    </>
  );
}

/** Subtle rotating brushed-obsidian octahedron shown only inside the 1st-place card on High quality. */
export default function PrizeMonolith(props: SceneProps) {
  return <SceneCanvas {...props} z={4.8}><Monolith /></SceneCanvas>;
}
