/**
 * End-to-end backend test: drives a customer browser and an admin browser
 * against the running dev server and verifies every effect in Postgres.
 *
 *   set -a; . ./.env.local; set +a; node scripts/test-backend.mjs
 *
 * Run on freshly seeded data (npm run db:seed). It changes balances.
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
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};
const money = (v) => Number(v).toFixed(2);

async function session(email, password) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("atomquantumvault-cookie-consent", "accepted");
      sessionStorage.setItem("atomquantumvault-hour-update", "1");
    } catch {}
  });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("  page error:", e.message));
  await p.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await p.waitForTimeout(800);
  await p.locator('input[name="acceptTerms"]').check();
  const f = p.locator('form:has(input[name="password"])');
  await f.locator('input[name="email"]').fill(email);
  await f.locator('input[name="password"]').fill(password);
  if (!(await p.locator('input[name="acceptTerms"]').isChecked())) await p.locator('input[name="acceptTerms"]').check();
  await f.locator('button[type="submit"]').click({ timeout: 10000 });
  await p.waitForTimeout(2500);
  return { ctx, p };
}

const user = async (email) => (await sql`SELECT u.id, w.available_usd, w.rewards_usd, u.disabled_at FROM "user" u LEFT JOIN wallet w ON w.user_id = u.id WHERE u.email = ${email}`)[0];
const round = async () => (await sql`SELECT id, total_raised_usd, holder_count FROM round WHERE slug = 'expo-pack'`)[0];
const holding = async (uid) => Number((await sql`SELECT coalesce(sum(balance),0) AS b FROM holding h JOIN project p ON p.id = h.project_id WHERE h.user_id = ${uid} AND p.symbol = 'ATQM'`)[0].b);

const DEMO = "demo@atomquantumvault.test";
const demo0 = await user(DEMO);
const round0 = await round();
const hold0 = await holding(demo0.id);

async function adminSession(email = process.env.ADMIN_EMAIL, password = process.env.ADMIN_PASSWORD) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("  page error:", e.message));
  await p.goto(`${BASE}/admin`, { waitUntil: "networkidle" });
  await p.getByLabel("Email").fill(email);
  await p.getByLabel("Password").fill(password);
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.waitForTimeout(2000);
  return { ctx, p };
}

/* 1. Admin is separate from user accounts --------------------------- */
const c = await session(DEMO, "demo12345");
await c.p.goto(`${BASE}/admin`, { waitUntil: "networkidle" });
check("signed-in customer visiting /admin gets the admin login", new URL(c.p.url()).pathname === "/admin/login");
await c.p.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
check("no Admin link in the app", (await c.p.locator('a[href="/admin"]').count()) === 0);
const bad = await adminSession(process.env.ADMIN_EMAIL, "wrong-password-1");
check("wrong admin password rejected", (await bad.p.getByText("Wrong email or password.").count()) > 0 && new URL(bad.p.url()).pathname === "/admin/login");
await bad.ctx.close();
const asUser = await adminSession(DEMO, "demo12345");
check("user credentials don't open admin", new URL(asUser.p.url()).pathname === "/admin/login");
await asUser.ctx.close();
const forged = await b.newContext();
await forged.addCookies([{ name: "bf_admin", value: "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbiJ9.x", url: BASE }]);
const fp = await forged.newPage();
await fp.goto(`${BASE}/admin/users`, { waitUntil: "networkidle" });
check("forged admin cookie rejected", new URL(fp.url()).pathname === "/admin/login");
await forged.close();

/* 2. Customer creates a crypto payment order ------------------------ */
await c.p.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
await c.p.getByRole("button", { name: "Join" }).click();
const buy = c.p.getByRole("dialog", { name: "Collective purchase" });
await buy.getByRole("button", { name: "Next" }).click();
await buy.getByLabel("Purchase amount in USD").fill("2000");
await buy.getByRole("button", { name: "Next" }).click();
await buy.getByText("Waiting for payment").waitFor({ timeout: 15000 });
const [order] = await sql`SELECT * FROM payment_order WHERE user_id = ${demo0.id} ORDER BY created_at DESC LIMIT 1`;
check("pending order saved with server-computed amount", order?.status === "pending" && money(order.amount_usd) === "2000.00" && money(order.pay_amount) === "2000.00", order ? `${order.reference} ${order.pay_amount} ${order.currency}` : "none");
const shownRef = await buy.getByText(order.reference).count();
check("order reference shown to the buyer", shownRef > 0);

// Going back and forward with the same details must not create a duplicate.
await buy.getByRole("button", { name: "Back" }).click();
await buy.getByRole("button", { name: "Next" }).click();
await buy.getByText("Waiting for payment").waitFor({ timeout: 15000 });
const [{ n: pendingCount }] = await sql`SELECT count(*)::int AS n FROM payment_order WHERE user_id = ${demo0.id} AND status = 'pending'`;
check("re-submitting reuses the pending order", pendingCount === 1, `${pendingCount} pending`);

const [{ n: inHistory }] = await sql`SELECT count(*)::int AS n FROM payment_order WHERE id = ${order.id}`;
await c.p.goto(`${BASE}/dashboard/history`, { waitUntil: "networkidle" });
check("pending order listed in History", (await c.p.getByText(order.reference).count()) > 0 && inHistory === 1);

/* 3. Admin confirms it ---------------------------------------------- */
const a = await adminSession();
check("admin signs in at /admin", new URL(a.p.url()).pathname === "/admin");
await a.p.goto(`${BASE}/admin/payments`, { waitUntil: "networkidle" });
const row = a.p.locator("tr", { hasText: order.reference });
await row.getByRole("button", { name: "Confirm" }).click();
await row.getByPlaceholder("Transaction hash (optional)").fill("0xtest-hash-123");
await row.getByRole("button", { name: "Confirm payment" }).click();
for (let i = 0; i < 30; i++) {
  if ((await sql`SELECT status FROM payment_order WHERE id = ${order.id}`)[0].status === "paid") break;
  await a.p.waitForTimeout(500);
}

const [paid] = await sql`SELECT * FROM payment_order WHERE id = ${order.id}`;
const [contrib] = await sql`SELECT * FROM contribution WHERE external_ref = ${order.reference}`;
const demo1 = await user(DEMO);
const round1 = await round();
const hold1 = await holding(demo0.id);
check("order marked paid by the admin", paid.status === "paid" && paid.tx_hash === "0xtest-hash-123" && paid.contribution_id === contrib?.id);
check("exactly one contribution recorded", (await sql`SELECT count(*)::int AS n FROM contribution WHERE external_ref = ${order.reference}`)[0].n === 1);
check("crypto payment does not touch the wallet", money(demo1.available_usd) === money(demo0.available_usd), `${demo0.available_usd} -> ${demo1.available_usd}`);
check("round total +2000", money(round1.total_raised_usd - round0.total_raised_usd) === "2000.00");
check("tokens credited at the round price", Math.abs(hold1 - hold0 - 2000 / Number(contrib.price_per_token_usd)) < 0.01, `+${(hold1 - hold0).toFixed(2)} ATQM`);
check("admin action audited", (await sql`SELECT count(*)::int AS n FROM admin_action WHERE action = 'payment.confirm' AND details->>'orderId' = ${order.id}`)[0].n === 1);

// The buyer's open payment step updates on its own (5s polling).
await c.p.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
const [{ n: stillPending }] = await sql`SELECT count(*)::int AS n FROM payment_order WHERE user_id = ${demo0.id} AND status = 'pending'`;
check("no pending orders left for the buyer", stillPending === 0);

/* 4. Admin top-up and over-deduction -------------------------------- */
await a.p.goto(`${BASE}/admin/users/${demo0.id}`, { waitUntil: "networkidle" });
const form = a.p.locator("form", { has: a.p.locator('input[name="reason"]') }).first();
await form.locator('input[name="amountUsd"]').fill("500");
await form.locator('input[name="reason"]').fill("Bank transfer received, test");
await form.getByRole("button", { name: "Top up balance" }).click();
await a.p.getByText(/Added \$500\.00 to the wallet/).waitFor({ timeout: 15000 });
const demo2 = await user(DEMO);
check("admin top-up credits the wallet", money(demo2.available_usd - demo1.available_usd) === "500.00", `${demo1.available_usd} -> ${demo2.available_usd}`);
const [dep] = await sql`SELECT * FROM ledger_entry WHERE user_id = ${demo0.id} AND kind = 'deposit' ORDER BY created_at DESC LIMIT 1`;
check("top-up written to the ledger with the reason", dep?.metadata?.reason === "Bank transfer received, test");

await form.getByRole("button", { name: "Deduct" }).click();
await form.locator('input[name="amountUsd"]').fill("99999999");
await form.locator('input[name="reason"]').fill("Over-deduction test");
await form.getByRole("button", { name: "Deduct from balance" }).click();
await a.p.waitForTimeout(2000);
const demo3 = await user(DEMO);
check("deduction can't go below zero", money(demo3.available_usd) === money(demo2.available_usd));

/* 5. Referral claim and pay-with-referral-balance ------------------- */
const [{ s: unclaimed0 }] = await sql`SELECT coalesce(sum(reward_usd),0) AS s FROM referral_reward WHERE referrer_user_id = ${demo0.id} AND claimed_at IS NULL`;
await c.p.goto(`${BASE}/dashboard/referrals`, { waitUntil: "networkidle" });
await c.p.getByRole("button", { name: "Claim" }).click();
await c.p.getByText(/Claimed \$/).waitFor({ timeout: 15000 });
const demo4 = await user(DEMO);
check("claim moves rewards to referral balance", money(demo4.rewards_usd - demo3.rewards_usd) === money(unclaimed0), `+${unclaimed0}`);
check("nothing left unclaimed", (await sql`SELECT count(*)::int AS n FROM referral_reward WHERE referrer_user_id = ${demo0.id} AND claimed_at IS NULL`)[0].n === 0);

// Admin tops up the referral balance so the buyer can pay with it.
await a.p.goto(`${BASE}/admin/users/${demo0.id}`, { waitUntil: "networkidle" });
const f2 = a.p.locator("form", { has: a.p.locator('input[name="reason"]') }).first();
await f2.locator('select[name="balance"]').selectOption("rewards");
await f2.locator('input[name="amountUsd"]').fill("1000");
await f2.locator('input[name="reason"]').fill("Promo credit test");
await f2.getByRole("button", { name: "Top up balance" }).click();
await a.p.getByText(/Added \$1,000\.00 to the referral balance/).waitFor({ timeout: 15000 });
const demo5 = await user(DEMO);

await c.p.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
await c.p.getByRole("button", { name: "Join" }).click();
const buy2 = c.p.getByRole("dialog", { name: "Collective purchase" });
await buy2.getByRole("button", { name: "Next" }).click();
await buy2.getByRole("button", { name: /PayX/ }).click();
await buy2.getByRole("button", { name: /Referral balance/ }).click();
await buy2.getByLabel("Purchase amount in USD").fill("1000");
await Promise.all([c.p.waitForURL(/receipt/, { timeout: 20000 }), buy2.getByRole("button", { name: "Next" }).click()]);
const demo6 = await user(DEMO);
check("paying with referral balance debits it", money(demo5.rewards_usd - demo6.rewards_usd) === "1000.00", `${demo5.rewards_usd} -> ${demo6.rewards_usd}`);
check("wallet untouched by referral payment", money(demo6.available_usd) === money(demo5.available_usd));

/* 6. Disable / enable ----------------------------------------------- */
await a.p.goto(`${BASE}/admin/users/${demo0.id}`, { waitUntil: "networkidle" });
await a.p.getByPlaceholder("Reason for disabling").fill("Test disable");
await a.p.getByRole("button", { name: "Disable account" }).click();
await a.p.getByText(/Account disabled/).waitFor({ timeout: 15000 });
await c.p.goto(`${BASE}/dashboard`);
check("disabled user is locked out immediately", new URL(c.p.url()).pathname === "/login" && (await c.p.getByText("This account has been disabled").count()) > 0, c.p.url());
const relog = await session(DEMO, "demo12345");
check("disabled user can't sign in", new URL(relog.p.url()).pathname === "/login");
await relog.ctx.close();
await a.p.reload({ waitUntil: "networkidle" });
await a.p.getByRole("button", { name: "Enable account" }).click();
await a.p.getByText("Account enabled.").waitFor({ timeout: 15000 });
check("re-enabled", (await user(DEMO)).disabled_at === null);

/* 7. Edit and delete a user ------------------------------------------ */
await a.p.goto(`${BASE}/admin/users/${demo0.id}`, { waitUntil: "networkidle" });
const edit = a.p.locator("form", { has: a.p.getByRole("button", { name: "Save details" }) });
await edit.getByLabel("Name", { exact: true }).fill("Demo Renamed");
await edit.getByRole("button", { name: "Save details" }).click();
await edit.getByText("Details saved.").waitFor({ timeout: 10000 });
check("admin edits user details", (await sql`SELECT name FROM "user" WHERE id = ${demo0.id}`)[0].name === "Demo Renamed");
await edit.getByLabel("Email", { exact: true }).fill("chrisalden@atomquantumvault.test");
await edit.getByRole("button", { name: "Save details" }).click();
await edit.getByText("Another account already uses that email.").waitFor({ timeout: 10000 });
check("duplicate email refused", (await sql`SELECT email FROM "user" WHERE id = ${demo0.id}`)[0].email === DEMO);

const [victim] = await sql`SELECT id, email FROM "user" WHERE email <> ${DEMO} ORDER BY created_at DESC LIMIT 1`;
await a.p.goto(`${BASE}/admin/users/${victim.id}`, { waitUntil: "networkidle" });
await a.p.getByRole("button", { name: "Delete user…" }).click();
const del = a.p.getByRole("alertdialog", { name: "Confirm delete" });
await del.getByLabel(/to confirm/).fill("not-the-email");
await del.getByRole("button", { name: "Type to confirm" }).click();
await del.getByText(/exactly to confirm/).waitFor({ timeout: 10000 });
check("delete needs the email typed", (await sql`SELECT count(*)::int AS n FROM "user" WHERE id = ${victim.id}`)[0].n === 1);
await del.getByLabel(/to confirm/).fill(victim.email);
await Promise.all([a.p.waitForURL(/\/admin\/users\?deleted=1/, { timeout: 15000 }), del.getByRole("button", { name: "Delete forever" }).click()]);
check("user deleted", (await sql`SELECT count(*)::int AS n FROM "user" WHERE id = ${victim.id}`)[0].n === 0);
check("deletion kept in audit log", (await sql`SELECT count(*)::int AS n FROM admin_action WHERE action = 'user.delete' AND details->>'email' = ${victim.email}`)[0].n === 1);

/* 8. Wallet addresses -------------------------------------------- */
const ETH = "0x52908400098527886E0F7030069857D2E4169EE7";
await a.p.goto(`${BASE}/admin/wallets`, { waitUntil: "networkidle" });
const tronForm = a.p.locator("form", { has: a.p.getByLabel("USDT Ethereum (ERC-20) address") });
await tronForm.getByLabel("USDT Ethereum (ERC-20) address").fill("TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf");
await tronForm.getByRole("button", { name: "Save" }).click();
await tronForm.getByText(/needs an address starting with 0x/).waitFor({ timeout: 10000 });
check("wrong-network address rejected", (await sql`SELECT count(*)::int AS n FROM pay_address`)[0].n === 0);
await tronForm.getByLabel("USDT Ethereum (ERC-20) address").fill(ETH);
await tronForm.getByRole("button", { name: "Save" }).click();
await tronForm.getByText(/Address saved/).waitFor({ timeout: 10000 });
check("address saved", (await sql`SELECT address FROM pay_address WHERE currency='USDT' AND network='Ethereum (ERC-20)'`)[0]?.address === ETH);

const c2 = await session(DEMO, "demo12345");
await c2.p.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
await c2.p.getByRole("button", { name: "Join" }).click();
const buy3 = c2.p.getByRole("dialog", { name: "Collective purchase" });
await buy3.getByRole("button", { name: "Next" }).click();
await buy3.getByLabel("Purchase amount in USD").fill("1000");
await buy3.getByRole("button", { name: "Next" }).click();
await buy3.getByText("Waiting for payment").waitFor({ timeout: 15000 });
const [o3] = await sql`SELECT deposit_address, network FROM payment_order WHERE user_id = ${demo0.id} ORDER BY created_at DESC LIMIT 1`;
check("buyer is shown the saved address", o3.network !== "Tron (TRC-20)" || o3.deposit_address === ETH, `${o3.network} ${o3.deposit_address}`);

await a.p.reload({ waitUntil: "networkidle" });
await a.p.locator("form", { has: a.p.getByLabel("USDT Ethereum (ERC-20) address") }).getByRole("button", { name: "Turn off" }).click();
await a.p.getByText(/Turned off/).waitFor({ timeout: 10000 });
check("address can be turned off", (await sql`SELECT enabled FROM pay_address WHERE currency='USDT' AND network='Ethereum (ERC-20)'`)[0].enabled === false);
check("wallet changes audited", (await sql`SELECT count(*)::int AS n FROM admin_action WHERE action LIKE 'address.%'`)[0].n === 2);

/* 9. Admin pages render --------------------------------------------- */
for (const route of ["/admin", "/admin/users", "/admin/users?q=demo", "/admin/payments?status=all", "/admin/transactions?kind=deposit", "/admin/audit", "/admin/wallets"]) {
  const r = await a.p.goto(`${BASE}${route}`);
  check(`admin page ${route}`, r.status() === 200);
}

/* 10. Logout ------------------------------------------------------- */
await a.p.goto(`${BASE}/admin`, { waitUntil: "networkidle" });
await Promise.all([a.p.waitForURL(/\/admin\/login/), a.p.getByRole("button", { name: "Log out" }).click()]);
await a.p.goto(`${BASE}/admin/payments`, { waitUntil: "networkidle" });
check("after logout /admin needs sign-in again", new URL(a.p.url()).pathname === "/admin/login");
check("logins audited", (await sql`SELECT count(*)::int AS n FROM admin_action WHERE action IN ('admin.login', 'admin.login_failed', 'admin.logout')`)[0].n >= 4);

// Leave address settings as we found them.
await sql`DELETE FROM pay_address WHERE currency = 'USDT' AND network = 'Ethereum (ERC-20)' AND address = ${ETH}`;

await b.close();
await sql.end();
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
