/**
 * The rest of a long list, behind one button. It is the browser's own <details>, so every row stays in the page
 * for search engines and for "find on page", and no script is needed to open it.
 */
export function More({ n, what = "more", children }: { n: number; what?: string; children: React.ReactNode }) {
  if (n <= 0) return null;
  return (
    <details className="morefold">
      <summary className="btn btn-ghost press">Show {n} {what}</summary>
      {children}
    </details>
  );
}

/** A closed row that opens in place: a title, one quiet line, and the content. A #link to anything inside opens it (HashFlash). */
export function FoldRow({ id, title, sub, children }: { id?: string; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <details className="dfold" id={id}>
      <summary><span><b>{title}</b>{sub ? <small>{sub}</small> : null}</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
      <div className="dfold-in">{children}</div>
    </details>
  );
}
