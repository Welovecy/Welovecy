import Link from "next/link";
import { CookieSettings } from "./Consent";
import { ThemeAuto } from "./ThemeToggle";
import { FooterBody } from "./FooterBody";
import { EMAIL_HELLO, FB_GROUP, FB_PAGE } from "@/lib/site";

export function Footer() {
  return (
    <footer>
      <FooterBody>
      <div className="wrap fcols">
        <div>
          <p className="brand" style={{ marginBottom: 10 }}>We Love Cyprus</p>
          <p className="muted" style={{ fontSize: 15 }}>
            A guide to the Republic of Cyprus, from the island&apos;s largest community.
          </p>
        </div>
        <div>
          <h4>Practical</h4>
          <Link href="/essentials">Pharmacies, clinics and supermarkets</Link>
          <Link href="/practical#emergency">Emergency numbers</Link>
          <Link href="/flights">Flights</Link>
          <Link href="/buses">Buses</Link>
          <Link href="/petrol">Fuel this week</Link>
          <Link href="/practical#taxi">Taxi fares</Link>
          <Link href="/know-before-you-go">Know before you go</Link>
          <Link href="/cyprus-history">Cyprus history</Link>
          <Link href="/living-in-cyprus">Living in Cyprus</Link>
        </div>
        <div>
          <h4>Explore</h4>
          <Link href="/guides">Guides</Link>
          <Link href="/eat-drink">Eat and drink</Link>
          <Link href="/things">Things to do</Link>
          <Link href="/unesco">UNESCO World Heritage</Link>
          <Link href="/wine">Wine routes</Link>
          <Link href="/boat-trips">Boat trips</Link>
          <Link href="/water-sports">Water sports</Link>
          <Link href="/spa-days">Spa days</Link>
          <Link href="/weather">Weather</Link>
          <Link href="/quiz">Cyprus quiz</Link>
          <Link href="/about">About</Link>
        </div>
        <div>
          <h4>Businesses</h4>
          <Link href="/local">Local businesses</Link>
          <Link href="/list-your-business">Your business on the guide</Link>
          <Link href="/list-your-business#update">Suggest an update</Link>
          <a href={`mailto:${EMAIL_HELLO}`}>{EMAIL_HELLO}</a>
          <h4 style={{ marginTop: 18 }}>Community</h4>
          <a href={FB_GROUP} target="_blank" rel="noopener noreferrer">Facebook group</a>
          <a href={FB_PAGE} target="_blank" rel="noopener noreferrer">Facebook Page</a>
          <a href="/feed.xml">New guides (RSS)</a>
        </div>
      </div>
      </FooterBody>
      <div className="wrap footline">
        <span className="muted">In an emergency call <strong>112</strong> or <strong>199</strong>, free from any phone.</span>
        <Link href="/practical#emergency">All help numbers</Link>
        <Link href="/credits">Photo credits</Link>
        <Link href="/privacy">Privacy</Link>
        <CookieSettings />
        <ThemeAuto />
      </div>
      <div className="wrap footline credits-line">
        <span className="muted">
          Map data ©{" "}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>
          {" · "}Places:{" "}
          <a href="https://docs.overturemaps.org/attribution/" target="_blank" rel="noopener noreferrer">Overture Maps Foundation</a>
          {" · "}Bus routes:{" "}
          <a href="https://www.motionbuscard.org.cy/opendata" target="_blank" rel="noopener noreferrer">Public Works Department via Motion Bus Card</a>{" "}
          (CC BY 4.0, routes with upcoming trips only) · Beaches, pharmacies and businesses from official registers, linked on each page. Bus routes are scheduled, not live.
          {" · "}Photos: Wikimedia Commons contributors under free licences, each credited on <Link href="/credits">Photo credits</Link>. We use them for now while we photograph the whole island ourselves.
        </span>
      </div>
    </footer>
  );
}
