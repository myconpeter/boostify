# My List — things we need from outside

Everything here has to come from you, the client, or a provider. The code is
ready to take each item; it just can't be invented.

**How to use this file:** fill in the blank next to each item (or attach the file),
tick the box, and send it back. Secret keys (marked 🔒) should **not** be written in
this file or sent over chat. Put them straight into `.env.local` locally, or into
Vercel → Project → Settings → Environment Variables for the live site.

Priority: 🔴 needed before launch · 🟡 needed for a full demo · ⚪ nice to have

---

## 1. Payments and wallet addresses 🔴

Right now every deposit address on the buy screen is a fake **"do-not-send"**
placeholder, and payments are simulated (`SETTLEMENT_MODE=mock`).

**Choose one approach:**

- [ ] **A. Payment provider (recommended).** A crypto payment gateway that creates a
      fresh address for each order and tells us when the payment arrives.
      Their screens mention **PayX** and **TronLink**.
      - Provider name: ______
      - 🔒 API key / secret: (send privately)
      - 🔒 Webhook signing secret: (send privately)
      - Sandbox / test account available? ______
- [ ] **B. Fixed wallet addresses** (simpler, but payments must be matched by hand).
      One receiving address per currency + network:

| Currency | Network | Receiving address |
|---|---|---|
| USDT | Ethereum (ERC-20) | |
| USDT | Tron (TRC-20) | |
| USDT | BSC (BEP-20) | |
| USDC | Ethereum (ERC-20) | |
| USDC | BSC (BEP-20) | |
| BNB | BSC (BEP-20) | |
| TRX | Tron (TRC-20) | |
| BTC | Bitcoin | |
| ETH | Ethereum (ERC-20) | |

> With option B, everything is ready: an admin signs in, opens
> **Admin → Wallets** (`/admin/wallets`), pastes each address and presses Save.
> Addresses are checked for the right format, can be turned off or replaced at
> any time, and every change is in the audit log. Buyers' orders get a reference
> like `BF-1A2B3C4D`; the admin checks the wallet and presses **Confirm** in
> **Admin → Payments**.

Also confirm:
- [ ] Is this the full list of currencies and networks? Add or remove any: ______
- [ ] **Multipliers:** BTC ×1.5 and ETH ×2.3 are copied from their screen. Are these correct, and what exactly do they multiply? ______
- [ ] **Exchange rates:** which price feed should convert USD to BTC/ETH/BNB/TRX (e.g. CoinGecko, Binance)? ______
- [ ] **Confirmations:** how many confirmations count as "paid" for each network? ______
- [ ] **Underpaid / overpaid / late payments:** what should happen in each case? ______
- [ ] **Referral balance as payment:** can rewards pay for the whole purchase, or only part of it? ______

## 2. Accounts and keys 🔴

- [ ] 🔒 **Google sign-in:** OAuth Client ID and Secret, from Google Cloud Console.
      Redirect URI to register: `https://YOURDOMAIN/api/auth/callback/google`
      → `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`
- [ ] 🔒 **AUTH_SECRET** for the live site. Generate a new random one; never reuse the local one.
- [ ] 🔒 **Admin login** for the live site: choose the admin email and a long password, set them in the
      hosting settings as `ADMIN_EMAIL`, `ADMIN_PASSWORD`, plus a random `ADMIN_SECRET`
      (`openssl rand -base64 32`). The admin page is `/admin`. Changing the password signs the admin out everywhere.
- [ ] **"Continue with Wallet":** which wallets (MetaMask, TronLink, WalletConnect…)?
      🔒 For WalletConnect: Project ID from cloud.walletconnect.com.
- [ ] 🔒 **AI assistant (iXo / "Ask Atom Quantum Vault AI"):** Anthropic API key → `ANTHROPIC_API_KEY`
- [ ] **Database:** Supabase or Vercel Postgres project. 🔒 Connection string → `DATABASE_URL`
- [ ] **Hosting:** Vercel account / team access for deployment.
- [ ] **Domain name:** ______, plus access to its DNS settings.

## 3. Email 🔴 (after the domain is bought)

Provider decided: **Resend**. Waiting on the domain.

- [ ] Domain name bought: ______
- [ ] Resend account; add the domain there and paste its 3 DNS records at the domain registrar.
- [ ] 🔒 Resend API key → Vercel as `RESEND_API_KEY`
- [ ] "From" address, e.g. `no-reply@yourdomain.com`: ______

What gets built once that's in place:
1. **Email verification by code (OTP).** A new account must confirm its email with a 6-digit code; it is not automatic.
2. **Forgot password** sends a real reset code.
3. **Email 2FA** (optional, switched on in Settings): after the password, a code is emailed. No authenticator app.
4. **Weekly announcement email** sent automatically to every user (no manual work each week), with an unsubscribe link.
   Decided: everyone gets it by default and can unsubscribe. Content is generated automatically from each
   user's own week (purchases, tokens, referral earnings, round progress); nobody writes anything by hand.

## 4. Legal and company details 🔴

The Privacy, Cookie and Terms pages currently say `[Operator legal name]`,
`[Registered address]` and so on (in `src/content/legal.ts`).

- [ ] Company legal name: ______
- [ ] Registered address: ______
- [ ] Privacy contact email: ______
- [ ] Legal contact email: ______
- [ ] Governing jurisdiction: ______
- [ ] Final Privacy Policy, Cookie Policy and Terms of Use text, reviewed by a lawyer
      (PDF or Word is fine; I'll put it into the viewer).
- [ ] Risk disclosure wording for the buy screens: ______
- [ ] KYC / AML: is identity verification required? If yes, which provider (Sumsub, Onfido, Persona…)? 🔒 API key

## 5. Brand 🟡

- [ ] **Final name and logo.** Atom Quantum Vault is used only for the client demo; the name lives in `src/lib/brand.ts`.
      Logo files: SVG, plus PNG at 512px. Favicon: .ico or 512px PNG.
- [ ] Brand colours, if they change from the current yellow `#f4cf03`.
- [ ] Rights to every image and video now taken from the reference site (`public/ref/`).
      Before launch these must be **your own** assets or licensed ones.

## 6. Social and contact links 🟡

About 90 buttons currently go nowhere (`#`). Send the real addresses:

| Where | Link |
|---|---|
| Atom Quantum Vault Telegram (footer, chat "Start Conversation") | |
| Manager contact (Connect / Manager card): Telegram, WhatsApp, or a live-chat tool? | |
| ATQM: Telegram | |
| JGGL: Telegram / Instagram / Facebook / X / Discord / Website | |
| ATLA (Atleta): Telegram / Instagram / Facebook / X / Discord / Website | |
| ARTEKI: Telegram / Instagram / Facebook / Website | |
| IMBA: Telegram / Instagram / Facebook / X / Discord / Website | |
| JGGL "ecosystem deck", "View token strategy" | |
| Whitepaper + Detailed Tokenomics PDFs (JGGL, ATLA, IMBA) | |
| "Read more" (ATLA ×4), "Explore ARENA" | |
| Device "Explore" pages (AGTECH ×8), "See the apps" (MOBILE) | |
| silver.atomquantumvault.org (Silver Code page) | |
| Buy $JGGL / $ATLA exchange links | |

## 7. Business rules and real numbers 🟡

I matched their screens, but some values are placeholders or my best guess:

- [ ] **Packs and rounds:** prices, targets, minimums, end dates, price ladder (EXPO Pack, ATQM pack, Legion Race packs).
- [ ] **Silver Codes, Gift codes, Promo codes:** how are they issued, what does each one give, and do they expire?
- [ ] **Referral reward:** currently 5%. Real rate and rules: ______
- [ ] **Levels** (Insider → Partner…): thresholds and benefits for each level.
- [ ] **Staking:** APY, minimum stake and lock period per token (screens show 40% / 30%).
- [ ] **Vesting:** schedules for JGGL, ATLA and TEKI (currently "Coming soon").
- [ ] **Claim:** how claims are processed and how long they take.
- [ ] **Migrate:** what migrating $JGGL / $ATLA / $TEKI / $IMBA to ATQM means. Rate, steps, and the screen.
- [ ] **Legion Race:** scoring rules, timer rules, multipliers, how a buyer's US state is captured.
- [ ] **Numbers I filled in** (their counters showed "0" in the screenshots): AGTECH $2.1T / $113M / 14% / 28; ARTEKI 3.5x / 60% / 12M / 40; Expo 40+ / 2,000+ / 30+.
- [ ] **Text I wrote:** iXo and Cognisphere tabs (landing), collapsed FAQ answers, guide slides after Overview.
- [ ] **Token market prices** for the Tokens page: where should live prices come from? ______

## 8. Content and translation ⚪

- [ ] Japanese translation checked by a native speaker (header, footer, landing page).
- [ ] Japanese text for product pages and legal pages (still English).
- [ ] Videos: the Expo videos and product films are too large for the site (25–142 MB).
      Send YouTube/Vimeo links, or let us host them on a video service.
- [ ] Media articles: the full list of news and media items with images and dates.

## 9. Still need screenshots of ⚪

- [ ] Migrate flow
- [ ] AI assistant (iXo) with a conversation
- [ ] "About token" page from the dashboard
- [ ] Silver Code entered successfully, and the purchase confirmed / success screen
- [ ] "Signing you in..." page (optional)
- [ ] Phone (mobile) versions of the main pages

---

When the items in sections 1–4 arrive, the site can go from demo to real.
Until then it stays in demo mode and no real money can move.
