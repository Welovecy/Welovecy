/**
 * Three ways to use the guide: planning a trip from home, here now, or living here. The site makes a first guess
 * on the phone and shows it; one tap changes it and the phone remembers. Nothing here asks for the phone's position
 * and nothing is sent: the guess reads the clock's time zone, the phone's language, whether a hotel is set and how
 * many different days this phone has opened the site.
 */
export type Mode = "plan" | "here" | "live";
export const MODES: { k: Mode; label: string }[] = [
  { k: "plan", label: "Planning a trip" },
  { k: "here", label: "Here now" },
  { k: "live", label: "I live here" },
];
export const MODE_KEY = "wlc-mode";
export const DAYS_KEY = "wlc-days";
/** Cyprus has two names for its time zone, and a third for Famagusta. */
export const CY_ZONES = ["Asia/Nicosia", "Europe/Nicosia", "Asia/Famagusta"];
/** A phone that has come back on this many different days, over at least this many days, is someone who lives here. */
export const LIVE_DAYS = 4;
export const LIVE_SPAN = 14;

export interface Signals { chosen?: string | null; tz?: string | null; lang?: string | null; hasBase?: boolean; days?: number; span?: number }

export function guessMode(s: Signals): Mode {
  if (s.chosen === "plan" || s.chosen === "here" || s.chosen === "live") return s.chosen;
  // a clock we cannot read tells us nothing: "here now" is today's site, so nobody loses anything
  if (!s.tz) return "here";
  if (!CY_ZONES.includes(s.tz)) return "plan";
  if (s.hasBase) return "here";
  if ((s.lang || "").toLowerCase().startsWith("el")) return "live";
  if ((s.days ?? 0) >= LIVE_DAYS && (s.span ?? 0) >= LIVE_SPAN) return "live";
  return "here";
}

/**
 * Runs before the first paint, so the right buttons are on screen from the start and nothing moves. It counts the
 * day (first day | different days | last day), then applies the same rules as `guessMode`; a test runs this text
 * against that function so the two cannot drift apart.
 */
export const MODE_BOOT = `(function(){try{var L=localStorage,d=new Date().toISOString().slice(0,10),p=(L.getItem("${DAYS_KEY}")||"").split("|"),f=p[0]||d,n=+p[1]||0,l=p[2]||"";if(l!==d){n++;L.setItem("${DAYS_KEY}",f+"|"+n+"|"+d)}var c=L.getItem("${MODE_KEY}"),m="here",z="";try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}if(c==="plan"||c==="here"||c==="live")m=c;else if(z){if(${JSON.stringify(CY_ZONES)}.indexOf(z)<0)m="plan";else if(L.getItem("wlc-base-v2"))m="here";else if((navigator.language||"").toLowerCase().indexOf("el")===0)m="live";else if(n>=${LIVE_DAYS}&&(Date.parse(d)-Date.parse(f))/864e5>=${LIVE_SPAN})m="live"}document.documentElement.setAttribute("data-mode",m)}catch(e){document.documentElement.setAttribute("data-mode","here")}})()`;

export function setMode(m: Mode) {
  try { localStorage.setItem(MODE_KEY, m); } catch {}
  document.documentElement.setAttribute("data-mode", m);
}
export const readMode = (): Mode => {
  const m = typeof document === "undefined" ? "here" : document.documentElement.getAttribute("data-mode");
  return m === "plan" || m === "live" ? m : "here";
};
