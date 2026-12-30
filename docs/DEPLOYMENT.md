# Deployment

A static export: any static host works (college web server, Netlify, Cloudflare Pages, GitHub Pages, Vercel).
No server, database or secrets.

    npm ci
    NEXT_PUBLIC_SITE_URL=https://your-domain npm run build      # output: out/

- **Set `NEXT_PUBLIC_SITE_URL`** (or put it in `.env.production.local`). Without it there are no canonical
  links, no social preview image tag and the sitemap is empty.
- Sub-folder hosting: also set `NEXT_PUBLIC_BASE_PATH=/algorix27`. Preview with the same variable.
  On GitHub Pages add an empty file `out/.nojekyll`.
- Build settings for hosted services: command `npm run build`, publish directory `out`.
- Domain: add it in the host's dashboard and create the DNS record the host asks for, then rebuild with that URL.
- Missing pages: configure the host to serve `404.html`.

## Security headers
`public/_headers` is read by Netlify and Cloudflare Pages only. On other hosts copy the same headers
into the server settings. The policy assumes the site is at a domain root and adds no third parties.
It has not been tested on a live host: after deploying, open the browser console and check for blocked items.

## External services
Only the Google Form (and Google Classroom, if linked), reached by an ordinary link.
Fonts are bundled. No analytics or third-party scripts.

## Checklist
- [ ] Google Form link set, QR scanned with a phone
- [ ] Venue, contacts, eligibility filled in
- [ ] Times confirmed where known
- [ ] `npm run check` passes
- [ ] Built with the real `NEXT_PUBLIC_SITE_URL`
- [ ] All pages opened on a real phone and a laptop
- [ ] Social preview checked by pasting the link into a chat
