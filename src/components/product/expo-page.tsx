"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { AlertTriangle, Search, Shuffle, User } from "lucide-react";

import { HoldersBoard, PackCard, type LeaderRow, type PackCardData } from "@/components/landing/pack-section";
import { Faq } from "@/components/landing/sections";
import { RefImage } from "@/components/ref-image";
import { Reveal } from "@/components/motion/reveal";
import { CountUp } from "@/components/motion/count-up";
import { Community, H2, Heading, IntroRow, MediaCarousel, PGUTTER, ProductHero, type MediaCard } from "@/components/product/kit";
import { cn } from "@/lib/utils";

const SECTION = cn("mt-[clamp(60px,7vw,130px)]", PGUTTER);
const YELLOW = "text-[#f4cf03]";
const EASE = [0.22, 1, 0.36, 1] as const;

export function ExpoPage({
  pack,
  holders,
  leaders,
  isAuthed,
  position,
  media,
}: {
  pack: PackCardData;
  holders: number;
  leaders: LeaderRow[];
  isAuthed: boolean;
  position: { amountUsd: number; tokenAmount: number } | null;
  media: MediaCard[];
}) {
  return (
    <div className="pb-4">
      <ProductHero image="hero-expo" tone="warm" logoSlug="atqm" logo="logo-atqm" name="The EXPO Pack" date="October 16-18, 2026 Minsk" />
      <IntroRow
        lead="ATQM collective purchase on Atom Quantum Vault"
        aside={
          <>
            Explore the ATQM collective purchase on Atom Quantum Vault.
            <br />
            Current terms are shown in the pack details below.
            <br />
            The round closes November 30 at 11:59 PM EST.
          </>
        }
      />

      <section className={cn("mt-2", PGUTTER)}>
        <PackCard pack={pack} isAuthed={isAuthed} />
        <div className="mt-2">
          <HoldersBoard holders={holders} leaders={leaders} isAuthed={isAuthed} position={position} />
        </div>
      </section>

      {/* Shared milestone */}
      <section className={SECTION}>
        <Heading
          title={
            <>
              One collective.
              <br />
              <span className={YELLOW}>A shared milestone</span>
            </>
          }
          lead="The EXPO Pack is a collective purchase of ATQM on Atom Quantum Vault. The round has a starting price and a lower price conditional on the collective reaching its target."
        />
        <div className="mt-6 grid gap-2 md:grid-cols-2">
          <Reveal className="flex min-h-[280px] flex-col rounded-xl bg-white p-6">
            <p className="text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">Starting price</p>
            <p className="mt-2 text-[clamp(32px,2.3vw,44px)] text-[#252629]">
              0.03 USDT <span className="text-[12px] text-[#7b7e85]">/ ATQM</span>
            </p>
            <p className="mt-auto text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">
              Join the EXPO Pack collective purchase. Your individual contribution is chosen on the purchase page.
            </p>
          </Reveal>
          <Reveal delay={0.05} className="flex min-h-[280px] flex-col rounded-xl bg-white p-6">
            <p className="text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">Conditional collective price</p>
            <p className="mt-2 text-[clamp(32px,2.3vw,44px)] text-[#252629]">
              0.019 USDT <span className="text-[12px] text-[#7b7e85]">/ ATQM</span>
            </p>
            <div className="mt-auto space-y-1.5 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">
              <p>If the collective purchase reaches 25 million USDT by November 30 at 11:59 PM EST, all participants’ token allocations will be recalculated at 0.097 USDT per ATQM.</p>
              <p>25 million USDT is the collective target, not an individual entry amount.</p>
            </div>
          </Reveal>
        </div>
        <Reveal className="mt-2 flex items-center gap-5 rounded-xl bg-white px-6 py-6">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-[#fffbe5]">
            <AlertTriangle className="size-4 fill-[#f4cf03] text-[#fffbe5]" />
          </span>
          <p className="text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">
            Review the current round terms on the official purchase page. Token purchases involve risk. The price threshold and event announcement do not guarantee future token value.
          </p>
        </Reveal>
      </section>

      {/* Minsk */}
      <section className={SECTION}>
        <Heading
          title={
            <>
              Minsk hosted ATOM Global AI
              <br />
              Expo on
              <br />
              <span className={YELLOW}>October 16–18, 2026.</span>
            </>
          }
          lead="A European capital with riverside cityscapes and a long-established technology community."
        />
        <div className="mt-6 grid gap-2 lg:grid-cols-2">
          <Reveal className="relative min-h-[420px] overflow-hidden rounded-xl">
            <RefImage k="expo-minsk-city" tone="blue" className="absolute inset-0" label="Minsk" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-20 text-white">
              <p className="text-[clamp(22px,1.5vw,28px)] leading-[1.2]">
                A new perspective.
                <br />
                A city worth discovering.
              </p>
              <p className="mt-2 text-[clamp(12px,0.75vw,14px)]">Waterfront views, city lights and a different backdrop for conversations about what comes next.</p>
            </div>
          </Reveal>
          <div className="flex flex-col gap-2">
            {[
              ["AFP / Insider Paper Sep 22, 2026", "A new opening for dialogue", "Trump says the U.S. is working on a potash deal with Belarus. Talks are reported; a completed agreement is not established by this report."],
              ["Hi-Tech Park Apr 8, 2026", "Technology with a human purpose", "Hi-Tech Park reports discussions with UNICEF on applying IT solutions to social programs in Belarus."],
              ["Minsk · City archive, 2020", "See the city from another angle", "The skyline and riverside of the capital hosting the Expo."],
            ].map(([src, t, b], i) => (
              <Reveal key={t} delay={i * 0.06} className="flex flex-1 flex-col rounded-xl bg-white p-4">
                <p className="text-[clamp(14px,0.9vw,17px)] text-[#b5b8bd]">{src}</p>
                <p className="mt-auto pt-6 text-[clamp(15px,0.95vw,18px)] text-[#252629]">{t}</p>
                <p className="mt-1.5 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">{b}</p>
              </Reveal>
            ))}
          </div>
        </div>
        <p className="mx-auto mt-3 max-w-[700px] text-center text-[clamp(11px,0.7vw,13px)] text-[#7b7e85]">
          Photos: Homoatrox, CC BY-SA 3.0 (2019); Palsciuk, CC BY-SA 4.0 (2020). Sources &amp; licenses. News is independent context and does not imply endorsement of ATOM or ATQM.
        </p>
      </section>

      {/* Expo in Minsk */}
      <section className={SECTION}>
        <Reveal className="grid gap-6 overflow-hidden rounded-xl bg-white p-7 lg:grid-cols-2">
          <div>
            <p className="text-[clamp(11px,0.7vw,13px)] text-[#b5b8bd]">See the ATOM projects presented at Expo.</p>
            <h2 className={cn(H2, "mt-2")}>
              ATOM Global AI Expo
              <br />
              <span className={YELLOW}>in Minsk</span>
            </h2>
            <div className="mt-10 flex gap-8">
              {[
                [<CountUp key="a" to={40} suffix="+" />, "Speakers"],
                [<CountUp key="b" to={2000} suffix="+" />, "Forum guests"],
                [<CountUp key="c" to={30} suffix="+" />, "AI projects"],
              ].map(([v, l]) => (
                <div key={l as string}>
                  <p className="text-[clamp(22px,1.5vw,28px)] text-[#252629] tabular-nums">{v}</p>
                  <p className="mt-2 text-[clamp(12px,0.75vw,14px)] text-[#b5b8bd]">{l as string}</p>
                </div>
              ))}
            </div>
          </div>
          <WorldArcs />
        </Reveal>
        <div className="mt-2 grid gap-2 md:grid-cols-3">
          {[
            [Search, "Choose your Silver path", "Open silver.atomquantumvault.org and select the option that matches the stage of your silver sale."],
            [Shuffle, "Get your Silver Code", "Receive your Silver Code once your silver sale through our broker has been confirmed."],
            [User, "Join using the code", "Use your Silver Code on the purchase page to apply the ×1.5 multiplier. Review the program conditions and final allocation before confirming your purchase."],
          ].map(([Icon, t, b], i) => {
            const I = Icon as typeof Search;
            return (
              <Reveal key={t as string} delay={i * 0.06} className={cn("flex min-h-[260px] flex-col rounded-xl bg-white p-4", i === 2 && "shadow-[inset_0_0_0_1px_#f4cf03]")}>
                <span className="flex size-8 items-center justify-center rounded-md bg-[#f6f7f9]">
                  <I className="size-4 text-[#252629]" />
                </span>
                {i === 2 && <span className="mt-auto self-start rounded-full bg-[#fffbe5] px-2 py-1 text-[11px] text-[#e2bd00]">×1.5 multiplier</span>}
                <p className={cn("text-[clamp(15px,0.95vw,18px)] text-[#252629]", i === 2 ? "mt-3" : "mt-auto")}>{t as string}</p>
                <p className="mt-1.5 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">{b as string}</p>
              </Reveal>
            );
          })}
        </div>
      </section>

      <Faq
        defaultOpen={1}
        managerTitle={
          <>
            Need help?
            <br />
            <span className="text-[var(--pa-text)]">Ask us anything</span>
          </>
        }
        items={[
          { id: "e1", question: "Is the EXPO Pack a new token?", answer: "No. The EXPO Pack is a collective purchase of ATQM on Atom Quantum Vault." },
          { id: "e2", question: "Is 25 million USDT the amount I need to contribute?", answer: "No. 25 million USDT is the collective target, not an individual entry amount. Your contribution is chosen on the purchase page." },
          { id: "e3", question: "Can I join without a Silver Code?", answer: "Yes. The Silver Code only applies the ×1.5 multiplier; you can join the collective purchase without one." },
          { id: "e4", question: "Does buying the pack include event admission?", answer: "No. The pack is a purchase of ATQM. Event admission is not included." },
          { id: "e5", question: "Where can I get help?", answer: "Use Contact Us at the bottom of the page and a personal manager will reply." },
        ]}
      />

      <section className={SECTION}>
        <Reveal className="flex min-h-[330px] flex-col rounded-xl bg-[#252629] p-7">
          <p className="text-[clamp(14px,0.95vw,18px)] text-[#c4c6cb]">EXPO Pack closes November 30 at 11:59 PM EST.</p>
          <h2 className="mt-3 text-[clamp(30px,2.3vw,44px)] leading-[1.15] text-white">
            Explore
            <br />
            the EXPO Pack
          </h2>
          <Link href={`/rounds/${pack.roundSlug}`} className="btn-brand mt-auto inline-flex h-10 w-[167px] items-center justify-center rounded-md text-[14px]">
            Join collective purchase
          </Link>
        </Reveal>
      </section>

      <Community />
      <MediaCarousel items={media} />
    </div>
  );
}

const CITIES = [
  ["New York", 55, 80],
  ["London", 150, 32],
  ["Lisbon", 140, 70],
  ["Beijing", 410, 52],
  ["New Delhi", 340, 92],
] as const;

function WorldArcs() {
  const minsk = [245, 28];
  return (
    <div className="relative min-h-[200px]">
      <svg viewBox="0 0 460 130" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="0.9" fill="#e3e5e8" />
          </pattern>
        </defs>
        <rect width="460" height="130" fill="url(#dots)" opacity=".8" />
        {CITIES.map(([name, x, y], i) => (
          <g key={name}>
            <motion.path
              d={`M${minsk[0]} ${minsk[1]} Q ${(minsk[0] + x) / 2} ${Math.min(minsk[1], y) - 30} ${x} ${y}`}
              fill="none"
              stroke="#f4cf03"
              strokeWidth="1.2"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, delay: 0.2 + i * 0.12, ease: EASE }}
            />
            <circle cx={x} cy={y} r="3" fill="#f4cf03" />
            <foreignObject x={x - 30} y={y - 22} width="60" height="16">
              <span className="block text-center text-[7px] text-[#252629]">
                <span className="rounded-sm bg-white px-1 py-0.5 shadow-sm">{name}</span>
              </span>
            </foreignObject>
          </g>
        ))}
        <circle cx={minsk[0]} cy={minsk[1]} r="5" fill="#f4cf03">
          <animate attributeName="r" values="4;7;4" dur="2.4s" repeatCount="indefinite" />
        </circle>
        <foreignObject x={minsk[0] - 25} y={minsk[1] - 24} width="50" height="16">
          <span className="block text-center text-[8px] text-[#252629]">
            <span className="rounded-sm bg-white px-1 py-0.5 shadow-sm">Minsk</span>
          </span>
        </foreignObject>
      </svg>
    </div>
  );
}
