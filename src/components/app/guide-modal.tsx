"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Box, ChevronLeft, ChevronRight, Coins, Copy, Database, Gift, History, House, MapPin, Puzzle, Search, Settings, ShoppingBasket, Trophy, Users, X } from "lucide-react";

import { RefImage } from "@/components/ref-image";
import { TokenIcon } from "@/components/token-icon";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const B = "text-[clamp(15px,0.95vw,18px)]";

export function openGuide() {
  window.dispatchEvent(new CustomEvent("open-guide"));
}

type Slide = { title: string; body: string; art: React.ReactNode; light?: boolean };
type Section = { id: string; label: string; icon: typeof House; slides: Slide[] };

const G = {
  atla: "linear-gradient(135deg,#5866ff,#2231d3)",
  jggl: "linear-gradient(135deg,#ff8a1f,#ff3d17)",
  teki: "linear-gradient(135deg,#6fd8ff,#36bdf0)",
  imba: "linear-gradient(135deg,#ff4f86,#d9174f)",
  atqm: "radial-gradient(circle at 40% 35%,#d9dade,#6d6f75 60%,#2a2b2f)",
};

const SECTIONS: Section[] = [
  {
    id: "intro",
    label: "Introduction",
    icon: MapPin,
    slides: [
      {
        title: "Welcome to Atom Quantum Vault",
        body: "Atom Quantum Vault is a platform where you can explore products, purchase tokens, join collective purchases, earn rewards, and manage your assets — all in one place. Your Dashboard helps you keep track of your assets, investments, rewards, and activity across the platform.",
        art: <CoinOrbit />,
        light: true,
      },
      {
        title: "Your Dashboard",
        body: "Your Dashboard is your personal control center for Atom Quantum Vault. Here you can track your balance and assets, manage tokens, access personal offers, join Collective Purchases, earn rewards, use Staking, and review your transaction history.",
        art: <DashboardArt />,
      },
    ],
  },
  {
    id: "overview",
    label: "Overview",
    icon: House,
    slides: [
      {
        title: "Your Atom Quantum Vault Overview",
        body: "Overview brings the most important information about your account together in one place. Quickly check your progress, balance, active Staking positions, Referral rewards, Collective Purchases, and recent transactions.",
        art: <OverviewArt />,
      },
      {
        title: "Your level",
        body: "Your level grows with the total you have paid. Each level unlocks new benefits — for example, Partner gives you private calls and pre-round allocations. Use Check to see what the next level needs.",
        art: <LevelArt />,
      },
      {
        title: "Staking and Referrals at a glance",
        body: "See your active Staking positions and the rewards your referrals have earned without leaving Overview. Use View staking or View referrals to open the full page.",
        art: <StakeRefArt />,
      },
      {
        title: "Recent activity",
        body: "The Collective purchases block shows the pool you can join right now, and Transaction History lists your latest purchases and migrations.",
        art: <PoolArt />,
      },
    ],
  },
  {
    id: "tokens",
    label: "Tokens",
    icon: Box,
    slides: [
      {
        title: "Your token balances",
        body: "Tokens shows every token you hold and every product available on Atom Quantum Vault. Tap the eye icon to hide or show a balance, About token to learn more, or the basket to buy.",
        art: <TokensArt />,
      },
      {
        title: "Activate a gift",
        body: "If someone bought a pack for you, they received a gift code. Use Activate a gift and enter the code to add the tokens to your balance.",
        art: <GiftArt />,
      },
    ],
  },
  {
    id: "offers",
    label: "My offers",
    icon: Puzzle,
    slides: [
      {
        title: "Personal offers",
        body: "Enter a promo code to check whether an offer is available to you. Offers you unlock appear in My offers, together with their terms and how long they last.",
        art: <OffersArt />,
      },
    ],
  },
  {
    id: "collective",
    label: "Collective",
    icon: Coins,
    slides: [
      {
        title: "Collective purchases",
        body: "Join a pack with other buyers. The price per token falls as the pack fills, and everyone in it settles at the same price. Track how much has been raised and what you have contributed.",
        art: <PoolArt />,
      },
      {
        title: "Buying in three steps",
        body: "Choose the pack, pick how you want to pay and enter the amount, then send the payment to the address shown. The status updates automatically once the payment is confirmed. A Silver Code adds its multiplier to your allocation.",
        art: <StepsArt />,
      },
    ],
  },
  {
    id: "referrals",
    label: "Referrals",
    icon: Users,
    slides: [
      {
        title: "Invite friends",
        body: "Copy your referral link and share it. When someone you invite buys a pack, you earn a bonus.",
        art: <ReferralArt />,
      },
      {
        title: "Claim and use your rewards",
        body: "Unclaimed rewards collect on the Referrals page. Claim them, then use them as a payment method for your next purchase on Atom Quantum Vault.",
        art: <RewardsArt />,
      },
    ],
  },
  {
    id: "staking",
    label: "Staking",
    icon: Database,
    slides: [
      {
        title: "Earn with Staking",
        body: "Stake eligible tokens to earn rewards at the APY shown on each card. You need at least the minimum stake in your available balance before you can start.",
        art: <StakingArt />,
      },
    ],
  },
  {
    id: "history",
    label: "History",
    icon: History,
    slides: [
      {
        title: "Every transaction in one place",
        body: "History lists your purchases, installments, pending payments and migrations. Search by hash, pack name or amount, and filter by type.",
        art: <HistoryArt />,
      },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    slides: [
      {
        title: "Settings",
        body: "Manage your username, email and password, choose your language and theme, and decide which notifications you receive. You can also log out from here.",
        art: <SettingsArt />,
      },
    ],
  },
];

export function GuideModal() {
  const [open, setOpen] = useState(false);
  const flat = useMemo(() => SECTIONS.flatMap((s, si) => s.slides.map((sl, i) => ({ ...sl, si, i, count: s.slides.length }))), []);
  const [idx, setIdx] = useState(0);
  const cur = flat[idx];

  useEffect(() => {
    const o = () => {
      setIdx(0);
      setOpen(true);
    };
    window.addEventListener("open-guide", o);
    return () => window.removeEventListener("open-guide", o);
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") setIdx((i) => Math.min(flat.length - 1, i + 1));
      if (e.key === "ArrowLeft") setIdx((i) => Math.max(0, i - 1));
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [open, flat.length]);

  const last = idx === flat.length - 1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="fixed inset-0 z-[95] flex items-center justify-center bg-black/30 p-4 backdrop-blur-[3px]">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.35, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[1132px]"
            role="dialog"
            aria-modal="true"
            aria-label="Atom Quantum Vault guide"
          >
            <button type="button" onClick={() => setOpen(false)} aria-label="Close guide" className="absolute -top-16 right-0 flex size-12 items-center justify-center rounded-full bg-white shadow-md sm:-right-8">
              <X className="size-5" />
            </button>
            <div className="grid max-h-[calc(100vh-110px)] overflow-hidden rounded-xl bg-white md:grid-cols-[252px_1fr]">
              <aside className="hidden overflow-y-auto border-r border-[#eceef1] px-8 py-8 md:block">
                <p className="text-[clamp(20px,1.3vw,24px)] text-[#252629]">Atom Quantum Vault guide</p>
                <nav className="mt-6 space-y-4">
                  {SECTIONS.map((s, si) => {
                    const active = cur.si === si;
                    const Icon = s.icon;
                    return (
                      <button key={s.id} type="button" onClick={() => setIdx(flat.findIndex((f) => f.si === si))} className="flex items-center gap-3 text-left">
                        <span className={cn("flex size-10 items-center justify-center rounded-lg", active ? "bg-[#fffbe5]" : "bg-[#f4f5f7]")}>
                          <Icon className={cn("size-[18px]", active ? "fill-[#f4cf03] text-[#f4cf03]" : "fill-[#c4c6cb] text-[#c4c6cb]")} strokeWidth={1.6} />
                        </span>
                        <span className={cn(B, active ? "text-[#252629]" : "text-[#7b7e85]")}>{s.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </aside>
              <div className="flex min-h-0 flex-col overflow-y-auto">
                <div className={cn("relative h-[clamp(260px,42vh,416px)] shrink-0 overflow-hidden", cur.light ? "bg-white" : "bg-[#f6f7f9]")}>
                  <AnimatePresence mode="wait">
                    <motion.div key={idx} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="absolute inset-0">
                      {cur.art}
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="px-8 pt-6 pb-6">
                  <AnimatePresence mode="wait">
                    <motion.div key={idx} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                      <p className="text-[clamp(20px,1.3vw,24px)] text-[#252629]">{cur.title}</p>
                      <p className={cn(B, "mt-3 text-[#7b7e85]")}>{cur.body}</p>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="mt-auto flex items-center justify-between gap-4 border-t border-[#eceef1] px-8 py-4">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => setIdx((i) => i - 1)}
                    className={cn(B, "flex h-14 w-[160px] items-center justify-center gap-3 rounded-lg bg-[#f6f7f9] text-[#252629] disabled:text-[#c4c6cb]")}
                  >
                    <ChevronLeft className="size-4" /> Back
                  </button>
                  <span className="flex gap-1.5">
                    {Array.from({ length: cur.count }).map((_, i) => (
                      <span key={i} className={cn("h-1 rounded-full transition-all", i === cur.i ? "w-10 bg-[#f4cf03]" : "w-4 bg-[#eceef1]")} />
                    ))}
                  </span>
                  <button
                    type="button"
                    onClick={() => (last ? setOpen(false) : setIdx((i) => i + 1))}
                    className={cn(B, "btn-ink flex h-14 w-[160px] items-center justify-center gap-3 rounded-lg")}
                  >
                    {last ? "Finish" : "Next"} {!last && <ChevronRight className="size-4" />}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Illustrations: small live mock-ups of each page                    */
/* ------------------------------------------------------------------ */

function Mock({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("rounded-lg bg-white p-5 shadow-[0_1px_0_#eceef1]", className)}>{children}</div>;
}

function Chart({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 140" className={className} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="gch" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#18c25a" stopOpacity=".3" />
          <stop offset="1" stopColor="#18c25a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 140 L50 90 L110 70 L150 52 L190 30 L250 32 L300 6 L360 18 V140Z" fill="url(#gch)" />
      <path d="M0 140 L50 90 L110 70 L150 52 L190 30 L250 32 L300 6 L360 18" fill="none" stroke="#18c25a" strokeWidth="1.5" />
      <line x1="150" x2="150" y1="0" y2="140" stroke="#18c25a" strokeWidth="1.5" />
      <circle cx="150" cy="52" r="4" fill="#fff" stroke="#18c25a" strokeWidth="1.5" />
    </svg>
  );
}

function Level({ amount = "$120K" }: { amount?: string }) {
  return (
    <>
      <p className="flex items-center gap-3 text-[20px] text-[#252629]">
        <span className="flex size-9 items-center justify-center rounded-md bg-[#fffbe5]">
          <Trophy className="size-4 fill-[#f4cf03] text-[#f4cf03]" />
        </span>
        Insider
        <span className="ml-auto text-[15px] text-[#b5b8bd]">
          Next lvl: <span className="text-[#252629]">Partner</span>
        </span>
      </p>
      <div className="mt-5 grid grid-cols-7 gap-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <span key={i} className="h-1.5 rounded-sm" style={{ background: i < 3 ? "repeating-linear-gradient(-55deg,#f4cf03 0 4px,#e6c303 4px 8px)" : "#eceef1" }} />
        ))}
      </div>
      <p className="mt-4 flex justify-between text-[16px] text-[#252629]">
        {amount}
        <span>
          <span className="text-[#b5b8bd]">$80K to</span> $200K
        </span>
      </p>
    </>
  );
}

function CoinOrbit() {
  const icons = [
    ["jggl", G.jggl, 0, 40],
    ["imba", G.imba, 25, 25],
    ["arteki", G.teki, 60, 2],
    ["atleta", G.atla, 66, 25],
    ["atleta", G.atla, 93, 33],
    ["imba", G.imba, 6, 66],
  ] as const;
  return (
    <div className="relative size-full">
      <svg viewBox="0 0 880 416" className="absolute inset-0 size-full" fill="none" preserveAspectRatio="none" aria-hidden>
        {[260, 340, 430].map((r) => (
          <ellipse key={r} cx="440" cy="560" rx={r + 160} ry={r + 120} stroke="#eef0f2" />
        ))}
      </svg>
      {icons.map(([slug, g, x, y], i) => (
        <motion.span key={i} className="absolute" style={{ left: `${x}%`, top: `${y}%` }} animate={{ y: [0, -6, 0] }} transition={{ duration: 4 + i * 0.4, repeat: Infinity, ease: "easeInOut" }}>
          <TokenIcon slug={slug} gradient={g} className="size-14 shadow-[0_8px_18px_-6px_rgb(0_0_0/.3)]" />
        </motion.span>
      ))}
      <RefImage k="guide-coin" tone="dark" className="absolute top-[38%] left-1/2 aspect-square w-[60%] max-w-[520px] -translate-x-1/2 rounded-full" imgClassName="object-cover" />
    </div>
  );
}

function DashboardArt() {
  return (
    <div className="grid size-full grid-cols-2 gap-2 p-10">
      <Mock className="flex flex-col p-0">
        <div className="p-6">
          <p className="text-[16px] text-[#7b7e85]">Total purchases</p>
          <p className="mt-6 text-[clamp(32px,3vw,56px)] text-[#252629]">$120,250</p>
        </div>
        <div className="mt-auto border-t border-[#eceef1] p-6">
          <Level />
        </div>
      </Mock>
      <Mock className="pr-0">
        <p className="text-[16px] text-[#b5b8bd]">Total balance - Market value</p>
        <p className="mt-2 text-[34px] text-[#252629]">
          $140K <span className="text-[22px] text-[#18c25a]">⌃12%</span>
        </p>
        <Chart className="mt-3 h-[60%] w-full" />
      </Mock>
    </div>
  );
}

function OverviewArt() {
  return (
    <div className="flex size-full flex-col gap-2 p-10 pb-0">
      <div className="grid grid-cols-[1fr_3fr] gap-2">
        <Mock className="flex flex-col justify-between">
          <p className="text-[clamp(28px,2.4vw,44px)] text-[#252629]">$120K</p>
          <p className="text-[14px] text-[#7b7e85]">Actual paid</p>
        </Mock>
        <Mock>
          <Level />
        </Mock>
      </div>
      <Mock className="flex-1 rounded-b-none pr-0">
        <p className="flex justify-between pr-5 text-[14px] text-[#b5b8bd]">
          Total balance - Market value <span className="text-[#252629]">Check ›</span>
        </p>
        <p className="mt-2 text-[28px] text-[#252629]">
          $120K <span className="text-[18px] text-[#18c25a]">⌃12%</span>
        </p>
        <Chart className="h-[50%] w-full" />
      </Mock>
    </div>
  );
}

function LevelArt() {
  const lv = [
    ["Starter", "$0 – $10K"],
    ["Member", "$10K – $80K"],
    ["Insider", "$80K – $200K"],
    ["Partner", "$200K+"],
  ];
  return (
    <div className="grid size-full grid-cols-4 items-center gap-2 p-10">
      {lv.map(([n, r], i) => (
        <Mock key={n} className={cn("flex h-[70%] flex-col justify-between", i === 2 && "ring-2 ring-[#f4cf03]")}>
          <span className={cn("flex size-10 items-center justify-center rounded-md", i <= 2 ? "bg-[#fffbe5]" : "bg-[#f4f5f7]")}>
            <Trophy className={cn("size-5", i <= 2 ? "fill-[#f4cf03] text-[#f4cf03]" : "fill-[#c4c6cb] text-[#c4c6cb]")} />
          </span>
          <div>
            <p className="text-[20px] text-[#252629]">{n}</p>
            <p className="text-[14px] text-[#7b7e85]">{r}</p>
          </div>
        </Mock>
      ))}
    </div>
  );
}

function StakeRefArt() {
  return (
    <div className="grid size-full grid-cols-2 gap-2 p-10">
      <Mock className="p-0">
        <p className="flex justify-between border-b border-[#eceef1] px-5 py-4 text-[18px]">
          Staking <span className="text-[14px]">View staking ›</span>
        </p>
        <div className="space-y-2 p-5">
          {[
            ["$L-ATLA", "40% APY", G.atla, "atleta"],
            ["$L-JGGL", "40% APY", G.jggl, "jggl"],
          ].map(([n, a, g, s]) => (
            <p key={n} className="flex items-center gap-2 rounded-md bg-[#f6f7f9] px-3 py-3 text-[15px]">
              <TokenIcon slug={s} gradient={g} className="size-6" /> {n}
              <span className="ml-auto rounded-full bg-[#dff7e6] px-2 py-0.5 text-[13px] text-[#18c25a]">{a}</span>
            </p>
          ))}
        </div>
      </Mock>
      <Mock className="p-0">
        <p className="flex justify-between border-b border-[#eceef1] px-5 py-4 text-[18px]">
          Referrals <span className="text-[14px]">View referrals ›</span>
        </p>
        <div className="grid h-[calc(100%-57px)] grid-cols-2">
          <div className="flex flex-col justify-between border-r border-[#eceef1] p-5">
            <p className="text-[14px] text-[#b5b8bd]">Total referrals</p>
            <p className="text-[34px]">12</p>
          </div>
          <div className="flex flex-col">
            <div className="flex-1 p-5">
              <p className="text-[14px] text-[#b5b8bd]">12 referrals</p>
              <p className="text-[30px]">$640</p>
            </div>
            <span className="btn-brand flex h-12 items-center justify-center text-[15px]">Claim</span>
          </div>
        </div>
      </Mock>
    </div>
  );
}

function PoolArt() {
  return (
    <div className="flex size-full items-center p-10">
      <Mock className="w-full p-0">
        <p className="flex items-center gap-2 border-b border-[#eceef1] px-5 py-4 text-[16px]">
          <TokenIcon slug="atqm" gradient={G.atqm} className="size-7" /> The EXPO Pack
          <span className="rounded-full bg-[#dff7e6] px-2 py-0.5 text-[14px] text-[#18c25a]">Active</span>
          <span className="ml-auto flex items-center gap-2 rounded-md bg-[#f6f7f9] px-3 py-2 text-[14px]">
            Buy token <ShoppingBasket className="size-4 fill-current" />
          </span>
        </p>
        <div className="p-5">
          <p className="flex justify-between text-[15px] text-[#7b7e85]">
            Total raised (USDT) <span className="text-[#252629]">$23.6M / $25M</span>
          </p>
          <div className="mt-3 h-2 rounded-full" style={{ background: "linear-gradient(90deg, transparent 94%, #eceef1 94%), repeating-linear-gradient(-55deg,#f4cf03 0 6px,#e6c303 6px 12px)" }} />
          <div className="mt-5 grid grid-cols-3 text-[15px]">
            <p className="text-[#7b7e85]">
              You contributed<span className="mt-1 block text-[20px] text-[#252629]">$5,000</span>
            </p>
            <p className="text-[#7b7e85]">
              Price per ATQM<span className="mt-1 block text-[20px] text-[#252629]">$0.15</span>
            </p>
            <p className="text-[#7b7e85]">
              Next price per ATQM<span className="mt-1 block text-[20px] text-[#18c25a]">$0.097</span>
            </p>
          </div>
        </div>
      </Mock>
    </div>
  );
}

function TokensArt() {
  const t = [
    ["ATLA", "atleta", G.atla, "$2,610"],
    ["JGGL", "jggl", G.jggl, "$2,375"],
    ["TEKI", "arteki", G.teki, "$0"],
    ["IMBA", "imba", G.imba, "$0"],
  ];
  return (
    <div className="grid size-full grid-cols-2 gap-2 p-10">
      {t.map(([n, s, g, v]) => (
        <Mock key={n} className="flex flex-col justify-between">
          <p className="flex items-center gap-2 text-[16px]">
            <TokenIcon slug={s} gradient={g} className="size-6" /> {n}
            <span className="ml-auto rounded-md bg-[#f6f7f9] px-3 py-1.5 text-[13px]">About token ›</span>
          </p>
          <p className="text-[18px] text-[#252629]">
            {v} <span className="text-[14px] text-[#c4c6cb]">Market value</span>
          </p>
        </Mock>
      ))}
    </div>
  );
}

function GiftArt() {
  return (
    <div className="flex size-full items-center justify-center p-10">
      <Mock className="w-[420px] max-w-full">
        <p className="flex items-center gap-2 text-[24px]">
          <Gift className="size-6 text-[#f4cf03]" /> Activate a gift
        </p>
        <p className="mt-2 text-[15px] text-[#7b7e85]">Enter the code from the person who bought this pack for you.</p>
        <p className="mt-5 rounded-md bg-[#f6f7f9] px-4 py-3 text-[16px] tracking-widest text-[#252629]">GIFT-8K2P-QW4M</p>
        <span className="btn-brand mt-4 flex h-12 items-center justify-center rounded-md text-[15px]">Check code</span>
      </Mock>
    </div>
  );
}

function OffersArt() {
  return (
    <div className="flex size-full flex-col justify-center gap-2 p-10">
      <Mock className="flex items-center justify-between bg-[linear-gradient(90deg,#fff_0%,#fff_50%,#fef7d2_80%,#fcefb0_100%)]">
        <p className="text-[18px]">Enter a promo code to check the offer.</p>
        <span className="rounded-md bg-[#f6f7f9] px-4 py-3 text-[15px] text-[#7b7e85]">PROMO2026</span>
      </Mock>
      <Mock className="flex items-center gap-4">
        <span className="flex size-12 items-center justify-center rounded-md bg-[#fffbe5]">
          <Puzzle className="size-5 fill-[#f4cf03] text-[#f4cf03]" />
        </span>
        <div>
          <p className="text-[18px]">iXo early access</p>
          <p className="text-[14px] text-[#7b7e85]">Unlocked with your promo code · valid 30 days</p>
        </div>
      </Mock>
    </div>
  );
}

function StepsArt() {
  return (
    <div className="grid size-full grid-cols-3 gap-2 p-10">
      {["Pack details", "Payment details", "Payment"].map((t, i) => (
        <Mock key={t} className="flex flex-col">
          <p className="flex justify-between text-[16px]">
            {t}
            <span>
              {i + 1}
              <span className="text-[#c4c6cb]"> / 3</span>
            </span>
          </p>
          <div className="mt-4 space-y-2">
            {[0, 1].map((k) => (
              <span key={k} className="block h-9 rounded-md bg-[#f6f7f9]" />
            ))}
          </div>
          <span className={cn("mt-auto flex h-10 items-center justify-center rounded-md text-[14px]", i < 2 ? "btn-brand" : "bg-[#f6f7f9] text-[#7b7e85]")}>
            {i < 2 ? "Next" : "Waiting for payment"}
          </span>
        </Mock>
      ))}
    </div>
  );
}

function ReferralArt() {
  return (
    <div className="flex size-full items-center p-10">
      <Mock className="flex w-full items-center justify-between bg-[linear-gradient(90deg,#fff_0%,#fff_55%,#fef7d2_80%,#fcefb0_100%)] py-8">
        <div>
          <p className="text-[22px]">Referral Link</p>
          <p className="mt-1 text-[15px] text-[#7b7e85]">Share it with friends. When they buy a pack, you earn a bonus.</p>
        </div>
        <span className="flex gap-2">
          <span className="rounded-md bg-[#f6f7f9] px-4 py-3 text-[14px]">atomquantumvault.org/r/JOHN</span>
          <span className="btn-brand flex items-center gap-2 rounded-md px-4 text-[14px]">
            Copy link <Copy className="size-4" />
          </span>
        </span>
      </Mock>
    </div>
  );
}

function RewardsArt() {
  return (
    <div className="grid size-full grid-cols-3 gap-2 p-10">
      {[
        ["Referrals", "people", "12", ""],
        ["Unclaimed rewards", "12 referrals", "$640", "Claim"],
        ["Available for purchases", "Use for your next purchase", "$0.00", "Use rewards"],
      ].map(([t, s, v, btn]) => (
        <Mock key={t} className="flex flex-col p-0">
          <p className="border-b border-[#eceef1] px-5 py-4 text-[16px]">{t}</p>
          <div className="flex-1 p-5">
            <p className="text-[14px] text-[#c4c6cb]">{s}</p>
            <p className="mt-3 text-[30px]">{v}</p>
          </div>
          {btn && <span className="btn-brand flex h-11 items-center justify-center rounded-b-lg text-[15px]">{btn}</span>}
        </Mock>
      ))}
    </div>
  );
}

function StakingArt() {
  return (
    <div className="flex size-full items-center justify-center p-10">
      <Mock className="w-[520px] max-w-full">
        <div className="flex items-start justify-between">
          <p className="flex items-center gap-2">
            <TokenIcon slug="atleta" gradient={G.atla} className="size-12" />
            <span>
              <span className="block text-[20px]">$L-ATLA</span>
              <span className="text-[14px] text-[#7b7e85]">Locked ATLA</span>
            </span>
          </p>
          <span className="rounded-full bg-[#dff7e6] px-3 py-1 text-[14px] text-[#18c25a]">40% APY</span>
        </div>
        {[
          ["Amount staked", "250.0 L-ATLA"],
          ["Earned rewards", "12.40 L-ATLA"],
        ].map(([l, v], i) => (
          <p key={l} className="mt-2 flex justify-between rounded-md bg-[#f6f7f9] px-3 py-3 text-[14px]">
            <span className="text-[#7b7e85]">{l}</span>
            <span className={i ? "text-[#18c25a]" : ""}>{v}</span>
          </p>
        ))}
        <span className="btn-brand mt-4 flex h-11 items-center justify-center rounded-md text-[15px]">Stake</span>
      </Mock>
    </div>
  );
}

function HistoryArt() {
  return (
    <div className="flex size-full flex-col gap-2 p-10">
      <div className="flex justify-between">
        <span className="flex w-[260px] items-center justify-between rounded-md bg-white px-3 py-2.5 text-[13px] text-[#9a9da4]">
          Hash, pack name or amount <Search className="size-4" />
        </span>
        <span className="flex gap-1 rounded-md bg-white p-1 text-[13px]">
          {["All", "Purchases", "Pending"].map((t, i) => (
            <span key={t} className={cn("rounded px-3 py-1.5", i === 0 && "bg-[#eceef1]")}>
              {t}
            </span>
          ))}
        </span>
      </div>
      <Mock className="flex-1 p-0">
        {[
          ["ATQM", "Purchase", "$5,000", "Completed"],
          ["ATQM", "Stake", "—", "Completed"],
          ["Atom Quantum Vault", "Referral reward", "$47.5", "Completed"],
        ].map(([p, o, a, s]) => (
          <p key={o} className="grid grid-cols-4 border-b border-[#eceef1] px-5 py-3.5 text-[14px] last:border-b-0">
            <span>{p}</span>
            <span>{o}</span>
            <span>{a}</span>
            <span>
              <span className="rounded-full bg-[#dff7e6] px-2 py-0.5 text-[12px] text-[#18c25a]">{s}</span>
            </span>
          </p>
        ))}
      </Mock>
    </div>
  );
}

function SettingsArt() {
  return (
    <div className="flex size-full items-center p-10">
      <Mock className="w-full py-1">
        {[
          ["Username", "john"],
          ["Language", "English"],
          ["Theme", "Light · Dark · System"],
          ["Notifications", "On"],
        ].map(([l, v]) => (
          <p key={l} className="flex justify-between border-b border-[#eceef1] py-4 text-[15px] last:border-b-0">
            <span>{l}</span>
            <span className="text-[#7b7e85]">{v}</span>
          </p>
        ))}
      </Mock>
    </div>
  );
}
