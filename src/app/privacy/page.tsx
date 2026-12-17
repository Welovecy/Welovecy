import type { Metadata } from "next";
import { PageHead } from "@/components/Bits";
import { EMAIL_HELLO } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy", description: "How We Love Cyprus handles data: what we measure, cookies, and your choices." };

export default function Privacy() {
  return (
    <PageHead title="Privacy" lead="We count visits to make the guide better. No ads, and we never sell data." crumbs={[["Home", "/"], ["Privacy"]]}>
      <div className="prose" style={{ maxWidth: 760 }}>
        <h2>What we measure</h2>
        <p>We use Vercel Web Analytics and Speed Insights to count page views, where visits come from (for example Facebook or Google), the country, the type of device, and which buttons get tapped, such as Call or Find on map. They don&apos;t use cookies and don&apos;t identify you. We see totals, not people.</p>
        <h2>Cookies</h2>
        <p>If you accept cookies, we also use Microsoft Clarity to see how pages are used: where people tap, how far they scroll and where they get stuck, including anonymous replays of visits. Clarity hides anything typed into forms. If you decline, Clarity doesn&apos;t load. You can change your choice any time with Cookie settings at the bottom of every page.</p>
        <h2>Saved places</h2>
        <p>Places you save and the hotel you mark as &ldquo;I&apos;m staying here&rdquo; are kept in your own browser. If you use Ask, the hotel you marked goes with your question so the answer can be about where you are.</p>
        <h2>Ask</h2>
        <p>Questions you type into Ask are answered by an AI model from Anthropic, using our guide. They aren&apos;t used to train it. We keep a record of the questions people ask, with numbers and email addresses removed, to see what visitors need and improve the guide. Please don&apos;t type personal details.</p>
        <p>When Aphrodite can&apos;t answer, we note the topic and, only if it holds nothing personal, the first few words of the question, so each week we can add what was missing.</p>
        <p>Your last conversation with Aphrodite is kept in your own browser for up to a week, so you can reopen it from &ldquo;Previous chat&rdquo;. It isn&apos;t sent to us, and you can delete it with the cross next to it.</p>
        <h2 id="contributors">If you send us photos</h2>
        <p>Founding Contributors send their name, the area they love, a line about themselves, an email address, an optional Instagram name and their photos. The photos are made smaller and saved again in your browser before they&apos;re sent, which leaves out the camera&apos;s location data. Everything waits in private storage until we&apos;ve looked at it, and nothing is public until we email you.</p>
        <p>Once approved, your name, area, line, Instagram link and photos show on your profile and, with your name, on the pages of the places they show. Your email is never shown; we use it only about your profile. You keep the copyright. Ask us to take down any photo, or your whole profile, at any time and we&apos;ll do it.</p>
        <h2 id="business">If you tell us about your business</h2>
        <p>The business form asks for the business&apos;s name, what it does, its area, phone, website, reviews page, how it is set up, an optional company or licence number, opening hours, a few lines about it and optional photos. It also asks for your own name, role, email and, if you like, a mobile number. Photos are made smaller and saved again in your browser before they&apos;re sent, which leaves out the camera&apos;s location data. Everything is kept in private storage until a person has checked it.</p>
        <p>Once approved, the business&apos;s details and photos can show on its page. Your own name, email and mobile are never shown; we use them only to reply, to check you speak for the business, and, if you ticked the box, to tell you about being featured. Ask us to correct or remove anything at any time, at <a href={`mailto:${EMAIL_HELLO}`}>{EMAIL_HELLO}</a>.</p>
        <h2 id="quiz">The Quiz Club</h2>
        <p>You can play every quiz without an account. Your scores, streak and badges are kept on your own phone, in the browser, and are never sent to us. We count how many quizzes are started and finished, the score, and which questions are missed most, with no name or contact detail attached. If you suggest a question, we keep the question, your answer, where you say it comes from and, if you give it, your first name. Nothing is published until we have checked it, and your first name is shown only if you ticked the box.</p>
        <h2>If you email us</h2>
        <p>We keep your message and address to reply and for our records. We don&apos;t add you to any mailing list without asking.</p>
        <h2>Your rights</h2>
        <p>You can ask what we hold about you, ask us to correct or delete it, or object to how it&apos;s used. Write to <a href={`mailto:${EMAIL_HELLO}`}>{EMAIL_HELLO}</a>. We Love Cyprus is run by The One Experience Adufe Ltd, Paralimni, Cyprus.</p>
        <p className="muted small">You also have the right to lodge a complaint with the Office of the Commissioner for Personal Data Protection in Cyprus.</p>
        <p className="muted small">Last updated 8 December 2026.</p>
      </div>
    </PageHead>
  );
}
