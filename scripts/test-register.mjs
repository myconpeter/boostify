/**
 * Sign-up flow test: terms checkbox, marketing opt-in, referral code check.
 *   set -a; . ./.env.local; set +a; node scripts/test-register.mjs
 */
import { chromium } from "playwright-core";
import postgres from "postgres";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL, { prepare: false });
const b = await chromium.launch({
  executablePath: path.join(process.env.HOME, ".cache/ms-playwright/chromium-1228/chrome-linux64/chrome"),
  args: ["--no-sandbox"],
});
const results = [];
const check = (name, pass, detail = "") => {
  results.push(pass);
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};

async function page() {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("atomquantumvault-cookie-consent", "accepted");
      sessionStorage.setItem("atomquantumvault-hour-update", "1");
    } catch {}
  });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/register`, { waitUntil: "networkidle" });
  await p.waitForTimeout(800);
  return { ctx, p };
}
const form = (p) => p.locator("#register-form");
async function fill(p, email, code = "") {
  await form(p).locator('input[name="name"]').fill("tester");
  await form(p).locator('input[name="email"]').fill(email);
  await form(p).locator('input[name="password"]').fill("Testing1234");
  if (code) await p.locator("#referralCode").fill(code);
}
const submit = (p) => form(p).getByRole("button", { name: /create account/i }).click();

const stamp = Date.now();
const [referrer] = await sql`SELECT id, referral_code FROM "user" WHERE referral_code IS NOT NULL LIMIT 1`;

// 1. Not ticking the terms shows the error and creates nothing.
{
  const { ctx, p } = await page();
  const email = `noterms${stamp}@example.test`;
  await fill(p, email);
  const disabled = await form(p).getByRole("button", { name: /create account/i }).isDisabled();
  const n = (await sql`SELECT count(*)::int n FROM "user" WHERE email = ${email}`)[0].n;
  check("terms unticked → Create account disabled, no account", disabled && n === 0);
  await ctx.close();
}

// 2. Referral "Check" button looks the code up.
{
  const { ctx, p } = await page();
  await p.locator("#referralCode").fill("AQV-NOPE999");
  await p.getByRole("button", { name: "Check" }).click();
  await p.getByText("We couldn't find that code").waitFor({ timeout: 10000 });
  check("unknown referral code flagged by Check", true);
  await p.locator("#referralCode").fill(referrer.referral_code);
  await p.getByRole("button", { name: "Check" }).click();
  await p.getByText("Valid code").waitFor({ timeout: 10000 });
  check("real referral code accepted by Check", true, referrer.referral_code);

  // 3. Submitting with a wrong code is refused.
  const email = `badref${stamp}@example.test`;
  await p.locator('label:has(input[name="acceptTerms"])').click();
  await fill(p, email, "AQV-NOPE999");
  await submit(p);
  await p.getByText("That referral code doesn't exist").waitFor({ timeout: 10000 });
  check("sign-up with unknown code refused", (await sql`SELECT count(*)::int n FROM "user" WHERE email = ${email}`)[0].n === 0);
  await ctx.close();
}

// 4. Terms ticked + marketing ticked + valid code → account created and signed in.
{
  const { ctx, p } = await page();
  const email = `ok${stamp}@example.test`;
  await p.locator('label:has(input[name="acceptTerms"])').click();
  await p.locator('label:has(input[name="marketingOptIn"])').click();
  await fill(p, email, referrer.referral_code);
  await Promise.all([p.waitForURL(/\/(dashboard|verify-email)/, { timeout: 20000 }), submit(p)]);
  const [u] = await sql`SELECT marketing_opt_in, referred_by_user_id FROM "user" WHERE email = ${email}`;
  check("ticked terms → account created, goes to email verification", Boolean(u));
  check("marketing choice saved", u?.marketing_opt_in === true);
  check("referrer linked", u?.referred_by_user_id === referrer.id);
  await sql`DELETE FROM "user" WHERE email = ${email}`;
  await ctx.close();
}

// 5. No referral code at all is fine.
{
  const { ctx, p } = await page();
  const email = `noref${stamp}@example.test`;
  await p.locator('label:has(input[name="acceptTerms"])').click();
  await fill(p, email);
  await Promise.all([p.waitForURL(/\/(dashboard|verify-email)/, { timeout: 20000 }), submit(p)]);
  const [u] = await sql`SELECT marketing_opt_in, referred_by_user_id FROM "user" WHERE email = ${email}`;
  check("sign-up without referral code works", Boolean(u) && u.referred_by_user_id === null && u.marketing_opt_in === false);
  await sql`DELETE FROM "user" WHERE email = ${email}`;
  await ctx.close();
}

await b.close();
await sql.end();
const failed = results.filter((x) => !x).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
