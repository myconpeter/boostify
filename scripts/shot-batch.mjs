// Dev tooling: full-page screenshots of several routes + client error capture.
//   node scripts/shot-batch.mjs <outdir> /route /route ...
import { chromium } from "playwright-core";
import path from "node:path";
const OUT = process.argv[2];
const pages = process.argv.slice(3);
const browser = await chromium.launch({ executablePath: path.join(process.env.HOME, ".cache/ms-playwright/chromium-1228/chrome-linux64/chrome"), args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
await ctx.addInitScript(() => { try { localStorage.setItem("atomquantumvault-cookie-consent", "accepted"); } catch {} });
for (const p of pages) {
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text().slice(0, 200)); });
  await page.goto("http://localhost:3000" + p, { waitUntil: "networkidle", timeout: 120000 });
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 600) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(90); }
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  const name = (p === "/" ? "home" : p.slice(1).replace(/\//g, "_"));
  await page.screenshot({ path: `${OUT}/s_${name}.png`, fullPage: true });
  console.log(p, "height", h, errs.length ? errs : "ok");
  await page.close();
}
await browser.close();
