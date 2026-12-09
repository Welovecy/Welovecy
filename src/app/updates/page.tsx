import type { Metadata } from "next";
import { ExploreTabs } from "@/components/Explore";
import { UpdatesList } from "@/components/Updates";
import { card, liveUpdates } from "@/lib/updates";
import { ogMeta } from "@/lib/og";

export const metadata: Metadata = {
  title: "Island Updates: what's changing in Cyprus",
  description: "Weather warnings, flights, entry rules, road closures and events that matter if you're visiting or living in Cyprus. Checked against official sources, with links.",
  alternates: { canonical: "/updates", types: { "application/rss+xml": "/updates/feed.xml" } },
  openGraph: ogMeta("/updates"),
};
/** Rebuilt every 10 minutes so items that have ended drop off. */
export const revalidate = 600;

export default function UpdatesPage() {
  const items = liveUpdates().map(card);
  return (
    <div className="wrap ex up-page">
      <h1 className="ex-h1">Island Updates</h1>
      <ExploreTabs on="updates" />
      <header className="xmas-head up-intro">
        <p className="xmas-eye">Island Updates</p>
        <h2 className="up-h">What&apos;s changing in Cyprus</h2>
        <p className="xmas-lead">Only what matters if you&apos;re visiting or living here. Every update is checked against official sources, says whether it&apos;s confirmed or only announced, and comes off the page when it ends.</p>
      </header>
      <UpdatesList items={items} />
    </div>
  );
}
