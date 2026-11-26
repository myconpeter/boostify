"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { AlertTriangle, ArrowUpDown, Maximize2, ShieldAlert, TrendingUp } from "lucide-react";

import { PackCard, type PackCardData } from "@/components/landing/pack-section";
import { EcosystemCanvas, Faq } from "@/components/landing/sections";
import { RefImage } from "@/components/ref-image";
import { Reveal } from "@/components/motion/reveal";
import { CountUp } from "@/components/motion/count-up";
import { DotSphere } from "@/components/product/dot-sphere";
import {
  Accent,
  Community,
  ExploreTile,
  H2,
  Heading,
  IntroRow,
  MediaCarousel,
  OpportunityCta,
  PGUTTER,
  ProductHero,
  TokenIcon,
  type MediaCard,
} from "@/components/product/kit";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

const CONTRIBUTORS = [
  ["neon", 250],
  ["kathyc", 269],
  ["ariel", 300],
  ["dallapasqua", 300],
  ["paulkovach", 305],
  ["loriannatla", 795],
  ["138bender", 835.89],
] as const;

export function AtqmPage({ pack, isAuthed, media }: { pack: PackCardData; isAuthed: boolean; media: MediaCard[] }) {
  return (
    <div className="pb-4">
      <ProductHero image="hero-atqm" logoSlug="atqm" logo="logo-atqm" name="ATQM" status="Collective purchase is open" />
      <IntroRow
        lead="ATQM is the utility token of the post-quantum Atom Quantum blockchain, used to pay network fees and take part in the network."
        aside="Atom Quantum uses post-quantum digital signatures designed to resist attacks by powerful quantum computers. The network is currently in testnet."
      />

      {/* Pack */}
      <section className={cn("mt-2", PGUTTER)}>
        <PackCard pack={pack} isAuthed={isAuthed} />
        <ContributorTable />
      </section>

      {/* Ecosystem tiles */}
      <section className={cn("mt-[clamp(60px,7vw,130px)]", PGUTTER)}>
        <Heading
          title={
            <>
              One network.
              <br />
              <Accent>Post-quantum by design.</Accent>
            </>
          }
          lead="Atom Quantum combines smart contracts and post-quantum cryptography in one blockchain, with ATQM as its utility token"
        />
        <div className="mt-6 grid gap-2">
          <ExploreTile image="hero-med" label="ATQM MED" big="MED" href="/tokens/med" tone="blue" className="aspect-[2.55]" />
          <ExploreTile image="hero-agtech" label="ATQM AGTECH" big="AGTECH" href="/tokens/agtech" tone="green" className="aspect-[2.55]" />
          <ExploreTile image="hero-mobile" label="ATQM MOBILE" big="MOBILE" href="/tokens/mobile" tone="red" className="aspect-[2.55]" />
          <div className="grid gap-2 sm:grid-cols-2">
            <ExploreTile image="hero-jggl" label="JGGL" href="/tokens/jggl" tone="warm" buttonTop className="aspect-[1.77]" />
            <ExploreTile image="hero-arteki" label="ARTEKI" href="/tokens/arteki" tone="warm" buttonTop className="aspect-[1.77]" />
            <ExploreTile image="hero-atleta" label="ATLETA" href="/tokens/atla" tone="blue" buttonTop className="aspect-[1.77]" />
            <ExploreTile image="hero-imba" label="IMBA" href="/tokens/imba" tone="dark" buttonTop className="aspect-[1.77]" />
          </div>
        </div>

        <Reveal className="mt-2 flex items-start gap-5 rounded-xl bg-white px-6 py-7">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-[#fffbe5]">
            <AlertTriangle className="size-4 fill-[#8a6a00] text-[#fffbe5]" />
          </span>
          <div>
            <p className="text-[clamp(15px,1vw,19px)] text-[#252629]">These projects are no longer available for individual purchase.</p>
            <p className="mt-2 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">
              Your ATQM position provides exposure to this ecosystem allocation through one combined position.
            </p>
          </div>
        </Reveal>

        <Reveal className="mt-2 grid items-center gap-6 rounded-xl bg-[#1f1f21] p-7 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <h2 className="text-[clamp(30px,2.1vw,40px)] text-white">ATOM projects</h2>
            <p className="mt-2 text-[clamp(13px,0.8vw,15px)] text-[#c4c6cb]">Atom Quantum Vault product scheme</p>
            <div className="mt-10 flex gap-14">
              <div>
                <CountUp to={1} className="text-[clamp(24px,1.6vw,30px)] text-white" />
                <p className="mt-3 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">ATQM</p>
              </div>
              <div>
                <CountUp to={11} suffix="+" className="text-[clamp(24px,1.6vw,30px)] text-white" />
                <p className="mt-3 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">Projects shown</p>
              </div>
            </div>
            <Link href="/" className="btn-brand mt-8 inline-flex h-10 w-[167px] items-center justify-center gap-2 rounded-md text-[14px]">
              Overview <Maximize2 className="size-3.5" />
            </Link>
          </div>
          <EcosystemCanvas />
        </Reveal>
      </section>

      {/* Q-Day */}
      <section className={cn("mt-2", PGUTTER)}>
        <Reveal className="relative overflow-hidden rounded-xl bg-black">
          <RefImage k="atqm-coin" tone="warm" className="aspect-[1.6] w-full" label="ATQM coin render" />
          <div className="relative -mt-20 bg-gradient-to-t from-black via-black/80 to-transparent px-5 pt-20 pb-6 sm:absolute sm:inset-x-0 sm:bottom-0 sm:mt-0 sm:px-7 sm:pt-32 sm:pb-7">
            <h2 className="text-[clamp(28px,2.1vw,40px)] leading-tight text-white">
              Q-Day is not a date.
              <br />
              It is a threshold.
            </h2>
            <div className="mt-4 grid gap-4 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-white sm:grid-cols-3">
              <p className="sm:border-r sm:border-white/25 sm:pr-5">
                Quantum computing is advancing toward a point where today’s cryptography may no longer provide long-term security.
              </p>
              <p className="sm:border-r sm:border-white/25 sm:pr-5">Financial infrastructure built on RSA and ECC was designed for a different era.</p>
              <p>ATQM is built for what comes next — a post-quantum infrastructure for value, identity, AI agents, and financial coordination.</p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Preparing for quantum threats */}
      <section className={cn("mt-[clamp(60px,7vw,130px)]", PGUTTER)}>
        <Reveal>
          <h2 className={H2}>Preparing for quantum threats</h2>
          <p className="mt-3 text-[clamp(13px,0.9vw,17px)] leading-[1.45] text-[#7b7e85]">
            Powerful quantum computers could compromise the cryptography used by many blockchains. Atom Quantum is being developed with post-quantum signatures for transaction authorization and validator votes.
          </p>
        </Reveal>
        <div className="mt-6 grid gap-2 md:grid-cols-3">
          {[
            { icon: TrendingUp, text: "Sources: ATQM Network." },
            { icon: AlertTriangle, text: "NIST FIPS 204." },
            { icon: ShieldAlert, text: "These cards are not a forecast of a market crash." },
          ].map(({ icon: Icon, text }, i) => (
            <Reveal key={text} delay={i * 0.06} className="min-h-[clamp(150px,9vw,170px)] rounded-xl bg-white p-6">
              <span className="flex size-9 items-center justify-center rounded-md bg-[#fffbe5]">
                <Icon className="size-4 text-[#8a6a00]" />
              </span>
              <p className="mt-6 max-w-[260px] text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">{text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Post-quantum migration */}
      <section className={cn("mt-[clamp(60px,7vw,130px)]", PGUTTER)}>
        <Reveal>
          <h2 className={H2}>Post-quantum migration</h2>
        </Reveal>
        <div className="mt-6 grid gap-2 lg:grid-cols-[1fr_1fr_1fr]">
          <div className="grid gap-2 sm:grid-cols-2 lg:col-span-2">
            {[
              ["NIST IR 8547", "Post-quantum migration", "NIST IR 8547 sets out the transition from quantum-vulnerable algorithms to post-quantum standards. Federal migration deadlines vary by system and use case."],
              ["NSA CNSA 2.0", "US national security systems", "CNSA 2.0 defines post-quantum requirements for US national security systems. The transition follows a phased schedule."],
              ["FIPS 203 / 204", "ML-KEM and ML-DSA finalized.", "The post-quantum spine that procurement and audits now point to. FN-DSA tracked as a draft."],
              ["EU PQC roadmaps", "A coordinated EU transition", "EU member states have adopted a roadmap for post-quantum migration. It recommends starting by the end of 2026 and protecting high-risk use cases by the end of 2030."],
            ].map(([pill, title, body], i) => (
              <Reveal key={pill} delay={i * 0.05} className="flex min-h-[clamp(170px,9.5vw,180px)] flex-col rounded-xl bg-white p-4">
                <span className="self-start rounded-full bg-[#f6f7f9] px-2 py-1.5 text-[clamp(11px,0.7vw,13px)] text-[#252629]">{pill}</span>
                <p className="mt-auto text-[clamp(15px,0.95vw,18px)] text-[#252629]">{title}</p>
                <p className="mt-1.5 text-[clamp(12px,0.7vw,13px)] leading-[1.45] text-[#7b7e85]">{body}</p>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.1} className="relative min-h-[360px] overflow-hidden rounded-xl bg-[#1f1f21]">
            <RefImage k="atqm-coin" tone="warm" className="absolute inset-0" />
            <span className="absolute top-4 left-4 rounded-full border border-white/30 bg-white/10 px-2 py-1 text-[13px] text-white backdrop-blur">HNDL</span>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1f1f21] via-[#1f1f21]/90 to-transparent p-4 pt-20">
              <p className="text-[clamp(15px,0.95vw,18px)] text-white">Harvest now, decrypt later</p>
              <p className="mt-1.5 text-[clamp(12px,0.7vw,13px)] leading-[1.45] text-[#c4c6cb]">
                Encrypted data captured today may be exposed when sufficiently powerful quantum computers become available. Post-quantum migration helps address this long-term confidentiality risk.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Four modules */}
      <section className={cn("mt-[clamp(60px,7vw,130px)]", PGUTTER)}>
        <Reveal>
          <h2 className={H2}>
            Four Modules.
            <br />
            <Accent>One Quantum-Resistant Ecosystem.</Accent>
          </h2>
          <p className="mt-4 max-w-[540px] text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">
            The network and its supporting tools are in development. The modules below describe their intended uses.
          </p>
        </Reveal>
        <div className="mt-6 grid gap-2 lg:grid-cols-2">
          <Reveal className="relative min-h-[420px] overflow-hidden rounded-xl bg-white">
            <svg viewBox="0 0 470 440" className="absolute inset-0 size-full" fill="none" aria-hidden>
              {[160, 210, 260].map((r) => (
                <circle key={r} cx="235" cy="430" r={r + 60} stroke="#f0f1f3" />
              ))}
            </svg>
            {[
              ["atleta", 70, 14, "linear-gradient(135deg,#5866ff,#2231d3)"],
              ["imba", 20, 30, "linear-gradient(135deg,#ff4f86,#d9174f)"],
              ["atleta", 25, 43, "linear-gradient(135deg,#5866ff,#2231d3)"],
              ["jggl", 77, 47, "linear-gradient(135deg,#ff8a1f,#ff3d17)"],
            ].map(([slug, x, y, g], i) => (
              <motion.span
                key={i}
                className="absolute"
                style={{ left: `${x}%`, top: `${y}%` }}
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4 + i, repeat: Infinity, ease: "easeInOut" }}
              >
                <TokenIcon slug={slug as string} gradient={g as string} className="size-12 ring-4 ring-white/70" />
              </motion.span>
            ))}
            <RefImage k="atqm-coin" tone="light" className="absolute -bottom-[10%] left-[5%] aspect-square w-[90%] rounded-full" imgClassName="object-contain" />
          </Reveal>
          <div className="flex flex-col gap-2">
            <div className="grid flex-1 gap-2 sm:grid-cols-2">
              {[
                ["ATQM Chain", "Move & Settle Value", "A quantum-resistant Layer-1 for digital assets, tokenization and secure settlements."],
                ["ATQM PQ-SDK", "Protect Applications", "Post-quantum cryptography tools for developers, infrastructure and enterprise systems."],
                ["Anchoring & Notary", "Prove What Happened", "Create verifiable, tamper-evident records without putting sensitive data on-chain."],
                ["PQ Wallet & Identity", "Secure Identity & Access", "Quantum-resistant wallets, smart accounts and identity infrastructure for individuals and institutions."],
              ].map(([k, t, b], i) => (
                <Reveal key={k} delay={i * 0.05} className="flex min-h-[190px] flex-col rounded-xl bg-white p-4">
                  <p className="text-[clamp(14px,0.9vw,17px)] text-[#b5b8bd]">{k}</p>
                  <p className="mt-auto text-[clamp(15px,0.95vw,18px)] text-[#252629]">{t}</p>
                  <p className="mt-1.5 text-[clamp(12px,0.7vw,13px)] leading-[1.45] text-[#7b7e85]">{b}</p>
                </Reveal>
              ))}
            </div>
            <Link href="/media" className="btn-brand flex h-10 items-center justify-center gap-2 rounded-md text-[14px]">
              Learn more <Maximize2 className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Cryptography */}
      <section className={cn("mt-[clamp(60px,7vw,130px)]", PGUTTER)}>
        <Heading
          title={
            <>
              Cryptography,
              <br />
              finality, accounts.
            </>
          }
          lead="ATQM aligns to FIPS 203 and 204; tracks 206 as a draft. EVM-compatible addresses, native smart accounts, finality-gated RPC. The `atqm-crypto` crate goes to external audit before mainnet."
        />
        <div className="mt-6 grid gap-2 lg:grid-cols-3">
          <div className="grid gap-2 sm:grid-cols-2 lg:col-span-2">
            {[
              ["01 · Signatures", "ML-DSA (FIPS 204) and FN-DSA (draft 206) for transactions and attestations. Crypto-agility from day one — algorithms can rotate without protocol forks."],
              ["02 · Transport", "ML-KEM-768 (FIPS 203) key encapsulation for peer-to-peer and client links. Hybrid modes available for staged migration."],
              ["03 · Finality", "HotStuff-derived deterministic finality, sub-second block times under nominal conditions, finality-gated RPC for honest reads."],
              ["04 · Accounts", "Native smart accounts remove the single private-key choke point: multiple PQ signers per account, social recovery, sponsored gas"],
              ["05 · Anchoring", "PQ-signed timestamps + Merkle-anchored hash bundles finalized on-chain. Off-chain data stays with the operator; the chain carries the proof."],
              ["06 · Auditability", "`atqm-crypto` crate and consensus layer go to external audit before mainnet. Reports will be published — no production-SLA claims until then."],
            ].map(([t, b], i) => (
              <Reveal key={t} delay={i * 0.04} className="rounded-xl bg-white p-4">
                <p className="text-[clamp(15px,0.95vw,18px)] text-[#252629]">{t}</p>
                <p className="mt-3 text-[clamp(12px,0.7vw,13px)] leading-[1.45] text-[#7b7e85]">{b}</p>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.1} className="relative min-h-[380px] overflow-hidden rounded-xl bg-[#1f1f21]">
            <RefImage k="atqm-coin" tone="dark" className="absolute inset-0" label="Shield render" />
            <span className="absolute top-4 left-4 rounded-full border border-white/30 bg-white/10 px-2 py-1 text-[13px] text-white backdrop-blur">Symbol</span>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1f1f21] to-transparent p-4 pt-16">
              <p className="text-[clamp(15px,0.95vw,18px)] text-white">Crypto-agility by default</p>
              <p className="mt-1.5 text-[clamp(12px,0.7vw,13px)] text-[#c4c6cb]">Algorithms can rotate without protocol forks</p>
            </div>
          </Reveal>
        </div>
      </section>

      <Roadmap />

      <OpportunityCta
        title="THE ATQM OPPORTUNITY"
        accentWord="STARTS HERE"
        body="ATQM is the token of Atom Quantum, a network being built around post-quantum cryptography."
      />

      <Faq
        title={
          <>
            Direct questions,
            <br />
            direct answers.
          </>
        }
        managerTitle={
          <>
            Need help?
            <br />
            <Accent>Ask us anything</Accent>
          </>
        }
        defaultOpen={6}
        items={ATQM_FAQ}
      />

      <Community />
      <MediaCarousel items={media} />
    </div>
  );
}

function ContributorTable() {
  const [asc, setAsc] = useState(true);
  const rows = [...CONTRIBUTORS].sort((a, b) => (asc ? a[1] - b[1] : b[1] - a[1]));
  return (
    <Reveal className="mt-2 overflow-hidden rounded-xl bg-white">
      <div className="grid grid-cols-3 px-4 py-3 text-[clamp(12px,0.75vw,14px)] text-[#252629]">
        <span>Username</span>
        <button type="button" onClick={() => setAsc((v) => !v)} className="inline-flex items-center justify-center gap-1.5">
          Amount <ArrowUpDown className="size-3.5" />
        </button>
        <span className="text-center">%</span>
      </div>
      {rows.map(([name, amount], i) => (
        <motion.div
          key={name}
          layout
          transition={{ duration: 0.35, ease: EASE }}
          className={cn("grid grid-cols-3 border-t border-[#eceef1] px-4 py-3 text-[clamp(12px,0.75vw,14px)]", i % 2 === 1 && "bg-[#fcfcfd]")}
        >
          <span className="text-[#252629]">{name}</span>
          <span className="text-center text-[#252629] tabular-nums">
            {amount} <span className="text-[#c4c6cb]">USDT</span>
          </span>
          <span className="text-center text-[#252629] tabular-nums">0.00</span>
        </motion.div>
      ))}
    </Reveal>
  );
}

const ROADMAP = [
  { when: "Q2 2026", status: "In progress", title: "Atleta Network", body: "Public testnet for ATQM Chain. M3 anchoring beta opens to design partners (legal, code-signing transparency, IP provenance)." },
  { when: "Q4 2026", status: "Next", title: "External audit", body: "`atqm-crypto` and consensus go to independent audit" },
  { when: "Q1–Q2 2027", status: "Planned", title: "Mainnet alpha", body: "HotStuff-derived deterministic finality, sub-second finality under nominal conditions, finality-gated RPC for honest reads." },
  { when: "Q3–Q4 2027", status: "Planned", title: "Production tracks", body: "20-byte EVM-compatible addresses preserve toolchains. Native threshold-of-N accounts remove the single private-key choke point." },
];

function Roadmap() {
  const [active, setActive] = useState(0);
  return (
    <section className={cn("mt-[clamp(60px,7vw,130px)]", PGUTTER)}>
      <div className="grid gap-2 lg:grid-cols-2">
        <Reveal className="flex flex-col overflow-hidden rounded-xl bg-white">
          <div className="flex border-b border-[#eceef1]">
            <h2 className="flex-1 px-6 py-6 text-[clamp(24px,1.6vw,30px)] text-[#252629]">Roadmap</h2>
            <span className="flex w-[70px] items-center justify-center border-l border-[#eceef1] text-[clamp(14px,0.9vw,17px)] text-[#b5b8bd] tabular-nums">
              {active + 1} / {ROADMAP.length}
            </span>
          </div>
          <DotSphere className="aspect-square w-full flex-1" />
        </Reveal>
        <div className="flex flex-col gap-2">
          {ROADMAP.map((r, i) => (
            <Reveal key={r.when} delay={i * 0.06}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className={cn("w-full overflow-hidden rounded-xl bg-white text-left transition-shadow", active === i && "shadow-[0_0_0_1px_#f4cf03]")}
              >
                <div className="flex border-b border-[#eceef1]">
                  <span className="flex-1 px-4 py-3 text-[clamp(14px,0.9vw,17px)] text-[#b5b8bd]">{r.when}</span>
                  <span
                    className={cn(
                      "flex w-[100px] items-center justify-center text-[clamp(12px,0.7vw,13px)]",
                      r.status === "In progress" ? "bg-[#fffbe5] text-[#8a6a00]" : "bg-[#eceef1] text-[#252629]",
                    )}
                  >
                    {r.status}
                  </span>
                </div>
                <div className="px-4 py-4">
                  <p className="text-[clamp(15px,0.95vw,18px)] text-[#252629]">{r.title}</p>
                  <p className="mt-1.5 text-[clamp(12px,0.7vw,13px)] leading-[1.45] text-[#7b7e85]">{r.body}</p>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const ATQM_FAQ = [
  { id: "q1", question: "What are Atom Quantum and ATQM?", answer: "Atom Quantum is a blockchain being built around post-quantum cryptography. ATQM is its native utility token." },
  { id: "q2", question: "What problem does Atom Quantum solve?", answer: "Most blockchains rely on signature schemes that powerful quantum computers could eventually break. Atom Quantum uses post-quantum signatures for transaction authorization and validator votes." },
  { id: "q3", question: "Why prepare for quantum threats now?", answer: "Data and keys exposed today can be stored and attacked later. Migration takes years, so standards bodies recommend starting early." },
  {
    id: "q4",
    question: "What post-quantum technologies does Atom Quantum use?",
    answer:
      "The architecture uses different cryptographic mechanisms across different protocol layers, including:\n\n- ML-DSA-65 as the default signature scheme\n- FN-DSA-512 (draft standard) for compact signatures\n- ML-KEM-768 for key exchange\n- AES-GCM for transport protection\n- HotStuff for consensus and finality\n\nTransaction authentication uses ML-DSA/FN-DSA instead of ECDSA, while validator consensus uses post-quantum signatures as well.",
  },
  { id: "q5", question: "Is the Atom Quantum network live?", answer: "The network is currently in testnet. Mainnet alpha is planned for Q1–Q2 2027." },
  { id: "q6", question: "Can I use a regular Ethereum wallet?", answer: "Atom Quantum keeps 20-byte EVM-compatible addresses so existing toolchains work, but signing uses post-quantum keys, so a compatible PQ wallet is required." },
  {
    id: "q7",
    question: "What is ATQM used for?",
    answer:
      "ATQM is the native token of the Atom Quantum network.\n\nIt is used within the network infrastructure, including transactions and network fees. The public Explorer already denominates network fees and block rewards in ATQM.\n\nATQM is also connected to the planned staking and broader network infrastructure currently included in the roadmap.",
  },
  { id: "q8", question: "Are there transaction fees?", answer: "Yes. Network fees are paid in ATQM." },
  { id: "q9", question: "Will staking be available?", answer: "Staking is part of the roadmap. Details will be published before it opens." },
  { id: "q10", question: "Will there be a DEX and cross-chain bridge?", answer: "They are being considered as part of the broader network infrastructure. Nothing is confirmed until it appears on the roadmap." },
  {
    id: "q11",
    question: "How fast is Atom Quantum?",
    answer:
      "In smoke testing, Atom Quantum demonstrated deterministic finality in under one second using a four-validator configuration.\n\nThe project explicitly notes that this is not a production benchmark. Performance with 50+ validators, real-world geographic distribution, and production-scale ML-DSA quorums still needs to be tested.",
  },
  { id: "q12", question: "What is the status of the security audit?", answer: "The `atqm-crypto` crate and consensus layer go to external audit in Q4 2026. Reports will be published." },
  { id: "q13", question: "Where can I view transactions and network activity?", answer: "On the public Atom Quantum Explorer, which shows blocks, transactions, fees and rewards in ATQM." },
];
