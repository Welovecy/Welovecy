import { NextResponse } from "next/server";
import { planPool } from "@/lib/plannerPool";

/** The places the day planner can choose from, with the few flags its rules need. Built once per release from the records we already keep. */
export const dynamic = "force-static";
export function GET() { return NextResponse.json(planPool()); }
