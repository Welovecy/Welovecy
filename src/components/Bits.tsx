import { JsonLd } from "./JsonLd";
import { absolute } from "@/lib/site";
import Link from "next/link";
import type { Fact, Source } from "@/lib/types";
import { formatDate } from "@/lib/text";

export function Crumbs({ items }: { items: [string, string?][] }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, ...(href ? { item: absolute(href) } : {}) })),
  };
  return (
    <nav aria-label="Breadcrumb" className="crumbs">
      <JsonLd data={ld} />
      {items.map(([label, href], i) => (
        <span key={i} style={{ display: "contents" }}>
          {i > 0 && <span aria-hidden="true">/</span>}
          {href ? <Link href={href}>{label}</Link> : <span aria-current="page">{label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function Facts({ rows }: { rows: Fact[] }) {
  return (
    <dl className="facts">
      {rows.map(([label, value, unconfirmed], i) => (
        <div key={i}>
          <dt className="label">{label}</dt>
          <dd className={unconfirmed ? "unconfirmed" : undefined}>{unconfirmed ? "Unconfirmed: " : ""}{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Sources({ list, reviewed, title = "Sources" }: { list: Source[]; reviewed?: string; title?: string }) {
  return (
    <div className="sources">
      <p><strong>{title}</strong></p>
      {list.map((s) => (
        <a key={s.u + s.t} href={s.u} target="_blank" rel="noopener noreferrer">{s.t}</a>
      ))}
      <p>Last reviewed: {reviewed ? (/^\d{4}-\d{2}-\d{2}$/.test(reviewed) ? formatDate(reviewed) : reviewed) : "draft, not yet reviewed"}</p>
    </div>
  );
}

/** Page top in the app style: compact title, one quiet line, then the page. Breadcrumbs show from 900px up (phones have the bottom bar); search engines always get them. */
export function PageHead({ title, lead, crumbs, action, children }: { title: React.ReactNode; lead?: string; crumbs: [string, string?][]; action?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="wrap app-head ph">
      <Crumbs items={crumbs} />
      <div className="app-head-row">
        <h1 className="app-title">{title}</h1>
        {action}
      </div>
      {lead ? <p className="ph-lead">{lead}</p> : null}
      {children}
    </div>
  );
}

/** App-style page top: a compact title, no visible breadcrumbs (search engines still get them as data), and at most one short line. */
export function AppHead({ title, sub, crumbs, action, children }: { title: React.ReactNode; sub?: string; crumbs: [string, string?][]; action?: React.ReactNode; children?: React.ReactNode }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, ...(href ? { item: absolute(href) } : {}) })),
  };
  return (
    <div className="wrap app-head">
      <JsonLd data={ld} />
      <div className="app-head-row">
        <div>
          {sub ? <p className="app-sub">{sub}</p> : null}
          <h1 className="app-title">{title}</h1>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export function KindDot({ color }: { color: string }) {
  return <span className="kdot" style={{ background: color }} aria-hidden="true" />;
}
