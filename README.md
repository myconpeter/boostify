# Atom Quantum Vault

A discovery platform for early-stage tokenised projects: browse projects,
join collective purchase rounds, stake, track a portfolio, and talk to an
AI assistant.

Single unified Next.js app. No separate services.

## Stack

| Concern  | Choice                                      |
| -------- | ------------------------------------------- |
| Framework| Next.js 16 (App Router, TypeScript)         |
| Styling  | Tailwind CSS v4 + shadcn/ui                 |
| Auth     | Auth.js v5 (Google OAuth + email/password)  |
| Database | Postgres via Drizzle ORM                    |
| Charts   | Recharts                                    |
| AI       | Anthropic SDK                               |
| Deploy   | Vercel                                      |

## Getting started

```bash
npm install
cp .env.example .env.local      # then fill it in - see below
npm run db:push                 # create the schema
npm run db:seed                 # load demo data
npm run dev
```

Open http://localhost:3000.

**Demo login:** `demo@atomquantumvault.test` / `demo12345`

### Local database

If you don't have a Postgres to point at, one container is enough:

```bash
docker run -d --name noble-pg \
  -e POSTGRES_PASSWORD=noble -e POSTGRES_USER=noble -e POSTGRES_DB=noble \
  -p 55432:5432 postgres:16-alpine
```

Then set `DATABASE_URL="postgresql://noble:noble@localhost:55432/noble"`.

### Environment variables

See `.env.example` for the annotated list. The ones that matter:

- `DATABASE_URL` - Supabase (transaction pooler, port 6543) or Vercel Postgres
- `AUTH_SECRET` - generate with `npx auth secret`
- `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` - Google Cloud Console credentials.
  Redirect URI: `<origin>/api/auth/callback/google`
- `ANTHROPIC_API_KEY` - for the AI assistant
- `SETTLEMENT_MODE` - `mock` (default) or `live`

## Scripts

| Command              | Does                                     |
| -------------------- | ---------------------------------------- |
| `npm run dev`        | Dev server                               |
| `npm run build`      | Production build                         |
| `npm run typecheck`  | `tsc --noEmit`                           |
| `npm run db:push`    | Push schema to the database              |
| `npm run db:seed`    | Reset and reseed demo data               |
| `npm run db:studio`  | Drizzle Studio                           |

Dev-only helpers in `scripts/`:

- `node scripts/shot.mjs /dashboard out.png --auth` - screenshot a page,
  optionally signed in as the demo user
- `node --env-file=.env.local scripts/test-purchase.mjs` - end-to-end check
  that a purchase moves wallet, holdings, round totals and ledger together

## Architecture notes

### Brand colour lives in one place

`src/app/globals.css` has a `ATOM QUANTUM VAULT BRAND LAYER` block. Change `--brand` and
`--brand-foreground` to rebrand the whole platform.

Each project carries a `themeKey` that maps to a `.theme-*` class. Wrapping
a page in `theme-med`, `theme-agtech` etc. reskins every descendant that
uses `bg-project` / `text-project`, which is how token pages take on their
own accent colour.

### Money is never a float in transit

Every monetary column is Postgres `numeric` and crosses the boundary as a
decimal string. `src/lib/money.ts` parses and formats; arithmetic happens
deliberately, not implicitly.

### Prices are resolved server-side, always

`src/lib/pricing.ts` walks a round's milestone ladder to find the active
tier. The purchase action re-reads the round and recomputes the price - a
price submitted by a client is never trusted.

### Settlement is behind an adapter

`src/lib/settlement.ts` defines `SettlementProvider`. Today `mock` records
against the internal ledger and confirms instantly, which exercises every
flow without real funds. Going live means adding one implementation and
flipping `SETTLEMENT_MODE`; callers don't change.

### The ledger is append-only

Every balance change writes a `ledger_entry`. Balances are derived state
that should always reconcile against it.

## Not production ready yet

This is a build-first repo. Before any launch, see `docs/ROADMAP.md` -
it lists what is deliberately unfinished (real settlement, email delivery,
KYC/AML, rate limiting, legal copy).
