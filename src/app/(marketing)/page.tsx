import { notFound } from "next/navigation";

import { auth } from "@/lib/auth";
import {
  getFeaturedRound,
  getRecentBuyers,
  getAllProjects,
  getMedia,
  getGlobalFaq,
  getUserRoundPosition,
} from "@/lib/queries";
import { RoundCard } from "@/components/round/round-card";
import {
  Hero,
  RoundBanner,
  MediaGrid,
  EcosystemIntro,
  ProjectShowcase,
  HowItWorks,
  AssistantBand,
  Faq,
  SecurityBand,
  StickyBuyBar,
  Section,
} from "@/components/marketing/sections";
import { Reveal } from "@/components/motion/reveal";

export default async function HomePage() {
  const [session, round, projects, media, faq] = await Promise.all([
    auth(),
    getFeaturedRound(),
    getAllProjects(),
    getMedia(6),
    getGlobalFaq(),
  ]);

  if (!round) notFound();

  const [buyers, position] = await Promise.all([
    getRecentBuyers(round.id, 5),
    session?.user?.id
      ? getUserRoundPosition(session.user.id, round.id)
      : Promise.resolve(null),
  ]);

  const symbol = round.project?.symbol ?? "VRTX";
  const projectSlug = round.project?.slug ?? "vertex";
  const themeKey = round.project ? "flagship" : "flagship";

  return (
    <div className={`theme-${themeKey}`}>
      <Hero symbol={symbol} slug={projectSlug} />

      <RoundBanner />

      <Reveal>
        <Section className="pb-6">
          <RoundCard
            round={round}
            buyers={buyers}
            isAuthed={!!session?.user}
            position={position}
          />
        </Section>
      </Reveal>

      <Reveal>
        <MediaGrid items={media} />
      </Reveal>

      <Reveal>
        <EcosystemIntro roundSlug={round.slug} />
      </Reveal>

      <Reveal>
        <ProjectShowcase projects={projects.filter((p) => !p.isFlagship)} />
      </Reveal>

      <Reveal>
        <HowItWorks />
      </Reveal>

      <Reveal>
        <AssistantBand />
      </Reveal>

      <Reveal>
        <Faq items={faq} />
      </Reveal>

      <Reveal>
        <SecurityBand />
      </Reveal>

      <StickyBuyBar
        roundName={round.name}
        roundSlug={round.slug}
        symbol={symbol}
      />
    </div>
  );
}
