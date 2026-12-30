# Supabase Setup Guide (Free Plan Safe)

ALGORIX'27 uses **Supabase Free Plan** strictly for registration state, team leader accounts, atomic 1-leader / 3-member registration, forgotten-pass recovery, and the `/admin` portal. Static marketing pages, animations, fonts, and **all Team Pass PNG generation** run 100% client-side with **zero Supabase Storage or egress**.

## Free Plan Limits (Verified)
- **50,000 MAU**, **500 MB database** (1,000 teams ≈ 1 MB), **5 GB egress/month**, **unlimited API requests**.
- **Built-in SMTP cap (~2 emails/hour):** Do **not** rely on magic links or email confirmation without custom SMTP. Turn **Confirm email OFF** (Step 3 below) so students register and recover passes immediately with zero email bottlenecks.
- **Auto-pause after 7 days of inactivity:** Keep your project warm the week before registration opens (or add a lightweight weekly ping).

## Step 1 — Create Project & Run Schema
1. Create a free project at https://supabase.com/dashboard.
2. Open **SQL Editor → New Query**, paste the full contents of [`supabase/schema.sql`](../supabase/schema.sql), and click **Run**.

> **Upgrading an existing live database?** Run [`supabase/migration_christ_email.sql`](../supabase/migration_christ_email.sql) and [`supabase/migration_rpc_reads.sql`](../supabase/migration_rpc_reads.sql) in **SQL Editor → New Query** so Postgres enforces `*.christuniversity.in` emails and loads registered teams reliably via RPC without touching existing rows.

## Step 2 — Configure Auth (Crucial for Campus Traffic Spikes!)
1. Go to **Authentication → Providers → Email**.
2. Turn **OFF** `Confirm email` so team leaders sign up and get an instant session without hitting the 2/hour built-in email limit.
3. *(Optional for password-reset emails)* Connect **Resend Free SMTP** (`3,000 emails/month`, `smtp.resend.com`, port `465`, user `resend`, password = Resend API key) under **Project Settings → Auth → SMTP Settings**.
4. *(Recommended anti-bot)* Enable **Cloudflare Turnstile** in Supabase Auth CAPTCHA settings if spam signups appear.

## Step 3 — Add Environment Variables
Copy `.env.example` to `.env.local` (and add the same variables in Netlify / Cloudflare Pages / Vercel build settings):
```env
NEXT_PUBLIC_SITE_URL=https://your-real-domain.com
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
```
> **Never** expose `service_role` in `NEXT_PUBLIC_*` variables or frontend code.

## Step 4 — Grant Yourself Admin Access
1. Register your organiser account once on `/register/` or in **Authentication → Users → Add User**.
2. Open `/admin/` and sign in — it prints your exact SQL command with your UID, e.g.:
   ```sql
   insert into public.admin_users (user_id, note) values ('YOUR-AUTH-USER-UUID', 'Lead Organiser');
   ```
3. Reload `/admin/` to access **Start/Stop registration**, **Max Teams cap**, **Banner notice**, **live registered teams & teammate directory**, and **CSV/JSON export**.

## Step 5 — Open Registration
On `/admin/`, check **Accepting new team registrations**, optionally set a max-teams cap, and click **Save settings**. Registration opens/closes instantaneously with zero redeploy!
