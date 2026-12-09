# Island Updates: research and publishing runbook

Island Updates are short, sourced news items for people visiting or living in the Republic of Cyprus (never the north).
Files: `content/updates/<slug>.md` (format below). Review page (Claude artifact, shared database, collection `drafts`):
https://claude.ai/artifact/USu5awsBXxwr115H66JQ7T

## What we cover, what we skip
Cover: flights and airports (new routes, cancellations, strikes, disruption); entry rules, visas, Schengen, ETIAS/EES;
weather warnings, snow on Troodos, heatwaves, wildfires, Civil Defence advice; new hotels, attractions, beach works;
road closures, public holidays, changes to public services; big festivals, international artists; good-news stories.
Skip: party politics, crime reports, celebrity, rumours, anything that doesn't change a trip or daily life.
A political announcement that affects travel or daily life is covered, attributed, with its status.

## Sources, in order
Official first: Department of Meteorology (dom.org.cy), Civil Defence, Cyprus Police, Hermes Airports, airlines,
Deputy Ministry of Tourism / Visit Cyprus, ministries (pio.gov.cy press releases), EU institutions, municipalities,
event organisers. Then CNA, Cyprus Mail, Politis, Sigmalive, Philenews and international press for context.
Open every page you cite (a search snippet is not a source). Never use unofficial scrapes or copy text: write in our
own words, at most one short attributed quote.

## Status (pick exactly one)
- confirmed: officially confirmed and in effect or certain.
- announced: a plan, target or proposal not yet decided. Say who announced it and what still has to happen.
- developing: facts still coming in; say what is known and what isn't.
- warning: an official warning or closure in force (sets `warning: true` only when it's an official warning). Always has `expires`.
- resolved: over; kept for reference only.

## File format
```
---
title: "Short, plain headline, no hype"
summary: "One or two sentences: what happened and when."
status: confirmed | announced | developing | warning | resolved
category: travel | rules | weather | tourism | local | events | good
regions: [all] or any of [famagusta, larnaca, limassol, paphos, nicosia, troodos]
places: [place slugs from data/content.json PLACES or data/guide.json, when one fits]
who: "If you're ... (one line)"
published: "2026-12-01T17:40:00+02:00"   # Cyprus time, quoted
updated: "2026-12-01T17:40:00+02:00"
expires: "2026-12-06T23:59:00+02:00"     # required for warning and anything time-bound
image: /img/...                           # only our own photos or ones with permission; otherwise leave out
alt: "..."
warning: false
sources:
  - t: "Publisher: headline"
    u: "https://..."
    date: "2026-12-01"
related:
  - t: "Our page title"
    h: /places/...
caption: "Facebook post text, natural, no link (the share adds it), max one emoji"
---
100 to 180 words in our voice: what happened, who said it, dates, what's still open.

## What it means for you
2 to 4 sentences of practical advice.
```
Copy rules: no em dashes, human tone, short headline, price never the lead, no AI phrasing.
A warning headline leads with what is still closed or in force ("Prodromos to Troodos road: 4x4 or chains only"), never with what has reopened: it shows beside the word WARNING on every page. When everything has reopened, the status is resolved, not warning.

## Twice-daily research run (07:40 and 17:40 Cyprus time)
1. `git pull` main. Read every live file in content/updates and every doc in the review page's `drafts` collection
   (ArtifactData list) so nothing is duplicated.
2. Publish approved drafts: each doc with `decision: "approve"` and `published: false` becomes
   `content/updates/<slug>.md` (or updates the existing file: bump `updated`, keep `published`). Commit to main as
   We Love Cyprus <welovecy@users.noreply.github.com>, run `npm run typecheck && npx vitest run && npm run build`
   first, push once for the whole batch. Then set `published: true`, `publishedAt`, `url` on each doc.
3. Drafts with `decision: "edit"`: revise using `note`, set `decision: "pending"`, `note: ""`.
4. Research the last 12 hours (WebSearch extended for breaking items), pick at most 5 items worth our readers' time,
   check them against the sources above, and write each as a draft doc in `drafts` (doc id = slug) with the
   front-matter fields plus `body`, `lane: "review"`, `decision: "pending"`, `published: false`, `createdAt`.
   A new development on an existing item: a draft with the same slug and `updateOf: <slug>`.
5. Mark ended items: set `status: resolved` (or let `expires` pass) on live files whose event is over, in the same commit.
6. End with SendUserMessage only if there are new drafts: "N Island Updates to review" plus their headlines.

## Hourly warning check (fast lane)
Check only official sources for warnings or closures in force now: Department of Meteorology warnings (yellow,
orange, red), Civil Defence, Cyprus Police road closures, Hermes Airports disruption. If there is a new one, or an
existing one changed: write or update the file with `status: warning`, `warning: true` and `expires` = the official
end time, run the checks, commit and push to main, and add a doc to `drafts` with `lane: "fast"`, `published: true`.
If nothing new: do nothing and do not message.
