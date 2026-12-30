# Organiser guide

Edit only files in `src/config/`. After any change: **check, then publish**.

    npm run check     # lint, typecheck, unit tests, static build
    npm run preview   # http://127.0.0.1:4173

The site is static, so **no change appears online until you rebuild and redeploy `out/`**.

## Core Config Files
- **`src/config/event.ts`** — name, venue, contacts (`email`, `phone`, `instagram`), `classroomUrl`, `brochureUrl` (official rulebook PDF link), `recognition` (extra confirmed non-cash perks/certificates), `registration.googleFormUrl`, `prizes`, `notices`, `rounds`.
- **`src/config/schedule.ts`** — all IST dates/times (`"YYYY-MM-DD"`, `"HH:MM"`). Countdown, `.ics` export, Google Calendar links, hero date badge, and OG social image all update automatically from this single file.
- **`src/config/challenges.ts`** — problem statements (stays server-side only; nothing reaches the browser until `released: true`).
- **`src/config/announcements.ts`** — updates list + automatic RSS feed at `/feed.xml`.
- **`src/config/results.ts`** — winners (only shown when `published: true`).
- **`src/config/faq.ts`** — confirmed Q&A entries (also searchable from `⌘K`!).

## Optional Platform Configs (Hidden Until Populated)
- **`src/config/tracks.ts`** — hackathon tracks/domains shown on `/about`.
- **`src/config/rubric.ts`** — judging criteria & percentage weights shown on `/about`.
- **`src/config/people.ts`** — faculty coordinators, student leads, mentors, judges.
- **`src/config/sponsors.ts`** — confirmed sponsors/partners.
- **`src/config/logistics.ts`** — address, map link, reporting time, participant checklist.

## Brand Assets
Run `npm run brand` after changing dates or emblem materials to redraw `src/app/icon.svg` and `public/og.png`. Chrome is auto-detected on Windows, Linux, and macOS (override with `CHROME_PATH`).
