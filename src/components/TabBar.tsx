"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSaved } from "@/lib/store";
import { Orb, openAphrodite } from "@/components/Ask";
import { tr, type Lang } from "@/lib/el";

const I = {
  home: <path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5.5h-5V21H5a1 1 0 0 1-1-1z" />,
  explore: <><circle cx="12" cy="12" r="8.5" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></>,
  around: <><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z" /><circle cx="12" cy="10" r="2.2" /></>,
  saved: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4-4" /></>,
  bus: <><rect x="5" y="4" width="14" height="13" rx="2.5" /><path d="M5 11h14M8 20v-3M16 20v-3M8.5 14h.01M15.5 14h.01" /></>,
  pharm: <path d="M12 5v14M5 12h14" />,
  fuel: <><path d="M5 20V6a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v14M4 20h11M7.5 8.5h4" /><path d="M14 11h2a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0V9l-2.5-2.5" /></>,
  plane: <path d="M3 18h18M5 13l4 1 9-5c1.5-.8 2.6.9 1.2 1.9L13 15l-3 5-1.5-.4.5-4-3 .9L4 15z" />,
};
/* Which button is lit on pages that are not a tab themselves: everything you browse belongs to Explore, the daily tools to Home (where their buttons are). */
const EXPLORE = /^\/(destinations|places|beaches|must-see|stay|hotels-near|eat-drink|things|listing|guides|updates|this-weekend|winter|christmas-markets|unesco|wine|golf|boat-trips|water-sports|spa-days|adventure|horse-riding|indoor-fun|stargazing|makers|weddings|protaras-riviera|municipalities|quiz|cats-of-cyprus|distances|cyprus-history|contributors|local)(\/|$)/;
const DAILY = /^\/(ask|morning|today|buses|flights|petrol|pharmacies-on-duty|weather|essentials|practical|know-before-you-go|living-in-cyprus)(\/|$)/;
const TABS: [string, string, keyof typeof I][] = [
  ["/", "Home", "home"], ["/explore", "Explore", "explore"], ["/search", "Search", "search"], ["/saved", "Saved", "saved"],
];

// On Greek pages the bar is the Greek pages themselves (the logo is home): every button stays in Greek, and five fit a narrow phone.
const TABS_EL: [string, string, keyof typeof I][] = [
  ["/el/buses", "Λεωφορεία", "bus"], ["/el/pharmacies-on-duty/famagusta", "Φαρμακεία", "pharm"], ["/el/petrol", "Καύσιμα", "fuel"], ["/el/flights", "Πτήσεις", "plane"],
];

/** Phone-style tab bar: five buttons, with Aphrodite as the last. Search holds "around you" too (find a place, or see what is near where you are staying). Shown on small screens only; the header menu covers everything else. */
export function TabBar() {
  const path = usePathname();
  const saved = useSaved();
  const lang: Lang = path === "/el" || path.startsWith("/el/") ? "el" : "en";
  const onEl = (h: string) => (h === "/el" ? path === "/el" : path.startsWith(h.replace(/\/famagusta$/, "")));
  const on = (h: string) => (lang === "el" ? onEl(h) : h === "/" ? path === "/" || DAILY.test(path) : path === h || path.startsWith(h + "/") || (h === "/search" && (path === "/around" || path.startsWith("/around/"))) || (h === "/explore" && EXPLORE.test(path)));
  return (
    <nav className="tabbar" aria-label="Quick links">
      {(lang === "el" ? TABS_EL : TABS).map(([h, label, icon]) => (
        <Link key={h} href={h} className="tab" aria-current={on(h) ? "page" : undefined}>
          <span className="tab-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill={on(h) && icon === "saved" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[icon]}</svg>
            {icon === "saved" && saved.length ? <span className="tab-badge">{saved.length > 99 ? "99+" : saved.length}</span> : null}
          </span>
          <span className="tab-label">{label}</span>
        </Link>
      ))}
      {/* Aphrodite lives in the bar on phones, so her button never sits on top of a page's own buttons */}
      <button type="button" className="tab tab-ask" onClick={() => openAphrodite()} aria-label="Ask Aphrodite, our AI guide">
        <span className="tab-icon"><Orb size={26} /></span>
        <span className="tab-label">{tr(lang, "Ask")}</span>
      </button>
    </nav>
  );
}
