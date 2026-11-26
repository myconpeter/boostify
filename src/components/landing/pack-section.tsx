"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { RefImage } from "@/components/ref-image";
import { CountdownDHM } from "@/components/landing/countdown-dhm";
import type { AssetKey } from "@/content/assets";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";

export type PackCardData = {
  key: string;
  tabLabel: string;
  title: string;
  image: AssetKey;
  intro?: string;
  /** Small grey paragraph above the title (ATQM page). */
  kicker?: string;
  showContributed?: boolean;
  availableUntil: string;
  raisedUsd: number;
  targetUsd: number;
  priceNow: number;
  priceNext: number;
  priceMin: number;
  minimumEntry: number;
  closesAt: string;
  roundSlug: string;
  symbol: string;
};

export type LeaderRow = { handle: string; sharePercent: number };

const EASE = [0.22, 1, 0.36, 1] as const;

export function PackSection({
  packs,
  holders,
  leaders,
  isAuthed,
  position,
}: {
  packs: PackCardData[];
  holders: number;
  leaders: LeaderRow[];
  isAuthed: boolean;
  position: { amountUsd: number; tokenAmount: number } | null;
}) {
  const t = useT();
  const [tab, setTab] = useState(packs[0].key);
  const pack = packs.find((p) => p.key === tab) ?? packs[0];

  return (
    <div className="space-y-2">
      {/* Extended round header */}
      <div className="grid items-end gap-4 rounded-xl bg-white px-6 py-6 md:grid-cols-2">
        <div>
          <span className="inline-flex rounded-full bg-[#fbefaa] px-3 py-2 text-[17px] leading-none text-[#252629]">
            {t("round.pill")}
          </span>
          <h2 className="mt-4 text-[clamp(30px,2.9vw,40px)] leading-tight text-[#252629]">
            {t("round.title")}
          </h2>
        </div>
        <p className="max-w-[600px] pb-1 text-[17px] leading-[1.4] text-[#7b7e85]">
          {t("round.body")}
        </p>
      </div>

      {/* Pack tabs */}
      <div className="relative grid grid-cols-2 rounded-xl bg-white p-1">
        {packs.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => setTab(p.key)}
            className="relative z-10 h-12 rounded-md text-[17px] text-[#252629]"
          >
            {tab === p.key && (
              <motion.span
                layoutId="pack-tab"
                className="btn-brand absolute inset-0 -z-10 rounded-md"
                transition={{ duration: 0.45, ease: EASE }}
              />
            )}
            {p.tabLabel}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={pack.key}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <PackCard pack={pack} isAuthed={isAuthed} />
        </motion.div>
      </AnimatePresence>

      <HoldersBoard holders={holders} leaders={leaders} isAuthed={isAuthed} position={position} />
    </div>
  );
}

/** Holder count, the viewer's position, and the top-five leaderboard. */
export function HoldersBoard({
  holders,
  leaders,
  isAuthed,
  position,
}: {
  holders: number;
  leaders: LeaderRow[];
  isAuthed: boolean;
  position: { amountUsd: number; tokenAmount: number } | null;
}) {
  const t = useT();
  return (
    <div className="space-y-2">
      {/* Holders + position */}
      <div className="grid gap-2 md:grid-cols-2">
        <div className="flex items-center justify-between rounded-xl bg-white px-5 py-6 sm:px-8 sm:py-8">
          <span className="text-[17px] text-[#7b7e85]">{t("pack.holders")}</span>
          <span className="text-[clamp(30px,2.9vw,40px)] text-[#252629] tabular-nums">{holders}</span>
        </div>
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl bg-white px-5 py-6 sm:flex-row sm:items-center sm:gap-6 sm:px-8">
          <div>
            <p className="text-[17px] text-[#7b7e85]">{t("pack.position")}</p>
            {isAuthed ? (
              <p className="mt-2 text-[17px] text-[#252629] tabular-nums">
                {position && position.amountUsd > 0
                  ? `${position.amountUsd.toLocaleString("en-US")} USDT · ${Math.round(position.tokenAmount).toLocaleString("en-US")} ATQM`
                  : "You have not joined this pack yet."}
              </p>
            ) : (
              <p className="mt-2 text-[17px] text-[#7b7e85]">
                {t("pack.positionHint")}
              </p>
            )}
          </div>
          {!isAuthed && (
            <Link href="/login" className="btn-ink inline-flex h-[54px] w-full shrink-0 sm:w-[136px] items-center justify-center rounded-lg text-[17px]">
              Login
            </Link>
          )}
        </div>
      </div>

      {/* Leaderboard */}
      <div className="overflow-hidden rounded-xl border border-[#eceef1] bg-white">
        <div className="grid grid-cols-[44px_1fr_auto] gap-x-3 px-4 py-3.5 sm:grid-cols-[110px_1fr_1fr] sm:px-6 text-[15px] text-[#a3a6ac] md:grid-cols-[150px_1fr_360px]">
          <span>#</span>
          <span>{t("pack.username")}</span>
          <span>%</span>
        </div>
        {leaders.map((r, i) => (
          <motion.div
            key={r.handle}
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06, duration: 0.45, ease: EASE }}
            className={cn(
              "grid h-[60px] grid-cols-[44px_1fr_auto] gap-x-3 items-center border-t border-[#eceef1] px-4 sm:h-[66px] sm:grid-cols-[110px_1fr_1fr] sm:px-6 text-[15px] md:grid-cols-[150px_1fr_360px]",
              i === 0 && "rank-1",
              i === 1 && "rank-2",
              i === 2 && "rank-3",
            )}
          >
            <span
              className={cn(
                "text-[22px]",
                i === 0 ? "text-[#8a6a00]" : i === 2 ? "text-[#c27a1a]" : "text-[#a3a6ac]",
              )}
            >
              {i + 1}
            </span>
            <span className="truncate text-[#252629]">{maskLeader(r.handle)}</span>
            <span className="text-[#252629] tabular-nums">{r.sharePercent.toFixed(4)}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function maskLeader(handle: string) {
  return handle.slice(0, 3) + "*".repeat(Math.max(5, handle.length + 7 - 3));
}

/* ------------------------------------------------------------------ */

export function PackCard({ pack, isAuthed }: { pack: PackCardData; isAuthed: boolean }) {
  const t = useT();
  const [amount, setAmount] = useState("10000");
  const raisedM = pack.raisedUsd / 1e6;
  const targetM = pack.targetUsd / 1e6;
  const progress = Math.min(100, (pack.raisedUsd / pack.targetUsd) * 100);
  const value = Number(amount) || 0;
  // Share of the pack target, rounded down to two places (as the reference does).
  const share = pack.targetUsd > 0 ? Math.floor((value / pack.targetUsd) * 10000) / 100 : 0;
  const raisedLabel =
    pack.raisedUsd >= 1e6
      ? "$" + raisedM.toFixed(2) + "M"
      : "$" + Math.round(pack.raisedUsd).toLocaleString("en-US");

  return (
    <div className="grid gap-2 rounded-xl bg-white p-2 lg:grid-cols-2">
      <RefImage
        k={pack.image}
        tone="warm"
        label={pack.title}
        className="aspect-[1.045] rounded-lg bg-black"
        imgClassName="object-contain"
      />

      <div className="flex flex-col px-4 py-6 lg:px-8 lg:py-8">
        {pack.kicker && <p className="mb-5 max-w-[560px] text-[15px] leading-[1.45] text-[#7b7e85]">{pack.kicker}</p>}
        <h3 className="text-[clamp(30px,2.9vw,40px)] leading-tight text-[#252629]">{pack.title}</h3>
        {pack.intro && <p className="mt-3 max-w-[520px] text-[15px] leading-[1.45] text-[#7b7e85]">{pack.intro}</p>}
        <p className="mt-4 text-[17px] text-[#7b7e85]">
          {t("pack.until")} <span className="text-[#8a6a00]">{pack.availableUntil}</span>
        </p>

        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-[22px] text-[#252629]">{t("pack.raised")}</span>
          <span className="flex items-baseline gap-3 text-[22px] tabular-nums">
            <span>
              <b className="font-bold text-[#252629]">{raisedLabel} /</b>{" "}
              <span className="text-[#7b7e85]">${targetM.toFixed(0)}M</span>
            </span>
            <span className="h-6 w-px self-center bg-[#e3e5e8]" />
            <b className="font-bold text-[#7b7e85]">{progress.toFixed(2)}%</b>
          </span>
        </div>

        <ProgressStripes progress={progress} />

        {pack.showContributed && (
          <div className="mt-6 flex items-start justify-between gap-6 border-b border-[#eceef1] pb-3 text-[13px]">
            <span className="text-[#7b7e85]">You contributed</span>
            <span className="max-w-[260px] text-right text-[#252629]">
              {isAuthed ? "0 USDT" : "Log in to your Atom Quantum Vault account to view your position."}
            </span>
          </div>
        )}

        <dl className="mt-6 grid gap-x-8 text-[13px] sm:grid-cols-2 [&>div:nth-child(-n+2)>dd]:max-w-none [&>div:nth-child(-n+2)>dd]:whitespace-nowrap">
          <PriceRow label={t("pack.price")} value={`${pack.priceNow.toFixed(3)} USDT per ATQM`} />
          <PriceRow label={t("pack.next")} value={`${pack.priceNext.toFixed(3)} USDT per ATQM`} gold divider />
          <PriceRow label={t("pack.min")} value={`${pack.priceMin.toFixed(3)} USDT per ATQM`} />
          <PriceRow label={t("pack.entry")} value={`$${pack.minimumEntry.toLocaleString("en-US")}`} divider />
        </dl>

        <div className="mt-auto pt-10">
          <div className="flex items-center justify-between rounded-lg bg-[#fffbe5] px-4 py-4 text-[17px] text-[#252629]">
            <span>{t("pack.ends")}</span>
            <span className="flex items-center gap-2">
              <ClockIcon />
              <CountdownDHM to={pack.closesAt} />
            </span>
          </div>

          <div className="mt-2 grid grid-cols-[1fr_96px] gap-2 sm:grid-cols-[1.1fr_86px_1.1fr]">
            <label className="flex h-[58px] items-center rounded-lg border border-[#eceef1] px-4">
              <input
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
                aria-label="Amount in USDT"
                className="w-full bg-transparent text-[16px] text-[#252629] tabular-nums outline-none"
              />
              <span className="text-[16px] text-[#c4c6cb]">USDT</span>
            </label>
            <div className="flex h-[58px] items-center justify-between rounded-lg border border-[#eceef1] px-4 text-[16px] tabular-nums">
              <span className="text-[#252629]">{share.toFixed(2)}</span>
              <span className="text-[#c4c6cb]">%</span>
            </div>
            <Link
              href={isAuthed ? `/rounds/${pack.roundSlug}/buy?amount=${value || pack.minimumEntry}` : "/login"}
              className="btn-brand col-span-2 inline-flex h-[58px] items-center justify-center rounded-lg text-[18px] sm:col-span-1"
            >
              {isAuthed ? t("pack.buy") : t("pack.login")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function PriceRow({ label, value, gold, divider }: { label: string; value: string; gold?: boolean; divider?: boolean }) {
  return (
    <div className={cn("flex items-start justify-between gap-6 border-b border-[#eceef1] py-3", divider && "sm:relative sm:before:absolute sm:before:top-3 sm:before:bottom-3 sm:before:-left-4 sm:before:w-px sm:before:bg-[#eceef1]")}>
      <dt className="min-w-0 text-[#7b7e85]">{label}</dt>
      <dd className={cn("max-w-[150px] shrink-0 text-right", gold ? "text-[#8a6a00]" : "text-[#252629]")}>{value}</dd>
    </div>
  );
}

function ProgressStripes({ progress }: { progress: number }) {
  const stripe = (a: string, b: string) =>
    `repeating-linear-gradient(-55deg, ${a} 0 6px, ${b} 6px 12px)`;
  return (
    <div className="mt-5 flex h-2 w-full gap-[3px] overflow-hidden rounded-full">
      <motion.div
        initial={{ width: 0 }}
        whileInView={{ width: `${progress}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: EASE }}
        className="h-full rounded-l-full"
        style={{ background: stripe("#f4cf03", "#e6c303") }}
      />
      <div className="h-full w-[4%] shrink-0" style={{ background: stripe("#2231d3", "#4652e6") }} />
      <div className="h-full flex-1 rounded-r-full" style={{ background: stripe("#e9ebee", "#f4f5f7") }} />
    </div>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
      <circle cx="10" cy="10" r="9" fill="#8a6a00" />
      <path d="M10 5v5l3.2 2" stroke="#fffbe5" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}
