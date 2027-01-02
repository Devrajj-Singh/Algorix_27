# Deployment (Cloudflare & Static Hosts)

ALGORIX'27 compiles to a pure static site (`out/`), so zero Node.js server is required in production.

## Option A — Cloudflare Pages (Recommended)
1. Go to **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Select repository **`Devrajj-Singh/Algorix_27`** (`main` branch).
3. Configure build settings:
   - **Framework preset:** `Next.js (Static HTML Export)`
   - **Build command:** `npm run build`
   - **Build output directory:** `out`
   - **Node version:** `.node-version` pins **Node 22** automatically (`>=20.9` required).
4. Add **Environment Variables** (Production & Preview):
   - `NEXT_PUBLIC_SUPABASE_URL` — your `https://<ref>.supabase.co` URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — your Supabase Publishable / Anon key *(never `service_role`)*
   - `NEXT_PUBLIC_SITE_URL` *(optional)* — your live domain (e.g. `https://algorix-27.technicalclubofsciences.workers.dev` or custom domain). On Cloudflare Pages, `next.config.ts` also falls back to `CF_PAGES_URL`.
   - `NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN` *(optional)* — token from **Cloudflare Dashboard → Analytics & Logs → Web Analytics** to enable privacy-first visitor/pageview/Core Web Vitals tracking (`public/_headers` already allows `cloudflareinsights.com`).
5. Click **Save and Deploy**.

Cloudflare Pages reads [`public/_headers`](../public/_headers) automatically (`out/_headers`) for strict CSP security headers and 1-year immutable caching on `/_next/static/*`, and serves `out/404.html` on missing routes.

## Option B — Cloudflare Workers (Static Assets / Wrangler)
[`wrangler.jsonc`](../wrangler.jsonc) is included at the repo root (`assets.directory = "./out"`). Build and deploy with:

```bash
npm run build
npx wrangler deploy
```

## Supabase URL Configuration (After Deploy)
In **Supabase Dashboard → Authentication → URL Configuration**:
- Set **Site URL** to your live Cloudflare URL (e.g. `https://algorix-27.pages.dev` or custom domain).
- Add your production & preview URLs (`https://*.pages.dev/**`) to **Redirect URLs**.

## Next.js 16 Static RSC Prefetch Note
Next.js 16 static export places segment payloads in `__next.<seg>/__PAGE__.txt` while client prefetch may request dotted paths (`__next.<seg>.__PAGE__.txt`). Local preview (`scripts/serve.mjs`) maps these cleanly; Cloudflare Pages falls back to direct HTML navigation transparently.

## Pre-Launch Checklist
- [ ] [`supabase/schema.sql`](../supabase/schema.sql) (or incremental migrations in `supabase/`) executed and **Confirm email** turned OFF (or custom SMTP configured)
- [ ] Organiser UID inserted into `public.admin_users`
- [ ] Registration opened via `/admin/` (or kept stopped until launch hour)
- [ ] `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (and `NEXT_PUBLIC_SITE_URL` for custom domain) set in Cloudflare build environment
- [ ] Test one real registration → download all 3 official passes → confirm team & members appear on `/admin/` → delete test team
- [ ] Scan `/register/` QR with a real phone and confirm it opens your live Cloudflare URL
- [ ] `npm run check` and `npm run test:e2e` pass cleanly
