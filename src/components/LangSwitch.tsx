"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const KEY = "wlc-lang";
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

/** A link to the same page in the other language. Tapping it is remembered on this phone. */
export function LangSwitch({ to, label, set }: { to: string; label: string; set: "en" | "el" }) {
  return <Link className="lang-switch" href={to} hrefLang={set} onClick={() => { try { localStorage.setItem(KEY, set); } catch {} }}>{label}</Link>;
}

/** On an English page that has a Greek twin: a phone set to Greek goes to the Greek page, unless English was chosen here before. */
export function GreekHop({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => {
    const chosen = read();
    if (chosen === "en") return;
    if (chosen === "el" || (navigator.language || "").toLowerCase().startsWith("el")) router.replace(to + location.search);
  }, [router, to]);
  return null;
}
