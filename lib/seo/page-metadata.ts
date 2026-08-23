/**
 * Shared metadata builders for the hand-built (non-catchall) routes.
 *
 * Why this file exists
 * ────────────────────
 * `app/layout.tsx` used to declare `alternates.canonical: SITE_URL`. In the App
 * Router that value is INHERITED by every page that does not override it — and
 * 78 of 138 `page.tsx` files exported no metadata at all. The result: 78 pages
 * emitted `<link rel="canonical" href="https://frameleads.com">`, telling Google
 * to index the homepage instead of them. They also all shared the root <title>.
 *
 * GSC (16 months to 2026-08-23) shows the damage plainly:
 *   /seo-company-in-bangalore      29,625 impressions · position 67.7 ·  4 clicks
 *   /b2b-marketing-company-in-...  10,855 impressions · position 56.8 ·  3 clicks
 *
 * Rather than hand-writing 78 metadata blocks that would drift from the data
 * layer, each builder below derives title/description from the SAME source the
 * corresponding template renders from, so copy and metadata cannot diverge.
 *
 * Canonicals are RELATIVE — Next resolves them against `metadataBase`, which is
 * the apex host. That keeps the www/apex split from ever reappearing in a tag.
 */

import type { Metadata } from "next";
import { services, industries, type Industry, type Service } from "@/lib/data";
import { getLocationDepth } from "@/lib/data/location-depth";
import { getMoneyPage } from "@/lib/data/money-pages";
import { getAdPlatform } from "@/lib/data/ad-platforms";

const BRAND = "Frameleads";

/** Trim to a length search engines will actually render, without cutting mid-word. */
function clamp(text: string, max: number): string {
	const clean = text.replace(/\s+/g, " ").trim();
	if (clean.length <= max) return clean;
	const cut = clean.slice(0, max);
	const lastSpace = cut.lastIndexOf(" ");
	return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,.;:—-]$/, "") + "…";
}

/**
 * Single place where every hand-built page's metadata is assembled, so the
 * canonical, OG and Twitter blocks stay consistent across all 78 routes.
 */
function build(opts: {
	title: string;
	description: string;
	path: string;
	type?: "website" | "article";
}): Metadata {
	const title = clamp(opts.title, 60);
	const description = clamp(opts.description, 155);
	// Leading slash required; Next resolves against metadataBase (apex host).
	const path = opts.path.startsWith("/") ? opts.path : `/${opts.path}`;
	return {
		title,
		description,
		alternates: { canonical: path },
		openGraph: {
			title,
			description,
			url: path,
			siteName: BRAND,
			type: opts.type ?? "website",
		},
		twitter: { card: "summary_large_image", title, description },
	};
}

/** Escape hatch for one-off routes that have no data-layer entry. */
export function staticPageMetadata(opts: {
	title: string;
	description: string;
	path: string;
}): Metadata {
	return build(opts);
}

// ── Service hubs — app/{service}/page.tsx → <ServiceHubPage serviceId=… /> ────

export function serviceHubMetadata(serviceId: string, urlPath?: string): Metadata {
	const s: Service | undefined = services.find((x) => x.id === serviceId);
	const path = urlPath ?? `/${serviceId}`;
	if (!s) {
		return build({
			title: `${serviceId} | ${BRAND}`,
			description: `${serviceId} services from ${BRAND}.`,
			path,
		});
	}
	// `label` is sometimes an abbreviation ("CRO") where `displayName` spells the
	// term out ("Conversion Rate Optimization") — prefer whichever is more
	// descriptive, since the title tag is what searchers actually read.
	const base = s.displayName && s.displayName.length > s.label.length ? s.displayName : s.label;
	// Several bases already end in a service noun ("SEO Services", "PPC
	// Management") — appending "Services" would read "SEO Services Services".
	const needsSuffix = !/(Services|Management|Marketing|Design|Development|Automations|Ads|Optimization|Optimisation)$/.test(
		base,
	);
	return build({
		title: `${base}${needsSuffix ? " Services" : ""} | ${BRAND}`,
		description: `${s.shortDescription} Primary KPI: ${s.primaryKpi}. Typical time to results: ${s.timeToResults}.`,
		path,
	});
}

// ── Location hubs — app/digital-marketing-in-{slug}/page.tsx ──────────────────

export function locationHubMetadata(slug: string): Metadata {
	const loc = getLocationDepth(slug);
	const path = `/digital-marketing-in-${slug}`;
	if (!loc) {
		return build({
			title: `Digital Marketing in ${slug} | ${BRAND}`,
			description: `Digital marketing services for the ${slug} market.`,
			path,
		});
	}
	return build({
		title: `Digital Marketing in ${loc.name} | ${BRAND}`,
		description: loc.summary,
		path,
	});
}

// ── Industry pillars — app/{industry-route}/page.tsx ─────────────────────────

export function industryPillarMetadata(industryId: string, path: string): Metadata {
	const ind: Industry | undefined = industries.find((x) => x.id === industryId);
	if (!ind) {
		return build({
			title: `${industryId} Marketing | ${BRAND}`,
			description: `Marketing strategy for ${industryId}.`,
			path,
		});
	}
	return build({
		title: `${ind.label} Marketing | ${BRAND}`,
		description: `${ind.tagline} Channel mix, CAC benchmarks and the operator playbook for ${ind.name}.`,
		path,
		type: "article",
	});
}

// ── Money pages — app/{service}-company-in-{city}/page.tsx ────────────────────

export function moneyPageMetadata(slug: string): Metadata {
	const mp = getMoneyPage(slug);
	const path = `/${slug}`;
	if (!mp) {
		return build({
			title: `${slug} | ${BRAND}`,
			description: `${slug.replace(/-/g, " ")} — ${BRAND}.`,
			path,
		});
	}
	return build({ title: `${mp.label} | ${BRAND}`, description: mp.heroDek, path });
}

// ── Ad-platform hubs — app/{platform}-ads/page.tsx ────────────────────────────

export function adPlatformMetadata(platformSlug: string): Metadata {
	const p = getAdPlatform(platformSlug);
	const path = `/${platformSlug}`;
	if (!p) {
		return build({
			title: `${platformSlug} | ${BRAND}`,
			description: `${platformSlug.replace(/-/g, " ")} — ${BRAND}.`,
			path,
		});
	}
	return build({
		title: `${p.label} Agency | ${BRAND}`,
		description: `${p.summary} Typical CPC: ${p.cpcBand}. Primary KPI: ${p.primaryKpi}.`,
		path,
	});
}
