import { notFound } from "next/navigation";

import { getGlobalFaq } from "@/lib/queries";
import { getExpoPack } from "@/lib/expo-pack";
import { PackSection, type PackCardData } from "@/components/landing/pack-section";
import {
  AssistantBand,
  DashboardPreview,
  EcosystemMap,
  ExpoVideos,
  Faq,
  Hero,
  HowItWorks,
  QuantumCloser,
  Ventures,
} from "@/components/landing/sections";

export default async function HomePage() {
  const [data, faq] = await Promise.all([getExpoPack(), getGlobalFaq()]);
  if (!data) notFound();
  const { pack: expo, round, leaders, position, isAuthed } = data;

  // The ATQM tab shows the standing ATQM pack.
  const atqm: PackCardData = {
    ...expo,
    key: "atqm",
    tabLabel: "ATQM",
    title: "ATQM pack",
    image: "atqm-pack",
    intro: "Pooling purchases brings the ATQM price down from $0.2 to $0.12.",
    raisedUsd: 5121,
    targetUsd: 17_000_000,
    priceNow: 0.2,
    priceNext: 0.12,
    priceMin: 0.11,
    minimumEntry: 911,
  };

  return (
    <div className="pb-6">
      <Hero />

      <section id="round" className="scroll-mt-4 px-[clamp(16px,2.7vw,52px)]">
        <PackSection packs={[expo, atqm]} holders={round.holderCount} leaders={leaders} isAuthed={isAuthed} position={position} />
      </section>

      <ExpoVideos />
      <EcosystemMap />
      <Ventures />
      <HowItWorks />
      <DashboardPreview />
      <AssistantBand />
      <Faq items={faq.map((f) => ({ id: f.id, question: f.question, answer: f.answer }))} />
      <QuantumCloser />
    </div>
  );
}
