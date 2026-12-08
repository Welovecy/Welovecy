import type { Metadata } from "next";
import { ogMeta } from "@/lib/og";
import { AppHead } from "@/components/Bits";
import { BusinessForm } from "@/components/BusinessForm";
import { EMAIL_BUSINESS, EMAIL_HELLO } from "@/lib/site";

export const metadata: Metadata = {
  openGraph: ogMeta("/list-your-business"),
  title: "Your business on We Love Cyprus",
  description: "Find your page, fix what's out of date, add photos, or add a business that isn't on the guide yet. Free, and a person checks every one.",
  alternates: { canonical: "/list-your-business" },
};

export default function ListBusiness() {
  return (
    <>
      <AppHead title="Your business, on the guide" sub="Free, and checked by a person" crumbs={[["Home", "/"], ["Your business", "/list-your-business"]]} />
      <div className="wrap ios ios-col" id="update">
        <p className="ios-lead">You may be here already. Find your page, put right what&apos;s out of date and add your photos. If you&apos;re not, tell us about your business in two minutes.</p>
        <ul className="ios-group cf2-why">
          <li><div className="ios-row"><span className="cf2-ico" aria-hidden="true">✓</span><span className="ios-row-t"><strong>A basic page is free</strong><span>It stays free. Featured spots are separate and always marked as advertising.</span></span></div></li>
          <li><div className="ios-row"><span className="cf2-ico" aria-hidden="true">⌖</span><span className="ios-row-t"><strong>Shown where it matters</strong><span>To visitors staying near you, with how to get to you and a button to call.</span></span></div></li>
          <li><div className="ios-row"><span className="cf2-ico" aria-hidden="true">☺</span><span className="ios-row-t"><strong>Checked by a person</strong><span>Nothing changes on the site until we&apos;ve looked at it. Our picks are never paid for.</span></span></div></li>
        </ul>
        <BusinessForm />
        <p className="ios-foot">Rather write to us? <a href={`mailto:${EMAIL_BUSINESS}`}>{EMAIL_BUSINESS}</a> for your business, or <a href={`mailto:${EMAIL_HELLO}`}>{EMAIL_HELLO}</a> if you&apos;re a visitor who has spotted something out of date.</p>
      </div>
    </>
  );
}
