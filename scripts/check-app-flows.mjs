// Dev check: guide, buy flow (to a simulated payment), gift/email/security
// dialogs, notifications prefs, and Use rewards -> /#round.
//   node scripts/check-app-flows.mjs <outdir>
import { chromium } from "playwright-core";
import path from "node:path";

const OUT = process.argv[2] ?? ".";
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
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
const r = {};

await p.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
await p.locator('input[name="acceptTerms"]').check();
const form = p.locator('form:has(input[name="password"])');
await form.locator('input[name="email"]').fill("demo@atomquantumvault.test");
await form.locator('input[name="password"]').fill("demo12345");
await Promise.all([p.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 }), form.locator('button[type="submit"]').click()]);
await p.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });

// Guide
await p.getByRole("button", { name: "Atom Quantum Vault guide" }).first().click();
const guide = p.getByRole("dialog", { name: "Atom Quantum Vault guide" });
await guide.waitFor();
await p.screenshot({ path: `${OUT}/guide-1.png` });
let slides = 1;
while (slides < 40) {
  const next = guide.getByRole("button", { name: /^Next/ });
  if (!(await next.count())) break;
  await next.click();
  await p.waitForTimeout(150);
  slides++;
  if (slides === 3) await p.screenshot({ path: `${OUT}/guide-3.png` });
}
r.guideSlides = slides;
await guide.getByRole("button", { name: "Finish" }).click();
await p.waitForTimeout(400);
r.guideClosed = (await guide.count()) === 0;

// Buy flow
await p.getByRole("button", { name: "Join" }).click();
const buy = p.getByRole("dialog", { name: "Collective purchase" });
await buy.waitFor();
await p.screenshot({ path: `${OUT}/buy-1.png` });
await buy.getByRole("button", { name: "Next" }).click();
await p.waitForTimeout(400);
await buy.getByRole("button", { name: /USDT/ }).click();
await buy.getByRole("button", { name: /BTC/ }).click();
await buy.getByLabel("Purchase amount in USD").fill("2000");
r.quote = (await buy.locator("label:has(input[aria-label='Purchase amount in USD'])").innerText()).replace(/\s+/g, " ");
await p.screenshot({ path: `${OUT}/buy-2.png` });
await buy.getByRole("button", { name: "Next" }).click();
await p.waitForTimeout(500);
await p.screenshot({ path: `${OUT}/buy-3.png` });
r.step3Instruction = (await buy.getByText(/^Enter .* BTC and send/).innerText().catch(() => "missing"));
await buy.getByRole("button", { name: "Simulate confirmed payment" }).click();
await Promise.all([p.waitForURL(/receipt/, { timeout: 30000 }), buy.getByRole("link", { name: "View receipt" }).click({ timeout: 20000 })]);
r.afterSimulate = new URL(p.url()).pathname;

// Tokens: gift
await p.goto(`${BASE}/dashboard/tokens`, { waitUntil: "networkidle" });
await p.getByRole("button", { name: "Activate a gift" }).click();
await p.getByPlaceholder("ABCD-EFGH-IJKL").fill("abcd-efgh");
await p.getByRole("button", { name: "Check code" }).click();
r.giftMsg = await p.getByText(/gift code is not valid/).count();
await p.keyboard.press("Escape");

// Settings dialogs + notifications
await p.goto(`${BASE}/dashboard/settings`, { waitUntil: "networkidle" });
await p.getByRole("button", { name: "Change" }).click();
r.emailDialog = await p.getByRole("dialog", { name: "Add your email" }).count();
await p.keyboard.press("Escape");
await p.getByRole("button", { name: "Edit" }).first().click();
r.securityDialog = await p.getByRole("dialog", { name: "Account security" }).count();
await p.keyboard.press("Escape");
await p.getByRole("link", { name: "Edit" }).click();
await p.waitForURL(/notifications/);
await p.getByRole("button", { name: "Off" }).first().click();
await p.reload({ waitUntil: "networkidle" });
r.newsOffPersisted = await p.getByRole("button", { name: "Off" }).first().getAttribute("aria-pressed");
await p.screenshot({ path: `${OUT}/notifications.png` });

// Use rewards
await p.goto(`${BASE}/dashboard/referrals`, { waitUntil: "networkidle" });
await p.getByRole("link", { name: "Use rewards" }).click();
await p.waitForURL((u) => u.hash === "#round");
r.useRewards = new URL(p.url()).pathname + new URL(p.url()).hash;
await p.waitForTimeout(800);
await p.screenshot({ path: `${OUT}/landing-authed.png` });

console.log(JSON.stringify({ ...r, errs }, null, 1));
await b.close();
