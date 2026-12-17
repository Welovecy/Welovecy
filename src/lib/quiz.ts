/**
 * Quiz Club: the rules, pure and run in the browser. No account, no server: the daily ten are worked out
 * from the Cyprus date, so everyone gets the same questions, and progress stays on the phone.
 * The bank is data/quiz.json, built by scripts/content/quiz_bank.py (every factual question carries its source).
 */
export type Kind = "fact" | "tf" | "fun" | "pic";
export interface QItem {
  id: string; k: Kind; cat: string; d: 1 | 2 | 3; q: string; o: string[]; a: number; why: string; href: string; link: string;
  src?: { t: string; u: string }; on?: string; img?: string;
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
/**
 * The day's ten: four easy, four medium, two hard, easy first. Each level is dealt from one fixed order, so a
 * question does not come back until every other one of its level has had its day (a week at least).
 */
export function dailySet(bank: QItem[], day: number): QItem[] {
  const out: QItem[] = [];
  for (const [d, k] of DAILY_MIX) {
    const tier = bank.filter((q) => q.k === "fact" && q.d === d).sort((a, b) => (a.id < b.id ? -1 : 1));
    if (!tier.length) continue;
    // one fixed order per level, walked a few at a time and round again
    const order = shuffled(tier, rng(d * 7919)), start = (((day - FIRST_DAY) * k) % order.length + order.length) % order.length;
    for (let x = 0; x < k; x++) out.push(order[(start + x) % order.length]);
  }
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
