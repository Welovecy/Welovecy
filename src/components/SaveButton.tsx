"use client";
import { useRef, useState } from "react";
import { HeartIcon } from "./Icons";
import { toggleSaved, useSaved, type SavedItem } from "@/lib/store";

/** Eight dots flung outwards, alternating near and far. */
export const DOTS = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 15 : 20;
  return { ["--px" as string]: `${Math.round(Math.cos(a) * r)}px`, ["--py" as string]: `${Math.round(Math.sin(a) * r)}px`, ["--psize" as string]: i % 2 ? 0.8 : 1 };
});

export function SaveButton({ item, compact }: { item: SavedItem; compact?: boolean }) {
  const saved = useSaved();
  const on = saved.some((x) => x.key === item.key);
  const [note, setNote] = useState("");
  const [burst, setBurst] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const onClick = () => {
    const now = toggleSaved(item);
    setNote(now ? `${item.n} saved` : `${item.n} removed`);
    // A small pop and a ring of dots when something is saved (transitions.dev "like button"); nothing on remove.
    clearTimeout(t.current);
    setBurst(!!now);
    if (now) t.current = setTimeout(() => setBurst(false), 700);
  };
  const label = `${on ? "Remove" : "Save"} ${item.n}`;
  return (
    <>
      <button className={`${compact ? "heart" : "save"} t-like${burst ? " is-bursting" : ""}`} type="button" aria-pressed={on} aria-label={label} onClick={onClick}>
        <span className="t-like-icon"><HeartIcon filled={on} /><span className="t-like-particles" aria-hidden="true">{DOTS.map((d, i) => <i key={i} style={d} />)}</span></span>
        {compact ? null : <span>{on ? "Saved" : "Save"}</span>}
      </button>
      <span className="sr" role="status">{note}</span>
    </>
  );
}
