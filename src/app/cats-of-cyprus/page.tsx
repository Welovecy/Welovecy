import type { Metadata } from "next";
import Link from "next/link";
import { AppHead } from "@/components/Bits";
import { JsonLd } from "@/components/JsonLd";
import { ShareButton } from "@/components/ShareButton";
import { ogMeta } from "@/lib/og";
import { absolute } from "@/lib/site";

const TITLE = "Cats of Cyprus";
const DESC = "The oldest known grave of a person buried with a cat is in Cyprus, about 9,500 years old. The story of the island's cats, the monastery named after them, and how to be kind to them.";

export const metadata: Metadata = {
  title: "Cats of Cyprus: 9,500 years together",
  description: DESC,
  alternates: { canonical: "/cats-of-cyprus" },
  openGraph: ogMeta("/cats-of-cyprus"),
};

// Every line below comes from the sources listed at the end of the page.
const SRC = {
  natgeo: { t: "National Geographic: Oldest known pet cat? 9,500-year-old burial found on Cyprus (2004)", u: "https://www.nationalgeographic.com/animals/article/oldest-known-pet-cat-9500-year-old-burial-found-on-cyprus" },
  science: { t: "Vigne, Guilaine et al., Early taming of the cat in Cyprus, Science 304 (2004), on PubMed", u: "https://pubmed.ncbi.nlm.nih.gov/15073370/" },
  shillou: { t: "Shillourokambos, Neolithic site at Parekklisia (Wikipedia)", u: "https://en.wikipedia.org/wiki/Shillourokambos" },
  convent: { t: "Deputy Ministry of Tourism (Visit Cyprus): Agios Nikolaos ton Gaton Convent", u: "https://www.visitcyprus.com/?p=469129" },
  breed: { t: "Cyprus cat: breed recognition by WCF (2012) and TICA (2017), with the registries' own sources (Wikipedia)", u: "https://en.wikipedia.org/wiki/Cyprus_cat" },
  ministry: { t: "Cyprus Mail: Ministry says it doesn't endorse any move to prevent feeding of stray cats (29 January 2023)", u: "https://cyprus-mail.com/2023/01/29/ministry-says-it-doesnt-endorse-any-move-to-prevent-feeding-of-stray-cats" },
  scheme: { t: "Cyprus Mail: Applications open for stray cat sterilisation scheme (12 June 2026)", u: "https://cyprus-mail.com/2026/06/12/applications-open-for-stray-cat-sterilisation-scheme" },
  help: { t: "Politis: Stray cats and dogs, what responsible help looks like (24 May 2026)", u: "https://en.politis.com.cy/life/pets/1006275/stray-cats-and-dogs-what-responsible-help-looks-like" },
  dress: { t: "Cyprus Mail: Essential tips, customs and useful words for Cyprus visitors (2025)", u: "https://cyprus-mail.com/2025/12/16/essential-tips-customs-and-useful-words-for-cyprus-visitors" },
};

const TIMELINE: { when: string; title: string; text: string; src: (keyof typeof SRC)[] }[] = [
  {
    when: "About 9,500 years ago",
    title: "A cat buried with a person",
    text: "At Shillourokambos, a Neolithic village near Parekklisia east of Limassol, archaeologists found a person and an eight-month-old cat laid in the ground just 40 cm apart, with polished stones, flint tools and ochre. Cats aren't native to Cyprus, so people brought them across the sea. It's the oldest known sign of cats living with people, thousands of years before the cats of ancient Egypt.",
    src: ["natgeo", "science", "shillou"],
  },
  {
    when: "The 4th century, as the story goes",
    title: "Cats against the snakes",
    text: "Tradition says a long drought emptied the cape south of Akrotiri and snakes took over. Saint Helena founded a monastery there, and Constantine the Great sent a commander, Kalokeros, to release cats. The cats won, and the headland has been Cape Gata, the Cape of Cats, ever since.",
    src: ["convent", "breed"],
  },
  {
    when: "14th century to today",
    title: "The monastery of the cats",
    text: "Agios Nikolaos ton Gaton, Saint Nicholas of the Cats, may be the oldest monastery in Cyprus. Its chapel dates from the 14th century. It was abandoned in the 16th century and brought back to life by Orthodox nuns in 1983. Many cats still live there, said to descend from the snake hunters.",
    src: ["convent"],
  },
  {
    when: "2012 and 2017",
    title: "A cat of its own",
    text: "The island's own cat was recognised as a breed: by the World Cat Federation in 2012 as Aphrodite's Giant, and by The International Cat Association in 2017 as Aphrodite, a preliminary new breed.",
    src: ["breed"],
  },
  {
    when: "Today",
    title: "Part of the family",
    text: "Cats live in every village square and on every taverna step, and people feed them. In 2023 the Ministry of Agriculture said it does not support removing the food bowls people put out for strays, and that the answer to too many cats is sterilisation, not hunger. An island-wide scheme now runs through the Veterinary Services, with councils and registered welfare groups.",
    src: ["ministry", "scheme"],
  },
];

const KIND: { t: string; s: string }[] = [
  { t: "Feed with care", s: "Somewhere safe and away from roads and doorways, with clean water in the shade. Clear up what's left so it doesn't bother the neighbours." },
  { t: "Leave them where they live", s: "Street cats have their own patch. Very young, injured or sick cats, or a cat in danger from traffic, need a vet or a registered rescue group first." },
  { t: "Help with sterilisation", s: "Feeding alone doesn't help with numbers. The island-wide scheme runs through the Veterinary Services. You join through your local council or a registered welfare group, not on your own." },
  { t: "If you see cruelty", s: "Report suspected abuse or neglect to the Cyprus Police animal police in that district, or to the Veterinary Services." },
];

export default function CatsOfCyprus() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Cats of Cyprus: 9,500 years together",
    description: DESC,
    image: [absolute("/img/own/cat-tabby.jpg"), absolute("/img/own/cat-ginger.jpg")],
    datePublished: "2026-12-02",
    dateModified: "2026-12-02",
    author: { "@type": "Organization", name: "We Love Cyprus", url: absolute("/about") },
    publisher: { "@type": "Organization", name: "We Love Cyprus", url: absolute("/") },
    mainEntityOfPage: absolute("/cats-of-cyprus"),
  };
  const all = Object.values(SRC);
  return (
    <div className="cats-page">
      <JsonLd data={ld} />
      <div className="cats-cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/own/cat-tabby.jpg" srcSet="/img/own/cat-tabby-900.jpg 900w, /img/own/cat-tabby.jpg 1600w" sizes="100vw" alt="A tabby cat asleep against a whitewashed wall by a blue door" width={1600} height={2400} fetchPriority="high" />
      </div>
      <AppHead title={TITLE} sub="9,500 years together" crumbs={[["Home", "/"], ["Know before you go", "/know-before-you-go"], [TITLE, "/cats-of-cyprus"]]} action={<ShareButton title="Cats of Cyprus" />} />
      <div className="wrap ios ios-col">
        <div className="ios-card">
          <p className="ios-big">Cyprus may be where the friendship began.</p>
          <p className="ios-lead">The oldest known grave of a person buried with their cat was found here. Nine and a half thousand years later, cats still own the island: the village square, the taverna steps, and a monastery named after them.</p>
        </div>

        <section className="ios-sec" aria-labelledby="h-story">
          <h2 id="h-story" className="ios-h">The story</h2>
          <ol className="cats-tl">
            {TIMELINE.map((x, i) => (
              <li key={x.title} className="cats-step">
                <span className="cats-dot" aria-hidden="true">{i + 1}</span>
                <div>
                  <p className="cats-when">{x.when}</p>
                  <h3>{x.title}</h3>
                  <p>{x.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="ios-foot">The Saint Helena story is a legend. Nobody can prove the shiploads of cats, but the cape has carried their name for centuries.</p>
        </section>

        <section className="ios-sec" aria-labelledby="h-meet">
          <h2 id="h-meet" className="ios-h">Meet the cats</h2>
          <div className="cats-pics">
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/own/cat-tabby-900.jpg" alt="A tabby cat asleep against a whitewashed wall" width={900} height={1350} loading="lazy" decoding="async" />
              <figcaption>Siesta, village style.</figcaption>
            </figure>
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/own/cat-ginger-900.jpg" alt="A ginger cat resting on a stone step by a blue door" width={900} height={1350} loading="lazy" decoding="async" />
              <figcaption>Keeping an eye on the door.</figcaption>
            </figure>
          </div>
        </section>

        <section className="ios-sec" aria-labelledby="h-visit">
          <h2 id="h-visit" className="ios-h">Visit the monastery of the cats</h2>
          <div className="ios-card">
            <h3 className="cats-h3">Agios Nikolaos ton Gaton</h3>
            <p>On Cape Gata, about 15 km west of Limassol and south-east of Akrotiri Salt Lake.</p>
            <ul className="ios-group">
              <li><div className="ios-row"><span className="ios-row-t"><strong>Open daily</strong><span>07:00 to 12:00 and 14:00 to 17:00, all year</span></span></div></li>
              <li><div className="ios-row"><span className="ios-row-t"><strong>Free to enter</strong><span>The church itself is closed for now for repairs. The rest is open.</span></span></div></li>
              <li><div className="ios-row"><span className="ios-row-t"><strong>Dress for a church</strong><span>Shoulders and knees covered. It&apos;s home to a small community of nuns, so keep voices low.</span></span></div></li>
            </ul>
            <p className="small muted">Times can change without notice, so check before you go.</p>
            <div className="ios-btns">
              <a className="pill-btn press" href="https://www.google.com/maps/search/?api=1&query=34.599653,32.987017" target="_blank" rel="noopener noreferrer">Directions</a>
              <a className="pill-btn ghost press" href={SRC.convent.u} target="_blank" rel="noopener noreferrer">Visit Cyprus page</a>
            </div>
          </div>
        </section>

        <section className="ios-sec" aria-labelledby="h-kind">
          <h2 id="h-kind" className="ios-h">Be kind to them</h2>
          <ul className="ios-group">
            {KIND.map((k) => (
              <li key={k.t}><div className="ios-row"><span className="ios-row-t"><strong>{k.t}</strong><span>{k.s}</span></span></div></li>
            ))}
          </ul>
          <p className="ios-foot">Advice from the Ministry of Agriculture, the Veterinary Services scheme and local welfare groups, as reported below.</p>
        </section>

        <section className="ios-sec" aria-labelledby="h-more">
          <h2 id="h-more" className="ios-h">More Cyprus</h2>
          <ul className="ios-group">
            <li><Link className="ios-row" href="/cyprus-history"><span className="ios-row-t"><strong>Cyprus history in 15 minutes</strong><span>11,000 years, with a place to see each period</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
            <li><Link className="ios-row" href="/know-before-you-go"><span className="ios-row-t"><strong>Know before you go</strong><span>Checked facts for visiting Cyprus</span></span><span className="ios-chev" aria-hidden="true">›</span></Link></li>
          </ul>
        </section>

        <section className="ios-sec" aria-labelledby="h-src">
          <details className="cats-srcbox">
          <summary className="ios-row press"><span className="ios-row-t"><strong id="h-src">Sources</strong><span>{all.length} checked sources for this page</span></span><span className="ios-chev" aria-hidden="true">›</span></summary>
          <ul className="ios-group cats-src">
            {all.map((s) => (
              <li key={s.u}><a className="ios-row" href={s.u} target="_blank" rel="noopener noreferrer"><span className="ios-row-t"><span>{s.t}</span></span><span className="ios-chev" aria-hidden="true">↗</span></a></li>
            ))}
          </ul>
          </details>
          <p className="ios-foot">Last reviewed 2 December 2026.</p>
        </section>
      </div>
    </div>
  );
}
