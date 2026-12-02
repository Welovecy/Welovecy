/** Shared limits for the upload form and its API. */
export const LIMITS = { photos: 30, name: 40, area: 40, bio: 140, cap: 120, where: 60, email: 120, ig: 30, bytes: 4 * 1024 * 1024 } as const;
