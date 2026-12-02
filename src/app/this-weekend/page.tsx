import type { Metadata } from "next";
import { AppHead } from "@/components/Bits";
import { WeekendView } from "@/components/Weekend";
import { thisWeekend, weekendPost, dayName } from "@/lib/weekend";
import { absolute } from "@/lib/site";

// rebuilt every 10 minutes, so the weekend rolls over on Monday
export const revalidate = 600;

export async function generateMetadata(): Promise<Metadata> {
  const w = thisWeekend();
  const span = w.days.length ? `${dayName(w.days[0]).slice(0, 3)} to ${dayName(w.days[w.days.length - 1]).slice(0, 3)}` : "";
  return {
    title: "This weekend in Cyprus",
    description: `What's on in Cyprus this weekend${span ? ` (${span})` : ""}: dated events, Christmas villages and markets, each checked against its source.`,
    alternates: { canonical: "/this-weekend" },
  };
}

export default function ThisWeekendPage() {
  const w = thisWeekend();
  const f = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  return (
    <>
      <AppHead title="This weekend" sub={w.days.length ? `${f(w.days[0])} to ${f(w.days[w.days.length - 1])}` : undefined} crumbs={[["Home", "/"], ["Explore", "/explore"], ["This weekend", "/this-weekend"]]} />
      <div className="wrap ios-col">
        <p className="ios-lead wk2-lead">{w.items.length} dated things and {w.runs.length} places open all weekend, each checked against its source.</p>
        <WeekendView days={w.days} items={w.items} runs={w.runs} post={weekendPost(w, absolute("/this-weekend?utm_source=facebook&utm_medium=group"))} />
      </div>
    </>
  );
}
