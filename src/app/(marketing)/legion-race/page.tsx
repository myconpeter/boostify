import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { auth } from "@/lib/auth";
import { getActiveEvent, getEventFeed, getFlagshipProject, getPacksForProject } from "@/lib/queries";
import { maskHandle } from "@/lib/money";
import { LegionRace } from "@/components/legion/legion-race";

export const metadata: Metadata = { title: "Legion Race" };

const NY = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

export default async function Page() {
  const [session, event, project] = await Promise.all([auth(), getActiveEvent(), getFlagshipProject()]);
  if (!event || !project) notFound();

  const [feed, packs] = await Promise.all([getEventFeed(event.id, 120), getPacksForProject(project.id)]);
  const userId = session?.user?.id;

  return (
    <LegionRace
      isAuthed={!!userId}
      resetMinutes={event.resetMinutes}
      hardDeadline={NY.format(event.hardDeadline)}
      legions={event.legions.map((l) => ({
        slug: l.slug,
        name: l.name,
        color: l.colorHex,
        multiplierLabel: l.multiplierLabel,
        votes: Number(l.votes),
        paid: Number(l.paidScoreUsd),
      }))}
      packs={packs.map((p) => ({
        slug: p.slug,
        name: p.name,
        tier: p.tierLabel,
        price: Number(p.priceUsd),
        tokens: Number(p.tokenAmount),
      }))}
      feed={feed.map((f) => ({
        id: f.id,
        handle: maskHandle(f.handle),
        at: `${NY.format(f.createdAt)} EST`,
        legion: f.legionName,
        legionSlug: f.legionSlug,
        color: f.legionColor,
        pack: f.packName ?? "Pack",
        phase: f.phaseLabel ?? "The Battle",
        paid: Number(f.paidUsd),
        score: Number(f.eventScore),
        multiplier: Number(f.multiplierApplied),
        mine: !!userId && f.userId === userId,
      }))}
    />
  );
}
