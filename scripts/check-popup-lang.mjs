// Dev check: hour-update popup timing/close, Japanese switch, image loading.
//   node scripts/check-popup-lang.mjs <outdir>
import { chromium } from "playwright-core";
import path from "node:path";

const OUT = process.argv[2] ?? ".";
const DIALOG = '[role="dialog"][aria-modal="true"]';
const b = await chromium.launch({
  executablePath: path.join(process.env.HOME, ".cache/ms-playwright/chromium-1228/chrome-linux64/chrome"),
  args: ["--no-sandbox"],
});
const ctx = await b.newContext({ viewport: { width: 1400, height: 950 } });
await ctx.addInitScript(() => {
  try {
    localStorage.setItem("atomquantumvault-cookie-consent", "accepted");
  } catch {}
});
const p = await ctx.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(e.message));

await p.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 120000 });
const early = await p.locator(DIALOG).count();
await p.waitForTimeout(6000);
const shown = await p.locator(DIALOG).count();
await p.screenshot({ path: `${OUT}/popup.png` });
await p.locator(`${DIALOG} button[aria-label="Close"]`).click();
await p.waitForTimeout(700);
const closed = await p.locator(DIALOG).count();

const h = await p.evaluate(() => document.body.scrollHeight);
for (let y = 0; y < h; y += 700) {
  await p.evaluate((v) => window.scrollTo(0, v), y);
  await p.waitForTimeout(80);
}
await p.waitForTimeout(1500);
const broken = await p.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
const placeholders = await p.locator("[data-missing-asset]").evaluateAll((els) => els.map((e) => e.getAttribute("data-missing-asset")));
await p.evaluate(() => window.scrollTo(0, 0));

await p.locator("header button", { hasText: "EN" }).first().click();
await p.locator("header button", { hasText: "日本語" }).or(p.locator("header button", { hasText: "Japanese" })).first().click();
await p.waitForTimeout(2500);
const h1 = await p.locator("h1").first().innerText();
const htmlLang = await p.evaluate(() => document.documentElement.lang);
await p.screenshot({ path: `${OUT}/ja.png` });
await p.reload({ waitUntil: "networkidle" });
const afterReload = await p.locator("h1").first().innerText();
await p.waitForTimeout(6000);
const popupAgain = await p.locator(DIALOG).count();

console.log(JSON.stringify({ early, shown, closed, broken, placeholders, h1, htmlLang, afterReload, popupAgainSameSession: popupAgain, errs }, null, 1));
await b.close();
