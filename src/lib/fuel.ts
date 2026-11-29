import fuelJson from "@data/fuel.json";

export type FuelKey = "u95" | "diesel" | "heating";
export type FuelWeek = {
  date: string;
  fuels: Record<FuelKey, { avg: number; min: number; max: number; prev?: number; prevDate?: string }>;
  src: { t: string; u: string }[];
};
export const FUEL = fuelJson as unknown as { weeks: FuelWeek[]; areas: { t: string; src: { t: string; u: string } }; check: { u: string; register: string } };
export const fuelWeek = () => FUEL.weeks[0];
export const FUEL_NAME: Record<FuelKey, string> = { u95: "Unleaded 95", diesel: "Diesel", heating: "Heating oil" };

/** Euros saved by buying `litres` at the cheapest price rather than `than` (dearest by default). */
export const saving = (f: { min: number; max: number; avg: number }, litres: number, than: "max" | "avg" = "max") =>
  Math.round((f[than] - f.min) * litres * 100) / 100;
export const cents = (euros: number) => Math.round(euros * 1000) / 10; // 0.257 -> 25.7
export const euro = (n: number, dp = 2) => `€${n.toFixed(dp)}`;
export const dayText = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
