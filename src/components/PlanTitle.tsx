"use client";
import { useEffect, useState } from "react";

/** The planner's headline: "today" for a day out, "tonight" for the evening. The planner says which with a `wlc-plan-mode` event. */
export function PlanTitle() {
  const [night, setNight] = useState(false);
  useEffect(() => {
    const on = (e: Event) => setNight((e as CustomEvent<string>).detail === "tonight");
    window.addEventListener("wlc-plan-mode", on);
    return () => window.removeEventListener("wlc-plan-mode", on);
  }, []);
  return <>What shall we do {night ? "tonight" : "today"}?</>;
}
