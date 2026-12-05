"use client";
import { useEffect, useState } from "react";
import { openState, type Hours, type OpenState } from "@/lib/openNow";

/** "Open now" beside the opening hours, worked out on the phone from the published hours. It sits in the corner of its row, so nothing moves when it appears. */
export function OpenNow({ hours }: { hours: Hours }) {
  const [s, setS] = useState<OpenState | null>(null);
  useEffect(() => {
    const tick = () => setS(openState(hours, new Date()));
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [hours]);
  if (!s) return null;
  return <span className={`open-now ${s.open ? "is-open" : "is-closed"}`}><i aria-hidden />{s.open ? `Open now · until ${s.until}` : s.opens ? `Closed · opens ${s.opens}` : "Closed now"}</span>;
}
