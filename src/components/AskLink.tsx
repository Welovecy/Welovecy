"use client";
import { useEffect } from "react";
import { track } from "@vercel/analytics";
import { openAphrodite } from "./Ask";
import { askFromSearch, withoutAsk } from "@/lib/askLink";

/** Opens Aphrodite when the page was reached through /ask. The question is typed in for the visitor, who sends it with one tap. */
export function AskLink() {
  useEffect(() => {
    const a = askFromSearch(location.search);
    if (!a.open) return;
    const t = setTimeout(() => {
      openAphrodite(a.q, true);
      try { track("Ask link", { q: a.q ? "yes" : "no" }); } catch {}
      try { history.replaceState(null, "", withoutAsk(location.href)); } catch {}
    }, 350);
    return () => clearTimeout(t);
  }, []);
  return null;
}
