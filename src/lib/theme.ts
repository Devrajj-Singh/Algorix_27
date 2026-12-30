/**
 * ALGORIX'27 — Obsidian Monograph color system (single source of truth).
 * Imported by SVG components, Three.js scenes, Team Pass canvas, and brand-assets.mts.
 */
export const theme = {
  // Obsidian dark foundation (94%+ of viewport)
  canvas: "#050506",
  surface: "#0b0b0d",
  elevated: "#121215",
  rule: "rgba(255, 255, 255, 0.09)",
  ruleStrong: "rgba(255, 255, 255, 0.22)",

  // Two-tone typography inks (WCAG AA+ on #050506)
  ink: "#f5f5f7",
  steel: "#8a8a93",
  muted: "#94949d",

  // Surgical single accent (<4% viewport area; 16.8:1 on #050506)
  accent: "#c8ff3d",
  accentDim: "rgba(200, 255, 61, 0.10)",

  // Warm paper light polarity-flip band (#portal)
  paper: "#f6f5f1",
  paperSurface: "#ffffff",
  paperInk: "#0b0b0d",
  paperSteel: "#5e5e66",

  // Semantic micro-dots only
  live: "#34d399",
  warn: "#fbbf24",

  // Anodized titanium / obsidian emblem ramp
  metalLight: "#f5f5f7",
  metalMid: "#a6a6af",
  metalDark: "#3f3f46",
  metalDeep: "#18181c",
} as const;
