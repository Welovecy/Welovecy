/**
 * The feature slides at the top of Explore, first one leads. Each slide has a photo we may use (our own or a
 * licensed Commons photo, credited on /credits) or a colour, and an optional date window so a timely story
 * (snow, Christmas) drops off by itself.
 */
export interface Feature {
  id: string;
  eyebrow: string;
  title: string;
  line: string;
  href: string;
  cta: string;
  img?: string;
  alt?: string;
  /** a smaller copy for phones, 900px wide */
  small?: string;
  /** CSS object-position for the photo, so the subject stays in a wide crop */
  pos?: string;
  /** background when there is no photo */
  tone?: string;
  /** where a timely claim comes from, shown under the slides */
  src?: { t: string; u: string };
  /** first and last day it shows, YYYY-MM-DD in Cyprus */
  from?: string;
  until?: string;
}

export const FEATURES: Feature[] = [
  {
    id: "christmas-to-epiphany",
    eyebrow: "24 December to 6 January",
    title: "Christmas to Epiphany",
    line: "What closes on each day, where the towns count down, and where the cross goes into the sea.",
    href: "/guides/christmas-new-year-and-epiphany-in-cyprus",
    cta: "See the holiday guide",
    tone: "#16324A",
    from: "2026-12-07",
    until: "2027-01-06",
  },
  {
    id: "troodos-snow",
    eyebrow: "Troodos · first snow",
    title: "Snow on Troodos",
    line: "The season's first snow fell on the peaks overnight from 30 November, and more is forecast this week.",
    href: "/places/troodos-square",
    cta: "Plan a snow day",
    img: "/img/explore/feature-snow.jpg",
    small: "/img/explore/feature-snow-900.jpg",
    alt: "Deep snow under the pine trees on Troodos, with a clear blue sky",
    pos: "50% 55%",
    src: { t: "Department of Meteorology forecast, via Politis", u: "https://en.politis.com.cy/news/environment/1077331/cold-snap-to-follow-storm-argos-as-snow-possible-on-troodos-peaks" },
    until: "2026-12-06",
  },
  {
    id: "christmas-markets",
    eyebrow: "Christmas 2026",
    title: "Christmas markets and villages",
    line: "Nine Christmas villages in the hills and markets in the town squares, with every date.",
    href: "/christmas-markets",
    cta: "See every market",
    img: "/img/explore/feature-christmas.jpg",
    small: "/img/explore/feature-christmas-900.jpg",
    alt: "The giant lit Christmas tree in Paralimni square at night",
    pos: "50% 22%",
    tone: "#1F3B2D",
    until: "2027-01-06",
  },
  {
    id: "protaras-beaches",
    eyebrow: "Protaras",
    title: "Three beach days in Protaras",
    line: "Fig Tree Bay, Pernera and Konnos, side by side.",
    href: "/guides/best-beaches-in-protaras-pernera-and-kapparis",
    cta: "See the beach guide",
    img: "/img/explore/feature-protaras.jpg",
    alt: "Drone view over Pernera Beach, Protaras: a curved sandy bay with clear turquoise water",
  },
];

/** Slides showing on a day, in order. */
export const featuresOn = (today: string) => FEATURES.filter((f) => (!f.from || f.from <= today) && (!f.until || f.until >= today));
