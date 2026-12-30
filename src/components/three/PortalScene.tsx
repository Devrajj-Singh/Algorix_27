"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { SceneCanvas, type SceneProps } from "./shared";

function PortalEnv() {
  const gl = useThree((s) => s.gl);
  const envTarget = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.05);
    room.dispose();
    pmrem.dispose();
    return env;
  }, [gl]);
  useEffect(() => () => envTarget.dispose(), [envTarget]);
  return <primitive object={envTarget.texture} attach="environment" />;
}

const vertex = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const fragment = `
uniform float uTime; uniform float uOpen; varying vec2 vUv;
void main(){
  vec2 p = vUv - 0.5; float r = length(p) * 2.0; float a = atan(p.y, p.x);
  float ring = sin(r * 28.0 - uTime * 1.4) * 0.5 + 0.5;
  float arc = sin(a * 5.0 + r * 8.0 - uTime * 0.9) * 0.5 + 0.5;
  vec3 col = mix(vec3(0.05, 0.05, 0.06), vec3(0.28, 0.28, 0.32), arc * 0.7);
  float alpha = (1.0 - smoothstep(0.35, 1.0, r)) * (0.1 + ring * 0.12) * uOpen;
  gl_FragColor = vec4(col, alpha);
}`;

const rings = [
  { r: 1.5, segments: 3, tube: 0.04, speed: 0.2, color: "#0b0b0d", z: 0 },
  { r: 1.92, segments: 8, tube: 0.08, speed: -0.08, color: "#52525b", z: -0.2 },
  { r: 2.38, segments: 5, tube: 0.03, speed: 0.12, color: "#18181b", z: -0.45 },
  { r: 2.8, segments: 12, tube: 0.05, speed: -0.04, color: "#a1a1aa", z: -0.75 },
];

/** Monochrome obsidian portal on the warm-paper polarity-flip band (zero layout reads in useFrame!). */
function Portal({ high }: { high: boolean }) {
  const root = useRef<THREE.Group>(null);
  const spin = useRef<(THREE.Group | null)[]>([]);
  const material = useRef<THREE.ShaderMaterial>(null);
  const element = useThree((s) => s.gl.domElement);
  const openRef = useRef(0.3);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uOpen: { value: 0.3 } }), []);

  useEffect(() => {
    const update = () => {
      const rect = element.getBoundingClientRect();
      openRef.current = THREE.MathUtils.clamp((window.innerHeight - rect.top) / (window.innerHeight * 0.9), 0, 1);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [element]);

  useFrame(({ clock, viewport }) => {
    const open = openRef.current;
    const t = clock.elapsedTime;
    root.current!.scale.setScalar(Math.min(1, viewport.width / 6.2));
    root.current!.rotation.x = (1 - open) * -0.75;
    root.current!.rotation.y = Math.sin(t * 0.2) * 0.1;
    spin.current.forEach((g, i) => {
      if (!g) return;
      g.rotation.z = t * rings[i].speed + (1 - open) * (i % 2 ? 1.8 : -1.8);
      g.scale.setScalar(0.55 + open * 0.45);
    });
    material.current!.uniforms.uTime.value = t;
    material.current!.uniforms.uOpen.value = open;
  });

  return (
    <>
      <PortalEnv />
      <ambientLight intensity={0.95} />
      <directionalLight position={[-3, 4, 4]} intensity={1.35} />
      <group ref={root}>
        {rings.map((ring, i) => (
          <group key={ring.r} ref={(g) => { spin.current[i] = g; }} position-z={ring.z}>
            {Array.from({ length: ring.segments }, (_, s) => (
              <mesh key={s} rotation-z={(s / ring.segments) * Math.PI * 2}>
                <torusGeometry args={[ring.r, ring.tube, high ? 6 : 4, high ? 64 : 44, ((Math.PI * 2) / ring.segments) * 0.8]} />
                <meshStandardMaterial color={ring.color} metalness={0.55} roughness={0.35} flatShading />
              </mesh>
            ))}
          </group>
        ))}
        <mesh position-z={-0.1}>
          <circleGeometry args={[1.5, high ? 96 : 64]} />
          <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent depthWrite={false} />
        </mesh>
      </group>
    </>
  );
}

export default function PortalScene(props: SceneProps) {
  return <SceneCanvas {...props} z={9.2}><Portal high={props.quality === "high"} /></SceneCanvas>;
}
