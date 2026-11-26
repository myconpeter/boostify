"use client";

import { Faq } from "@/components/landing/sections";
import { RefImage } from "@/components/ref-image";
import { Reveal } from "@/components/motion/reveal";
import { Accent, H2, Heading, IntroRow, MediaCarousel, PGUTTER, ProductHero, type MediaCard } from "@/components/product/kit";
import { ClosedButton, CommunityGrid, ForecastChart, HelixDots, NoteStrip, ProjectCard, RangeStat, Terminal } from "@/components/product/blocks";
import { cn } from "@/lib/utils";

const SECTION = cn("mt-[clamp(60px,7vw,130px)]", PGUTTER);

export function MedPage({ media }: { media: MediaCard[] }) {
  return (
    <div className="pb-4">
      <ProductHero image="hero-med" tone="blue" logoSlug="atqm" logo="logo-atqm" name="ATQM MED" status="Purchases are closed" socials={[]} />
      <IntroRow
        lead="ATQM MedTech helps medical technology teams prepare products for international markets."
        aside={
          <>
            Clinical validation is part of product development, with a regulatory route defined for each project.
            <br />
            Three projects are on board. Three more are in evaluation.
          </>
        }
      />

      <section className={cn("mt-2 space-y-2", PGUTTER)}>
        <Reveal className="grid gap-6 rounded-xl bg-white px-6 py-7 md:grid-cols-2">
          <h2 className="text-[clamp(24px,1.9vw,36px)] leading-[1.2] text-[#252629]">
            AI in healthcare:
            <br />
            market outlook
          </h2>
          <p className="text-[clamp(12px,0.8vw,15px)] leading-[1.45] text-[#7b7e85]">
            The forecasts below describe the healthcare AI market. Each project’s commercial prospects depend on its product and stage of development.
          </p>
        </Reveal>

        <ForecastChart
          label="Market forecast"
          value="$39B"
          caption="Global AI-in-healthcare market forecast, $B"
          points={[26, 39, 60, 95, 150, 240, 380, 560, 790, 1030, 1210]}
          years={["2025", "2026", "2028", "2030", "2032", "2034"]}
          ticks={[300, 600, 900, 1200]}
        />

        <div className="grid gap-2 md:grid-cols-2">
          <Reveal className="grid items-center gap-4 rounded-xl bg-white p-4 sm:grid-cols-2">
            <div>
              <p className="text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">CAGR</p>
              <p className="mt-3 text-[clamp(24px,1.6vw,30px)] text-[var(--pa-text)]">37–40%</p>
            </div>
            <p className="text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#252629]">One of the highest growth rates across all technology segments of the global economy.</p>
          </Reveal>
          <Reveal delay={0.05} className="rounded-xl bg-white p-4">
            <p className="text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">Generative AI in medicine</p>
            <p className="mt-3 flex flex-wrap items-baseline gap-3 text-[clamp(24px,1.6vw,30px)] text-[var(--pa-text)]">
              $2.9B <span className="text-[#c4c6cb]">→</span> $28.2B
              <span className="text-[clamp(12px,0.75vw,14px)] text-[#252629]">2025 → 2033, CAGR 33.2%</span>
            </p>
          </Reveal>
        </div>
        <NoteStrip />
      </section>

      <Reveal className="mt-[clamp(50px,4.5vw,84px)]">
        <RefImage k="med-dna" tone="dark" className="aspect-[1.78] w-full" label="DNA film" video />
      </Reveal>

      {/* Projects */}
      <section className={SECTION}>
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[clamp(24px,1.6vw,30px)] text-[#252629]">Projects</h2>
            <p className="mt-3 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">A clinician on each team reviews the product’s medical claims.</p>
          </div>
          <ClosedButton />
        </Reveal>
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <ProjectCard image="med-qdenza" title="QDenza" pills={["Design complete", "MVP planned"]} tone="blue" />
          <ProjectCard image="med-athlospine" title="Athlospine AI" pills={["MVP in development"]} tone="blue" />
          <ProjectCard image="med-skintinel" title="Skintinel" pills={["MVP in development"]} tone="light" />
          <ProjectCard image="med-breast-imaging" title="Breast Imaging AI" pills={["In evaluation", "Coming soon"]} disabled />
          <ProjectCard image="med-psychology" title="AI Psychology Platform" pills={["In evaluation", "Coming soon"]} disabled />
          <ProjectCard image="med-clinical" title="Clinical AI Platform" pills={["In evaluation", "Coming soon"]} disabled />
        </div>
        <NoteStrip className="mt-2">
          Each project’s route to the US market depends on its intended use and medical claims. The team reviews the applicable requirements before launch.
        </NoteStrip>
      </section>

      {/* Assessment */}
      <section className={SECTION}>
        <Heading
          title={<span className="text-[clamp(24px,1.6vw,30px)]">How we assess projects</span>}
          lead="Each project is assessed before it joins the portfolio. The checks below cover product evidence and commercial viability."
        />
        <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ["Data", "Where it came from, who labelled it, whether the result survives someone else's sample."],
            ["Clinical utility", "Whether it changes what a doctor does or what a patient does."],
            ["IP chain", "Who owns it, whether the chain is clean, what USPTO and WIPO already cover."],
            ["Regulatory route", "Intended use, applicable requirements and the steps needed to enter the target market."],
            ["Scaling economics", "What the unit cost does at ten times the volume."],
          ].map(([t, b], i) => (
            <Reveal key={t} delay={i * 0.05} className="flex min-h-[140px] flex-col rounded-xl bg-white p-4">
              <p className="text-[clamp(15px,0.95vw,18px)] text-[#252629]">{t}</p>
              <p className="mt-auto pt-6 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">{b}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className={SECTION}>
        <Reveal>
          <h2 className="text-[clamp(24px,1.6vw,30px)] text-[#252629]">Support through product development</h2>
          <p className="mt-3 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">
            The team supports projects through validation and preparation for market. AI tools help organize project information and monitor progress.
          </p>
        </Reveal>
      </section>

      {/* Agent network */}
      <section className={SECTION}>
        <Reveal>
          <h2 className="text-[clamp(24px,1.6vw,30px)] text-[#252629]">Humans decide; the agent network handles the volume</h2>
        </Reveal>
        <div className="mt-6 grid gap-2 lg:grid-cols-2">
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              ["Intake processing", "Applications parsed in a single format — no manual entry"],
              ["Patent pre-analysis", "Overlap search across USPTO / WIPO, novelty assessment"],
              ["KPI & compliance", "Burn rate, runway, deviation alerts and compliance documents"],
              ["Portfolio forecasting", "Scenario modeling across the whole holding"],
            ].map(([t, b], i) => (
              <Reveal key={t} delay={i * 0.05} className="flex min-h-[165px] flex-col rounded-xl bg-white p-4">
                <span className="flex size-10 items-center justify-center rounded-md bg-[#f6f7f9] text-[clamp(15px,0.95vw,18px)] text-[var(--pa-text)]">{i + 1}</span>
                <p className="mt-auto text-[clamp(15px,0.95vw,18px)] text-[#252629]">{t}</p>
                <p className="mt-1.5 text-[clamp(12px,0.7vw,13px)] leading-[1.4] text-[#7b7e85]">{b}</p>
              </Reveal>
            ))}
          </div>
          <Terminal
            title="ATQM-AGENT · STDOUT"
            lines={[
              ["patents", "USPTO scan: 3 overlaps · risk low"],
              ["kpi", "portfolio 6/6 on track · burn ok"],
              ["docs", "compliance pack INV-034 · 12 s"],
              ["forecast", "scenario run · horizon 2031"],
              ["router", "escalated to expert · module 02"],
              ["intake", "queue 0 · SLA 100%"],
            ]}
          />
        </div>
        <NoteStrip className="mt-2">AI tools handle routine portfolio tasks. The team reviews their output and makes decisions about each project.</NoteStrip>
      </section>

      {/* One purchase */}
      <section className={SECTION}>
        <Reveal className="relative grid min-h-[280px] overflow-hidden rounded-xl bg-white md:grid-cols-[1.4fr_1fr]">
          <div className="flex flex-col p-7">
            <h2 className="text-[clamp(24px,1.6vw,30px)] text-[#252629]">
              One purchase — <Accent>6 projects</Accent>
            </h2>
            <p className="mt-2 max-w-[400px] text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">
              The projects are not creating new demand. They improve what people already pay for.
            </p>
            <ClosedButton className="mt-auto self-start" />
          </div>
          <HelixDots className="h-[280px] w-full" />
        </Reveal>
        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <RangeStat from="18.0%" to="20.3%" caption="Healthcare share of US GDP, 2024 → 2033" />
          <RangeStat from="$15,474" caption="Per person per year — purchasing power out of reach for most markets" />
          <RangeStat from="17%" to="37%" caption="People 65+ are 17% of the population but 37% of all spending" />
          <RangeStat from="$2.9B" to="$28.2B" caption="Generative AI in medicine, 2025 → 2033" />
        </div>
      </section>

      <CommunityGrid />

      <Faq
        title={
          <span className="text-white">
            Direct questions,
            <br />
            direct answers.
          </span>
        }
        managerTitle={
          <>
            Need help?
            <br />
            <Accent>Ask us anything</Accent>
          </>
        }
        defaultOpen={3}
        items={[
          { id: "m1", question: "How is this different from everyone else raising money on AI?", answer: "Each project is assessed on data, clinical utility, IP, regulatory route and unit economics before it joins the portfolio, and a clinician reviews its medical claims." },
          { id: "m2", question: "AI in medicine is built in the US and China. Why here?", answer: "Development costs are lower and specialists are available, while each product is prepared for the regulatory route of its target market from the start." },
          { id: "m3", question: "Medicine is slow and hard. Why put money into it?", answer: "Healthcare AI is one of the fastest-growing technology segments. Products that improve what people already pay for do not have to create new demand." },
          { id: "m4", question: "What do I get for buying ATQM MedTech?", answer: "The purchase is ATQM under the current Atom Quantum Vault offer. The offer states the allocation and the rights it grants. This page does not grant ownership of a medical company." },
          { id: "m5", question: "What if a project fails its regulatory route?", answer: "The portfolio holds several projects at different stages so that one result does not decide the outcome. Each project’s status is shown on this page." },
        ]}
      />

      <MediaCarousel items={media} />
    </div>
  );
}

export { H2 };
