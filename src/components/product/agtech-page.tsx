"use client";

import { Check, ChevronRight, Link2, Maximize2, RefreshCw } from "lucide-react";

import { RefImage } from "@/components/ref-image";
import { Reveal } from "@/components/motion/reveal";
import { CountUp } from "@/components/motion/count-up";
import { DotSphere } from "@/components/product/dot-sphere";
import { Accent, ExploreTile, H2, Heading, IntroRow, MediaCarousel, PGUTTER, ProductHero, SaleCompletedRow, type MediaCard } from "@/components/product/kit";
import { ClosedButton, CommunityGrid } from "@/components/product/blocks";
import type { AssetKey } from "@/content/assets";
import { cn } from "@/lib/utils";

const SECTION = cn("mt-[clamp(60px,7vw,130px)]", PGUTTER);
const G = "#1e7a3c";
const SOFT = "#e3f7df";

export function AgtechPage({ media }: { media: MediaCard[] }) {
  return (
    <div className="pb-4">
      <ProductHero image="hero-agtech" tone="green" logoSlug="atqm" logo="logo-atqm" name="ATQM AGTECH" status="Purchases are closed" socials={[]} />
      <IntroRow
        lead="Technology for the Next Generation of Agriculture"
        aside="A vertically integrated ecosystem combining agricultural hardware, carbon infrastructure, industrial hemp, and proprietary R&D."
      />

      <section className={cn("mt-2", PGUTTER)}>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Addressable Market", <CountUp key="a" to={2.1} decimals={2} prefix="$" suffix="T" />],
            ["Federal Funding", <CountUp key="b" to={113} prefix="$" suffix="M" />],
            ["Hardware CAGR", <CountUp key="c" to={14} suffix="%" />],
            ["IP records", <CountUp key="d" to={28} />],
          ].map(([label, value], i) => (
            <Reveal key={label as string} delay={i * 0.05} className="rounded-xl bg-white p-4">
              <p className="text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">{label}</p>
              <p className="mt-8 text-[clamp(22px,1.5vw,28px)] text-[#252629] tabular-nums">{value}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <SaleCompletedRow
        accent={G}
        accentFg="#fff"
        symbol="AGTECH"
        exploreTitle="Explore ATQM AGTECH"
        migrate={false}
        saleText="The ATQM AGTECH token sale is now closed and the fundraising round has been successfully completed."
        wash="radial-gradient(60% 90% at 0% 0%, #dcefe2 0%, #fff 70%)"
      />

      {/* Why agriculture */}
      <section className={SECTION}>
        <Heading
          title={
            <>
              Why Agriculture.
              <br />
              Why Now.
            </>
          }
          lead="American agriculture represents enormous scale, but millions of acres remain underutilized. ATQM starts in Texas—the largest agricultural state by farm count and land—and uses it as the foundation for a broader global expansion."
        />
        <Reveal className="mt-6 grid gap-6 rounded-xl bg-white p-7 lg:grid-cols-2">
          <div>
            <p className="text-[clamp(16px,1.15vw,22px)] leading-[1.4] text-[#252629]">
              Today, farmers rely on disconnected providers for measurement, carbon, agronomy, financing and offtake. <Accent>ATQM brings these layers together.</Accent>
            </p>
            <div className="mt-8 grid grid-cols-2 gap-2">
              {[
                ["1.1M", "Farms in the US"],
                ["510M", "Acres in farms"],
                ["98M", "Texas Acres"],
                ["3.0M", "Idle Texas Cropland"],
              ].map(([v, l]) => (
                <div key={l} className="rounded-lg bg-[#f6f7f9] p-4">
                  <p className="text-[clamp(22px,1.5vw,28px)] text-[var(--pa-text)]">{v}</p>
                  <p className="mt-6 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">{l}</p>
                </div>
              ))}
            </div>
          </div>
          <UsMapCard />
        </Reveal>
      </section>

      {/* Four pillars */}
      <section className={SECTION}>
        <Heading
          title={
            <Accent>
              One Ecosystem.
              <br />
              Four Pillars.
            </Accent>
          }
          lead="The AgTech ecosystem combines field equipment with carbon infrastructure. Industrial hemp and proprietary research support its development."
        />
        <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["agtech-equipment", "Equipment", "Precision drones, rovers, sensors and agricultural robotics."],
            ["agtech-carbon-platform", "Carbon Platform", "Measurement, AI accounting, registry and carbon marketplace."],
            ["agtech-hemp", "Industrial Hemp", "Cultivation and processing into cellulose, aerogels, insulation and biochar."],
            ["agtech-lab", "Laboratory & R&D", "Proprietary research powering the hardware, carbon and hemp businesses."],
          ].map(([k, t, b], i) => (
            <ImageCard key={t} image={k as AssetKey} title={t} body={b} delay={i * 0.05} />
          ))}
        </div>
        <Flow label="One closed-loop ecosystem" steps={["Hardware", "Data", "Carbon", "Agriculture", "R&D", "Hardware"]} />
      </section>

      {/* Industrial hemp */}
      <section className={SECTION}>
        <Heading title="Industrial Hemp" lead="A vertically integrated hemp ecosystem combining cultivation, carbon sequestration and industrial processing." />
        <div className="mt-6 grid gap-2 md:grid-cols-3">
          <ImageCard image="agtech-hemp-carbon" title="Carbon" body="Carbon sequestration and verified credits." />
          <ImageCard image="agtech-hemp-materials" title="Materials" body="Cellulose, aerogels, insulation and biochar." stat={["6", "product markets"]} delay={0.05} />
          <ImageCard image="agtech-hemp-federal" title="Federal Programs" body="Access to eligible regenerative agriculture programs." stat={["$113M", "USDA program"]} delay={0.1} />
        </div>
        <Reveal className="mt-2 grid gap-4 rounded-xl bg-white p-1 md:grid-cols-2">
          <p className="p-4 text-[clamp(20px,1.5vw,28px)] text-[#252629]">6 Industrial Markets</p>
          <div className="grid grid-cols-2 gap-1">
            {["Construction Materials", "Pharmaceuticals", "Animal Feed", "Biomaterials", "Carbon Removal", "Food Additives"].map((m) => (
              <span key={m} className="flex h-11 items-center justify-center rounded-md text-[clamp(13px,0.95vw,18px)] text-[var(--pa-text)]" style={{ background: SOFT }}>
                {m}
              </span>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Devices */}
      <section className={SECTION}>
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className={H2}>Agricultural Technology</h2>
            <p className="mt-3 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">Eight proprietary devices designed to collect data, automate field operations and improve agricultural efficiency.</p>
          </div>
          <ClosedButton className="bg-white" />
        </Reveal>
        <div className="mt-6 grid gap-2">
          <div className="grid gap-2 sm:grid-cols-2">
            <ExploreTile image="agtech-spray-drone" label="Heavy Spray Drone" href="#" tone="green" buttonTop className="aspect-[1.69]" />
            <ExploreTile image="agtech-field-rover" label="Field Rover" href="#" tone="dark" buttonTop className="aspect-[1.69]" />
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              ["agtech-laser-weeder", "Laser Weeder"],
              ["agtech-weather-station", "Agro Weather Station"],
              ["agtech-pest-sentinel", "AI Pest Sentinel"],
              ["agtech-smart-collar", "Smart Collar"],
              ["agtech-vision-sorter", "Vision Sorter"],
              ["agtech-soilscan", "Soilscan"],
            ].map(([k, l]) => (
              <ExploreTile key={l} image={k as AssetKey} label={l} href="#" tone="green" buttonTop className="aspect-[1.12]" />
            ))}
          </div>
        </div>
      </section>

      {/* Made in USA */}
      <section className={SECTION}>
        <Reveal className="relative grid overflow-hidden rounded-xl bg-white md:grid-cols-[1.1fr_1fr]">
          <div className="p-7">
            <h2 className="text-[clamp(28px,2.2vw,42px)] leading-[1.15] text-[#252629]">
              Three-tier monitoring
              <br />
              network <Accent>Made in the USA.</Accent>
            </h2>
            <p className="mt-4 max-w-[460px] text-[clamp(14px,0.95vw,18px)] leading-[1.4] text-[#7b7e85]">
              Domestic-origin certification. The precondition for federal and state procurement eligibility.
            </p>
            <ExploreSmall className="mt-6" />
          </div>
          <div className="relative min-h-[240px]">
            <RefImage k="agtech-usa-flag" tone="light" className="absolute inset-0" label="US flag" />
            <span className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-white to-transparent" />
          </div>
        </Reveal>
      </section>

      {/* Carbon */}
      <section className={SECTION}>
        <Heading title="Carbon Infrastructure" lead="ATQM combines measurement, AI accounting, verification, registry and marketplace infrastructure into one integrated carbon platform." />
        <Flow label="How it works" steps={["Measure", "Verify", "Issue", "Trade", "Payout"]} className="mt-6" />
        <div className="mt-2 grid gap-2 md:grid-cols-3">
          <ImageCard image="agtech-hemp-materials" title="Wellbore plugging" body="Plugging abandoned oil and gas wells can reduce methane emissions. Credit eligibility depends on the project and verification methodology." />
          <ImageCard image="agtech-hemp-carbon" title="Crops & soil" body="Carbon projects using soil and crop management practices are assessed under the applicable verification methodology." stat={["510M", "acres in the US"]} delay={0.05} />
          <ImageCard image="agtech-hemp-federal" title="Soil carbonization" body="Biochar and organics restore degraded soils. Double effect: yield growth plus carbon-credit generation." delay={0.1} />
        </div>
        <Reveal className="mt-2 grid items-center gap-4 rounded-xl bg-gradient-to-b from-[#2c5a3c] to-[#173a25] px-6 py-6 md:grid-cols-2">
          <p className="flex items-center gap-3 text-[clamp(16px,1.1vw,20px)] text-white">
            <span className="flex size-8 items-center justify-center rounded-md bg-white">
              <Link2 className="size-4 text-[#1e7a3c]" />
            </span>
            Verified On-Chain
          </p>
          <p className="text-[clamp(12px,0.75vw,14px)] text-white">Every carbon credit is recorded on a secure, traceable registry with verifiable transaction history.</p>
        </Reveal>
      </section>

      {/* Economic impact */}
      <section className={cn("mt-6", PGUTTER)}>
        <Heading title={<span className="text-[clamp(24px,1.6vw,30px)]">Economic Impact</span>} lead="We don't take a cut from the farmer. We create tonnes that wouldn't exist without us." />
        <div className="mt-4 grid gap-2 md:grid-cols-3">
          <Reveal className="flex flex-col rounded-xl bg-white p-1.5">
            <p className="rounded-md px-3 py-3 text-[clamp(15px,0.95vw,18px)] text-[var(--pa-text)]" style={{ background: SOFT }}>Higher Measurement Accuracy</p>
            <div className="mt-auto space-y-2 p-3">
              <Bar label="Market today" value="10%" filled={3} color="#e0242c" />
              <div className="rounded-md bg-[#f6f7f9] p-3">
                <Bar label="ATQM" value="<2%" filled={1} color={G} valueColor={G} />
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.05} className="rounded-xl bg-white p-1.5">
            <p className="rounded-md px-3 py-1 text-[clamp(15px,0.95vw,18px)] text-[var(--pa-text)]" style={{ background: SOFT }}>More Verified Carbon</p>
            <div className="space-y-3 p-3 text-[clamp(12px,0.75vw,13px)]">
              <p className="flex justify-between text-[#7b7e85]">Without us · 75 t × $35 <span className="text-[#252629]">$1,011/acre</span></p>
              <p className="flex justify-between text-[#7b7e85]">With us · 95 t × $35 <span className="text-[#252629]">$1,280/acre</span></p>
              <p className="flex items-baseline justify-between text-[var(--pa-text)]">Additional value <span className="text-[clamp(15px,1vw,19px)]">+$385-577/acre</span></p>
            </div>
            <div className="rounded-md bg-[#f6f7f9] p-3 text-[clamp(11px,0.7vw,12px)] leading-[1.45] text-[#7b7e85]">
              <p className="text-[clamp(12px,0.75vw,13px)]">Over 10 years · 1,000 acres</p>
              <p className="mt-2">
                <span className="text-[clamp(15px,1vw,19px)] text-[var(--pa-text)]">$481/acre</span> <span className="ml-2">of additional value</span>
              </p>
              <p className="mt-2">Model, not a reported result. 95 t × $35 is $700 per acre more than 75 t × $35. The +$1,000–1,500 range and the $1,250 line over 10 years are separate figures, not that same subtraction.</p>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col rounded-xl bg-white p-1.5">
            <p className="rounded-md px-3 py-3 text-[clamp(15px,0.95vw,18px)] text-[var(--pa-text)]" style={{ background: SOFT }}>Lower Operational Waste</p>
            <p className="mt-auto p-3 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">Precise nitrogen application can reduce fertilizer use and associated costs.</p>
          </Reveal>
        </div>
      </section>

      {/* Production */}
      <section className={SECTION}>
        <Reveal className="grid overflow-hidden rounded-xl bg-white md:grid-cols-2">
          <div className="flex flex-col p-7">
            <h2 className="text-[clamp(30px,2.2vw,42px)] leading-[1.15] text-[#252629]">
              <Accent>Scalable</Accent>
              <br />
              Production Model
            </h2>
            <p className="mt-4 text-[clamp(14px,0.95vw,18px)] leading-[1.4] text-[#7b7e85]">Localized processing plants enable the ecosystem to scale without centralized infrastructure investment.</p>
            <ExploreSmall className="mt-10 md:mt-auto" />
          </div>
          <RefImage k="agtech-plant" tone="dark" className="m-1.5 aspect-[1.37] rounded-md" label="Processing plant" />
        </Reveal>
      </section>

      {/* R&D */}
      <section className={SECTION}>
        <Heading title="The R&D Engine" lead="Our proprietary laboratory develops the technologies, methodologies and products that continuously expand the AgTech ecosystem." />
        <div className="mt-6 grid gap-2 md:grid-cols-3">
          {[
            ["Hardware R&D", "New machines and sensing technologies."],
            ["Carbon R&D", "New measurement methodologies and verification systems."],
            ["Biotech R&D", "New cultivars, materials and processing technologies."],
          ].map(([t, b], i) => (
            <Reveal key={t} delay={i * 0.05} className="rounded-xl bg-white p-5">
              <p className="text-[clamp(15px,0.95vw,18px)] text-[var(--pa-text)]">{t}</p>
              <p className="mt-2 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">{b}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-24 grid gap-2 md:grid-cols-3">
          {[
            ["Parallel research tracks", <CountUp key="a" to={3} />],
            ["Concept to patent", "5-8 months"],
            ["IP records", <CountUp key="b" to={28} />],
          ].map(([l, v], i) => (
            <Reveal key={l as string} delay={i * 0.05} className="rounded-xl bg-white p-4">
              <p className="text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">{l}</p>
              <p className="mt-1 text-[clamp(22px,1.5vw,28px)] text-[var(--pa-text)]">{v}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Why now */}
      <section className={SECTION}>
        <Heading title="Why Now" lead="Demand, policy and technology are converging at the same time, creating a new opportunity for integrated agricultural infrastructure." />
        <div className="mt-6 grid gap-2 lg:grid-cols-2">
          <div className="flex flex-col gap-2">
            <div className="grid flex-1 gap-2 sm:grid-cols-2">
              {[
                ["Growing Demand", "57M t carbon removal demand"],
                ["Government Support", "A US federal program budget figure cited for context. It is not funds received by this project."],
                ["Expanding Markets", "$2.1T addressable market"],
                ["Technology Maturity", "AI + IoT + UAV + biotech"],
              ].map(([t, b], i) => (
                <Reveal key={t} delay={i * 0.05} className="flex min-h-[140px] flex-col rounded-xl bg-white p-4">
                  <span className="flex size-7 items-center justify-center rounded-md" style={{ background: SOFT }}>
                    <span className="size-2.5 rounded-sm bg-[var(--pa)]" />
                  </span>
                  <p className="mt-auto text-[clamp(15px,0.95vw,18px)] text-[var(--pa-text)]">{t}</p>
                  <p className="mt-1 text-[clamp(12px,0.7vw,13px)] leading-[1.4] text-[#7b7e85]">{b}</p>
                </Reveal>
              ))}
            </div>
            <div className="flex h-10 items-center justify-center rounded-lg bg-white">
              <ClosedButton className="bg-transparent" />
            </div>
          </div>
          <RefImage k="agtech-why-now" tone="green" className="min-h-[340px] rounded-xl" label="Harvest" />
        </div>
      </section>

      {/* Roadmap */}
      <section className={SECTION}>
        <div className="grid gap-2 lg:grid-cols-2">
          <Reveal className="flex flex-col self-start overflow-hidden rounded-xl bg-white">
            <div className="flex border-b border-[#eceef1]">
              <h2 className="flex-1 px-6 py-6 text-[clamp(30px,2.2vw,42px)] text-[#252629]">Roadmap</h2>
              <span className="flex w-[70px] items-center justify-center border-l border-[#eceef1] text-[clamp(14px,0.9vw,17px)] text-[#b5b8bd]">2 / 5</span>
            </div>
            <p className="border-b border-[#eceef1] px-6 py-6 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">
              We funded everything so far ourselves. Four stages take the vertical from research to a working network, with a research track running alongside.
            </p>
            <DotSphere className="aspect-[1.2] w-full" />
          </Reveal>
          <div className="flex flex-col gap-2">
            {AG_ROADMAP.map((r, i) => (
              <Reveal key={r.title} delay={i * 0.05} className="overflow-hidden rounded-xl bg-white">
                <div className="flex items-center">
                  <span className={cn("flex-1 px-4 py-3 text-[clamp(15px,0.95vw,18px)]", r.done ? "text-[var(--pa-text)]" : "text-[#7b7e85]")}>{r.title}</span>
                  <span className="px-4 text-[clamp(14px,0.9vw,17px)] text-[#b5b8bd]">{r.when}</span>
                  <span className={cn("flex h-11 w-[80px] items-center justify-center text-[clamp(12px,0.7vw,13px)]", r.done ? "text-[var(--pa-text)]" : "bg-[#eceef1] text-[#252629]")} style={r.done ? { background: SOFT } : undefined}>
                    {r.done ? "Done" : "Planned"}
                  </span>
                </div>
                <ul className="space-y-1.5 px-4 pt-3">
                  {r.items.map((it) => (
                    <li key={it} className={cn("flex items-center gap-2 text-[clamp(12px,0.75vw,14px)]", r.done ? "text-[#252629]" : "text-[#7b7e85]")}>
                      <Check className={cn("size-3.5", r.done ? "text-[var(--pa-text)]" : "text-[#b5b8bd]")} />
                      {it}
                    </li>
                  ))}
                </ul>
                <p className="flex justify-between px-4 pt-6 pb-4 text-[clamp(12px,0.75vw,14px)]">
                  <span className={cn("text-[clamp(15px,1vw,19px)]", r.done ? "text-[var(--pa-text)]" : "text-[#7b7e85]")}>{r.metric}</span>
                  <span className={r.done ? "text-[var(--pa-text)]" : "text-[#7b7e85]"}>{r.metricLabel}</span>
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Closing band */}
      <section className={SECTION}>
        <Reveal className="rounded-xl bg-[#1a3d2a] p-7">
          <h2 className="text-[clamp(24px,1.6vw,30px)] leading-[1.25] text-white">
            880 million acres.
            <br />
            One operator across every layer.
          </h2>
          <p className="mt-2 max-w-[440px] text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-white/80">
            Participate in the fund that holds the agricultural vertical: hardware, carbon, industrial hemp and the laboratory behind all three.
          </p>
          <ClosedButton className="mt-20 bg-white" />
        </Reveal>
      </section>

      <CommunityGrid caption="Join the Atom Quantum Vault community" />
      <MediaCarousel items={media} />
    </div>
  );
}

const AG_ROADMAP = [
  { title: "First credits", when: "Q4 2025", done: true, items: ["First credits issued", "Blockchain registry live", "3 methodology drafts"], metric: "0 t", metricLabel: "CO₂ first minted" },
  { title: "North America", when: "Q2 2026", items: ["US network expansion", "200,000 acres enrolled", "Rover v2"], metric: "0K", metricLabel: "acres · US + EU" },
  { title: "Deep R&D", when: "Q3 2026", items: ["Hardware, software, AI", "Production engineering", "USDA Technical Service Provider"], metric: "0", metricLabel: "IP records" },
  { title: "Brazil + Australia", when: "Q3 2026", items: ["ATOM Brasil + AU live", "500,000 acres enrolled", "Methodology #1 approved"], metric: "210K", metricLabel: "acres · 4 markets" },
  { title: "Network at scale", when: "Q4 2026", items: ["1M+ acres enrolled", "$420M exchange volume", "First franchised plants"], metric: "$177M", metricLabel: "exchange volume" },
] as Array<{ title: string; when: string; done?: boolean; items: string[]; metric: string; metricLabel: string }>;

function ImageCard({ image, title, body, stat, delay = 0 }: { image: AssetKey; title: string; body: string; stat?: [string, string]; delay?: number }) {
  return (
    <Reveal delay={delay} className="flex flex-col rounded-xl bg-white p-1.5">
      <RefImage k={image} tone="green" className="aspect-[1.53] rounded-md" />
      <p className="mt-5 px-3 text-[clamp(15px,0.95vw,18px)] text-[#252629]">{title}</p>
      <p className="mt-1.5 px-3 pb-4 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">{body}</p>
      {stat && (
        <p className="mt-auto flex items-center justify-between rounded-md px-3 py-3" style={{ background: SOFT }}>
          <span className="text-[clamp(15px,1vw,19px)] text-[var(--pa-text)]">{stat[0]}</span>
          <span className="text-[clamp(12px,0.7vw,13px)] text-[var(--pa-text)]">{stat[1]}</span>
        </p>
      )}
    </Reveal>
  );
}

function Flow({ label, steps, className }: { label: string; steps: string[]; className?: string }) {
  return (
    <Reveal className={cn("mt-2 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white px-4 py-4", className)}>
      <span className="text-[clamp(15px,0.95vw,18px)] text-[#252629]">{label}</span>
      <span className="flex flex-wrap items-center gap-3 text-[clamp(15px,0.95vw,18px)] text-[var(--pa-text)]">
        {steps.map((s, i) => (
          <span key={i} className="flex items-center gap-3">
            {s}
            {i < steps.length - 1 ? <ChevronRight className="size-4 text-[#7b7e85]" /> : <RefreshCw className="size-4 text-[#7b7e85]" />}
          </span>
        ))}
      </span>
    </Reveal>
  );
}

function Bar({ label, value, filled, color, valueColor }: { label: string; value: string; filled: number; color: string; valueColor?: string }) {
  return (
    <div>
      <p className="flex justify-between text-[clamp(12px,0.75vw,14px)] text-[#252629]">
        {label}
        <span style={{ color: valueColor ?? "#7b7e85" }}>{value}</span>
      </p>
      <div className="mt-2 grid grid-cols-10 gap-0.5">
        {Array.from({ length: 10 }).map((_, i) => (
          <span key={i} className="h-1 rounded-full" style={{ background: i < filled ? color : "#e3e5e8" }} />
        ))}
      </div>
    </div>
  );
}

function ExploreSmall({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex h-10 items-center gap-2 self-start rounded-md bg-[#f6f7f9] px-3 text-[clamp(12px,0.75vw,14px)] text-[#252629]", className)}>
      Explore <Maximize2 className="size-3.5" />
    </span>
  );
}

function UsMapCard() {
  return (
    <div className="relative min-h-[340px] overflow-hidden rounded-lg bg-gradient-to-b from-[#2b5638] to-[#1a3a26] p-5 text-white">
      <RefImage k="agtech-us-map" tone="green" className="absolute inset-0 opacity-90" />
      <div className="relative">
        <p className="text-[clamp(15px,1vw,19px)]">Contiguous United States</p>
        <p className="mt-1 text-[clamp(12px,0.75vw,14px)] text-white/70">Cropland and pasture · share of land in effective use</p>
      </div>
      <div className="relative mt-6 text-center">
        <p className="text-[clamp(34px,2.6vw,50px)] leading-none font-semibold tracking-tight">
          <CountUp to={60} suffix="%" />
        </p>
        <p className="mt-1 text-[11px] tracking-[0.2em] text-white/80">UNUSED OR INEFFICIENT</p>
      </div>
      <div className="relative mx-auto mt-10 border-t border-dashed border-white/80" />
      <div className="relative -mx-5 mt-0 flex min-h-[110px] flex-col items-center justify-center bg-[#b6f05a]/90 pb-4 text-[#122a18] [clip-path:polygon(6%_0,94%_0,88%_60%,62%_70%,55%_100%,45%_80%,30%_70%,10%_55%)]">
        <p className="mt-4 text-[clamp(30px,2.3vw,44px)] leading-none font-semibold">
          <CountUp to={40} suffix="%" />
        </p>
        <p className="mt-1 text-[11px] tracking-[0.2em]">EFFECTIVELY USED</p>
      </div>
    </div>
  );
}

export { H2 };
