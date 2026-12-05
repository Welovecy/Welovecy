/** Intercity buses: which town each one is heading for. Safe for the browser. */

/** The town an intercity bus is heading for, from the official name of its last stop. */
const TOWN: Record<string, string> = {
  "Archiep. Makariou C´ Ave. - Filiou Tsigaridi": "Larnaca",
  "Dionysios Solomos Square": "Nicosia",
  "New Port - Passenger Building": "Limassol",
  "Karavella Bus Station": "Paphos",
  "New Famagusta Central Bus Station": "Paralimni",
};
export const townOf = (to: string): string | undefined => TOWN[to];
export const isIntercity = (op: string) => op === "Intercity";
/** "Larnaca" for an intercity bus, the last stop's own name for every other bus. */
export const headText = (to: string, op: string) => (isIntercity(op) && TOWN[to]) || to;
