import { ogMeta } from "@/lib/og";
import { MODE_BOOT } from "@/lib/mode";
import { WarningBar } from "@/components/Updates";
import { card, liveUpdates } from "@/lib/updates";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RegisterSW } from "@/components/RegisterSW";
import { TabBar } from "@/components/TabBar";
import { THEME_SCRIPT } from "@/components/ThemeToggle";
import { EMAIL_BUSINESS, EMAIL_HELLO, FB_GROUP, FB_PAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Track } from "@/components/Track";
import { Consent } from "@/components/Consent";
import { InstallPrompt } from "@/components/InstallPrompt";
import { Arrive } from "@/components/Arrive";
import { PauseOffscreen } from "@/components/PauseOffscreen";
import { HashFlash } from "@/components/HashFlash";
import { Ask } from "@/components/Ask";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "./" },
  title: { default: `${SITE_NAME}: a guide to the Republic of Cyprus`, template: `%s · ${SITE_NAME}` },
  description: "Beaches, must-see places and what's around your hotel, from the island's largest community.",
  applicationName: SITE_NAME,
  // Start-up screens, so the iPhone app opens on our logo instead of a blank screen while the first page loads.
  appleWebApp: {
    capable: true, title: SITE_NAME, statusBarStyle: "default",
    startupImage: ([[430, 932, 3], [393, 852, 3], [402, 874, 3], [440, 956, 3], [390, 844, 3], [428, 926, 3], [375, 812, 3], [414, 896, 2], [414, 896, 3], [375, 667, 2]] as const).map(([w, h, r]) => ({
      url: `/splash/${w * r}x${h * r}.png`,
      media: `(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: portrait)`,
    })),
  },
  openGraph: ogMeta("/"),
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBFAF7" },
    { media: "(prefers-color-scheme: dark)", color: "#121315" },
  ],
};

// After a new release, a page saved on the phone can ask for script files that no longer exist, and the screen
// goes blank with "Application error". When a script file fails to load, clear the saved copies and load the page
// fresh, once (the session flag stops a loop if the fault is something else).
const STALE_SCRIPT = `(function(){function fresh(){try{if(sessionStorage.getItem("wlc-fresh"))return;sessionStorage.setItem("wlc-fresh","1")}catch(e){return}var go=function(){location.reload()};if(window.caches&&caches.keys){caches.keys().then(function(k){return Promise.all(k.map(function(n){return caches.delete(n)}))}).then(go,go)}else go()}window.addEventListener("error",function(e){var t=e&&e.target;if(t&&t.tagName==="SCRIPT"&&/\\/_next\\/static\\//.test(t.src||""))fresh();else if(e&&/ChunkLoadError|Loading chunk|Loading CSS chunk/.test(String(e.message||"")))fresh()},true);window.addEventListener("unhandledrejection",function(e){var r=e&&e.reason;if(r&&/ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module/.test(String(r.name||"")+" "+String(r.message||"")))fresh()});window.addEventListener("load",function(){setTimeout(function(){try{sessionStorage.removeItem("wlc-fresh")}catch(e){}},15000)})})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: MODE_BOOT }} />
        <script dangerouslySetInnerHTML={{ __html: STALE_SCRIPT }} />
        <JsonLd data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/icons/icon-512.png`, sameAs: [FB_PAGE, FB_GROUP], email: EMAIL_HELLO, contactPoint: [{ "@type": "ContactPoint", contactType: "customer support", email: EMAIL_HELLO }, { "@type": "ContactPoint", contactType: "sales", email: EMAIL_BUSINESS }] },
            { "@type": "WebSite", "@id": `${SITE_URL}/#site`, name: SITE_NAME, url: SITE_URL, inLanguage: "en-GB", publisher: { "@id": `${SITE_URL}/#org` } },
          ],
        }} />
        <link rel="alternate" type="application/rss+xml" title="We Love Cyprus guides" href="/feed.xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Inter+Tight:wght@600;700&display=swap" />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <WarningBar items={liveUpdates().filter((u) => u.warning).map(card)} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <TabBar />
        <RegisterSW />
        <SiteAnalytics />
        <SpeedInsights />
        <Track />
        <Consent />
        <InstallPrompt />
        <Arrive />
        <PauseOffscreen />
        <HashFlash />
        <Ask />
      </body>
    </html>
  );
}
