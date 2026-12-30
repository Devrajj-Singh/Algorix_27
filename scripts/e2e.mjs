/** Browser checks against the production export. Run `npm run build` first. */
import { existsSync } from "node:fs";
import { chromium } from "playwright-core";
import AxeBuilder from "@axe-core/playwright";
import { serve } from "./serve.mjs";

function findChrome() {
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

const PORT = 4199, base = `http://127.0.0.1:${PORT}`;
const routes = ["/", "/about/", "/challenges/", "/schedule/", "/announcements/", "/results/", "/register/", "/faq/"];
const widths = [1920, 1440, 1280, 1024, 768, 430, 390, 360];
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };

const server = await serve(PORT);
const browser = await chromium.launch({
  executablePath: findChrome(),
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});

async function open(options, path, errors) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`${path}: ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`${path}: ${e.message}`));
  const res = await page.goto(base + path, { waitUntil: "networkidle" });
  return { context, page, res };
}

const scrollThrough = (page) => page.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) {
    scrollTo({ top: y, behavior: "instant" });
    await new Promise((r) => setTimeout(r, 60));
  }
});

const errors = [];
// 1. every route at every width
for (const width of widths) {
  for (const path of routes) {
    const { context, page, res } = await open({ viewport: { width, height: width < 768 ? 800 : 900 }, hasTouch: width < 1024 }, path, errors);
    check(res.status() === 200, `${path} status ${res.status()}`);
    check((await page.locator("h1").count()) === 1, `${path} @${width}: expected one h1`);
    await scrollThrough(page);
    const over = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      return [...document.querySelectorAll("h1,h2,h3,p,a,button,dt,dd,summary,.award-amount,.countdown-value")]
        .filter((el) => !el.closest(".round-track,.marquee-track,.sr-only,.skip-link,.stage-rail") && el.getClientRects().length)
        .filter((el) => { const r = el.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1 || (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).display !== "inline"); })
        .map((el) => `${el.tagName}.${el.className}: ${el.textContent.trim().slice(0, 30)}`);
    });
    check(!over.length, `${path} @${width} overflow: ${over.slice(0, 4).join(" | ")}`);
    await context.close();
  }
  console.log(`checked ${width}px`);
}

// 2. accessibility (WCAG 2.x A/AA rules), reduced motion so nothing is mid-animation
for (const width of [1440, 390]) {
  for (const path of routes) {
    const { context, page } = await open({ viewport: { width, height: 900 }, reducedMotion: "reduce" }, path, errors);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    for (const v of violations) failures.push(`axe ${path} @${width}: ${v.id} ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
    await context.close();
  }
}
console.log("accessibility done");

// 3. links, navigation, Cmd+K, Display Options, Team Pass, pinning, motion preferences
{
  const { context, page } = await open({ viewport: { width: 1440, height: 900 } }, "/", errors);
  const hrefs = new Set();
  for (const path of routes) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    for (const h of await page.locator("a[href]").evaluateAll((a) => a.map((x) => x.getAttribute("href")))) hrefs.add(h);
  }
  for (const h of hrefs) {
    check(h && h !== "#", `empty link ${h}`);
    if (h.startsWith("/")) check((await page.request.get(base + h.split("#")[0])).status() === 200, `broken link ${h}`);
    if (h.startsWith("#")) { await page.goto(base + "/"); check(h === "#main" || (await page.locator(h).count()) === 1, `missing anchor ${h}`); }
  }

  // Hero fold check on shorter laptop viewport (1280x680)
  await page.setViewportSize({ width: 1280, height: 680 });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  const ctaBox = await page.locator('#assemble a[href="/register/"]').boundingBox();
  check(Boolean(ctaBox && ctaBox.y + ctaBox.height <= 680), `hero Register CTA clipped on 1280x680: ${JSON.stringify(ctaBox)}`);

  // Pinned Rounds scene check (1 pin-spacer on desktop)
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(500);
  check((await page.locator(".pin-spacer").count()) === 1, `expected 1 pinned scene, got ${await page.locator(".pin-spacer").count()}`);

  // Cmd+K command palette check
  await page.keyboard.press("Control+k");
  check(await page.locator("dialog.cmdk-dialog").isVisible(), "Cmd+K palette did not open");
  await page.keyboard.press("Escape");
  check(!(await page.locator("dialog.cmdk-dialog").isVisible()), "Cmd+K palette did not close on Escape");

  // Display Options popover resets on navigation (fixes Sunergos leak pattern)
  await page.getByRole("button", { name: "Display options" }).click();
  check(await page.locator("#display-options-popover").isVisible(), "Display Options did not open");
  await page.locator('header nav a[href="/about/"]').click();
  await page.waitForURL("**/about/");
  check((await page.locator("#display-options-popover").count()) === 0, "Display Options leaked across navigation");
  check((await page.locator(".pin-spacer").count()) === 0, "pin spacers left after route change");

  // Team Pass live update check on /register
  await page.goto(base + "/register/", { waitUntil: "networkidle" });
  await page.getByPlaceholder("e.g. Null Pointers").fill("Quantum Trio");
  check(await page.locator(".pass-card").getByText("Quantum Trio").isVisible(), "Team Pass did not update live");

  // Motion toggle persistence
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.locator("footer button", { hasText: "Reduce motion" }).click();
  await page.waitForTimeout(400);
  check((await page.locator(".pin-spacer").count()) === 0, "motion toggle should remove pins");
  check((await page.locator(".stage-canvas").count()) === 0, "motion toggle should remove 3D");
  await page.reload({ waitUntil: "networkidle" });
  check((await page.locator("html").getAttribute("data-motion")) === "reduced", "motion preference not remembered");
  await context.close();
}

// 4. mobile menu & FAQ
{
  const { context, page } = await open({ viewport: { width: 390, height: 800 }, hasTouch: true }, "/", errors);
  await page.getByRole("button", { name: "Open menu" }).click();
  check(await page.locator("#mobile-menu").isVisible(), "mobile menu did not open");
  check(await page.locator("main").evaluate((m) => m.inert), "page behind menu should be inert");
  await page.keyboard.press("Escape"); await page.waitForTimeout(400);
  check((await page.locator("#mobile-menu").count()) === 0, "Escape did not close menu");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.locator('#mobile-menu a[href="/faq/"]').click();
  await page.waitForURL("**/faq/"); await page.waitForTimeout(400);
  check((await page.locator("#mobile-menu").count()) === 0, "menu stayed open after navigating");
  await page.locator("#faq-search").fill("prize");
  check((await page.locator("details.faq").count()) === 1, "FAQ search");
  await page.locator("#faq-search").fill("zzzz");
  check(await page.getByText("No question matches").isVisible(), "FAQ empty state");
  check((await page.locator("canvas").count()) === 0, "no WebGL on mobile");
  await context.close();
}

// 5. WebGL path + Lite -> High recovery regression test (report capable device)
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addInitScript(() => Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }));
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(`3D: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && errors.push(`3D: ${m.text()}`));
  await page.goto(base + "/", { waitUntil: "networkidle" });
  const ready = (sel) => page.waitForSelector(sel, { timeout: 60000 }).then(() => true, () => false);
  check(await ready(".hero .stage-canvas.is-ready"), "hero 3D did not start");

  // Regression: toggling Lite -> High must cleanly remount WebGL2 (never stay stuck on fallback SVG)
  await page.getByRole("button", { name: "Display options" }).click();
  await page.locator("#display-options-popover").getByRole("button", { name: "Lite" }).click();
  await page.waitForTimeout(300);
  check((await page.locator(".hero canvas").count()) === 0, "Lite mode should unmount hero WebGL canvas");
  await page.locator("#display-options-popover").getByRole("button", { name: "High" }).click();
  check(await ready(".hero .stage-canvas.is-ready"), "hero 3D did not recover after Lite -> High");
  await page.keyboard.press("Escape");

  await page.locator(".portal-stage").scrollIntoViewIfNeeded();
  check(await ready(".portal-stage .stage-canvas.is-ready"), "portal 3D did not start");
  await context.close();
}

// 6. countdown states at fixed instants, from a visitor in another time zone
for (const [iso, expected] of [
  ["2026-12-30T12:00:00+05:30", "19 days to go"],
  ["2027-01-18T00:00:00+05:30", "Today"],
  ["2027-01-24T00:00:00+05:30", "COMPLETED"],
]) {
  const context = await browser.newContext({ timezoneId: "America/Los_Angeles" });
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date(iso));
  await page.goto(base + "/schedule/", { waitUntil: "networkidle" });
  const text = await page.locator(".countdown-value").innerText();
  check(text.toLowerCase() === expected.toLowerCase(), `countdown at ${iso}: ${text}`);
  await context.close();
}

// 7. no-JS fallback + RSS feed reachable
{
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(base + "/");
  check(await page.getByText("Problem statements will be revealed here.").isVisible(), "no-JS challenge state");
  const rss = await page.request.get(base + "/feed.xml");
  check(rss.status() === 200, "RSS /feed.xml returned non-200");
  await context.close();
}

check(!errors.length, `console errors:\n  ${[...new Set(errors)].slice(0, 10).join("\n  ")}`);
await browser.close();
server.close();
console.log(failures.length ? `\n${failures.length} FAILURES\n${failures.join("\n")}` : "\nALL BROWSER CHECKS PASSED");
process.exit(failures.length ? 1 : 0);
