import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import Script from "next/script"
import "./globals.css"
import GoogleAnalyticsComponent from "./components/google-analytics"
import { GA_MEASUREMENT_ID } from "../lib/analytics"
import { StickyMobileCTA } from "./components/sticky-mobile-cta"
import { MetaPixel } from "./components/meta-pixel"
import { SchemaInjector } from "@/components/templates/SchemaInjector"
import Navbar from "./components/navbar"
import Footer from "./components/footer"
import { BriefFlowHost } from "@/components/question-flow/BriefFlowHost"
import { SiteChrome } from "./components/site-chrome"
import { Suspense } from "react"
import { AttributionCapture } from "./components/attribution-capture"
import { ContactClickTracker } from "./components/contact-click-tracker"

const inter = Inter({ subsets: ["latin"] })

const SITE_URL = "https://frameleads.com";
const SITE_TITLE = "Frameleads | Best Digital Marketing Agency with Shark Tank India Experience";
const SITE_DESCRIPTION = "Performance marketing agency trusted by brands on Shark Tank India. SEO, PPC, Social, and CRO that drive 300%+ ROI growth. Get your free marketing audit.";
const OG_IMAGE = "/og-default.png"; // TODO replace with branded 1200×630 asset (Phase 3 will add /api/og dynamic)

// Search Console + Bing + Yandex verification tokens. Set via .env.local or
// hosting env so we don't commit secrets. Leave undefined to skip emission.
const GSC_VERIFICATION = process.env.NEXT_PUBLIC_GSC_VERIFICATION || undefined;
const BING_VERIFICATION = process.env.NEXT_PUBLIC_BING_VERIFICATION || undefined;
const YANDEX_VERIFICATION = process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || undefined;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  generator: 'frameleads',
  applicationName: 'Frameleads',
  keywords: [
    'digital marketing agency',
    'SEO agency Bangalore',
    'performance marketing',
    'Meta ads agency',
    'Google ads agency',
    'B2B marketing',
    'real estate marketing',
    'D2C marketing',
    'Shark Tank India',
    'Frameleads Growth System',
  ],
  authors: [{ name: 'Frameleads', url: SITE_URL + '/about' }],
  creator: 'Frameleads',
  publisher: 'Frameleads',
  icons: {
    icon: '/favicon.png',
    apple: '/favicon.png',
  },
  // NOTE: no `alternates` here on purpose.
  //
  // `alternates.canonical` set on the root layout is INHERITED by every page that
  // does not override it, which silently canonicalised 78 pages to the homepage.
  // Each page now declares its own canonical via lib/seo/page-metadata.ts.
  //
  // hreflang deliberately lives per-page too, not here: App Router REPLACES the
  // whole `alternates` object when a child sets one, so a root-level `languages`
  // block is overwritten by every page and emits nothing. It also has to name a
  // real alternate URL — pointing en-GB at /uk before those pages exist would be
  // a false signal. Added per-page in Workstream 1 alongside the /uk/ routes.
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'Frameleads',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: 'en_IN',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Frameleads — performance marketing agency',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
    creator: '@frameleads',
    site: '@frameleads',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  category: 'business',
  verification: {
    ...(GSC_VERIFICATION ? { google: GSC_VERIFICATION } : {}),
    ...(YANDEX_VERIFICATION ? { yandex: YANDEX_VERIFICATION } : {}),
    ...(BING_VERIFICATION
      ? { other: { 'msvalidate.01': BING_VERIFICATION } }
      : {}),
  },
}

// Site-level JSON-LD — emitted once at root so every page (including programmatic
// Tier cells) inherits the brand-entity graph. Page-specific schema layers on top.
// Optional off-site entity URLs — only emitted when env vars are set so we
// never publish broken / placeholder links. Filled progressively as the
// off-site entity establishment (Wikidata, Crunchbase, GBP, etc.) lands.
const OPTIONAL_ORG_SAMEAS = [
  process.env.NEXT_PUBLIC_ENTITY_WIKIDATA,
  process.env.NEXT_PUBLIC_ENTITY_CRUNCHBASE,
  process.env.NEXT_PUBLIC_ENTITY_GBP,
  process.env.NEXT_PUBLIC_ENTITY_ANGELLIST,
  process.env.NEXT_PUBLIC_ENTITY_TRACXN,
  process.env.NEXT_PUBLIC_ENTITY_GLASSDOOR,
].filter((u): u is string => typeof u === "string" && u.length > 0);

const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": ["Organization", "ProfessionalService"],
  "@id": `${SITE_URL}#organization`,
  name: "Frameleads",
  alternateName: ["Frameleads Growth System", "Frameleads Marketing"],
  legalName: "Frameleads",
  url: SITE_URL,
  logo: `${SITE_URL}/logos/brand-logo.png`,
  image: `${SITE_URL}/og-default.png`,
  slogan: "Frameleads Growth System™ — operator-grade performance + organic for India & global markets.",
  description:
    "Performance-marketing agency for Indian SMBs and global SaaS/D2C brands. SEO, paid acquisition, content, CRO, analytics, and lifecycle programs built on the Frameleads Growth System™. ~200 lifetime engagements; ~₹9Cr in attributed client pipeline tracked.",
  foundingDate: "2019",
  keywords: [
    "performance marketing",
    "SEO agency Bangalore",
    "AI Overview optimization",
    "Frameleads Growth System",
    "D2C marketing India",
    "B2B SaaS marketing",
    "Click-to-WhatsApp ads",
    "GCC marketing",
  ],
  knowsAbout: [
    "Search Engine Optimization",
    "Programmatic SEO",
    "AI Overview Optimization",
    "Generative Engine Optimization",
    "Google Ads",
    "Meta Ads",
    "LinkedIn Ads",
    "Performance Marketing",
    "Conversion Rate Optimization",
    "Content Marketing",
    "WhatsApp Marketing",
    "Marketing Analytics",
  ],
  areaServed: [
    { "@type": "Country", name: "India" },
    { "@type": "Country", name: "United Arab Emirates" },
    { "@type": "Country", name: "Saudi Arabia" },
    { "@type": "Country", name: "Singapore" },
    { "@type": "Country", name: "United Kingdom" },
    { "@type": "Country", name: "United States" },
    { "@type": "Country", name: "Canada" },
    { "@type": "Country", name: "Australia" },
  ],
  address: {
    "@type": "PostalAddress",
    streetAddress: "Electronic City",
    addressLocality: "Bangalore",
    addressRegion: "Karnataka",
    postalCode: "560100",
    addressCountry: "IN",
  },
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: "+91-9901450425",
      contactType: "sales",
      areaServed: ["IN", "AE", "SA", "SG", "GB", "US", "CA", "AU"],
      availableLanguage: ["en", "hi"],
      email: "team@frameleads.com",
    },
  ],
  sameAs: [
    "https://www.linkedin.com/company/frameleads",
    "https://www.instagram.com/frameleads/",
    "https://www.facebook.com/profile.php?id=61577223400100",
    ...OPTIONAL_ORG_SAMEAS,
  ],
  // aggregateRating intentionally omitted: Google's structured-data policy requires
  // ratings to be backed by verifiable, user-visible reviews. Reinstate only with
  // real Review items sourced from a review platform.
  // Service-area-business marker for Google + map crawlers
  hasMap: process.env.NEXT_PUBLIC_GBP_MAP_URL || undefined,
  priceRange: "₹₹–₹₹₹",
}

const WEBSITE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}#website`,
  url: SITE_URL,
  name: "Frameleads",
  description: SITE_DESCRIPTION,
  inLanguage: "en-IN",
  publisher: { "@id": `${SITE_URL}#organization` },
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${SITE_URL}/blogs?q={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      {/* Google Ads Tag (gtag.js) — lazyOnload defers until browser is idle,
          keeping main thread free for hydration + above-the-fold render.

          Two accounts are configured on purpose. AW-17423294527 is Frameleads'
          own account, which is suspended over an unpaid balance; AW-18461121963
          is Leadyst's, which is where paid search actually runs from. A
          conversion only ever reports to the account whose tag fired it, so the
          tag that matters is loaded first and every conversion is routed
          explicitly by send_to (see ADS_CONVERSIONS in lib/analytics.ts).
          Keeping the old id costs one config call and loses nothing if that
          account is ever brought back. */}
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=AW-18461121963"
        strategy="lazyOnload"
      />
      <Script id="google-ads-gtag" strategy="lazyOnload">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'AW-18461121963');
          gtag('config', 'AW-17423294527');
        `}
      </Script>
      {/* Microsoft Clarity — lazyOnload, deferred until idle */}
      <Script id="microsoft-clarity" strategy="lazyOnload">
        {`
          (function(c,l,a,r,i,t,y){
            c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
            t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
            y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window, document, "clarity", "script", "v9xdrxmvsp");
        `}
      </Script>
      <body className={`${inter.className}`}>
        {/* Stores gclid/wbraid/gbraid the moment an ad click lands, so an
            enquiry made after a few clicks around the site can still be
            valued back to the click that paid for it. useSearchParams needs
            a Suspense boundary or it opts the whole tree out of static
            rendering. */}
        <Suspense fallback={null}>
          <AttributionCapture />
        </Suspense>
        {/* No Suspense needed: unlike AttributionCapture this reads no search
            params, so it does not opt the tree out of static rendering. */}
        <ContactClickTracker />
        <SchemaInjector schema={[ORGANIZATION_SCHEMA, WEBSITE_SCHEMA]} />
        {/* The dedicated landing pages under /lp/ carry their own header and
            closing block and get none of this — see ./components/site-chrome. */}
        <SiteChrome>
          <Navbar />
        </SiteChrome>
        {children}
        <SiteChrome>
          <Footer />
          <StickyMobileCTA />
        </SiteChrome>
        {/* The brief flow, mounted once for the whole site. It renders
            nothing until something asks for it: a timer on a service page,
            or a click on a "Contact us" / "Get a free audit" CTA anywhere.
            Portals to <body>, so it sits outside the document outline. */}
        <BriefFlowHost />
        <GoogleAnalyticsComponent GA_MEASUREMENT_ID={GA_MEASUREMENT_ID} />
        <MetaPixel pixelId={process.env.NEXT_PUBLIC_META_PIXEL_ID} />
      </body>
    </html>
  )
}
