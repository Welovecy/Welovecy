/**
 * Page titles that fit in a search result (about 65 characters). The layout adds " · We Love Cyprus";
 * when that would push a title over, the title stands alone, and a title still too long is cut at a word.
 */
const SUFFIX = " · We Love Cyprus".length;
export const MAX_TITLE = 65;
export function fit(t: string): string | { absolute: string } {
  if (t.length + SUFFIX <= MAX_TITLE) return t;
  if (t.length <= MAX_TITLE) return { absolute: t };
  return { absolute: t.slice(0, MAX_TITLE).replace(/[\s,:;·(–-]+[^\s,:;·]*$/, "").replace(/[\s,:;·(–-]+$/, "") };
}
