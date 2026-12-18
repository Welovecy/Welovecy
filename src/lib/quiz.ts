/**
 * Quiz Club: the rules, pure and run in the browser. No account, no server: the daily ten are worked out
 * from the Cyprus date, so everyone gets the same questions, and progress stays on the phone.
 * The bank is data/quiz.json, built by scripts/content/quiz_bank.py (every factual question carries its source).
 */
export type Kind = "fact" | "tf" | "fun" | "pic";
export interface QItem {
  id: string; k: Kind; cat: string; d: 1 | 2 | 3; q: string; o: string[]; a: number; why: string; href: string; link: string;
  src?: { t: string; u: string }; on?: string; img?: string;
  /** Dated changes, so the daily ten of a day already played never change: `from` = first day in the daily pool, `was` = the level it had up to and including a day. */
  from?: string; was?: { until: string; d: 1 | 2 | 3 }[];
}

export const CATS: Record<string, string> = {
  general: "Cyprus general knowledge", history: "History and archaeology", beaches: "Beaches and coastline", villages: "Villages and geography",
  food: "Food and drink", words: "Greek and Cypriot words", life: "Traditions and everyday life", nature: "Wildlife and nature",
  landmarks: "Famous landmarks", surprise: "Unusual and surprising", practical: "Practical island knowledge",
};

export type ModeId = "daily" | "pub" | "fiction" | "where" | "expert" | "cypriot" | "trivia";
export interface Mode { id: ModeId; name: string; short: string; line: string; n: number; kinds: Kind[]; minD?: number; tint: string; fun?: boolean }
export const MODES: Record<ModeId, Mode> = {
  daily: { id: "daily", name: "The Daily Cyprus Challenge", short: "Daily Challenge", line: "Ten questions. The same for everyone. New at midnight.", n: 10, kinds: ["fact"], tint: "#0A64A6" },
  pub: { id: "pub", name: "The Great Cyprus Pub Quiz", short: "Pub Quiz", line: "Twenty mixed questions. Better with company.", n: 20, kinds: ["fact", "tf"], tint: "#8A4B3C" },
  fiction: { id: "fiction", name: "Cyprus: Fact or Fiction?", short: "Fact or Fiction", line: "True or false. Some of these sound made up.", n: 10, kinds: ["tf"], tint: "#7A4FB0" },
  where: { id: "where", name: "Guess Where in Cyprus", short: "Guess Where", line: "Ten photos. Name the place.", n: 10, kinds: ["pic"], tint: "#2F8A5B" },
  expert: { id: "expert", name: "The Cyprus Expert Challenge", short: "Expert Challenge", line: "Twenty hard ones. For people who think they know it all.", n: 20, kinds: ["fact"], minD: 2, tint: "#1D1D1F" },
  cypriot: { id: "cypriot", name: "How Cypriot Are You Really?", short: "How Cypriot?", line: "Island life, with affection. Just for fun.", n: 10, kinds: ["fun"], tint: "#E8850C", fun: true },
  trivia: { id: "trivia", name: "Cyprus Trivia", short: "Quick round", line: "Fresh questions, your length, your level.", n: 10, kinds: ["fact", "tf"], tint: "#0E7C9E" },
};
export const MODE_IDS = Object.keys(MODES) as ModeId[];
export const ROUNDS = [5, 10, 20] as const;

/** The key a result is shared under: the mode, plus the length for a quick round. */
export const resultKey = (mode: ModeId, n: number) => (mode === "trivia" ? `trivia${n}` : mode);
export function readResultKey(key: string): { mode: ModeId; n: number } | null {
  const m = /^trivia(5|10|20)$/.exec(key);
  if (m) return { mode: "trivia", n: +m[1] };
  return key !== "trivia" && key in MODES ? { mode: key as ModeId, n: MODES[key as ModeId].n } : null;
}
export const RESULT_KEYS = [...MODE_IDS.filter((m) => m !== "trivia"), "trivia5", "trivia10", "trivia20"];

// ---------- seeded order, so a day or a challenge link means the same questions for everyone ----------
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function shuffled<T>(xs: readonly T[], r: () => number): T[] {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** Options in a seeded order, remembering which one is right. True or false keeps its order. */
export function deal(q: QItem, r: () => number): QItem {
  if (q.k === "tf") return q;
  const order = shuffled(q.o.map((_, i) => i), r);
  return { ...q, o: order.map((i) => q.o[i]), a: order.indexOf(q.a) };
}

// ---------- the Cyprus day ----------
const CY = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Nicosia", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
function cyParts(now: Date) { const p: Record<string, number> = {}; for (const x of CY.formatToParts(now)) if (x.type !== "literal") p[x.type] = +x.value; return p; }
/** Days since 1 January 1970, counted on the Cyprus calendar. */
export function cyDay(now = new Date()): number { const p = cyParts(now); return Math.round(Date.UTC(p.year, p.month - 1, p.day) / 864e5); }
/** Seconds until midnight in Cyprus. */
export function untilMidnight(now = new Date()): number { const p = cyParts(now); return 86400 - (p.hour * 3600 + p.minute * 60 + p.second); }
export const FIRST_DAY = Math.round(Date.UTC(2026, 11, 17) / 864e5);
/** "No. 1" was 17 December 2026. */
export const edition = (day: number) => day - FIRST_DAY + 1;

// ---------- choosing questions ----------
const DAILY_MIX: [1 | 2 | 3, number][] = [[1, 4], [2, 4], [3, 2]];
const dayOf = (iso: string) => Math.round(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 864e5);
/** The level a question had on a day. */
export function levelOn(q: QItem, day: number): 1 | 2 | 3 {
  for (const w of [...(q.was ?? [])].sort((a, b) => (a.until < b.until ? -1 : 1))) if (day <= dayOf(w.until)) return w.d;
  return q.d;
}
/** The days on which the daily pool changes: the first day, then every dated change in the bank. */
export function bankEpochs(bank: QItem[]): number[] {
  const s = new Set<number>([FIRST_DAY]);
  for (const q of bank) {
    if (q.k !== "fact") continue;
    if (q.from && dayOf(q.from) > FIRST_DAY) s.add(dayOf(q.from));
    for (const w of q.was ?? []) if (dayOf(w.until) + 1 > FIRST_DAY) s.add(dayOf(w.until) + 1);
  }
  return [...s].sort((a, b) => a - b);
}
/**
 * The day's ten: four easy, four medium, two hard, easy first. Each level is dealt from one fixed order, so a
 * question does not come back until every other one of its level has had its day (a week at least).
 * The bank is read as it stood on that day (see `from` and `was`), so adding or regrading a question changes
 * tomorrow onwards and never a day already played. When the pool changes, the new order starts with the
 * questions that have waited longest.
 */
export function dailySet(bank: QItem[], day: number): QItem[] {
  const eps = bankEpochs(bank), memo = new Map<string, QItem[]>();
  const epochOf = (dd: number) => { let e = eps[0]; for (const x of eps) if (x <= dd) e = x; return e; };
  const orderFor = (d: 1 | 2 | 3, k: number, e: number): QItem[] => {
    const key = `${d}:${e}`, hit = memo.get(key); if (hit) return hit;
    const tier = bank.filter((q) => q.k === "fact" && (!q.from || dayOf(q.from) <= e) && levelOn(q, e) === d).sort((a, b) => (a.id < b.id ? -1 : 1));
    let order: QItem[];
    if (e === FIRST_DAY) order = shuffled(tier, rng(d * 7919));
    else {
      const base = shuffled(tier, rng(d * 7919 + e)), last = new Map<string, number>(), back = Math.min(Math.ceil(tier.length / k), 30);
      for (let dd = Math.max(e - back, FIRST_DAY), n = 0; dd < e; dd++) for (const q of tierOn(d, k, dd)) last.set(q.id, n++);
      order = [...base.filter((q) => !last.has(q.id)), ...base.filter((q) => last.has(q.id)).sort((a, b) => last.get(a.id)! - last.get(b.id)!)];
    }
    memo.set(key, order); return order;
  };
  const tierOn = (d: 1 | 2 | 3, k: number, dd: number): QItem[] => {
    const e = epochOf(dd), order = orderFor(d, k, e); if (!order.length) return [];
    // one fixed order per level, walked a few at a time and round again
    const start = (((dd - e) * k) % order.length + order.length) % order.length;
    return Array.from({ length: k }, (_, x) => order[(start + x) % order.length]);
  };
  const out: QItem[] = [];
  for (const [d, k] of DAILY_MIX) out.push(...tierOn(d, k, day).map((q) => (q.d === d ? q : { ...q, d })));
  const r = rng(day * 2654435761);
  return out.map((q) => deal(q, r));
}

export interface RoundAsk { mode: ModeId; n?: number; level?: 0 | 1 | 2 | 3; seed: number; avoid?: string[] }
/** A round for any mode but the daily one. The same seed gives the same questions, which is what a challenge link carries. */
export function roundSet(bank: QItem[], ask: RoundAsk): QItem[] {
  const m = MODES[ask.mode], n = ask.n ?? m.n, r = rng(ask.seed);
  let pool = bank.filter((q) => m.kinds.includes(q.k) && (!m.minD || q.d >= m.minD) && (!ask.level || q.d === ask.level));
  if (pool.length < n) pool = bank.filter((q) => m.kinds.includes(q.k));
  const order = shuffled(pool.slice().sort((a, b) => (a.id < b.id ? -1 : 1)), r);
  // fresh questions first; a challenge link passes no "avoid", so both players get the same set
  const seen = new Set(ask.avoid ?? []);
  const picked = [...order.filter((q) => !seen.has(q.id)), ...order.filter((q) => seen.has(q.id))].slice(0, n);
  // the expert round leads with the hardest
  if (ask.mode === "expert") picked.sort((a, b) => b.d - a.d);
  return picked.map((q) => deal(q, r));
}

// ---------- results ----------
/** [lowest share of right answers, title, lines to pick from]. The title is fixed for a band, so a share card never disagrees with the screen. */
const BANDS: [number, string, string[]][] = [
  [1, "Honorary Cypriot", ["Even the village mayor might ask you for directions.", "Full marks. Somebody get this person a coffee, metrio.", "Nothing gets past you. Not even the hard ones."]],
  [0.8, "Practically local", ["You've clearly spent enough time on the island.", "So close. One more winter here and you'll have the lot.", "The kafeneio would like a word. They need a fourth for cards."]],
  [0.6, "Almost local", ["You've definitely been to Cyprus more than once.", "A solid score. The gaps are a good excuse for a day out.", "You know your halloumi from your kleftiko."]],
  [0.4, "Happy holidaymaker", ["Sounds like you need another holiday in Cyprus.", "Not bad. The island has more to show you.", "A respectable start. Siga siga."]],
  [0, "Fresh off the plane", ["We prescribe two weeks in Cyprus. Strictly for educational purposes.", "Everyone starts somewhere. Usually at the airport.", "Look on the bright side: so much left to discover."]],
];
const FUN_BANDS: [number, string, string[]][] = [
  [0.9, "One of us", ["You answer the phone with “ela”, don't you?", "Your neighbours have clearly trained you well."]],
  [0.6, "Getting there", ["You own a winter coat for 18 degrees. It's happening.", "A few more bags of lemons over the fence and you're in."]],
  [0, "Still on holiday", ["Siga siga. Nobody learns this in a week.", "Stay a bit longer. Somebody will feed you."]],
];
export function resultFor(mode: ModeId, score: number, n: number, pick = 0): { title: string; line: string } {
  const bands = MODES[mode].fun ? FUN_BANDS : BANDS, share = n ? score / n : 0;
  const [, title, lines] = bands.find(([min]) => share >= min) ?? bands[bands.length - 1];
  return { title, line: lines[Math.abs(pick) % lines.length] };
}
/** Coloured squares in question order: shows how it went without giving an answer away. */
export const grid = (answers: boolean[]) => { const s = answers.map((x) => (x ? "🟩" : "🟥")); const rows: string[] = []; for (let i = 0; i < s.length; i += 10) rows.push(s.slice(i, i + 10).join("")); return rows.join("\n"); };
export function shareText(mode: ModeId, answers: boolean[], day?: number): string {
  const n = answers.length, score = answers.filter(Boolean).length, m = MODES[mode];
  const head = mode === "daily" && day !== undefined ? `${m.name} No. ${edition(day)}` : m.name;
  return `${head}\n${score}/${n} · ${resultFor(mode, score, n).title}\n${grid(answers)}\nCan you beat it?`;
}

// ---------- progress, kept on the phone ----------
export interface Store {
  v: 2; plays: number; answered: number; right: number; best: Record<string, number>; cats: Record<string, [number, number]>;
  seen: string[]; done: Record<string, number>; badges: string[];
  daily: { last: number; streak: number; longest: number; answers: boolean[] };
}
export const emptyStore = (): Store => ({ v: 2, plays: 0, answered: 0, right: 0, best: {}, cats: {}, seen: [], done: {}, badges: [], daily: { last: 0, streak: 0, longest: 0, answers: [] } });
export const STORE_KEY = "wlc-quiz-v2";
const SEEN_MAX = 120;

export interface Badge { id: string; name: string; how: string }
export const BADGES: Badge[] = [
  { id: "rookie", name: "Island Rookie", how: "Finish your first quiz" },
  { id: "regular", name: "Cyprus Regular", how: "Finish five quizzes" },
  { id: "streak3", name: "Three in a row", how: "Play the daily challenge three days running" },
  { id: "streak7", name: "A week of Cyprus", how: "Play the daily challenge seven days running" },
  { id: "halloumi", name: "Halloumi Hero", how: "Get ten food and drink questions right" },
  { id: "siga", name: "Siga Siga Specialist", how: "Finish How Cypriot Are You Really?" },
  { id: "beach", name: "Beach Detective", how: "Score seven or more on Guess Where" },
  { id: "village", name: "Village Explorer", how: "Get eight village questions right" },
  { id: "expert", name: "Cyprus Expert", how: "Score sixteen or more on the Expert Challenge" },
  { id: "honorary", name: "Honorary Cypriot", how: "Get ten out of ten on the daily challenge" },
];

export interface Played { mode: ModeId; qs: Pick<QItem, "id" | "cat" | "k">[]; answers: boolean[]; day?: number }
/** A finished quiz folded into the saved progress. Returns the new progress and the badges it just earned. */
export function record(prev: Store, p: Played): { store: Store; earned: Badge[] } {
  const s: Store = JSON.parse(JSON.stringify(prev));
  const n = p.answers.length, score = p.answers.filter(Boolean).length, key = resultKey(p.mode, n);
  s.plays += 1; s.done[p.mode] = (s.done[p.mode] ?? 0) + 1;
  s.best[key] = Math.max(s.best[key] ?? 0, score);
  p.qs.forEach((q, i) => {
    if (q.k === "fun") return; // jokes are not knowledge
    s.answered += 1; if (p.answers[i]) s.right += 1;
    const c = s.cats[q.cat] ?? [0, 0]; s.cats[q.cat] = [c[0] + (p.answers[i] ? 1 : 0), c[1] + 1];
  });
  s.seen = [...s.seen.filter((id) => !p.qs.some((q) => q.id === id)), ...p.qs.map((q) => q.id)].slice(-SEEN_MAX);
  if (p.mode === "daily" && p.day !== undefined && p.day !== s.daily.last) {
    s.daily.streak = p.day === s.daily.last + 1 ? s.daily.streak + 1 : 1;
    s.daily.longest = Math.max(s.daily.longest, s.daily.streak);
    s.daily.last = p.day; s.daily.answers = p.answers;
  }
  const has = (c: string) => s.cats[c]?.[0] ?? 0;
  const rule: Record<string, boolean> = {
    rookie: s.plays >= 1, regular: s.plays >= 5, streak3: s.daily.streak >= 3, streak7: s.daily.streak >= 7,
    halloumi: has("food") >= 10, siga: (s.done.cypriot ?? 0) >= 1, beach: (s.best.where ?? 0) >= 7, village: has("villages") >= 8,
    expert: (s.best.expert ?? 0) >= 16, honorary: (s.best.daily ?? 0) >= 10,
  };
  const earned = BADGES.filter((b) => rule[b.id] && !s.badges.includes(b.id));
  s.badges.push(...earned.map((b) => b.id));
  return { store: s, earned };
}
/** The streak as it stands today: it lapses if a day was missed. */
export const liveStreak = (s: Store, day: number) => (s.daily.last === day || s.daily.last === day - 1 ? s.daily.streak : 0);
export const playedToday = (s: Store, day: number) => s.daily.last === day;

export function readStore(raw: string | null): Store {
  try { const s = raw ? JSON.parse(raw) : null; return s && s.v === 2 ? { ...emptyStore(), ...s, daily: { ...emptyStore().daily, ...s.daily } } : emptyStore(); } catch { return emptyStore(); }
}

// ---------- taking progress to another browser ----------
/**
 * Facebook opens links in its own browser, which keeps its storage apart from Safari, Chrome and the installed app
 * (checked on Dami's iPhone, 17 Dec 2026). A progress link carries the numbers across: scores, streak and badges only,
 * nothing about the person. Read strictly: anything out of range or unknown is dropped.
 */
const b64 = (t: string) => btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (t: string) => atob(t.replace(/-/g, "+").replace(/_/g, "/"));
export function packStore(s: Store): string {
  return b64(JSON.stringify([2, s.plays, s.answered, s.right, s.best, s.cats, s.done, s.badges, s.daily.last, s.daily.streak, s.daily.longest, s.daily.answers.map((x) => (x ? 1 : 0)).join("")]));
}
const int = (v: unknown, max: number) => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= max ? v : 0);
export function unpackStore(code: string): Store | null {
  try {
    if (!/^[A-Za-z0-9_-]{8,2400}$/.test(code)) return null;
    const a = JSON.parse(unb64(code));
    if (!Array.isArray(a) || a[0] !== 2) return null;
    const s = emptyStore(), obj = (v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
    s.plays = int(a[1], 1e5); s.answered = int(a[2], 1e6); s.right = Math.min(int(a[3], 1e6), s.answered);
    for (const [k, v] of Object.entries(obj(a[4]))) { const r = readResultKey(k); if (r) s.best[k] = int(v, r.n); }
    for (const [k, v] of Object.entries(obj(a[5]))) if (k in CATS && Array.isArray(v)) { const t = int(v[1], 1e5); s.cats[k] = [Math.min(int(v[0], 1e5), t), t]; }
    for (const [k, v] of Object.entries(obj(a[6]))) if (k in MODES) s.done[k] = int(v, 1e5);
    s.badges = BADGES.map((b) => b.id).filter((id) => Array.isArray(a[7]) && a[7].includes(id));
    s.daily.last = int(a[8], 1e5); s.daily.streak = int(a[9], 5000); s.daily.longest = Math.max(int(a[10], 5000), s.daily.streak);
    s.daily.answers = /^[01]{10}$/.test(String(a[11])) ? String(a[11]).split("").map((x) => x === "1") : [];
    return s;
  } catch { return null; }
}
/** Two records of the same person joined: the higher of each number, every badge, and the daily record that is further on. */
export function mergeStores(mine: Store, other: Store): Store {
  const s: Store = JSON.parse(JSON.stringify(mine));
  s.plays = Math.max(mine.plays, other.plays);
  if (other.answered > mine.answered) { s.answered = other.answered; s.right = other.right; s.cats = { ...other.cats }; }
  for (const [k, v] of Object.entries(other.best)) s.best[k] = Math.max(s.best[k] ?? 0, v);
  for (const [k, v] of Object.entries(other.done)) s.done[k] = Math.max(s.done[k] ?? 0, v);
  s.badges = BADGES.map((b) => b.id).filter((id) => mine.badges.includes(id) || other.badges.includes(id));
  const ahead = other.daily.last > mine.daily.last || (other.daily.last === mine.daily.last && other.daily.streak > mine.daily.streak);
  if (ahead) s.daily = { ...other.daily, answers: [...other.daily.answers] };
  s.daily.longest = Math.max(mine.daily.longest, other.daily.longest, s.daily.streak);
  return s;
}

// ---------- Which Cyprus resort matches you? A personality quiz: no right answers, nothing scored as knowledge. ----------
export const RESORTS: Record<string, { name: string; line: string; href: string }> = {
  ayianapa: { name: "Ayia Napa", line: "Beach by day, music by night. You came to have a good time and you're not sorry.", href: "/destinations/ayianapa" },
  protaras: { name: "Protaras", line: "Calm, shallow bays and an easy pace. You like your sea clear and your evenings gentle.", href: "/destinations/protaras" },
  paphos: { name: "Paphos", line: "A harbour, a few thousand years of history and a long lunch. You like a story with your sunshine.", href: "/destinations/paphos" },
  limassol: { name: "Limassol", line: "A city on the sea, with a marina, an old port and wine villages behind it. You want it all, and a good table.", href: "/destinations/limassol" },
  larnaca: { name: "Larnaca", line: "A palm-lined seafront you can walk everywhere from. Easy, unfussy, close to everything.", href: "/destinations/larnaca" },
  akamas: { name: "Polis and Latchi", line: "Wild beaches, quiet walks and a boat to the Blue Lagoon. You came for peace and found it.", href: "/destinations/akamas" },
  troodos: { name: "The Troodos villages", line: "Cool air, stone lanes and a long view. The beach can wait.", href: "/destinations/troodos" },
};
export const RESORT_QS: { q: string; o: [string, string][] }[] = [
  { q: "Your ideal first morning?", o: [["Straight onto the sand", "protaras"], ["A walk round an old harbour", "paphos"], ["Coffee on a village square", "troodos"], ["Still asleep. It was a late one", "ayianapa"]] },
  { q: "Pick an evening.", o: [["A long dinner by the marina", "limassol"], ["Music until the small hours", "ayianapa"], ["A stroll along the seafront", "larnaca"], ["Stars, and not a sound", "akamas"]] },
  { q: "How do you get around?", o: [["On foot. Everything should be close", "larnaca"], ["A hire car and no plan", "akamas"], ["The bus is fine", "protaras"], ["Taxis. I'm on holiday", "limassol"]] },
  { q: "What's in your camera roll?", o: [["Mosaics and ruins", "paphos"], ["Mountain views", "troodos"], ["Turquoise water", "protaras"], ["Us, dressed up, at midnight", "ayianapa"]] },
  { q: "Who's coming?", o: [["The kids", "protaras"], ["The whole gang", "ayianapa"], ["Just the two of us", "akamas"], ["Me, a book and an appetite", "limassol"]] },
  { q: "It's too hot. Now what?", o: [["Up to the hills, it's cooler", "troodos"], ["Into the sea, obviously", "larnaca"], ["A museum with air conditioning", "paphos"], ["A boat, a lagoon, a swim", "akamas"]] },
];
/** The resort chosen most often; a tie goes to the earliest answer among the tied. */
export function resortFor(picks: string[]): string {
  const count: Record<string, number> = {};
  for (const p of picks) count[p] = (count[p] ?? 0) + 1;
  const top = Math.max(0, ...Object.values(count));
  return picks.find((p) => count[p] === top) ?? "paphos";
}
