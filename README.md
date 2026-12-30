# ALGORIX'27 Website

Official hackathon portal for **ALGORIX'27** (TCS Club, CHRIST (Deemed to be University), Delhi NCR Campus).  
Built with Next.js 16 (`output: "export"`), React 19, TypeScript, Tailwind CSS v4, GSAP, Motion, Three.js, and Supabase.

## Local Development

```bash
npm install
npm run dev        # http://localhost:3000
npm run check      # eslint, typecheck, vitest unit tests, production build (out/)
npm run test:e2e   # cross-viewport responsiveness + WCAG 2.2 AA + WebGL2 Playwright suite
npm run preview    # serve static out/ locally
npm run brand      # redraw favicon and OpenGraph social image
```

## Routes
`/` · `/about` · `/challenges` · `/schedule` · `/announcements` · `/results` · `/register` · `/faq` · `/admin`

## Guides
- [`docs/SUPABASE_SETUP.md`](docs/SUPABASE_SETUP.md) — Free-plan Supabase schema, Auth, and `/admin` access
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — Cloudflare Pages / Workers production deployment
- [`docs/ORGANISER_GUIDE.md`](docs/ORGANISER_GUIDE.md) — Updating schedule, challenges, announcements, and results
- [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) · [`docs/ANIMATION_GUIDE.md`](docs/ANIMATION_GUIDE.md)
