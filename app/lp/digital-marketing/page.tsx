import type { Metadata } from "next";
import { DigitalMarketingLanding } from "./page-client";

/**
 * Server wrapper for the hire-us landing page.
 *
 * The UI is a client component — the whole page is one qualifying flow and
 * every CTA opens it — and a client component cannot export `metadata`, so
 * this file owns the head.
 *
 * ── Why this page is noindex, and why that is not optional ────────────────
 *
 *  1. It competes with /digital-marketing-services and the service hubs on
 *     exactly the same intent. Two pages of ours answering one query is the
 *     textbook way to split the signal and lose both.
 *
 *  2. frameleads.com is already carrying roughly 145,000 URLs, most of them
 *     near-duplicate programmatic pages, and is being de-indexed for it.
 *     Adding another page aimed at a term we already have pages for is the
 *     opposite of what the site needs.
 *
 * `noindex` rather than a robots.txt Disallow on purpose. AdsBot-Google has
 * to be able to fetch a landing page to review it for ad serving and for
 * Quality Score — a disallowed destination risks the ad being disapproved as
 * uncrawlable. So Google is let in and told not to index, which is the one
 * combination that satisfies both.
 *
 * It is also absent from both sitemaps: `lp` is in CONFIG.excludeDirs in
 * scripts/generate-sitemap.js, and lib/sitemap.ts lists its routes by hand.
 */

const TITLE = "Hire Frameleads — Digital Marketing Agency in Bangalore";
const DESCRIPTION =
	"Paid, organic, lifecycle and the measurement underneath it, run by one operator team against your unit economics. Tell us what you need in about a minute.";

export const metadata: Metadata = {
	title: TITLE,
	description: DESCRIPTION,
	/*
	 * No `alternates.canonical`. A canonical on a noindex page is a mixed
	 * signal, and pointing it at a hub would invite Google to treat the two
	 * as one page — which is the consolidation noindex already gives, without
	 * also asking it to index something.
	 */
	robots: {
		index: false,
		follow: false,
		nocache: true,
		googleBot: { index: false, follow: false },
	},
	openGraph: {
		title: TITLE,
		description: DESCRIPTION,
		url: "https://frameleads.com/lp/digital-marketing",
		siteName: "Frameleads",
		type: "website",
		locale: "en_IN",
	},
	twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function Page() {
	return <DigitalMarketingLanding />;
}
