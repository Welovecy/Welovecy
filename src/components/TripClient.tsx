"use client";
import { useEffect, useState } from "react";
import { track } from "@vercel/analytics";
import { getSaved, toggleSaved, type SavedItem } from "@/lib/store";

/** Counts the visit once, and saves every stop of a shared trip to this phone in one tap. */
export function TripSaveAll({ items }: { items: SavedItem[] }) {
  const [done, setDone] = useState(false);
  useEffect(() => { try { track("Trip open", { places: items.length }); } catch {} }, [items.length]);
  const save = () => {
    const have = new Set(getSaved().map((x) => x.key));
    for (const it of items) if (!have.has(it.key)) toggleSaved(it);
    setDone(true);
    try { track("Trip save all", { places: items.length }); } catch {}
  };
  return (
    <button type="button" className="btn btn-primary trip-save" onClick={save} disabled={done}>
      {done ? `Saved ${items.length} to your phone` : "Save all to my phone"}
    </button>
  );
}
