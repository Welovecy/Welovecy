import { reachIndex } from "@/lib/stopDir";

export const dynamic = "force-static";

/** Which bus routes call at which stops, in order, with no times. The day planner's "By bus" reads it once. */
export function GET() {
  return Response.json(reachIndex(), { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } });
}
