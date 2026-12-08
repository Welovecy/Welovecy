/**
 * "Open now" from the opening hours we hold as text. Deliberately strict: a text we cannot read with confidence gives null,
 * and the page then shows the hours as written and says nothing about now. Never a guess.
 */
export type Span = [number, number]; // minutes from midnight; an end past 1440 runs into the next day
export type Rule = { from?: number; to?: number; days: number[]; spans: Span[] }; // from/to = month*100+day; days 0 = Monday
export type Hours = Rule[];
export type OpenState = { open: true; until: string } | { open: false; opens?: string };

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const LAST = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const GREEK: [RegExp, string][] = [[/δευτέρα/g, "mon"], [/τρίτη/g, "tue"], [/τετάρτη/g, "wed"], [/πέμπτη/g, "thu"], [/παρασκευή/g, "fri"], [/σάββατο/g, "sat"], [/κυριακή/g, "sun"]];
/** Fixed public holidays (month*100+day) when published hours often do not apply: we stay silent on these days. */
const HOLIDAYS = new Set([101, 106, 325, 401, 501, 815, 1001, 1028, 1224, 1225, 1226]);

const dayIdx = (w: string) => DAYS.indexOf(w.slice(0, 3));
const range = (a: number, b: number) => { const out: number[] = []; for (let i = a; ; i = (i + 1) % 7) { out.push(i); if (i === b) break; } return out; };

export function parseHours(text: string | undefined | null): Hours | null {
  if (!text) return null;
  let s = text.toLowerCase().replace(/\s*\([^)]*\)\s*$/, "");
  for (const [re, d] of GREEK) s = s.replace(re, d);
  s = s.replace(/[–—]/g, "-").replace(/\s+to\s+/g, "-").replace(/(operating|opening) hours:?/g, " ").replace(/tel\.?\s*[\d\s]+/g, " ");
  s = s.replace(/(monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?\b/g, (m) => m.slice(0, 3)); // "Sundays" is Sunday
  s = s.replace(/january|february|march|april|june|july|august|september|october|november|december/g, (m) => m.slice(0, 3));
  // the schedule is the first sentence; later sentences only matter when they close named days
  const [first, ...rest] = s.split(/\.\s+|\.$/);
  const rules: Hours = [];
  const tokens = first.replace(/[;,]/g, " ").replace(/:(?!\d)/g, " ").replace(/\s*-\s*/g, "-").split(/\s+/).filter(Boolean);
  let season: { from?: number; to?: number } = {};
  let cur: Rule | null = null;
  let pendingDays: number[] | null = null;
  const md = (d: string | undefined, m: string, end: boolean) => { const mi = MONTHS.indexOf(m); return (mi + 1) * 100 + (d ? +d : end ? LAST[mi] : 1); };
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    let m: RegExpMatchArray | null;
    if (t === "and" || t === "") continue;
    if ((m = t.match(/^(\d{1,2}):?(\d{2})?-(\d{1,2}):?(\d{2})?$/)) && (m[2] || m[4] || t.includes(":"))) {
      const a = +m[1] * 60 + +(m[2] ?? 0); let b = +m[3] * 60 + +(m[4] ?? 0);
      if (a >= 1440 || b > 1440) return null;
      if (b <= a) b += 1440;
      if (pendingDays) { cur = { ...season, days: pendingDays, spans: [] }; rules.push(cur); pendingDays = null; }
      if (!cur) { cur = { ...season, days: [0, 1, 2, 3, 4, 5, 6], spans: [] }; rules.push(cur); }
      cur.spans.push([a, b]);
    } else if (t === "closed") {
      if (!pendingDays) {
        // "closed Sunday", "closed Monday and Tuesday", "closed public holidays"
        const days: number[] = []; let j = i + 1;
        for (; j < tokens.length; j++) { const w = tokens[j]; if (w === "and") continue; if (w === "weekends") days.push(5, 6); else if (/^(mon|tue|wed|thu|fri|sat|sun)$/.test(w)) days.push(dayIdx(w)); else break; }
        if (tokens[j] === "public" && tokens[j + 1] === "holidays") j += 2;
        else if (!days.length) return null;
        if (days.length) rules.push({ ...season, days, spans: [] });
        i = j - 1; cur = null; continue;
      }
      rules.push({ ...season, days: pendingDays, spans: [] }); pendingDays = null; cur = null;
    } else if (t === "daily") { pendingDays = [0, 1, 2, 3, 4, 5, 6]; cur = null; }
    else if (t === "weekends") { pendingDays = [...(pendingDays ?? []), 5, 6]; cur = null; }
    else if ((m = t.match(/^(mon|tue|wed|thu|fri|sat|sun)(?:-(mon|tue|wed|thu|fri|sat|sun))?$/))) {
      const add = m[2] ? range(dayIdx(m[1]), dayIdx(m[2])) : [dayIdx(m[1])];
      pendingDays = [...(pendingDays ?? []), ...add]; cur = null;
    } else if ((m = t.match(/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)-(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)$/))) {
      if (cur && !pendingDays && rules.length && rules[rules.length - 1].from === undefined && cur.spans.length) return null; // a season named after its times: too easy to misread
      season = { from: md(undefined, m[1], false), to: md(undefined, m[2], true) }; cur = null; pendingDays = null;
    } else if (/^\d{1,2}$/.test(t) && (m = (tokens[i + 1] ?? "").match(/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)-(\d{1,2})$/)) && MONTHS.includes(tokens[i + 2] ?? "")) {
      season = { from: md(t, m[1], false), to: md(m[2], tokens[i + 2], true) }; cur = null; pendingDays = null; i += 2;
    } else return null; // a word we do not know: say nothing
  }
  if (pendingDays || !rules.length || !rules.some((r) => r.spans.length)) return null;
  for (const sent of rest) {
    const c = sent.trim();
    if (!c.startsWith("closed")) continue;
    const days = new Set<number>();
    for (const w of c.replace(/[;,]/g, " ").split(/\s+/)) { if (w === "weekends") { days.add(5); days.add(6); } else if (DAYS.includes(w)) days.add(dayIdx(w)); }
    if (days.size) rules.push({ days: [...days], spans: [] });
  }
  return rules;
}

const inSeason = (r: Rule, md: number) => r.from === undefined || r.to === undefined ? true : r.from <= r.to ? md >= r.from && md <= r.to : md >= r.from || md <= r.to;
const hhmm = (m: number) => `${String(Math.floor((m % 1440) / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Cyprus wall-clock parts for a moment. */
export function cyprusParts(at: Date): { md: number; day: number; mins: number } {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Nicosia", weekday: "short", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(at).map((x) => [x.type, x.value]));
  return { md: +p.month * 100 + +p.day, day: dayIdx(p.weekday.toLowerCase()), mins: +p.hour * 60 + +p.minute };
}

function spansFor(h: Hours, md: number, day: number): Span[] | null {
  const live = h.filter((r) => inSeason(r, md));
  if (!live.length) return null;
  const mine = live.filter((r) => r.days.includes(day));
  if (!mine.length) return null; // a day the text does not mention: we do not know
  if (mine.some((r) => !r.spans.length)) return [];
  return mine.flatMap((r) => r.spans).sort((a, b) => a[0] - b[0]);
}

/** Today's opening spans in Cyprus: [] when closed all day, null when we cannot say (a holiday, or a day the text leaves out). */
export function todayHours(h: Hours | null | undefined, at: Date, strict = false): Span[] | null {
  if (!h) return null;
  const { md, day } = cyprusParts(at);
  if (HOLIDAYS.has(md)) return null;
  const t = spansFor(h, md, day);
  // strict, for planning a visit: a day the season's hours leave out counts as closed ("Wednesday and Saturday 09:00 to 12:00")
  return t === null && strict && h.some((r) => inSeason(r, md)) ? [] : t;
}
export const spanText = (t: Span[]) => t.map(([a, b]) => `${hhmm(a)} to ${hhmm(b)}`).join(" and ");

export function openState(h: Hours | null, at: Date): OpenState | null {
  if (!h) return null;
  const { md, day, mins } = cyprusParts(at);
  if (HOLIDAYS.has(md)) return null;
  const today = spansFor(h, md, day);
  if (today === null) return null;
  // last night's hours that run past midnight
  const y = cyprusParts(new Date(at.getTime() - 86400000));
  const late = (spansFor(h, y.md, y.day) ?? []).find(([, b]) => b > 1440 && mins < b - 1440);
  if (late) return { open: true, until: hhmm(late[1]) };
  const now = today.find(([a, b]) => mins >= a && mins < b);
  if (now) return { open: true, until: hhmm(now[1]) };
  const next = today.find(([a]) => a > mins);
  return next ? { open: false, opens: hhmm(next[0]) } : { open: false };
}

export const openLine = (s: OpenState | null) => !s ? "" : s.open ? `Open now, until ${s.until}` : s.opens ? `Closed now, opens ${s.opens}` : "Closed now";
