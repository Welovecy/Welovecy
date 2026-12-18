import { describe, expect, it } from "vitest";
import bank from "@data/quiz.json";
import { readSuggestion } from "../src/lib/quizSuggest";
import {
  BADGES, FIRST_DAY, MODES, MODE_IDS, RESORTS, RESORT_QS, RESULT_KEYS, cyDay, dailySet, edition, emptyStore, grid, liveStreak, playedToday, readResultKey,
  readStore, record, resortFor, mergeStores, packStore, unpackStore, resultFor, resultKey, roundSet, shareText, untilMidnight, type QItem,
} from "../src/lib/quiz";

const BANK = bank as QItem[];
const played = (qs: QItem[], right: number) => qs.map((_, i) => i < right);

describe("the daily challenge", () => {
  it("is the same ten for everyone on a day, facts only, easy first", () => {
    const a = dailySet(BANK, FIRST_DAY + 3), b = dailySet(BANK, FIRST_DAY + 3);
    expect(a.map((q) => q.id)).toEqual(b.map((q) => q.id));
    expect(a.map((q) => q.o)).toEqual(b.map((q) => q.o));
    expect(a).toHaveLength(10);
    expect(new Set(a.map((q) => q.id)).size).toBe(10);
    expect(a.every((q) => q.k === "fact")).toBe(true);
    expect(a.map((q) => q.d)).toEqual([1, 1, 1, 1, 2, 2, 2, 2, 3, 3]);
    for (const q of a) expect(BANK.find((x) => x.id === q.id)!.o[BANK.find((x) => x.id === q.id)!.a]).toBe(q.o[q.a]);
  });
  it("does not repeat a question for a week", () => {
    const seen = new Set<string>();
    for (let d = 0; d < 7; d++) for (const q of dailySet(BANK, FIRST_DAY + d)) { expect(seen.has(q.id), `${q.id} on day ${d}`).toBe(false); seen.add(q.id); }
  });
  it("counts days and midnight on the Cyprus clock", () => {
    expect(edition(FIRST_DAY)).toBe(1);
    // 22:30 UTC on 17 December is already the 18th in Cyprus
    expect(cyDay(new Date("2026-12-17T22:30:00Z"))).toBe(FIRST_DAY + 1);
    expect(cyDay(new Date("2026-12-17T21:30:00Z"))).toBe(FIRST_DAY);
    expect(untilMidnight(new Date("2026-12-17T21:30:00Z"))).toBe(1800);
  });
});

describe("rounds", () => {
  it("gives every mode a full round of its own kind of question", () => {
    for (const id of MODE_IDS) {
      if (id === "daily") continue;
      const m = MODES[id], qs = roundSet(BANK, { mode: id, seed: 42 });
      expect(qs, id).toHaveLength(m.n);
      expect(new Set(qs.map((q) => q.id)).size, id).toBe(m.n);
      expect(qs.every((q) => m.kinds.includes(q.k)), id).toBe(true);
    }
    expect(roundSet(BANK, { mode: "expert", seed: 1 }).every((q) => q.d >= 2)).toBe(true);
    expect(roundSet(BANK, { mode: "cypriot", seed: 1 }).every((q) => q.k === "fun")).toBe(true);
    for (const n of [5, 10, 20]) expect(roundSet(BANK, { mode: "trivia", n, seed: 9 })).toHaveLength(n);
    expect(roundSet(BANK, { mode: "trivia", n: 10, level: 3, seed: 9 }).every((q) => q.d === 3)).toBe(true);
  });
  it("gives a challenge link the same questions, and a new game fresh ones", () => {
    const a = roundSet(BANK, { mode: "pub", seed: 777 }), b = roundSet(BANK, { mode: "pub", seed: 777 });
    expect(a.map((q) => [q.id, q.o])).toEqual(b.map((q) => [q.id, q.o]));
    const next = roundSet(BANK, { mode: "trivia", n: 10, seed: 5, avoid: roundSet(BANK, { mode: "trivia", n: 10, seed: 5 }).map((q) => q.id) });
    const first = new Set(roundSet(BANK, { mode: "trivia", n: 10, seed: 5 }).map((q) => q.id));
    expect(next.some((q) => first.has(q.id))).toBe(false);
  });
});

describe("results and sharing", () => {
  it("names a result by the share of right answers, one title per band", () => {
    expect(resultFor("daily", 10, 10).title).toBe("Honorary Cypriot");
    expect(resultFor("daily", 7, 10).title).toBe("Almost local");
    expect(resultFor("pub", 16, 20).title).toBe("Practically local");
    expect(resultFor("daily", 0, 10).title).toBe("Fresh off the plane");
    expect(resultFor("daily", 7, 10, 1).title).toBe(resultFor("daily", 7, 10, 2).title);
    expect(resultFor("cypriot", 10, 10).title).toBe("One of us");
  });
  it("shares squares, never the answers", () => {
    const t = shareText("daily", [true, false, true, true, true, true, false, true, true, true], FIRST_DAY + 4);
    expect(t).toContain("No. 5"); expect(t).toContain("8/10"); expect(t).toContain("🟩🟥🟩");
    expect(grid(Array(20).fill(true)).split("\n")).toHaveLength(2);
    for (const q of BANK) expect(t).not.toContain(q.o[q.a] + ".");
  });
  it("reads only the result pages we make", () => {
    expect(RESULT_KEYS).toContain("trivia5");
    expect(readResultKey("trivia20")).toEqual({ mode: "trivia", n: 20 });
    expect(readResultKey("trivia")).toBeNull(); expect(readResultKey("trivia7")).toBeNull(); expect(readResultKey("nope")).toBeNull();
    expect(resultKey("trivia", 5)).toBe("trivia5"); expect(resultKey("pub", 20)).toBe("pub");
  });
});

describe("progress on the phone", () => {
  it("keeps a streak only when days follow each other", () => {
    const qs = dailySet(BANK, FIRST_DAY);
    let s = record(emptyStore(), { mode: "daily", qs, answers: played(qs, 6), day: FIRST_DAY }).store;
    expect(s.daily.streak).toBe(1); expect(playedToday(s, FIRST_DAY)).toBe(true);
    s = record(s, { mode: "daily", qs, answers: played(qs, 6), day: FIRST_DAY + 1 }).store;
    s = record(s, { mode: "daily", qs, answers: played(qs, 6), day: FIRST_DAY + 2 }).store;
    expect(s.daily.streak).toBe(3); expect(s.badges).toContain("streak3");
    expect(liveStreak(s, FIRST_DAY + 3)).toBe(3); expect(liveStreak(s, FIRST_DAY + 4)).toBe(0);
    s = record(s, { mode: "daily", qs, answers: played(qs, 6), day: FIRST_DAY + 5 }).store;
    expect(s.daily.streak).toBe(1); expect(s.daily.longest).toBe(3);
  });
  it("awards each badge once, and never counts a joke as knowledge", () => {
    const fun = roundSet(BANK, { mode: "cypriot", seed: 3 });
    const a = record(emptyStore(), { mode: "cypriot", qs: fun, answers: played(fun, 10) });
    expect(a.earned.map((b) => b.id).sort()).toEqual(["rookie", "siga"]);
    expect(a.store.answered).toBe(0); expect(a.store.right).toBe(0);
    expect(record(a.store, { mode: "cypriot", qs: fun, answers: played(fun, 10) }).earned).toEqual([]);
    const d = dailySet(BANK, FIRST_DAY);
    expect(record(emptyStore(), { mode: "daily", qs: d, answers: played(d, 10), day: FIRST_DAY }).earned.map((b) => b.id)).toContain("honorary");
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length);
  });
  it("survives a broken or old saved value", () => {
    expect(readStore("{oops").plays).toBe(0); expect(readStore(null).v).toBe(2); expect(readStore('{"v":1,"plays":9}').plays).toBe(0);
  });
});

describe("which resort are you", () => {
  it("only ever lands on an area we have a guide for", () => {
    for (const q of RESORT_QS) for (const [, v] of q.o) expect(RESORTS[v], v).toBeTruthy();
    expect(resortFor(["paphos", "troodos", "paphos", "akamas", "troodos", "paphos"])).toBe("paphos");
    expect(resortFor(["akamas", "troodos", "troodos", "akamas", "larnaca", "paphos"])).toBe("akamas");
    for (const r of Object.values(RESORTS)) expect(r.href).toMatch(/^\/destinations\//);
  });
});

describe("a suggested question", () => {
  it("is cleaned, keeps a first name only, and credits nobody who did not ask", () => {
    const r = readSuggestion({ q: "Which village is <b>famous</b> for its roses?", a: "Agros", name: "Maria Georgiou 99123456", credit: "yes", kind: "weird" }, "2026-12-17T10:00:00Z", "sid");
    expect("doc" in r && r.doc).toMatchObject({ q: "Which village is b famous /b for its roses?", a: "Agros", name: "Maria", credit: true, kind: "fact" });
    expect("error" in readSuggestion({ q: "short", a: "x" }, "", "s")).toBe(true);
    const anon = readSuggestion({ q: "What is the old name of this street?", a: "Ermou", credit: "yes" }, "", "s");
    expect("doc" in anon && anon.doc.credit).toBe(false);
  });
});

describe("taking progress to another browser", () => {
  it("carries scores, streak and badges, and nothing else", () => {
    const d = dailySet(BANK, FIRST_DAY);
    let s = record(emptyStore(), { mode: "daily", qs: d, answers: played(d, 9), day: FIRST_DAY }).store;
    s = record(s, { mode: "daily", qs: d, answers: played(d, 7), day: FIRST_DAY + 1 }).store;
    const code = packStore(s), back = unpackStore(code)!;
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/); expect(code.length).toBeLessThan(900);
    expect(back.daily).toEqual(s.daily); expect(back.best).toEqual(s.best); expect(back.badges).toEqual(s.badges); expect(back.cats).toEqual(s.cats);
    expect(back.seen).toEqual([]);
  });
  it("refuses a link that is not ours and drops anything out of range", () => {
    expect(unpackStore("hello")).toBeNull(); expect(unpackStore("<script>")).toBeNull(); expect(unpackStore(btoa("[1,2,3]"))).toBeNull();
    const fake = btoa(JSON.stringify([2, 5, 10, 99, { daily: 400, nope: 3 }, { food: [50, 2], hack: [1, 1] }, { pub: 2, x: 1 }, ["honorary", "made-up"], 20800, 99999, 3, "111"])).replace(/=+$/, "");
    const s = unpackStore(fake)!;
    expect(s.right).toBe(10); expect(s.best).toEqual({ daily: 0 }); expect(s.cats).toEqual({ food: [2, 2] }); expect(s.done).toEqual({ pub: 2 });
    expect(s.badges).toEqual(["honorary"]); expect(s.daily.streak).toBe(0); expect(s.daily.answers).toEqual([]);
  });
  it("joins two records without losing a streak or a badge", () => {
    const d = dailySet(BANK, FIRST_DAY);
    const fb = record(record(emptyStore(), { mode: "daily", qs: d, answers: played(d, 9), day: FIRST_DAY }).store, { mode: "daily", qs: d, answers: played(d, 6), day: FIRST_DAY + 1 }).store;
    const fun = roundSet(BANK, { mode: "cypriot", seed: 3 });
    const safari = record(emptyStore(), { mode: "cypriot", qs: fun, answers: played(fun, 10) }).store;
    const m = mergeStores(safari, unpackStore(packStore(fb))!);
    expect(m.daily.streak).toBe(2); expect(m.best.daily).toBe(9); expect(m.best.cypriot).toBe(10);
    expect(m.badges).toContain("siga"); expect(m.badges).toContain("rookie");
    expect(mergeStores(m, emptyStore())).toEqual(m);
  });
});

// ---- dated bank (18 Dec 2026): a change to the bank never alters a day already played
import { bankEpochs as _epochs, levelOn as _levelOn } from "../src/lib/quiz";
describe("dated quiz bank", () => {
  const B = bank as unknown as QItem[];
  // the bank as it stood on the first day: no later questions, every level as it was then
  const asFirst = B.filter((q) => !q.from).map((q) => { const { was, from, ...r } = q; void was; void from; return { ...r, d: _levelOn(q, FIRST_DAY) } as QItem; });
  const ids = (qs: QItem[]) => qs.map((q) => q.id).join(",");
  it("every day before the first change is dealt exactly as the bank stood then", () => {
    const eps = _epochs(B), firstChange = eps[1] ?? FIRST_DAY + 30;
    for (let d = FIRST_DAY; d < firstChange; d++) {
      const now = dailySet(B, d), then = dailySet(asFirst, d);
      expect(ids(now)).toBe(ids(then));
      expect(now.map((q) => q.o.join("|") + q.a)).toEqual(then.map((q) => q.o.join("|") + q.a));
    }
  });
  it("No. 1 and No. 2 are the ten that were played", () => {
    expect(ids(dailySet(B, FIRST_DAY))).toContain("yiasas");
    expect(dailySet(B, FIRST_DAY).find((q) => q.id === "yiasas")!.d).toBe(1);
  });
  it("after a change a question still waits its turn: no early repeats across the join", () => {
    const eps = _epochs(B); if (eps.length < 2) return;
    for (const e of eps.slice(1)) {
      const seen = new Map<string, number>();
      for (let d = e - 14; d < e + 14; d++) {
        if (d < FIRST_DAY) continue;
        const set = dailySet(B, d);
        expect(new Set(set.map((q) => q.id)).size).toBe(10);
        expect(set.map((q) => q.d)).toEqual([1, 1, 1, 1, 2, 2, 2, 2, 3, 3]);
        for (const q of set) { if (seen.has(q.id)) expect(d - seen.get(q.id)!, `${q.id} on day ${d - FIRST_DAY + 1}`).toBeGreaterThanOrEqual(6); seen.set(q.id, d); }
      }
    }
  });
  it("a question with a later `from` leaves today alone and joins from its day", () => {
    const day = FIRST_DAY + 40, iso = new Date((day + 1) * 864e5).toISOString().slice(0, 10);
    const extra: QItem = { ...B.find((q) => q.k === "fact" && q.d === 3)!, id: "zz-new", from: iso };
    expect(ids(dailySet([...B, extra], day))).toBe(ids(dailySet(B, day)));
    let found = false; for (let d = day + 1; d < day + 30 && !found; d++) found = dailySet([...B, extra], d).some((q) => q.id === "zz-new");
    expect(found).toBe(true);
  });
});
