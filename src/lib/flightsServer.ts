import "server-only";
import { unstable_cache } from "next/cache";
import { normalise, type AirportId, type Board } from "./flights";

/* ---------- server: one shared copy per airport, refreshed at most every 15 minutes ---------- */
/** How long a board is kept. Each refresh costs 2 of the plan's 5,000 monthly units, so this is the cost dial. */
export const BOARD_TTL_S = 15 * 60;
const TTL = BOARD_TTL_S * 1000;
const TOO_OLD = 45 * 60_000;
const memo = new Map<AirportId, { at: number; board: Board }>();
export const flightsReady = () => !!process.env.AERODATABOX_KEY;
/** Why the last fetch failed, for our own checks. Never contains the key. */
export let lastError = "";

async function fetchBoard(airport: AirportId): Promise<Board> {
  // a key pasted from a code sample often carries a quote mark or a space: keep only the key itself
  const key = (process.env.AERODATABOX_KEY ?? "").replace(/[^A-Za-z0-9]/g, "");
  if (!key) throw new Error("no key in this environment");
  const base = process.env.AERODATABOX_URL ?? "https://aerodatabox.p.rapidapi.com";
  const url = `${base}/flights/airports/iata/${airport}?offsetMinutes=-120&durationMinutes=720&direction=Both&withLeg=false&withCancelled=true&withCodeshared=true&withCargo=false&withPrivate=false&withLocation=false`;
  const headers: Record<string, string> = base.includes("rapidapi") ? { "X-RapidAPI-Key": key, "X-RapidAPI-Host": new URL(base).host } : { "x-api-market-key": key };
  const r = await fetch(url, { headers, cache: "no-store", signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error(`source answered ${r.status}: ${(await r.text()).slice(0, 160)}`);
  return normalise(airport, await r.json(), Date.now());
}

/** The same copy for every server instance (the board page and Aphrodite run separately), so one refresh serves them all. */
const shared = unstable_cache((airport: AirportId) => fetchBoard(airport), ["flights-board-v1"], { revalidate: BOARD_TTL_S });

export async function getBoard(airport: AirportId, nowMs = Date.now()): Promise<Board | null> {
  const have = memo.get(airport);
  if (have && nowMs - have.at < TTL) return have.board;
  try {
    let board: Board;
    try {
      board = await shared(airport);
      // a stored copy that has stopped refreshing must never pass for live: fetch it ourselves
      if (nowMs - board.at > TOO_OLD) board = await fetchBoard(airport);
    } catch (e) {
      // outside the Next server (tests, scripts) there is no shared store
      if (e instanceof Error && /incrementalCache|unstable_cache/i.test(e.message)) board = await fetchBoard(airport);
      else throw e;
    }
    lastError = "";
    memo.set(airport, { at: board.at, board });
    return board;
  } catch (e) {
    lastError = e instanceof Error ? e.message : "failed";
    console.error("flights", airport, lastError);
    // a copy up to 45 minutes old is better than nothing; the page shows its time
    return have && nowMs - have.at < TOO_OLD ? have.board : null;
  }
}
