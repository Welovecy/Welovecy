import { ogMeta } from "@/lib/og";
import type { Metadata } from "next";
import { DESTINATIONS, DEST_CENTRE, photoFor } from "@/lib/data";
import { AroundHome, type Town } from "@/components/AroundHome";
import { HeroDemo } from "@/components/HeroDemo";
import { HeroStage } from "@/components/HeroStage";
import { demoStops } from "@/lib/demoStops";

export const metadata: Metadata = { openGraph: ogMeta("/around"), title: "What's around your hotel in Cyprus", description: "Find your hotel and see what's around it: beaches, sights, food, pharmacies and supermarkets, with distances." };

const card = (u?: string) => (u && /\/\d+px-/.test(u) ? u.replace(/\/\d+px-/, "/500px-") : u);

export default function Around() {
  const towns: Town[] = DESTINATIONS.map((d) => ({ id: d.id, n: d.name, ll: DEST_CENTRE[d.id], img: card(photoFor(`dest-${d.id}`)?.u) }));
  // the demo that used to lead the homepage: it shows what this page does, right above the box where you type your hotel
  const demo = (
    <div className="hero2 hero2-second around-demo">
      <HeroStage photo={photoFor("home-hero")} label="Aphrodite's Rock at sunset" tint="#7E8EA0" />
      <div className="hero2-inner"><HeroDemo stops={demoStops()} /></div>
    </div>
  );
  return <AroundHome towns={towns} demo={demo} />;
}
