import raw from "../../data/venue_pages.json";

/**
 * A venue told properly: the page a restaurant, cafe or bar gets when we have been there and the owner has given
 * us details. It is the example other owners are shown. Free, and not advertising. Rules (a test pins them):
 * never a price, never opening hours or "open", and an award always names who gave it.
 */
export interface Dish { n: string; d: string; img?: string }
export interface VenuePage {
  /** What it is, in the words visitors use (the register may say "Snack bar"). */
  kind?: string; title?: string; desc?: string;
  line: string; find?: string; story: string[];
  /** One thing worth knowing before you go (walk in only, cash only). A phone the venue publishes, when the register has none. */
  know?: string; phone?: string;
  awards?: { list: string[]; by: string };
  now?: { label: string; t: string; until: string };
  table: Dish[]; also?: Dish[]; from: string; seen: string;
}
const PAGES = (raw as { pages: Record<string, VenuePage> }).pages;
export const venuePage = (id: string): VenuePage | undefined => PAGES[id];
export const VENUE_PAGE_IDS = Object.keys(PAGES);
/** A seasonal line leaves the page by itself once its last day has passed. */
export const nowLine = (p: VenuePage, today: string) => (p.now && today <= p.now.until ? p.now : undefined);
