# Status and roadmap

Updated 2026-11-19.

## Built and verified

- [x] Project scaffold: Next.js 16, Tailwind v4, shadcn/ui, Drizzle, Auth.js
- [x] Full database schema (24 tables) pushed and seeded
- [x] Brand layer with per-project accent theming
- [x] Marketing landing page, all sections
- [x] Header / footer / theme switcher (light, dark, system)
- [x] Login, register, password-reset pages
- [x] Google OAuth + email/password auth, route protection via proxy
- [x] Dashboard overview: stats, portfolio chart, open round, holdings, activity
- [x] Round detail page with milestone price ladder
- [x] Purchase flow, verified end to end (7/7 assertions pass)

## Next up

- [ ] Portfolio page (full holdings table, per-project breakdown)
- [ ] Staking: plan selection, lock, accrual display, unstake
- [ ] Referrals: invite link, invited list, reward history
- [ ] Activity / transaction history page
- [ ] Settings: profile, password change, balance top-up
- [ ] Token catalog `/tokens` and per-project detail pages
- [ ] Legion Race: factions, live timer, pack tiers, purchase feed
- [ ] Media page
- [ ] AI assistant wired to Claude with portfolio context
- [ ] Legal pages (placeholders currently 404)

## Deliberately unfinished before launch

These are known gaps, not oversights. Each needs a decision or a provider.

### Settlement
`SETTLEMENT_MODE=mock` records against the internal ledger and confirms
instantly. No real money moves. Going live needs a payment provider or
chain integration implemented against `SettlementProvider` in
`src/lib/settlement.ts`.

### Email
Password reset renders but sends nothing. Needs a mail provider (Resend,
Postmark, SES) plus a token table and expiry handling.

### Identity and compliance
No KYC/AML, no sanctions screening, no jurisdiction gating, no
suitability checks. A platform taking money for token allocations will
almost certainly need some or all of these. This is a legal question
before it is an engineering one.

### Abuse and safety
- No rate limiting on auth or purchase endpoints
- No idempotency key on purchase (a double-submit could double-charge;
  the form guards in UI but not at the API level)
- No CSRF beyond what Auth.js provides
- No audit log of admin actions
- `isAdmin` exists on the user table but nothing enforces it yet

### Data correctness
- Portfolio history is derived, not snapshotted. Add a
  `portfolio_snapshot` table and a daily job for real history.
- Market prices are static seed values. Needs a price feed.
- Stake rewards accrue on read, not on a schedule. Fine for display,
  but a cron job should materialise them before anyone withdraws.

### Legal copy
Terms, Privacy, Cookie and Risk pages are linked but not written. The FAQ
copy is placeholder and makes claims about pricing mechanics that need
checking against whatever the real offer turns out to be.

### Performance
`cacheComponents` is off in `next.config.ts`. Turning it on means wrapping
dynamic data in `<Suspense>` or marking queries `"use cache"`. Worth doing
once screens settle.

## Known minor issues

- `npm audit` reports 4 moderate advisories, all from `drizzle-kit`'s
  dev-time esbuild dependency. Not in the production bundle.
- Seed data includes one test purchase from the end-to-end run, so the
  round total is $13,420,250 rather than a round $13.42M. Re-run
  `npm run db:seed` to reset.
