"use client";
import Link from "next/link";
import { useState } from "react";
import { track } from "@vercel/analytics";
import { toggleDay, useDay } from "@/lib/dayStore";
import { DAY_MAX, myDayHref } from "@/lib/myDay";

/** "Add to my day" on a place the planner knows: up to three places, kept on this phone, opened in the planner as one day. One row of fixed height, so nothing moves when the phone's own day is read. */
export function AddToDay({ id, name }: { id: string; name: string }) {
  const day = useDay();
  const [full, setFull] = useState(false);
  const on = day.includes(id);
  const tap = () => {
    const r = toggleDay(id);
    setFull(r === "full");
    try { track("My day", { how: r }); } catch {}
  };
  return (
    <div className="dday">
      <button type="button" className="dday-b" aria-pressed={on} onClick={tap} aria-label={on ? `Remove ${name} from my day` : `Add ${name} to my day`}>
        <span aria-hidden="true">{on ? "✓" : "+"}</span>{on ? "In my day" : "Add to my day"}
      </button>
      {full ? <span className="dday-n" role="status">Your day has {DAY_MAX} places. <Link prefetch={false} href={myDayHref(day)}>Open it</Link> to change one.</span>
        : day.length ? <Link prefetch={false} className="dday-go" href={myDayHref(day)}>Open my day ({day.length}) <span aria-hidden="true">›</span></Link>
        : <span className="dday-n">Up to {DAY_MAX} places, timed for you</span>}
    </div>
  );
}
