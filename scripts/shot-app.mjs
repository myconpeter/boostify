// Dev check: sign in as the demo user, exercise the username modal if shown,
// then full-page screenshot every dashboard page and report client errors.
//   node scripts/shot-app.mjs <outdir>
import { chromium } from "playwright-core";
import path from "node:path";

const OUT = process.argv[2] ?? ".";
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const PAGES = ["", "tokens", "offers", "collective", "referrals", "staking", "vesting", "claim", "history", "settings"];

const b = await chromium.launch({
  executablePath: path.join(process.env.HOME, ".cache/ms-playwright/chromium-1228/chrome-linux64/chrome"),
  args: ["--no-sandbox"],
});
const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
await ctx.addInitScript(() => {
  try {
    localStorage.setItem("atomquantumvault-cookie-consent", "accepted");
    sessionStorage.setItem("atomquantumvault-hour-update", "1");
  } catch {}
});
const p = await ctx.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(e.message));

await p.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
await p.locator('input[name="acceptTerms"]').check();
const form = p.locator('form:has(input[name="password"])');
await form.locator('input[name="email"]').fill("demo@atomquantumvault.test");
await form.locator('input[name="password"]').fill("demo12345");
await Promise.all([p.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 }), form.locator('button[type="submit"]').click()]);
await p.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });

const modal = p.getByRole("dialog", { name: "Choose a username" });
const modalShown = await modal.count();
let modalResult = "not shown";
if (modalShown) {
  await p.screenshot({ path: `${OUT}/app-modal.png` });
  await modal.locator('input[name="username"]').fill("demoinvestor");
  await modal.getByRole("button", { name: "Continue" }).click();
  await p.waitForTimeout(1500);
  modalResult = (await modal.count()) ? "still open" : "saved and closed";
}

for (const slug of PAGES) {
  await p.goto(`${BASE}/dashboard${slug ? "/" + slug : ""}`, { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  await p.screenshot({ path: `${OUT}/app-${slug || "overview"}.png`, fullPage: true });
}
console.log(JSON.stringify({ modalShown, modalResult, errs }, null, 1));
await b.close();
