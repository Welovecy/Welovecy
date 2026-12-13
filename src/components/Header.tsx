"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mark, PinIcon, SearchIcon } from "./Icons";
import { useSaved } from "@/lib/store";
import { ThemeToggle } from "./ThemeToggle";

const NAV: [string, string][] = [
  ["/explore", "Explore"],
  ["/things", "Things to do"],
  ["/beaches", "Beaches"],
  ["/stay", "Where to stay"],
  ["/eat-drink", "Eat and drink"],
  ["/today", "Plan my day"],
];

// The phone menu: the same words as the bottom bar, the homepage buttons and the footer, in three short groups.
const MENU: [string, [string, string][]][] = [
  ["Explore", [["/explore", "Explore"], ["/things", "Things to do"], ["/beaches", "Beaches"], ["/must-see", "Must-see"], ["/stay", "Where to stay"], ["/eat-drink", "Eat and drink"], ["/explore/events", "What's on"]]],
  ["Today", [["/morning", "This morning"], ["/today", "Plan my day"], ["/buses", "Buses"], ["/flights", "Flights"], ["/pharmacies-on-duty", "Pharmacies"], ["/petrol", "Fuel this week"], ["/weather", "Weather"], ["/updates", "Island Updates"]]],
  ["Good to know", [["/around", "Around you"], ["/essentials", "Essentials"], ["/practical", "Practical info"], ["/know-before-you-go", "Know before you go"], ["/local", "Local businesses"]]],
];

// the Greek pages we have so far: on those, the menu is theirs
const NAV_EL: [string, string][] = [
  ["/el/buses", "Λεωφορεία"],
  ["/el/pharmacies-on-duty/famagusta", "Φαρμακεία"],
  ["/el/petrol", "Καύσιμα"],
  ["/el/flights", "Πτήσεις"],
];

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const saved = useSaved();
  useEffect(() => setOpen(false), [path]);
  // On phones the bar slips away while reading down the page and comes back the moment you scroll up.
  // It moves with a transform only, so nothing below it shifts.
  const [hide, setHide] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY, d = y - last.current;
        if (!mq.matches || y < 120) setHide(false);
        else if (d > 8) setHide(true);
        else if (d < -8) setHide(false);
        if (Math.abs(d) > 8 || y < 120) last.current = y;
      });
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  useEffect(() => setHide(false), [path]);
  const el = path === "/el" || path.startsWith("/el/");
  const cur = (h: string) => (path === h || path.startsWith(h + "/") ? "page" : undefined);
  return (
    <header className="top" data-hide={hide && !open ? "1" : undefined} onFocusCapture={() => setHide(false)}>
      <div className="wrap">
        <Link className="brand" href={el ? "/el" : "/"} aria-label="We Love Cyprus, home">
          <Mark />
          We Love Cyprus
        </Link>
        <nav className="mainnav" aria-label="Main">
          {(el ? NAV_EL : NAV).map(([h, l]) => (
            <Link key={h} href={h} aria-current={cur(h)}>{l}</Link>
          ))}
          {el ? <Link href="/" hrefLang="en">English</Link> : (
            <Link href="/saved" aria-current={cur("/saved")}>
              Saved{saved.length ? ` (${saved.length})` : ""}
            </Link>
          )}
        </nav>
        <div className="tools">
          <ThemeToggle />
          <Link className="iconbtn hide-sm" href="/around" aria-label="Around your hotel" title="Around your hotel"><PinIcon /></Link>
          <Link className="iconbtn hide-sm" href="/search" aria-label="Search" title="Search"><SearchIcon /></Link>
          <button
            className="iconbtn menubtn" type="button" aria-expanded={open} aria-controls="sheet"
            aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </div>
      <div className="sheet" id="sheet" hidden={!open}>
        <nav className="wrap" aria-label="Main, mobile">
          {el ? <>{NAV_EL.map(([h, l]) => <Link key={h} href={h}>{l}</Link>)}<Link href="/" hrefLang="en">English</Link></> : (
            <>
              {MENU.map(([g, links]) => (
                <div className="sheet-g" key={g}>
                  <p>{g}</p>
                  {links.map(([h, l]) => <Link key={h} href={h} aria-current={cur(h)}>{l}</Link>)}
                </div>
              ))}
              <Link href="/saved">Saved{saved.length ? ` (${saved.length})` : ""}</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
