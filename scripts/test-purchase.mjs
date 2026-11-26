/**
 * End-to-end check of the purchase flow against the running dev server.
 * Signs in as the demo user, buys into the open round, and verifies that
 * wallet, holding, round total and ledger all moved consistently.
 */
import { chromium } from "playwright-core";
import postgres from "postgres";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const sql = postgres(process.env.DATABASE_URL, { prepare: false });

const EXECUTABLE = path.join(
  process.env.HOME,
  ".cache/ms-playwright/chromium-1228/chrome-linux64/chrome",
);

function money(v) {
  return Number(v).toFixed(2);
}

async function snapshot(email) {
  const [user] = await sql`SELECT id FROM "user" WHERE email = ${email}`;
  const [wallet] = await sql`SELECT * FROM wallet WHERE user_id = ${user.id}`;
  const [round] = await sql`SELECT * FROM round WHERE slug = 'expo-pack'`;
  const [holding] = await sql`
    SELECT * FROM holding
    WHERE user_id = ${user.id} AND project_id = ${round.project_id}`;
  const [{ count: ledgerCount }] = await sql`
    SELECT count(*)::int AS count FROM ledger_entry WHERE user_id = ${user.id}`;
  const [{ count: contribCount }] = await sql`
    SELECT count(*)::int AS count FROM contribution WHERE user_id = ${user.id}`;

  return {
    userId: user.id,
    available: Number(wallet.available_usd),
    roundRaised: Number(round.total_raised_usd),
    roundHolders: round.holder_count,
    balance: Number(holding?.balance ?? 0),
    ledgerCount,
    contribCount,
  };
}

const AMOUNT = 1000;

console.log("--- BEFORE ---");
const before = await snapshot("demo@atomquantumvault.test");
console.log(before);

const browser = await chromium.launch({
  executablePath: EXECUTABLE,
  args: ["--no-sandbox"],
});
const page = await browser.newPage();

await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
// Sign-in requires the terms checkbox, which sits outside the form.
await page.locator('input[name="acceptTerms"]').check();
const form = page.locator('form:has(input[name="password"])');
await form.locator('input[name="email"]').fill("demo@atomquantumvault.test");
await form.locator('input[name="password"]').fill("demo12345");
await Promise.all([
  page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 }),
  form.locator('button[type="submit"]').click(),
]);
console.log("signed in ->", page.url());

await page.goto(`${BASE}/rounds/expo-pack/buy?amount=${AMOUNT}`, {
  waitUntil: "networkidle",
});

await page.locator('input[name="amountUsd"]').fill(String(AMOUNT));
await Promise.all([
  page.waitForURL(/receipt/, { timeout: 30000 }),
  page.locator('button[type="submit"]').click(),
]);
console.log("landed on ->", page.url());

await page.waitForTimeout(600);
await browser.close();

console.log("\n--- AFTER ---");
const after = await snapshot("demo@atomquantumvault.test");
console.log(after);

/* ---------------- assertions ---------------- */
const checks = [];
function check(name, pass, detail) {
  checks.push({ name, pass, detail });
}

check(
  "wallet debited by exactly the amount",
  money(before.available - after.available) === money(AMOUNT),
  `${before.available} -> ${after.available}`,
);
check(
  "round total raised increased by the amount",
  money(after.roundRaised - before.roundRaised) === money(AMOUNT),
  `${before.roundRaised} -> ${after.roundRaised}`,
);
check(
  "token balance increased",
  after.balance > before.balance,
  `${before.balance} -> ${after.balance}`,
);
check(
  "one contribution row added",
  after.contribCount === before.contribCount + 1,
  `${before.contribCount} -> ${after.contribCount}`,
);
check(
  "ledger entry written",
  after.ledgerCount > before.ledgerCount,
  `${before.ledgerCount} -> ${after.ledgerCount}`,
);
check(
  "holder count unchanged (already a holder)",
  after.roundHolders === before.roundHolders,
  `${before.roundHolders} -> ${after.roundHolders}`,
);

// Tokens received should match amount / current tier price.
const [tierRow] = await sql`
  SELECT price_per_token_usd FROM contribution
  WHERE user_id = ${after.userId} ORDER BY created_at DESC LIMIT 1`;
const price = Number(tierRow.price_per_token_usd);
const expectedTokens = AMOUNT / price;
const actualTokens = after.balance - before.balance;
check(
  "tokens received match amount / tier price",
  Math.abs(actualTokens - expectedTokens) < 0.01,
  `price ${price}, expected ${expectedTokens.toFixed(2)}, got ${actualTokens.toFixed(2)}`,
);

console.log("\n--- RESULTS ---");
let failed = 0;
for (const c of checks) {
  console.log(`${c.pass ? "PASS" : "FAIL"}  ${c.name}  (${c.detail})`);
  if (!c.pass) failed++;
}

await sql.end();
console.log(
  `\n${checks.length - failed}/${checks.length} passed`,
);
process.exit(failed > 0 ? 1 : 0);
