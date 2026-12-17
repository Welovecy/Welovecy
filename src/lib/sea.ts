// Places to stay within 150 m of the mapped shoreline. A straight-line estimate from the pin to the OpenStreetMap coastline:
// it is not a beach, a swimming spot or a way down to the water, and the wording must never suggest one.
import S from "../../data/sea.json";
const M = (S as unknown as { m: Record<string, number> }).m;
export const seaMetres = (id: string): number | undefined => M[id];
export const seaLine = (m: number) => `About ${m} m from the shore, in a straight line (estimate)`;
