// Dev check: open every page at phone width, report horizontal overflow
// (elements wider than the viewport) and save full-page screenshots.
//   node scripts/check-mobile.mjs <outdir> [width]
import { chromium } from "playwright-core";
import path from "node:path";

const OUT = process.argv[2] ?? ".";
const W = Number(process.argv[3] ?? 390);
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const PUBLIC = ["/", "/tokens", "/tokens/atqm", "/tokens/med", "/tokens/agtech", "/tokens/mobile", "/tokens/expo", "/tokens/jggl", "/tokens/atla", "/tokens/arteki", "/tokens/imba", "/legion-race", "/media", "/privacy-policy", "/login", "/register", "/reset-password"];
const APP = ["/dashboard", "/dashboard/tokens", "/dashboard/offers", "/dashboard/collective", "/dashboard/referrals", "/dashboard/staking", "/dashboard/vesting", "/dashboard/claim", "/dashboard/history", "/dashboard/settings", "/dashboard/settings/notifications"];

const b = await chromium.launch({
  executablePath: path.join(process.env.HOME, ".cache/ms-playwright/chromium-1228/chrome-linux64/chrome"),
  args: ["--no-sandbox"],
});
const ctx = await b.newContext({ viewport: { width: W, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await ctx.addInitScript(() => {
  try {
    localStorage.setItem("atomquantumvault-cookie-consent", "accepted");
    sessionStorage.setItem("atomquantumvault-hour-update", "1");
  } catch {}
});
const p = await ctx.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(e.message));

async function audit(route) {
  await p.goto(BASE + route, { waitUntil: "networkidle", timeout: 120000 });
  const h = await p.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 700) {
    await p.evaluate((v) => window.scrollTo(0, v), y);
    await p.waitForTimeout(60);
  }
  await p.waitForTimeout(800);
  await p.evaluate(() => window.scrollTo(0, 0));
  const res = await p.evaluate((vw) => {
    const docW = document.documentElement.scrollWidth;
    const offenders = [];
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      // skip things inside an intentional horizontal scroller
      let a = el.parentElement, scroller = false;
      while (a) {
        const s = getComputedStyle(a);
        if (["auto", "scroll", "hidden", "clip"].includes(s.overflowX)) { scroller = true; break; }
        a = a.parentElement;
      }
      if (scroller) continue;
      if (r.right > vw + 1 || r.left < -1) {
        offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ").slice(0, 3).join(".")} [${Math.round(r.left)}→${Math.round(r.right)}] "${(el.textContent || "").trim().slice(0, 30)}"`);
      }
    }
    return { docW, offenders: offenders.slice(0, 6), count: offenders.length };
  }, W);
  const name = route === "/" ? "home" : route.slice(1).replace(/\//g, "_");
  await p.screenshot({ path: `${OUT}/m_${name}.png`, fullPage: true });
  console.log(`${route.padEnd(36)} docW=${res.docW}${res.docW > W ? "  OVERFLOW" : ""}  offenders=${res.count}`);
  for (const o of res.offenders) console.log("     ", o);
}

for (const r of PUBLIC) await audit(r);

await p.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
await p.locator('input[name="acceptTerms"]').check();
const form = p.locator('form:has(input[name="password"])');
await form.locator('input[name="email"]').fill("demo@atomquantumvault.test");
await form.locator('input[name="password"]').fill("demo12345");
await Promise.all([p.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 }), form.locator('button[type="submit"]').click()]);
for (const r of APP) await audit(r);

if (errs.length) console.log("page errors:", errs);
await b.close();
