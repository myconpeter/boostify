/**
 * Screenshot helper for local review.
 *
 *   node scripts/shot.mjs <path> <outfile> [--auth] [--width=1440] [--full]
 *
 * With --auth it signs in as the seeded demo user first, so authenticated
 * screens can be captured. Dev-only tooling; not part of the build.
 */
import { chromium } from "playwright-core";
import path from "node:path";

const [, , route = "/", out = "shot.png", ...flags] = process.argv;

const useAuth = flags.includes("--auth");
const full = flags.includes("--full");
const width = Number(
  (flags.find((f) => f.startsWith("--width=")) ?? "--width=1440").split("=")[1],
);
const height = Number(
  (flags.find((f) => f.startsWith("--height=")) ?? "--height=1100").split(
    "=",
  )[1],
);

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const EXECUTABLE =
  process.env.CHROME_PATH ??
  path.join(
    process.env.HOME,
    ".cache/ms-playwright/chromium-1228/chrome-linux64/chrome",
  );

const browser = await chromium.launch({
  executablePath: EXECUTABLE,
  args: ["--no-sandbox"],
});

const context = await browser.newContext({
  viewport: { width, height },
  deviceScaleFactor: 1,
});

const page = await context.newPage();

if (useAuth) {
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
  // Scope to the credentials form: the Google form also has a submit button
  // and appears first in the DOM.
  // Sign-in requires the terms checkbox, which sits outside the form.
  await page.locator('input[name="acceptTerms"]').check();
  const form = page.locator('form:has(input[name="password"])');
  await form.locator('input[name="email"]').fill("demo@atomquantumvault.test");
  await form.locator('input[name="password"]').fill("demo12345");
  await Promise.all([
    page.waitForURL((u) => !u.pathname.startsWith("/login"), {
      timeout: 30000,
    }),
    form.locator('button[type="submit"]').click(),
  ]);
}

const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

// Skip the cookie banner in review shots.
await page.addInitScript(() => {
  try { localStorage.setItem("atomquantumvault-cookie-consent", "accepted"); } catch {}
});
await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
await page.waitForTimeout(1200);

if (full) {
  // Walk the page so scroll-triggered reveals fire, then return to the top.
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 500) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
}

await page.screenshot({ path: out, fullPage: full });

console.log(`saved ${out}  (${route}${useAuth ? ", authed" : ""})`);
if (errors.length) console.log("page errors:", errors);

await browser.close();
