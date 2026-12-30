# Design system — Obsidian Monograph

Single source of truth: `src/styles/tokens.css` (CSS) and `src/lib/theme.ts` (JS/SVG/WebGL/brand scripts).

## Palette
- **Obsidian Canvas:** `#050506` · **Surface:** `#0B0B0D` · **Elevated:** `#121215`
- **Two-Tone Ink:** Primary `#F5F5F7` · Steel Secondary `#8A8A93` · Mono Meta `#94949D`
- **Surgical Single Accent:** Signal Lime `#C8FF3D` (`<4%` viewport area; orbital node, active rail, live dots, terminal cursor)
- **Light Polarity-Flip Band (`#portal`):** Warm Paper `#F6F5F1` · Ink `#0B0B0D` · Steel `#5E5E66`
- **Semantic Micro-Dots:** Live `#34D399` · Tentative `#FBBF24`

## Typography (Self-Hosted via `@fontsource`)
- **Display & UI:** `Instrument Sans Variable` (tight `-0.035em` to `-0.045em`, crisp `400–500` weight, two-tone white + steel splits, hollow `-webkit-text-stroke` accents)
- **Editorial Contrast:** `Instrument Serif` italic (`400`, used sparingly on hero/finale focal words)
- **Telemetry & Mono:** `JetBrains Mono Variable` (`tabular-nums`, hairline-prefixed eyebrows, live IST clock, indices, countdowns, terminal specs)

## Shapes & Surfaces
- Sharp `0px` architectural bento frames separated by `1px` hairlines (`rgba(255,255,255,0.09)`)
- Full-pill buttons (`rounded-full`, monochrome `#F5F5F7` / `#050506` on dark; `#0B0B0D` / `#F6F5F1` on paper)
- Floating frosted-glass pill navbar morphing cleanly on scroll with active bottom underline
- Pre-rasterized 64×64 inline PNG grain overlay (replaces expensive live SVG `feTurbulence`)

## Emblem
Geometry in `src/components/branding/geometry.ts` preserves the approved faceted `A` + orbital ellipse, re-materialed into brushed obsidian, anodized titanium, crisp white highlights, and a `#C8FF3D` orbital node. Run `npm run brand` after any emblem or schedule change.
