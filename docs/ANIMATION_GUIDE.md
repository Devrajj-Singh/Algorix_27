# Animation guide

| What | Tool | File |
|---|---|---|
| Inertial smooth scroll | Lenis synced to `gsap.ticker` | `components/motion/SmoothScroll.tsx` |
| Pinned horizontal pipeline, bento & award reveals, timeline, convergence | GSAP ScrollTrigger | `components/sections/` |
| Floating nav active underline, mobile drawer, scroll progress | Motion | `components/layout/Header.tsx` |
| Cycling scramble hero word, typing terminal | React intervals (gated by motion preference) | `components/sections/ScrambleWord.tsx`, `RoundScenes.tsx` |
| Hero titanium core + glyph sphere & paper-band portal | Three.js / React Three Fiber | `components/three/` |
| Bento spotlight glow, 3D Team Pass tilt, magnetic pills | Single delegated pointer listener + shared `pointerState` | `components/motion/Interactions.tsx`, `lib/pointer.ts` |
| Entrances, marquee, pulse dots, grain | CSS | `styles/animations.css` |

## Discipline
- **One pointer listener:** `Interactions.tsx` updates `src/lib/pointer.ts`; `HeroScene.tsx` reads it with zero duplicate `window` listeners.
- **No layout reads inside `useFrame`:** `PortalScene.tsx` caches scroll progress via passive scroll/resize listeners.
- **Intro gating:** `HeroScene.tsx` freezes intro facet transforms once `t > 2.2s`.
- **Pre-paint preferences:** `layout.tsx` restores `data-motion` and `data-quality` before first paint.
- **Display Options (`Motion` + `Quality: Auto/High/Lite`):** Reduced motion disables Lenis, ScrollTrigger pins, WebGL, scrambles, typing, and loops. `Lite` disables WebGL2 and grain texture for maximum battery savings.
