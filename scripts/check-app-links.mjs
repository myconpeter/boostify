// Dev check: sign in as the demo user and verify every link on the app
// shell (sidebar, tab bar, header account menu) and key pages resolves.
import { chromium } from "playwright-core";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const b = await chromium.launch({
  executablePath: path.join(process.env.HOME, ".cache/ms-playwright/chromium-1228/chrome-linux64/chrome"),
  args: ["--no-sandbox"],
});
const ctx = await b.newContext({ viewport: { width: 1400, height: 950 } });
await ctx.addInitScript(() => {
  try {
    localStorage.setItem("atomquantumvault-cookie-consent", "accepted");
    sessionStorage.setItem("atomquantumvault-hour-update", "1");
  } catch {}
});
const page = await ctx.newPage();
await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
await page.locator('input[name="acceptTerms"]').check();
const form = page.locator('form:has(input[name="password"])');
await form.locator('input[name="email"]').fill("demo@atomquantumvault.test");
await form.locator('input[name="password"]').fill("demo12345");
await Promise.all([page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 }), form.locator('button[type="submit"]').click()]);

const hrefs = new Set();
for (const route of ["/dashboard", "/", "/tokens/expo", "/legion-race"]) {
  await page.goto(BASE + route, { waitUntil: "networkidle" });
  // open the account dropdown so its links are in the DOM
  await page.locator("header .btn-ink").first().click().catch(() => {});
  await page.waitForTimeout(300);
  for (const h of await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")))) {
    if (h && h.startsWith("/") && !h.startsWith("//")) hrefs.add(h.split("#")[0].split("?")[0] || "/");
  }
}
const bad = [];
for (const h of hrefs) {
  const r = await page.request.get(BASE + h, { maxRedirects: 0 });
  if (r.status() >= 400) bad.push(`${r.status()} ${h}`);
}
console.log(`Signed in; checked ${hrefs.size} links.`, bad.length ? bad : "No broken links.");
await b.close();
