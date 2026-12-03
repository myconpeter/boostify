/**
 * Telegram link test: every user-facing screen (public site, auth pages and the
 * signed-in dashboard), desktop and phone. Checks every Telegram link points at
 * the official account and opens in a new tab, that the manager / contact
 * buttons lead to it, and that the admin panel does not show it.
 *
 *   set -a; . ./.env.local; set +a; node scripts/test-telegram.mjs
 */
import { chromium } from "playwright-core";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const TG = "https://t.me/philgodlewskiofficial3";
const b = await chromium.launch({
  executablePath: path.join(process.env.HOME, ".cache/ms-playwright/chromium-1228/chrome-linux64/chrome"),
  args: ["--no-sandbox"],
});

const results = [];
const check = (name, pass, detail = "") => {
  results.push(pass);
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};

const PUBLIC_START = ["/", "/login", "/register", "/reset-password", "/media", "/legion-race", "/privacy-policy", "/cookie-policy", "/terms-of-use"];
const APP = ["/dashboard", "/dashboard/tokens", "/dashboard/offers", "/dashboard/collective", "/dashboard/referrals", "/dashboard/staking", "/dashboard/vesting", "/dashboard/claim", "/dashboard/history", "/dashboard/settings", "/dashboard/settings/notifications", "/assistant", "/rounds/expo-pack/buy", "/rounds/expo-pack/receipt?amount=1000"];

async function newCtx(viewport) {
  const ctx = await b.newContext({ viewport });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("boostyfi-cookie-consent", "accepted");
      sessionStorage.setItem("boostyfi-hour-update", "1");
    } catch {}
  });
  return ctx;
}

/** All anchors on the page that go to Telegram, plus anchors that look like Telegram but point nowhere. */
async function telegramLinks(p) {
  return p.evaluate(() =>
    [...document.querySelectorAll("a")]
      .filter((a) => /t\.me|telegram/i.test(a.href + " " + (a.getAttribute("aria-label") ?? "") + " " + a.textContent))
      .map((a) => ({ href: a.getAttribute("href"), target: a.target, rel: a.rel, label: (a.getAttribute("aria-label") || a.textContent || "").trim().slice(0, 40) })),
  );
}

async function auditPage(p, route, tag) {
  const res = await p.goto(`${BASE}${route}`, { waitUntil: "load" });
  if (!res || res.status() >= 400) {
    check(`${tag} ${route} loads`, false, `status ${res?.status()}`);
    return [];
  }
  await p.waitForTimeout(1200);
  const links = await telegramLinks(p);
  const bad = links.filter((l) => l.href !== TG || l.target !== "_blank" || !/noopener|noreferrer/.test(l.rel));
  check(`${tag} ${route}: ${links.length} Telegram link(s) correct`, bad.length === 0, bad.map((l) => `${l.label}→${l.href}`).join(", "));
  return links;
}

async function discoverPublic(p) {
  const pages = new Set(PUBLIC_START);
  for (const r of ["/", "/media"]) {
    await p.goto(`${BASE}${r}`, { waitUntil: "load" });
    await p.waitForTimeout(1500);
    const hrefs = await p.evaluate(() => [...document.querySelectorAll("a[href^='/']")].map((a) => a.getAttribute("href")));
    for (const h of hrefs) {
      const clean = h.split("#")[0].split("?")[0];
      if (clean && !clean.startsWith("/dashboard") && !clean.startsWith("/admin") && !clean.startsWith("/api") && !/\.\w+$/.test(clean)) pages.add(clean);
    }
  }
  return [...pages];
}

/** The floating Contact Us panel's button must go to Telegram. */
async function contactPanelLink(p) {
  const panel = p.locator("a", { hasText: /start|chat|telegram/i }).filter({ has: p.locator("svg") });
  const link = p.locator(`a[href="${TG}"]`);
  await link.first().waitFor({ state: "visible", timeout: 8000 });
  return link.first().getAttribute("href").catch(() => panel.first().getAttribute("href"));
}

let totalLinks = 0;
const seenRoutesWithLinks = new Set();

for (const [tag, viewport] of [["desktop", { width: 1440, height: 950 }], ["phone", { width: 390, height: 844 }]]) {
  // ---------------- public site + auth pages
  const ctx = await newCtx(viewport);
  const p = await ctx.newPage();
  const routes = await discoverPublic(p);
  for (const r of routes) {
    const links = await auditPage(p, r, tag);
    totalLinks += links.length;
    if (links.length) seenRoutesWithLinks.add(r);
  }

  // Footer Telegram on the home page.
  await p.goto(`${BASE}/`, { waitUntil: "load" });
  const footer = p.locator("footer").locator(`a[href="${TG}"]`);
  check(`${tag} footer has Telegram`, (await footer.count()) > 0);

  // Contact Us floating button → panel → Telegram.
  const contactBtn = p.getByRole("button", { name: /contact us/i }).first();
  if (await contactBtn.count()) {
    await contactBtn.click();
    check(`${tag} Contact Us panel → Telegram`, (await contactPanelLink(p)) === TG);
  } else {
    check(`${tag} Contact Us button present`, false);
  }

  // "Ask a manager" on the landing FAQ opens the same panel.
  await p.goto(`${BASE}/`, { waitUntil: "load" });
  const ask = p.locator('a[href="#contact"]').first();
  if (await ask.count()) {
    await ask.scrollIntoViewIfNeeded();
    await ask.click();
    check(`${tag} landing "Connect" (Ask a manager) → Telegram`, (await contactPanelLink(p)) === TG);
  }
  await ctx.close();

  // ---------------- signed-in dashboard
  const uctx = await newCtx(viewport);
  const u = await uctx.newPage();
  await u.goto(`${BASE}/login`, { waitUntil: "load" });
  await u.waitForTimeout(800);
  await u.locator('input[name="acceptTerms"]').first().check();
  const f = u.locator('form:has(input[name="password"])');
  await f.locator('input[name="email"]').fill(process.env.DEMO_EMAIL ?? "demo@atomquantumvault.test");
  await f.locator('input[name="password"]').fill("demo12345");
  await f.locator('button[type="submit"]').click();
  await u.waitForURL(/\/dashboard/, { timeout: 30000 }).catch(async (e) => {
    await u.screenshot({ path: process.env.SHOT_DIR + "/login-fail.png" });
    throw e;
  });
  for (const r of APP) {
    const links = await auditPage(u, r, `${tag} app`);
    totalLinks += links.length;
    if (links.length) seenRoutesWithLinks.add(r);
  }

  // Sidebar "Manager" button → panel → Telegram (desktop sidebar; on phone it's in the menu drawer).
  await u.goto(`${BASE}/dashboard`, { waitUntil: "load" });
  if (tag === "phone") {
    const menu = u.getByRole("button", { name: /menu/i }).first();
    if (await menu.count()) await menu.click();
  }
  const mgr = u.getByRole("button", { name: /personal manager/i }).first();
  if (await mgr.count()) {
    await mgr.click();
    check(`${tag} dashboard "Manager" → Telegram`, (await contactPanelLink(u)) === TG);
  } else {
    check(`${tag} dashboard "Manager" button present`, false);
  }

  // Buy modal "Ask a manager" → panel → Telegram.
  await u.goto(`${BASE}/dashboard`, { waitUntil: "load" });
  await u.getByRole("button", { name: "Join" }).first().click();
  const buy = u.getByRole("dialog", { name: "Collective purchase" });
  await buy.waitFor();
  await buy.getByRole("button", { name: /next/i }).click();
  const connect = buy.getByRole("button", { name: /connect/i }).first();
  await connect.scrollIntoViewIfNeeded();
  await connect.click();
  check(`${tag} buy screen "Ask a manager" → Telegram`, (await contactPanelLink(u)) === TG);
  await uctx.close();
}

// ---------------- admin panel must not show it
{
  const ctx = await newCtx({ width: 1440, height: 950 });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/admin`, { waitUntil: "load" });
  await p.getByLabel("Email").fill(process.env.ADMIN_EMAIL);
  await p.getByLabel("Password").fill(process.env.ADMIN_PASSWORD);
  await Promise.all([p.waitForURL((url) => url.pathname === "/admin", { timeout: 20000 }), p.getByRole("button", { name: "Sign in" }).click()]);
  let adminLinks = 0;
  for (const r of ["/admin", "/admin/users", "/admin/payments", "/admin/wallets", "/admin/transactions", "/admin/audit"]) {
    await p.goto(`${BASE}${r}`, { waitUntil: "load" });
    adminLinks += (await telegramLinks(p)).length;
  }
  check("admin panel has no Telegram link", adminLinks === 0, `${adminLinks} found`);
  await ctx.close();
}

await b.close();
console.log(`\nTelegram links checked: ${totalLinks} across ${seenRoutesWithLinks.size} screens`);
const failed = results.filter((x) => !x).length;
console.log(`${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
