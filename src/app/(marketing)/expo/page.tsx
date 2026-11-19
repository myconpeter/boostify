import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getExpoPack } from "@/lib/expo-pack";
import { getMediaCards } from "@/lib/media-cards";
import { ExpoPage } from "@/components/product/expo-page";

export const metadata: Metadata = { title: "The EXPO Pack" };

export default async function Page() {
  const [data, media] = await Promise.all([getExpoPack(), getMediaCards(8)]);
  if (!data) notFound();

  return (
    <ExpoPage
      pack={{
        ...data.pack,
        kicker:
          "Join a pack with other buyers. The price per token falls as the pack fills, and everyone in it settles at the same price - so bringing someone in makes your own entry cheaper.",
        showContributed: true,
      }}
      holders={data.round.holderCount}
      leaders={data.leaders}
      isAuthed={data.isAuthed}
      position={data.position}
      media={media}
    />
  );
}
