import { liveUpdates } from "@/lib/updates";
import { CATEGORY_LABEL, STATUS_LABEL, updateHref } from "@/lib/updatesMeta";
import { SITE_NAME, absolute } from "@/lib/site";

/**
 * RSS of live Island Updates, newest change first. Each item carries the Facebook caption, so an
 * RSS-to-Facebook tool (Make.com) can post it with the link if we choose to automate posting later.
 */
export const revalidate = 600;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);

export function GET() {
  const items = liveUpdates().map((u) => {
    const url = absolute(updateHref(u.slug));
    return `    <item>
      <title>${esc(u.title)}</title>
      <link>${url}?utm_source=rss&amp;utm_medium=social&amp;utm_campaign=island-updates</link>
      <guid isPermaLink="false">${esc(u.slug)}@${esc(u.updated)}</guid>
      <pubDate>${new Date(u.updated).toUTCString()}</pubDate>
      <category>${esc(CATEGORY_LABEL[u.category])}</category>
      <description>${esc(`${STATUS_LABEL[u.status]}. ${u.caption || u.summary}`)}</description>${u.image ? `\n      <enclosure url="${esc(absolute(u.image))}" type="image/jpeg" length="0" />` : ""}
    </item>`;
  }).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(SITE_NAME)}: Island Updates</title>
    <link>${absolute("/updates")}</link>
    <atom:link href="${absolute("/updates/feed.xml")}" rel="self" type="application/rss+xml" />
    <description>What's changing in Cyprus, checked against official sources.</description>
    <language>en-gb</language>
${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, s-maxage=600" } });
}
