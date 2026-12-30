"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { pointerState } from "@/lib/pointer";
import { theme } from "@/lib/theme";
import { SceneCanvas, type SceneProps } from "./shared";

const vertex = `
  uniform float uTime;
  uniform vec2 uPointer;
  attribute float aSeed;
  varying float vCrest;
  void main() {
    vec3 pos = position;
    float d = length(pos.xz - uPointer * vec2(4.2, 2.2));
    float wave = sin(pos.x * 0.72 + uTime * 0.85) * cos(pos.z * 0.65 - uTime * 0.6) * 0.24;
    float ripple = exp(-d * 0.55) * sin(d * 3.2 - uTime * 2.4) * 0.38;
    pos.y += wave + ripple;
    vCrest = smoothstep(0.18, 0.52, pos.y) * aSeed;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp((16.0 / -mv.z) + vCrest * 3.0, 1.4, 5.2);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragment = `
  uniform vec3 uBase;
  uniform vec3 uAccent;
  varying float vCrest;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    vec3 col = mix(uBase, uAccent, smoothstep(0.45, 0.9, vCrest));
    float alpha = (1.0 - smoothstep(0.25, 0.5, r)) * (0.28 + vCrest * 0.65);
    gl_FragColor = vec4(col, alpha);
  }
`;

/** Single-draw-call GPU topographic dot-matrix wave shader behind the Convergence section. */
function WavePoints({ high }: { high: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { positions, seeds } = useMemo(() => {
    const cols = high ? 58 : 40;
    const rows = high ? 28 : 20;
    const pos = new Float32Array(cols * rows * 3);
    const sd = new Float32Array(cols * rows);
    let idx = 0;
    for (let z = 0; z < rows; z++) {
      for (let x = 0; x < cols; x++) {
        pos[idx * 3] = (x / (cols - 1) - 0.5) * 14;
        pos[idx * 3 + 1] = 0;
        pos[idx * 3 + 2] = (z / (rows - 1) - 0.5) * 6;
        sd[idx] = ((x * 37 + z * 17) % 100) / 100;
        idx++;
      }
    }
    return { positions: pos, seeds: sd };
  }, [high]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uBase: { value: new THREE.Color("#a1a1aa") },
      uAccent: { value: new THREE.Color(theme.accent) },
    }),
    [],
  );

  const targetPtr = useMemo(() => new THREE.Vector2(0, 0), []);
  useFrame(({ clock }) => {
    if (!mat.current) return;
    targetPtr.set(pointerState.x, pointerState.y);
    mat.current.uniforms.uTime.value = clock.elapsedTime;
    mat.current.uniforms.uPointer.value.lerp(targetPtr, 0.08);
  });

  return (
    <points rotation={[-0.38, 0, 0]} position={[0, -0.45, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent depthWrite={false} />
    </points>
  );
}

export default function DotMatrixWave(props: SceneProps) {
  return <SceneCanvas {...props} z={6.2}><WavePoints high={props.quality === "high"} /></SceneCanvas>;
}
