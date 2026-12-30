import { theme } from "../../lib/theme.ts";

/**
 * Single source of truth for the approved ALGORIX'27 emblem geometry.
 * Geometry is preserved intact; materials use the Obsidian Monograph titanium ramp + Signal Lime node.
 */
export type Point = [number, number];

const P0: Point = [91, 18], P1: Point = [109, 18], M: Point = [100, 40], C: Point = [100, 76];
const OL: Point = [58, 97], OR: Point = [142, 97], FL: Point = [24, 176], FR: Point = [176, 176];
const CL: Point = [83, 117], CR: Point = [117, 117], BL: Point = [76, 138], BR: Point = [124, 138];
const FLi: Point = [58, 176], FRi: Point = [142, 176];

export const facets: { points: Point[]; fill: string; depth: number }[] = [
  { points: [P0, P1, M], fill: "#ffffff", depth: 16 },
  { points: [P0, M, C, OL], fill: "#e4e4e7", depth: 14 },
  { points: [M, P1, OR, C], fill: "#71717a", depth: 11 },
  { points: [OL, C, CL, FL], fill: "#a1a1aa", depth: 10 },
  { points: [CL, BL, FLi, FL], fill: "#3f3f46", depth: 13 },
  { points: [C, OR, FR, CR], fill: "#52525b", depth: 13 },
  { points: [CR, FR, FRi, BR], fill: "#27272a", depth: 9 },
  { points: [CL, CR, BR], fill: theme.accent, depth: 15 },
  { points: [CL, BR, BL], fill: "#d4d4d8", depth: 12 },
];

export const orbit = { cx: 100, cy: 114, rx: 98, ry: 29, tilt: -17 };

/** Angle in degrees on the un-tilted ellipse. 0–180 is the half that passes in front. */
export const orbitPoint = (deg: number): Point => {
  const t = (deg * Math.PI) / 180, r = (orbit.tilt * Math.PI) / 180;
  const x = orbit.rx * Math.cos(t), y = orbit.ry * Math.sin(t);
  return [orbit.cx + x * Math.cos(r) - y * Math.sin(r), orbit.cy + x * Math.sin(r) + y * Math.cos(r)];
};

export const NODE_ANGLE = 38;

export const pixels: { x: number; y: number; s: number; fill: string }[] = [
  { x: 134, y: 36, s: 9, fill: theme.accent },
  { x: 149, y: 22, s: 6, fill: "#a1a1aa" },
  { x: 152, y: 46, s: 11, fill: "#f5f5f7" },
  { x: 168, y: 32, s: 5, fill: "#71717a" },
  { x: 170, y: 55, s: 6, fill: "#e4e4e7" },
  { x: 164, y: 9, s: 4, fill: "#52525b" },
  { x: 182, y: 18, s: 3, fill: theme.accent },
];
