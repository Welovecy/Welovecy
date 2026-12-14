import raw from "../../data/voices.json";

/**
 * Local voices: the people behind Cyprus groups, pages and channels who share We Love Cyprus with their own audience.
 * They get a profile here that sends visitors to them, and a share kit: ready posts with links that carry their slug,
 * so the visits each one sends are counted by the Campaign event (`from` = the slug). Free; nothing here is paid for.
 */
export interface Voice { slug: string; name: string; kind: string; area: string; district: string; link: string; about: string; since: string; sample?: boolean }

const LIVE_SITE = process.env.VERCEL_ENV === "production";
export const usable = (list: Voice[], liveSite: boolean) => list.filter((v) => !(liveSite && v.sample));
export const VOICES: Voice[] = usable((raw as { voices: Voice[] }).voices, LIVE_SITE);
export const getVoice = (slug: string) => VOICES.find((v) => v.slug === slug);
export const voiceHref = (slug: string) => `/voices/${slug}`;

const SITE = "https://www.welovecy.com";
/** A link that names who shared it. The slug must pass `campaignOf` (lowercase letters, digits, hyphens; 30 at most). */
export const tagged = (path: string, slug: string, topic: string) => `${SITE}${path}${path.includes("?") ? "&" : "?"}utm_source=${slug}&utm_medium=voice&utm_campaign=${topic}`;
export const validSlug = (s: string) => /^[a-z0-9][a-z0-9-]{0,29}$/.test(s);

export interface KitPost { id: string; when: string; title: string; text: string; link: string; card: string }
/**
 * The share kit for one voice: posts they can copy as they are. Every line is true every day (no figures that go
 * stale, nothing called open), and the link at the end is theirs.
 */
export function kitFor(v: Voice, areaName: string, districtName: string): KitPost[] {
  const mk = (id: string, when: string, title: string, body: string, path: string): KitPost => {
    const link = tagged(path, v.slug, id);
    return { id, when, title, text: `${body}\n${link}`, link, card: `/api/og?p=${encodeURIComponent(path.split("?")[0])}&v=2` };
  };
  return [
    mk("pharmacy", "Any evening", "Tonight's pharmacies", `Need a pharmacy tonight? Here is tonight's duty rota for ${districtName}, with phone numbers and directions.`, `/pharmacies-on-duty/${v.district}`),
    mk("morning", "Any morning", "Cyprus this morning", "Weather, sea, today's duty pharmacies and what's on, on one page.", "/morning"),
    mk("weekend", "Thursday or Friday", "On this weekend", "What's on in Cyprus this weekend, with dates, places and sources.", "/this-weekend"),
    mk("hotel", "When someone asks about a hotel", "What's around your hotel", "Tell me your hotel and I'll show you what's around it: the nearest beach, places to eat, bus stops and pharmacies.", "/around"),
    mk("aphrodite", "Any time", "Ask Aphrodite", `Got a question about ${areaName}? Ask Aphrodite, the We Love Cyprus guide. She answers from official sources, at any hour.`, "/ask"),
    mk("buses", "When someone asks about buses", "Next bus near you", "One tap shows the nearest bus stops and the next buses from each.", "/buses"),
  ];
}
