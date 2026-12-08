import { NextResponse } from "next/server";
import { planTowns } from "@/lib/planTowns";

/** More towns and villages to plan a day from. Built once per release from our own records. */
export const dynamic = "force-static";
export function GET() { return NextResponse.json(planTowns()); }
