// Screenshots of every admin page, desktop and mobile, into /tmp/shots-admin.
import { chromium } from "playwright-core";
import path from "node:path";
import fs from "node:fs";
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? "/tmp/shots-admin";
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: path.join(process.env.HOME, ".cache/ms-playwright/chromium-1228/chrome-linux64/chrome"), args: ["--no-sandbox"] });
for (const [tag, vp] of [["d", { width: 1440, height: 1000 }], ["m", { width: 390, height: 844 }]]) {
  const ctx = await b.newContext({ viewport: vp });
  await ctx.addInitScript(() => { try { localStorage.setItem("boostyfi-cookie-consent", "accepted"); sessionStorage.setItem("boostyfi-hour-update", "1"); } catch {} });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await p.waitForTimeout(800);
  await p.locator('input[name="acceptTerms"]').check();
  const f = p.locator('form:has(input[name="password"])');
  await f.locator('input[name="email"]').fill("admin@boostyfi.test");
  await f.locator('input[name="password"]').fill("admin12345");
  await f.locator('button[type="submit"]').click();
  await p.waitForTimeout(2500);
  for (const r of ["admin", "admin/users", "admin/payments?status=all", "admin/transactions", "admin/audit", "admin/wallets"]) {
    await p.goto(`${BASE}/${r}`, { waitUntil: "networkidle" });
    const ow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    await p.screenshot({ path: `${OUT}/${tag}-${r.replace(/\W+/g, "_")}.png`, fullPage: true });
    console.log(tag, r, ow ? "HORIZONTAL OVERFLOW" : "ok");
  }
  await p.goto(`${BASE}/admin/users`, { waitUntil: "networkidle" });
  const id = await p.locator('a[href^="/admin/users/"]').first().getAttribute("href");
  await p.goto(`${BASE}${id}`, { waitUntil: "networkidle" });
  await p.screenshot({ path: `${OUT}/${tag}-user.png`, fullPage: true });
  await ctx.close();
}
await b.close();
