import { describe, expect, it } from "vitest";
import vm from "node:vm";
import { MODE_BOOT, guessMode, type Signals } from "../src/lib/mode";

describe("planning, here now, living here", () => {
  it("guesses from the clock, the language, the hotel and return visits, and a choice always wins", () => {
    expect(guessMode({ tz: "Europe/London" })).toBe("plan");
    expect(guessMode({ tz: "Europe/London", hasBase: true })).toBe("plan");
    expect(guessMode({ tz: "Asia/Nicosia" })).toBe("here");
    expect(guessMode({ tz: "Asia/Nicosia", hasBase: true, lang: "el-CY" })).toBe("here");
    expect(guessMode({ tz: "Asia/Nicosia", lang: "el-CY" })).toBe("live");
    expect(guessMode({ tz: "Europe/Nicosia", days: 4, span: 14 })).toBe("live");
    expect(guessMode({ tz: "Asia/Nicosia", days: 9, span: 3 })).toBe("here");
    expect(guessMode({ tz: null })).toBe("here");
    expect(guessMode({ tz: "Europe/London", chosen: "live" })).toBe("live");
    expect(guessMode({ tz: "Asia/Nicosia", chosen: "nonsense" })).toBe("here");
  });

  it("the script that runs before paint agrees with the rules, never asks for a position and sends nothing", () => {
    expect(MODE_BOOT).not.toMatch(/geolocation|fetch|XMLHttp|sendBeacon|cookie/);
    const today = new Date().toISOString().slice(0, 10);
    const ago = (n: number) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
    const cases: (Signals & { store?: Record<string, string> })[] = [
      { tz: "Europe/London" }, { tz: "Asia/Nicosia" }, { tz: "Asia/Nicosia", lang: "el" }, { tz: "Asia/Nicosia", hasBase: true, lang: "el" },
      { tz: "Asia/Nicosia", days: 4, span: 20, store: { "wlc-days": `${ago(20)}|3|${ago(1)}` } },
      { tz: "Asia/Nicosia", days: 4, span: 5, store: { "wlc-days": `${ago(5)}|3|${ago(1)}` } },
      { tz: "America/New_York", chosen: "here" }, { tz: "" },
    ];
    for (const c of cases) {
      const store: Record<string, string> = { ...(c.store || {}) };
      if (c.chosen) store["wlc-mode"] = c.chosen;
      if (c.hasBase) store["wlc-base-v2"] = "{}";
      let got = "";
      vm.runInNewContext(MODE_BOOT, {
        localStorage: { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } },
        Intl: { DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone: c.tz }) }) },
        navigator: { language: c.lang || "en-GB" }, Date,
        document: { documentElement: { setAttribute: (_: string, v: string) => { got = v; } } },
      });
      expect(got, JSON.stringify(c)).toBe(guessMode(c));
      expect(store["wlc-days"].endsWith(today)).toBe(true);
    }
  });
});
