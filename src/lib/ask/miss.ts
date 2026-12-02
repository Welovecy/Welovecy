/**
 * Questions Aphrodite couldn't answer, for the weekly question loop. Privacy first: a short topic always,
 * the question itself (cut to 80 characters) only when it carries nothing personal.
 */
export const NO_ANSWER = /\b(i (?:don't|do not|can't|cannot|couldn't) (?:know|find|see|say|tell)|(?:couldn't|could not|can't|cannot) find|no (?:information|details|data|record)|don't have (?:any )?(?:information|details|data|that)|not (?:in|on) (?:our|the) (?:site|data|list)|i'm not sure|not sure)\b/i;
export const PERSONAL = /\[(?:email|n)\]|\b(?:my name|i am|i'm \w+ and|we are|my (?:wife|husband|son|daughter|kids?|partner|friend|address|room|flight|booking)|passport|room \d|address)\b/i;
const TOPICS: [string, RegExp][] = [["buses", /\bbus|route|stop\b/i], ["beaches", /beach|swim|sea\b/i], ["pharmacy", /pharmac|doctor|clinic|hospital/i], ["events", /event|festival|concert|christmas|what'?s on|weekend/i], ["food", /eat|food|restaurant|taverna|meze|bar\b|cafe/i], ["stay", /hotel|stay|apartment|villa/i], ["weather", /weather|rain|wind|temperature/i], ["transport", /taxi|car hire|rent|airport|drive|parking/i], ["rules", /visa|law|allowed|legal|drone|vape|smok|tax|residen/i], ["sights", /museum|church|monastery|castle|ruin|sight|visit/i]];
export const topicOf = (q: string) => TOPICS.find(([, rx]) => rx.test(q))?.[0] ?? "other";
export const emptyOut = (o: unknown) => {
  if (o == null) return true;
  const j = JSON.stringify(o);
  return /"error"\s*:/.test(j) || /"total"\s*:\s*0\b/.test(j) || /^\{"results":\[\]/.test(j) || j === "[]" || j === "{}";
};
