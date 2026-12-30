/** Regenerates src/app/icon.svg and public/og.png from the emblem geometry and Obsidian Monograph theme. */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";
import { facets, orbit, orbitPoint, pixels, NODE_ANGLE } from "../src/components/branding/geometry.ts";
import { schedule } from "../src/config/schedule.ts";
import { event } from "../src/config/event.ts";
import { theme } from "../src/lib/theme.ts";

function findChrome(): string {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ];
  return candidates.find((p) => existsSync(p)) ?? "/usr/bin/google-chrome";
}

function spanLabel(): string {
  const first = schedule[0].date;
  const last = schedule.at(-1)!.endDate ?? schedule.at(-1)!.date;
  const fmt = (d: string, opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", ...opts }).format(new Date(`${d}T12:00:00+05:30`));
  if (first.slice(0, 7) === last.slice(0, 7)) return `${fmt(first, { day: "numeric" })}–${fmt(last, { day: "numeric", month: "long", year: "numeric" })}`;
  return `${fmt(first, { day: "numeric", month: "long" })} – ${fmt(last, { day: "numeric", month: "long", year: "numeric" })}`;
}

const { cx, cy, rx, ry, tilt } = orbit;
const [nx, ny] = orbitPoint(NODE_ANGLE);
const emblem = (s: boolean) => `
<defs><linearGradient id="o" gradientUnits="userSpaceOnUse" x1="0" x2="200" y1="0" y2="0">
<stop offset="0" stop-color="${theme.accent}"/><stop offset=".65" stop-color="${theme.ink}"/><stop offset="1" stop-color="#a1a1aa"/></linearGradient></defs>
<g transform="rotate(${tilt} ${cx} ${cy})" fill="none"><path d="M${cx - rx} ${cy}A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}" stroke="url(#o)" stroke-width="${s ? 5 : 2}" opacity=".45"/></g>
${facets.map((f) => `<polygon points="${f.points.map((p) => p.join(",")).join(" ")}" fill="${f.fill}" stroke="${theme.canvas}" stroke-width=".9"/>`).join("")}
<g transform="rotate(${tilt} ${cx} ${cy})" fill="none"><path d="M${cx + rx} ${cy}A${rx} ${ry} 0 0 1 ${cx - rx} ${cy}" stroke="${theme.canvas}" stroke-width="${s ? 11 : 6}"/>
<path d="M${cx + rx} ${cy}A${rx} ${ry} 0 0 1 ${cx - rx} ${cy}" stroke="url(#o)" stroke-width="${s ? 7 : 2.8}" stroke-linecap="round"/></g>
<circle cx="${nx}" cy="${ny}" r="${s ? 9 : 5}" fill="${theme.accent}"/>
${(s ? pixels.slice(0, 3) : pixels).map((p) => `<rect x="${p.x}" y="${p.y}" width="${p.s * (s ? 1.4 : 1)}" height="${p.s * (s ? 1.4 : 1)}" fill="${p.fill}"/>`).join("")}`;

writeFileSync("src/app/icon.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 208 208"><rect x="-4" y="-4" width="208" height="208" rx="36" fill="${theme.canvas}"/>${emblem(true)}</svg>\n`);

const font = (p: string) => readFileSync(`node_modules/${p}`).toString("base64");
const html = `<style>
@font-face{font-family:IS;src:url(data:font/woff2;base64,${font("@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2")})}
@font-face{font-family:IF;font-style:italic;src:url(data:font/woff2;base64,${font("@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2")})}
@font-face{font-family:JM;src:url(data:font/woff2;base64,${font("@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2")})}
*{box-sizing:border-box}
body{margin:0;width:1200px;height:630px;color:${theme.ink};display:flex;align-items:center;gap:64px;padding:0 76px;font-family:IS,sans-serif;
background:
  linear-gradient(rgba(255,255,255,0.035) 1px,transparent 1px) 0 0/56px 56px,
  linear-gradient(90deg,rgba(255,255,255,0.035) 1px,transparent 1px) 0 0/56px 56px,
  radial-gradient(620px 440px at 84% 24%,rgba(200,255,61,0.12),transparent 70%),
  radial-gradient(500px 400px at 14% 72%,rgba(255,255,255,0.05),transparent 70%),
  ${theme.canvas}}
.wrap{border:1px solid rgba(255,255,255,0.12);position:fixed;inset:24px;pointer-events:none}
h1{font:500 76px IS;letter-spacing:-0.04em;margin:0;line-height:1}
h1 span{font-family:JM;font-size:44px;color:${theme.accent};vertical-align:14px;margin-left:8px}
p.tag{font:400 32px IF;font-style:italic;color:${theme.ink};margin:18px 0 38px;letter-spacing:-0.01em}
.meta{font:500 17px JM;color:${theme.steel};line-height:1.75;letter-spacing:0.04em;text-transform:uppercase}
.eyebrow{display:flex;align-items:center;gap:12px;font:500 15px JM;letter-spacing:0.14em;color:${theme.muted};text-transform:uppercase;margin-bottom:22px}
.dot{width:8px;height:8px;border-radius:99px;background:${theme.accent}}
</style>
<div class="wrap"></div>
<svg width="340" height="340" viewBox="-4 -4 208 208">${emblem(false)}</svg>
<div>
  <div class="eyebrow"><span class="dot"></span>${event.organiserShort} · ${event.campus}</div>
  <h1>ALGORIX<span>&apos;27</span></h1>
  <p class="tag">Beyond the algorithm.</p>
  <div class="meta">${spanLabel()} · In person<br>${event.institution}</div>
</div>`;

const browser = await chromium.launch({ executablePath: findChrome() });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/og.png" });
await browser.close();
console.log("icon.svg and og.png written");
