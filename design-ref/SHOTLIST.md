# Screenshot shot list

Drop files into the matching folder. Name them with the number prefix below,
e.g. `03-app/3.1-dashboard-overview.png`. Full-page captures, not viewport crops.

How to capture full-page in Chrome:
  F12 -> Ctrl+Shift+P -> type "screenshot" -> "Capture full size screenshot"
Set browser width to ~1440px for desktop shots before capturing.

Personal data: crop or blur balances, email, username if you want.
I only need layout, spacing, color, and component shape.

---

## TIER 1 - blocks me, I cannot see these at all (do these first)

03-app/
  3.1  Dashboard / overview (the main landing after login)
  3.2  Portfolio page - holdings, charts, value
  3.3  Staking page - lock periods, active positions, rewards
  3.4  Referrals page - invite link, invited users, rewards
  3.5  AI assistant - open chat with a real conversation visible
  3.6  Token detail page, logged in - /tokens/atqm with the pack card live
       (this is the most important single shot - all the numbers render here)
  3.7  Buy / purchase flow - every step, including confirm + success screens
  3.8  Account / settings page
  3.9  Transactions or activity history
  3.10 The app's sidebar or nav, expanded

02-auth/
  2.1  Login page
  2.2  Register page
  2.3  Password reset

## TIER 2 - useful, I have structure but not the look

01-public/
  1.1  Landing page, full length, top to bottom
  1.2  Tokens list page (/tokens)
  1.3  A second token detail page, logged out
  1.4  Media page (/media)
  1.5  Footer close-up

## TIER 3 - polish, send later if it is a hassle

04-states/
  4.1  Any modal or dialog open
  4.2  The "Products" nav dropdown expanded
  4.3  An empty state (zero holdings, no referrals)
  4.4  A loading or skeleton state
  4.5  Any error or validation message
  4.6  Notification / toast

05-mobile/
  5.1  Landing on phone width
  5.2  Dashboard on phone width
  5.3  Mobile nav / hamburger open

---

## Better than screenshots, if you can

A screen recording walking through: login -> dashboard -> token page ->
buy flow -> staking -> AI chat. 60-90 seconds. Captures transitions,
hover states, and modals that stills miss. .mp4 or .webm in this folder.
