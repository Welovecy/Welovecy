import { NextResponse } from "next/server";
import { isAirport } from "@/lib/flights";
import { getBoard, lastError } from "@/lib/flightsServer";

/** The live board for one airport, shared by every visitor: the edge keeps it for 15 minutes. */
export const dynamic = "force-dynamic";
export const maxDuration = 30; // the source can take a while to assemble 12 hours of flights
export async function GET(_req: Request, ctx: { params: Promise<{ airport: string }> }) {
  const id = (await ctx.params).airport.toUpperCase();
  if (!isAirport(id)) return NextResponse.json({ error: "unknown airport" }, { status: 404 });
  const board = await getBoard(id);
  if (!board) return NextResponse.json({ error: "board unavailable", why: lastError }, { status: 503, headers: { "Cache-Control": "public, s-maxage=60" } });
  return NextResponse.json(board, { headers: { "Cache-Control": "public, max-age=60, s-maxage=900, stale-while-revalidate=300" } });
}
