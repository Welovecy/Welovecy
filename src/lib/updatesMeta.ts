/** Island Updates: shared types and labels (safe for the browser). Content lives in content/updates/*.md. */
export type UpdateStatus = "confirmed" | "announced" | "developing" | "warning" | "resolved";
export type UpdateCategory = "travel" | "rules" | "weather" | "tourism" | "local" | "events" | "good";
export type UpdateRegion = "all" | "famagusta" | "larnaca" | "limassol" | "paphos" | "nicosia" | "troodos";

export interface UpdateSource { t: string; u: string; date?: string }
export interface UpdateCard {
  slug: string; title: string; summary: string; status: UpdateStatus; category: UpdateCategory;
  regions: UpdateRegion[]; published: string; updated: string; expires?: string;
  image?: string; alt?: string; warning?: boolean;
}

export const STATUS_LABEL: Record<UpdateStatus, string> = {
  confirmed: "Confirmed", announced: "Announced, not decided", developing: "Developing", warning: "Warning in force", resolved: "Resolved",
};
/** what each status means, shown on the article */
export const STATUS_NOTE: Record<UpdateStatus, string> = {
  confirmed: "Officially confirmed by the source below.",
  announced: "Announced or planned. It has not been decided yet, so details can change.",
  developing: "A developing story. We update this page as official information comes in.",
  warning: "An official warning is in force. It is removed from our pages when it ends.",
  resolved: "This has ended. Kept here for reference.",
};
export const CATEGORY_LABEL: Record<UpdateCategory, string> = {
  travel: "Flights and travel", rules: "Entry and rules", weather: "Weather", tourism: "New in Cyprus", local: "Local", events: "Events", good: "Good news",
};
export const REGION_LABEL: Record<Exclude<UpdateRegion, "all">, string> = {
  famagusta: "Ayia Napa & Protaras", larnaca: "Larnaca", limassol: "Limassol", paphos: "Paphos", nicosia: "Nicosia", troodos: "Troodos",
};
export const updateHref = (slug: string) => `/updates/${slug}`;

/** Ended: past its end time. Expired items leave every list, the homepage and Aphrodite, but the page stays. */
export const isExpired = (u: { expires?: string; status: UpdateStatus }, now = Date.now()) =>
  u.status === "resolved" || (!!u.expires && Date.parse(u.expires) <= now);

/** "2 hours ago", "Yesterday", or "1 Dec", in Cyprus time. */
export function ago(iso: string, now = Date.now()): string {
  const t = Date.parse(iso);
  const m = Math.round((now - t) / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m} min ago`;
  if (m < 24 * 60) return `${Math.round(m / 60)} h ago`;
  if (m < 48 * 60) return "Yesterday";
  return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Nicosia" });
}
/** "1 December 2026, 17:40" in Cyprus time. */
export const stamp = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Nicosia" });

/** The link people share, tagged so we can see what the Facebook group brings in. */
export const shareUrl = (abs: string, via = "facebook") => `${abs}?utm_source=${via}&utm_medium=social&utm_campaign=island-updates`;
