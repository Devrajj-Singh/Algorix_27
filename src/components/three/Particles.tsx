import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { theme } from "@/lib/theme";
import { seeded } from "./shared";

export function Dust({ count = 340, spread = 9, color = theme.ink }) {
  const ref = useRef<THREE.Points>(null);
  const { positions, colors } = useMemo(() => {
    const r = seeded(7), positions = new Float32Array(count * 3), colors = new Float32Array(count * 3);
    const a = new THREE.Color(theme.accent), b = new THREE.Color(color), c = new THREE.Color("#52525b");
    for (let i = 0; i < count; i++) {
      positions.set([(r() - 0.5) * spread * 1.4, (r() - 0.5) * spread, (r() - 0.7) * spread * 0.6], i * 3);
      const roll = r();
      (roll > 0.9 ? a : roll > 0.45 ? b : c).toArray(colors, i * 3);
    }
    return { positions, colors };
  }, [count, spread, color]);
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * 0.01; });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.024} vertexColors transparent opacity={0.7} depthWrite={false} />
    </points>
  );
}

/** Floating geometric fragments drawn in a single instanced call. */
export function Fragments({ count = 34, radius = 3.2 }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const r = seeded(19);
    return Array.from({ length: count }, () => {
      const angle = r() * Math.PI * 2, d = radius * (0.78 + r() * 0.55);
      const roll = r();
      return {
        p: new THREE.Vector3(Math.cos(angle) * d, (r() - 0.5) * radius * 1.25, Math.sin(angle) * d * 0.5 - 0.8),
        s: 0.022 + r() * 0.06,
        phase: r() * 6,
        color: roll > 0.88 ? theme.accent : roll > 0.45 ? "#e4e4e7" : "#52525b",
      };
    });
  }, [count, radius]);
  useLayoutEffect(() => {
    const c = new THREE.Color();
    items.forEach((it, i) => ref.current!.setColorAt(i, c.set(it.color)));
    ref.current!.instanceColor!.needsUpdate = true;
  }, [items]);
  const o = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, grow = Math.min(1, t / 1.1);
    items.forEach((it, i) => {
      o.position.copy(it.p).y += Math.sin(t * 0.45 + it.phase) * 0.1;
      o.rotation.set(t * 0.18 + it.phase, t * 0.25, it.phase);
      o.scale.setScalar(it.s * grow);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial metalness={0.78} roughness={0.22} />
    </instancedMesh>
  );
}
