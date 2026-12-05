import { describe, expect, it } from "vitest";
import { openLine, openState, parseHours } from "../src/lib/openNow";
import research from "../data/research.json";
import pois from "../data/pois.json";
import attractions from "../data/attractions.json";

// Cyprus is UTC+2 in winter and UTC+3 in summer
const at = (iso: string) => new Date(iso);
const line = (t: string, iso: string) => openLine(openState(parseHours(t), at(iso)));

describe("open now", () => {
  it("reads plain weekly hours", () => {
    const t = "Mon–Fri 10:00–16:00; Sat 10:00–15:00; Sun closed";
    expect(line(t, "2026-12-07T09:00:00Z")).toBe("Open now, until 16:00"); // Monday 11:00
    expect(line(t, "2026-12-07T15:00:00Z")).toBe("Closed now"); // Monday 17:00
    expect(line(t, "2026-12-05T06:30:00Z")).toBe("Closed now, opens 10:00"); // Saturday 08:30
    expect(line(t, "2026-12-06T10:00:00Z")).toBe("Closed now"); // Sunday
  });
  it("reads the supermarket styles", () => {
    expect(line("Operating hours: Monday to Saturday: 08:00 – 21:00 Sunday: 10:00 – 18:00", "2026-12-06T15:00:00Z")).toBe("Open now, until 18:00");
    expect(line("Opening hours: Mon – Sat: 08:00 – 21:00 Sunday: Closed", "2026-12-06T15:00:00Z")).toBe("Closed now");
    expect(line("Monday, Tuesday, Wednesday, Thursday, Friday, Saturday: 07:00–21:00; Sunday: 08:00–21:00", "2026-12-05T18:30:00Z")).toBe("Open now, until 21:00");
    expect(line("Δευτέρα; :; 08:00 - 20:00; Τρίτη; :; 08:00 - 20:00; Σάββατο; :; 08:00 - 20:00", "2026-12-07T08:00:00Z")).toBe("Open now, until 20:00");
  });
  it("follows the season and the midday break", () => {
    const laz = "Mar–Oct Mon–Sat 08:00–18:30 and Sun 06:30–12:30 and 15:30–18:30; Nov–Feb Mon–Sat 08:00–12:30 and 14:30–17:30 and Sun 06:30–12:30 and 15:30–17:30";
    expect(line(laz, "2026-12-05T11:00:00Z")).toBe("Closed now, opens 14:30"); // Saturday 13:00 in December
    expect(line(laz, "2026-12-05T14:00:00Z")).toBe("Open now, until 17:30");
    expect(line(laz, "2026-07-04T14:30:00Z")).toBe("Open now, until 18:30"); // Saturday 17:30 in July
    const tombs = "16 Sep to 15 Apr daily 08:30–17:00; 16 Apr to 15 Sep daily 08:30–19:30. Closed Christmas Day; New Year's Day; Orthodox Easter Sunday";
    expect(line(tombs, "2026-12-05T15:30:00Z")).toBe("Closed now"); // 17:30 in winter
    expect(line(tombs, "2026-06-05T15:30:00Z")).toBe("Open now, until 19:30");
  });
  it("closes named days from a later sentence, and runs past midnight", () => {
    expect(line("Tue–Sun 10:00–20:00. Closed Mon", "2026-12-07T10:00:00Z")).toBe("Closed now");
    expect(line("Mon–Fri 08:30–16:00. Closed weekends and public holidays", "2026-12-05T10:00:00Z")).toBe("Closed now");
    expect(line("Mon-Fri 16:00-01:00", "2026-12-08T22:30:00Z")).toBe("Open now, until 01:00"); // 00:30 on Wednesday
  });
  it("says nothing when it cannot be sure", () => {
    for (const t of ["By appointment (Visit Cyprus)", "Monday to Friday mornings and late afternoons, Saturday 10:00 to 13:00, closed Sunday (Larnaka Tourism Board)", "Tel. 26936600", "Daily 09:00–17:00 Nov–Mar; 09:00–18:00 Apr–Jul and Sep–Oct; 09:00–19:00 Aug", "Bowling Mon–Fri 16:00–01:00, weekends 15:00–01:00; billiards daily 08:00–01:00 (Visit Cyprus)", "Season 1 Apr to 9 Nov 2026. The show starts at 21:00"]) expect(parseHours(t), t).toBeNull();
    expect(line("Mon–Fri 08:30–16:00", "2026-12-05T10:00:00Z")).toBe(""); // Saturday is not mentioned
    expect(line("Mon–Sun 08:00–20:00", "2026-12-25T10:00:00Z")).toBe(""); // Christmas Day
  });
  it("reads most of the hours we hold, and never throws", () => {
    const all = [...Object.values((research as unknown as { hours: Record<string, { t: string }> }).hours).map((x) => x.t), ...[...(pois as { hrs?: string }[]), ...(attractions as unknown as { items: { hrs?: string }[] }).items].map((r) => r.hrs).filter(Boolean) as string[]];
    const ok = all.filter((t) => parseHours(t));
    console.log(`open now: ${ok.length} of ${all.length} hour texts read`);
    expect(ok.length).toBeGreaterThan(all.length * 0.5);
  });
});
