/** Shared limits for the upload form and its API. */
export const LIMITS = { photos: 30, name: 40, area: 40, bio: 140, cap: 120, where: 60, email: 120, ig: 30, bytes: 4 * 1024 * 1024 } as const;

/** What shows on the site: first name and the first letter of the surname ("Pearl Antoniou" shows as "Pearl A."). */
export function displayName(full: string) {
  const w = full.trim().split(/\s+/).filter(Boolean);
  if (w.length < 2) return w[0] ?? "";
  return `${w[0]} ${w[w.length - 1][0].toUpperCase()}.`;
}
