// Dev check: crawl public + auth pages, open menus, and verify every internal
// link resolves (no 404s). Also reports placeholder "#" links.
//   node scripts/check-links.mjs
import { chromium } from "playwright-core";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const START = ["/", "/login", "/register", "/reset-password", "/media", "/legion-race", "/privacy-policy", "/cookie-policy", "/terms-of-use"];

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

const pages = new Set(START);
const visited = new Set();
const links = new Map(); // href -> Set(source)
const hashes = new Map(); // source -> count of "#" links
const pageErrors = [];

while (true) {
  const next = [...pages].find((p) => !visited.has(p));
  if (!next) break;
  visited.add(next);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => pageErrors.push(`${next}: ${e.message}`));
  const res = await page.goto(BASE + next, { waitUntil: "networkidle", timeout: 120000 }).catch(() => null);
  if (!res || res.status() >= 400) {
    links.set(next, links.get(next) ?? new Set(["(start)"]));
    await page.close();
    continue;
  }
  // Reveal hidden links: Products menu, chat panel.
  await page.locator("header nav button", { hasText: /Products|プロダクト|ATQM|MED|AGTECH|MOBILE|EXPO|JGGL|ATLETA|ARTEKI|IMBA/ }).first().hover().catch(() => {});
  await page.waitForTimeout(400);
  const found = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")));
  let hashCount = 0;
  for (const h of found) {
    if (!h) continue;
    if (h === "#" || h.startsWith("#")) {
      hashCount++;
      continue;
    }
    if (!h.startsWith("/") || h.startsWith("//")) continue;
    const clean = h.split("#")[0].split("?")[0] || "/";
    if (!links.has(clean)) links.set(clean, new Set());
    links.get(clean).add(next);
    // Crawl further into marketing pages (not into the app or API).
    if (!clean.startsWith("/api") && !/^\/(dashboard|rounds|portfolio|staking|referrals|settings|activity|assistant)/.test(clean) && !/\.\w+$/.test(clean)) pages.add(clean);
  }
  if (hashCount) hashes.set(next, hashCount);
  await page.close();
}

const bad = [];
for (const [href, from] of links) {
  const r = await fetch(BASE + href, { redirect: "manual" });
  const ok = r.status < 400;
  if (!ok) bad.push({ href, status: r.status, from: [...from] });
}

console.log(`Crawled ${visited.size} pages, checked ${links.size} unique internal links.`);
console.log(bad.length ? "BROKEN:" : "No broken links.");
for (const x of bad) console.log(` ${x.status} ${x.href}  <- ${x.from.slice(0, 4).join(", ")}${x.from.length > 4 ? " …" : ""}`);
console.log("Placeholder # links by page:", Object.fromEntries(hashes));
if (pageErrors.length) console.log("Page errors:", pageErrors);
await b.close();
