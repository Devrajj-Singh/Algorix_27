"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { pointerState } from "@/lib/pointer";
import { theme } from "@/lib/theme";
import { facets, orbit, orbitPoint, pixels, NODE_ANGLE, type Point } from "../branding/geometry";
import { SceneCanvas, type SceneProps } from "./shared";
import { Dust, Fragments } from "./Particles";

const S = 0.021;
const to3 = ([x, y]: Point, z = 0) => new THREE.Vector3((x - 100) * S, (105 - y) * S, z);
const ease = (x: number) => 1 - Math.pow(1 - THREE.MathUtils.clamp(x, 0, 1), 3);

/** Procedural studio reflection environment (0 KB network asset) for crisp brushed-titanium bevels. */
function StudioEnv() {
  const gl = useThree((s) => s.gl);
  const envTarget = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04);
    room.dispose();
    pmrem.dispose();
    return env;
  }, [gl]);
  useEffect(() => () => envTarget.dispose(), [envTarget]);
  return <primitive object={envTarget.texture} attach="environment" />;
}

function useFacetGeometries() {
  const geos = useMemo(() => facets.map((f) => {
    const shape = new THREE.Shape(f.points.map((p) => { const v = to3(p); return new THREE.Vector2(v.x, v.y); }));
    return new THREE.ExtrudeGeometry(shape, {
      depth: f.depth * S, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.032, bevelSegments: 2,
    });
  }), []);
  useEffect(() => () => geos.forEach((g) => g.dispose()), [geos]);
  return geos;
}

function useOrbitGeometry() {
  const geo = useMemo(() => {
    const pts = Array.from({ length: 121 }, (_, i) => {
      const deg = (i / 120) * 360;
      return to3(orbitPoint(deg), Math.sin((deg * Math.PI) / 180) * 0.9 + 0.15);
    });
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 240, 0.024, 8, true);
    const pos = g.attributes.position, colors = new Float32Array(pos.count * 3), c = new THREE.Color();
    const a = new THREE.Color(theme.accent), b = new THREE.Color("#f5f5f7"), d = new THREE.Color("#71717a");
    for (let i = 0; i < pos.count; i++) {
      const u = THREE.MathUtils.clamp((pos.getX(i) / (orbit.rx * S) + 1) / 2, 0, 1);
      (u < 0.45 ? c.copy(a).lerp(b, u / 0.45) : c.copy(b).lerp(d, (u - 0.45) / 0.55)).toArray(colors, i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  return geo;
}

function GlyphSphere({ high }: { high: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const { positions, colors } = useMemo(() => {
    const pts: number[] = [];
    const cols: number[] = [];
    const white = new THREE.Color("#f5f5f7");
    const dim = new THREE.Color("#52525b");
    const lime = new THREE.Color(theme.accent);
    const rings = high ? 24 : 16;
    const density = high ? 56 : 40;
    for (let r = 1; r < rings; r++) {
      const phi = (r / rings) * Math.PI;
      const count = Math.max(10, Math.round(Math.sin(phi) * density));
      for (let i = 0; i < count; i++) {
        const theta = (i / count) * Math.PI * 2;
        const rad = 2.85;
        pts.push(
          rad * Math.sin(phi) * Math.cos(theta),
          rad * Math.cos(phi),
          rad * Math.sin(phi) * Math.sin(theta),
        );
        const c = (r === Math.round(rings / 2) && i % 8 === 0) ? lime : (i % 3 === 0 ? white : dim);
        cols.push(c.r, c.g, c.b);
      }
    }
    return { positions: new Float32Array(pts), colors: new Float32Array(cols) };
  }, [high]);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.elapsedTime * 0.08;
    ref.current.rotation.x = 0.22 + Math.sin(clock.elapsedTime * 0.2) * 0.06;
  });
  return (
    <points ref={ref} position={[0, 0, -1.2]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={high ? 0.038 : 0.034} vertexColors transparent opacity={high ? 0.78 : 0.58} depthWrite={false} />
    </points>
  );
}

function Core({ high }: { high: boolean }) {
  const geos = useFacetGeometries();
  const ring = useOrbitGeometry();
  const all = useRef<THREE.Group>(null);
  const letter = useRef<THREE.Group>(null);
  const node = useRef<THREE.Group>(null);
  const bits = useRef<THREE.Group>(null);
  const keyLight = useRef<THREE.PointLight>(null);
  const introDone = useRef(false);

  useFrame(({ clock, viewport }, dt) => {
    const t = clock.elapsedTime;
    const p = pointerState;
    const scroll = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    const damp = THREE.MathUtils.damp;

    const g = all.current!;
    g.scale.setScalar(Math.min(1.02, viewport.width / 5.1) * (1 - scroll * 0.12));
    g.rotation.y = damp(g.rotation.y, p.x * 0.28 + scroll * 0.88 + Math.sin(t * 0.35) * 0.06, 3.2, dt);
    g.rotation.x = damp(g.rotation.x, p.y * 0.14 - scroll * 0.22, 3.2, dt);

    if (!introDone.current) {
      letter.current!.children.forEach((c, i) => {
        const k = 1 - ease((t - 0.12 - i * 0.06) / 0.9);
        const a = i * 2.4;
        c.position.set(Math.cos(a) * k * 1.9, Math.sin(a) * k * 1.3, k * (i % 2 ? 1.8 : -1.8));
        c.rotation.z = k * (i % 2 ? 0.7 : -0.7);
        c.scale.setScalar(1 - k * 0.55);
      });
      ring.setDrawRange(0, Math.floor((ring.index!.count * ease(t / 1.4)) / 3) * 3);
      if (t > 2.2) {
        ring.setDrawRange(0, ring.index!.count);
        introDone.current = true;
      }
    } else {
      // Smooth scroll-linked disassembly as the user scrolls out of the hero section
      const spread = scroll * 0.62;
      letter.current!.children.forEach((c, i) => {
        const a = i * 2.4;
        c.position.set(Math.cos(a) * spread, Math.sin(a) * spread * 0.75, (i % 2 ? 1 : -1) * spread * 0.9);
        c.rotation.z = (i % 2 ? 0.18 : -0.18) * spread;
        c.scale.setScalar(1);
      });
    }

    node.current!.scale.setScalar(ease((t - 1.0) / 0.5) * (1 + Math.sin(t * 2.1) * 0.06));
    bits.current!.children.forEach((c, i) => {
      c.position.z = Math.sin(t * 0.85 + i) * 0.12 + scroll * (i % 2 ? 0.35 : -0.35);
      c.rotation.y = t * 0.35 + i;
    });
    keyLight.current!.position.set(p.x * 3.5 - 1.5, -p.y * 2.5 + 1.5, 3);
  });

  const [nx, ny] = orbitPoint(NODE_ANGLE);
  const nodeZ = Math.sin((NODE_ANGLE * Math.PI) / 180) * 0.9 + 0.15;
  return (
    <>
      <StudioEnv />
      <ambientLight intensity={0.75} />
      <directionalLight position={[-3, 4, 5]} intensity={1.9} color="#ffffff" />
      <directionalLight position={[4, 1, 3]} intensity={0.85} color="#e4e4e7" />
      <pointLight ref={keyLight} color={theme.accent} intensity={11} distance={10} />
      <group ref={all}>
        <group ref={letter}>
          {facets.map((f, i) => (
            <group key={i}>
              <mesh geometry={geos[i]}>
                <meshStandardMaterial
                  color={f.fill}
                  metalness={f.fill === theme.accent ? 0.28 : 0.72}
                  roughness={f.fill === theme.accent ? 0.22 : 0.24}
                  envMapIntensity={f.fill === theme.accent ? 0.9 : 1.25}
                  emissive={f.fill === theme.accent ? theme.accent : f.fill}
                  emissiveIntensity={f.fill === theme.accent ? 0.28 : 0.08}
                  flatShading
                />
              </mesh>
            </group>
          ))}
        </group>
        <mesh geometry={ring}><meshBasicMaterial vertexColors toneMapped={false} /></mesh>
        <group ref={node} position={to3([nx, ny], nodeZ)}>
          <mesh><sphereGeometry args={[0.1, 24, 24]} /><meshBasicMaterial color={theme.accent} toneMapped={false} /></mesh>
          {[0.18, 0.28].map((r) => (
            <mesh key={r}><sphereGeometry args={[r, 20, 20]} />
              <meshBasicMaterial color={theme.accent} transparent opacity={0.14} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
          ))}
        </group>
        <group ref={bits}>
          {pixels.map((px, i) => (
            <mesh key={i} position={to3([px.x + px.s / 2, px.y + px.s / 2])}>
              <boxGeometry args={[px.s * S, px.s * S, px.s * S]} />
              <meshStandardMaterial
                color={px.fill}
                metalness={0.62}
                roughness={0.22}
                envMapIntensity={1.1}
                emissive={px.fill === theme.accent ? theme.accent : "#000000"}
                emissiveIntensity={px.fill === theme.accent ? 0.35 : 0}
              />
            </mesh>
          ))}
        </group>
      </group>
      <GlyphSphere high={high} />
      <Fragments count={high ? 42 : 24} radius={3.1} />
      <Dust count={high ? 380 : 200} />
    </>
  );
}

export default function HeroScene(props: SceneProps) {
  return <SceneCanvas {...props} z={8.2}><Core high={props.quality === "high"} /></SceneCanvas>;
}
