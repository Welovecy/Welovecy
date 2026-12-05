import { hubList } from "@/lib/hubs";

export const dynamic = "force-static";

/** Intercity stops with their towns. Loaded by "Going to another town?" on Buses, only when asked. */
export function GET() {
  return Response.json(hubList(), { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } });
}
