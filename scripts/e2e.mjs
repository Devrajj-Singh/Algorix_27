/** Fast parallelized browser checks against the production export. Run `npm run build` first. */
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
const routes = ["/", "/about/", "/challenges/", "/schedule/", "/announcements/", "/results/", "/register/", "/faq/", "/admin/"];
const widths = [1920, 1440, 1366, 1280, 1024, 768, 430, 390, 360, 320];
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };

const server = await serve(PORT);
const browser = await chromium.launch({
  executablePath: findChrome(),
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});

async function open(options, path, errors, waitUntil = "load") {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${path}: ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`${path}: ${e.message}`));
  const res = await page.goto(base + path, { waitUntil });
  return { context, page, res };
}

const errors = [];
// 1. Parallel width sweep across every route (much faster than sequential networkidle)
await Promise.all(widths.map(async (width) => {
  const context = await browser.newContext({ viewport: { width, height: width < 768 ? 800 : 900 }, hasTouch: width < 1024 });
  const page = await context.newPage();
  page.on("console", (m) => { if (m.type() === "error") errors.push(`@${width}: ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`@${width}: ${e.message}`));
  for (const path of routes) {
    const res = await page.goto(base + path, { waitUntil: "load" });
    check(res.status() === 200, `${path} status ${res.status()}`);
    check((await page.locator("h1").count()) === 1, `${path} @${width}: expected one h1`);
    const docOver = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    check(!docOver, `${path} @${width}: horizontal document overflow`);
    const over = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      return [...document.querySelectorAll("h1,h2,h3,p,a,button,dt,dd,summary,input,select,.award-amount,.countdown-value,.bento-cell,.pass-card")]
        .filter((el) => !el.closest(".round-track,.marquee-track,.sr-only,.skip-link,.stage-rail") && el.getClientRects().length)
        .filter((el) => { const r = el.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; })
        .map((el) => `${el.tagName}.${el.className}: ${el.textContent.trim().slice(0, 30)}`);
    });
    check(!over.length, `${path} @${width} overflow: ${over.slice(0, 4).join(" | ")}`);
  }
  await context.close();
  console.log(`checked ${width}px`);
}));

// 2. Accessibility (WCAG 2.2 AA) across all routes at 1440px and 390px
for (const width of [1440, 390]) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  for (const path of routes) {
    await page.goto(base + path, { waitUntil: "load" });
    await page.waitForTimeout(150);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    for (const v of violations) failures.push(`axe ${path} @${width}: ${v.id} ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`);
  }
  await context.close();
}
console.log("accessibility done");

// 3. Interactive checks: Hero fold, Pinning, Cmd+K, Display Options reset, TeamPass, Mobile popover, 3D Lite->High
{
  const { context, page } = await open({ viewport: { width: 1280, height: 680 } }, "/", errors, "networkidle");
  const ctaBox = await page.locator('#assemble a[href="/register/"]').boundingBox();
  check(Boolean(ctaBox && ctaBox.y + ctaBox.height <= 680), `hero Register CTA clipped on 1280x680`);
  check(await page.locator("#portal").getByText("Countdown to release").isVisible(), "Release countdown missing on /#portal");

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(400);
  check((await page.locator(".pin-spacer").count()) === 1, `expected 1 pinned scene, got ${await page.locator(".pin-spacer").count()}`);

  await page.keyboard.press("Control+k");
  check(await page.locator("dialog.cmdk-dialog").isVisible(), "Cmd+K did not open");
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Display options" }).click();
  check(await page.locator("#display-options-popover").isVisible(), "Display Options did not open");
  await page.locator('header nav a[href="/about/"]').click();
  await page.waitForURL("**/about/");
  check((await page.locator("#display-options-popover").count()) === 0, "Display Options leaked across nav");
  check((await page.locator(".pin-spacer").count()) === 0, "pin spacer leaked after route change");

  await page.goto(base + "/register/", { waitUntil: "networkidle" });
  check(await page.getByRole("tab", { name: "Create Account" }).isVisible(), "Create Account tab missing on /register/");
  check(await page.getByRole("tab", { name: "Sign In" }).isVisible(), "Sign In tab missing on /register/");
  check(await page.locator(".christ-email-suffix").first().isVisible(), "Locked .christuniversity.in suffix missing on /register/");
  check(await page.getByText("SAMPLE DESIGN · 01/03").isVisible(), "Read-only sample pass teaser missing on /register/");
  check((await page.getByRole("button", { name: /Download preview PNG/i }).count()) === 0, "Guest must not see Download preview PNG button");
  await page.getByRole("button", { name: /Create account & continue/i }).click();
  check((await page.locator("#auth-email").getAttribute("aria-invalid")) === "true", "Empty email should set aria-invalid=true");
  check((await page.locator("#auth-password").getAttribute("aria-invalid")) === "true", "Empty password should set aria-invalid=true");
  await page.getByRole("tab", { name: "Sign In" }).click();
  check(await page.getByText("Returning team leader? Sign in").isVisible(), "Sign In tab switch failed");

  await page.goto(base + "/challenges/", { waitUntil: "networkidle" });
  check(await page.getByText("Countdown to release").isVisible(), "Release countdown missing on /challenges/");

  await page.goto(base + "/schedule/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "01 Ideation" }).click();
  check((await page.locator(".mono", { hasText: "3 of 8 milestones" }).count()) === 1, "Schedule dynamic count failed");
  await context.close();
}

// 4. WebGL2 boot + Lite -> High recovery
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addInitScript(() => Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }));
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(`3D: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`3D: ${m.text()}`); });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  const ready = (sel) => page.waitForSelector(sel, { timeout: 60000 }).then(() => true, () => false);
  check(await ready(".hero .stage-canvas.is-ready"), "hero 3D did not start");
  await page.getByRole("button", { name: "Display options" }).click();
  await page.locator("#display-options-popover").getByRole("button", { name: "Lite" }).click();
  await page.waitForTimeout(250);
  check((await page.locator(".hero canvas").count()) === 0, "Lite did not unmount canvas");
  await page.locator("#display-options-popover").getByRole("button", { name: "High" }).click();
  check(await ready(".hero .stage-canvas.is-ready"), "hero 3D did not recover after Lite -> High");
  await context.close();
}

// 5. Mobile popover bounds + no-JS + RSS
{
  const context = await browser.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true });
  const page = await context.newPage();
  await page.goto(base + "/", { waitUntil: "load" });
  await page.getByRole("button", { name: "Display options" }).click();
  const box = await page.locator("#display-options-popover").boundingBox();
  check(Boolean(box && box.x >= 8 && box.x + box.width <= 382), "Mobile popover clipped");
  await context.close();

  const noJsCtx = await browser.newContext({ javaScriptEnabled: false });
  const noJsPage = await noJsCtx.newPage();
  await noJsPage.goto(base + "/");
  check(await noJsPage.getByText("Problem statements will be revealed here.").isVisible(), "no-JS challenge state");
  check((await noJsPage.request.get(base + "/feed.xml")).status() === 200, "RSS /feed.xml failed");
  await noJsCtx.close();
}

check(!errors.length, `console errors:\n  ${[...new Set(errors)].slice(0, 10).join("\n  ")}`);
await browser.close();
server.close();
console.log(failures.length ? `\n${failures.length} FAILURES\n${failures.join("\n")}` : "\nALL BROWSER CHECKS PASSED");
process.exit(failures.length ? 1 : 0);
