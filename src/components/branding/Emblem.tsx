import { theme } from "@/lib/theme";
import { facets, orbit, orbitPoint, pixels, NODE_ANGLE } from "./geometry";

const pts = (p: number[][]) => p.map((q) => q.join(",")).join(" ");
const { cx, cy, rx, ry, tilt } = orbit;
const back = `M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`;
const front = `M ${cx + rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx - rx} ${cy}`;

/**
 * The ALGORIX emblem: faceted titanium A, orbital ellipse, signal node, pixel fragments.
 * `idPrefix` keeps gradient ids unique when several emblems share a page.
 * `onPaper` adjusts stroke separation when rendered on the light polarity-flip band.
 */
export function Emblem({
  idPrefix, className, title, animate = false, simple = false, onPaper = false,
}: { idPrefix: string; className?: string; title?: string; animate?: boolean; simple?: boolean; onPaper?: boolean }) {
  const g = `${idPrefix}-orbit`;
  const [nx, ny] = orbitPoint(NODE_ANGLE);
  const bg = onPaper ? theme.paper : theme.canvas;
  const orbitEnd = onPaper ? "#52525b" : "#a1a1aa";
  const orbitStart = onPaper ? "#0b0b0d" : theme.accent;
  return (
    <svg
      viewBox="0 0 200 200" className={`emblem ${animate ? "emblem-animate" : ""} ${className ?? ""}`}
      role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}
    >
      <defs>
        <linearGradient id={g} gradientUnits="userSpaceOnUse" x1="0" x2="200" y1="0" y2="0">
          <stop offset="0" stopColor={orbitStart} />
          <stop offset="0.65" stopColor={onPaper ? "#27272a" : "#f5f5f7"} />
          <stop offset="1" stopColor={orbitEnd} />
        </linearGradient>
      </defs>
      <g transform={`rotate(${tilt} ${cx} ${cy})`} fill="none" stroke={`url(#${g})`}>
        <path className="orbit-line" d={back} strokeWidth={simple ? 5 : 2} opacity="0.45" pathLength={1} />
      </g>
      <g strokeLinejoin="round">
        {facets.map((f, i) => (
          <polygon
            key={i} className="facet" style={{ ["--i" as string]: i }}
            points={pts(f.points)} fill={onPaper && f.fill === "#ffffff" ? "#e4e4e7" : f.fill}
            stroke={bg} strokeWidth={simple ? 0.6 : 0.9}
          />
        ))}
      </g>
      <g transform={`rotate(${tilt} ${cx} ${cy})`} fill="none">
        <path d={front} stroke={bg} strokeWidth={simple ? 11 : 6} className="orbit-under" />
        <path className="orbit-line" d={front} stroke={`url(#${g})`} strokeWidth={simple ? 6 : 2.6} strokeLinecap="round" pathLength={1} />
      </g>
      <g className="node">
        <circle cx={nx} cy={ny} r={simple ? 14 : 11} fill={theme.accent} opacity={onPaper ? "0.35" : "0.18"} />
        <circle cx={nx} cy={ny} r={simple ? 8 : 5} fill={onPaper ? "#0b0b0d" : theme.accent} />
        <circle cx={nx} cy={ny} r={simple ? 3 : 2} fill={onPaper ? theme.accent : "#050506"} />
      </g>
      <g className="pixels">
        {(simple ? pixels.slice(0, 3) : pixels).map((p, i) => (
          <rect key={i} style={{ ["--i" as string]: i }} x={p.x} y={p.y}
            width={simple ? p.s * 1.35 : p.s} height={simple ? p.s * 1.35 : p.s}
            fill={onPaper && p.fill === "#f5f5f7" ? "#0b0b0d" : p.fill} />
        ))}
      </g>
    </svg>
  );
}
