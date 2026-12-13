/**
 * Client-side helper for submitting leads to the frameleads-api Worker.
 *
 * All forms across the site (free-audit, contact, sticky CTA, Tier-template CTAs)
 * funnel through this single submit() so we have one place to handle validation,
 * rate-limit messaging, and analytics events.
 */

import { ADS_CONVERSIONS, setAdsUserData, trackAdsConversion } from "./analytics";
import { readAttribution } from "./attribution";

/**
 * Permissive source string. The Worker validates against the same regex
 * (lowercase + digits + hyphens, ≤ 64 chars) so every CTA placed across the
 * site can carry its full attribution context (e.g. `money-seo-company-in-mumbai-mid`,
 * `guide-real-estate-marketing-bottom`, `hub-how-to-top`) without us having
 * to centrally enumerate every variant.
 *
 * Recommended source prefixes (open list):
 *   - free-audit, contact, sticky-cta, whatsapp                   — direct surfaces
 *   - tier3-{top,mid,bottom}                                      — Tier 3 cells
 *   - tier4-{top,mid,bottom}, tier5-{top,mid,bottom}              — Tier 4/5 cells
 *   - tier11-{top,mid,bottom}, tier12-{top,mid,bottom}            — industry cells
 *   - tier13-{top,mid,bottom}, tier14-{top,mid,bottom}, tier15-*  — newer cells
 *   - industry-pillar-{top,mid,bottom}                            — industry pillars
 *   - hub-{service-id}-{top,mid,bottom}                           — service hubs
 *   - hub-{kind}-{top,bottom}                                     — question hubs
 *   - location-{geo-id}-{mid,bottom}                              — location hubs
 *   - money-{slug}-{top,mid,bottom}                               — money pages
 *   - guide-{slug}-{top,mid,bottom}                               — long-form guides
 *   - resources-{slug}-{top,bottom}                               — resource hubs
 *   - vs-hub-{top,bottom}, glossary-hub-{top,bottom}              — vs / glossary hubs
 *   - tool-calculator, academy, other                             — misc surfaces
 *
 * Unknown sources still validate as long as the regex matches.
 */
export const SOURCE_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;
export type LeadSource = string;

export type LeadPayload = {
	name: string;
	email: string;
	phone?: string;
	company?: string;
	website?: string;
	service?: string;
	message?: string;
	source: LeadSource;
	pageUrl?: string;
	referrer?: string;
	/*
	 * Ad-click attribution. These used to be absent from this payload
	 * entirely, so a lead from a short form — the sitelink pages, the free
	 * audit box, the embedded form — fired a Google Ads conversion while
	 * carrying nothing that could tie it back to the click. Google was told
	 * the click converted; we could never tell it what the lead turned out to
	 * be worth.
	 */
	gclid?: string;
	wbraid?: string;
	gbraid?: string;
	utm?: string;
	clickAt?: number;
	/** Honeypot — leave undefined / empty in real forms */
	hp?: string;
};

export type LeadSubmitResult =
	| { ok: true; leadId: string; receivedAt: string }
	| { ok: false; error: string; status: number };

/**
 * Where a lead is posted.
 *
 * `NEXT_PUBLIC_LEAD_API_URL` wins if it is set, then localhost for local
 * development, then the Worker's own hostname.
 *
 * ── Why the fallback is a workers.dev address ─────────────────────────────
 *
 * It used to be https://api.frameleads.com, which has no DNS record and
 * never has had one. Every enquiry posted to it failed in the browser with
 * "Looks like you're offline" and was discarded, while Google Ads still
 * recorded a form_submit conversion — so the loss was invisible from both
 * ends. The fallback now names the host the Worker is actually served from,
 * verified to respond.
 *
 * It is a literal and not an environment variable on purpose. NEXT_PUBLIC_*
 * is inlined at build time, .env files here are gitignored, and a wrangler
 * [vars] entry never reaches the browser bundle — so any of those routes
 * would quietly fall back to this line on a fresh clone anyway. Better that
 * this line be correct. Set NEXT_PUBLIC_LEAD_API_URL at build time to
 * override it, which is what a future api.frameleads.com custom domain
 * should do.
 */
function endpointUrl(): string {
	const env =
		typeof process !== "undefined" && process.env
			? (process.env.NEXT_PUBLIC_LEAD_API_URL as string | undefined)
			: undefined;
	if (env && env.trim()) return env.trim();
	if (
		typeof window !== "undefined" &&
		(window.location.hostname === "localhost" ||
			window.location.hostname.startsWith("127.") ||
			window.location.hostname.startsWith("192.168."))
	) {
		return "http://localhost:8787/api/lead-submit";
	}
	return "https://frameleads-api.workajsal.workers.dev/api/lead-submit";
}

const FRIENDLY = {
	400: "Please check the highlighted fields and try again.",
	429: "You're sending requests too quickly. Try again in a minute — or WhatsApp us on +91 9901450425.",
	500: "Something went wrong on our side. Please try again, or WhatsApp us on +91 9901450425.",
	OFFLINE: "Looks like you're offline. Reconnect and try again, or WhatsApp us on +91 9901450425.",
} as const;

export async function submitLead(payload: LeadPayload): Promise<LeadSubmitResult> {
	const enriched: LeadPayload = {
		...urlAttribution(),
		...payload,
		pageUrl:
			payload.pageUrl ||
			(typeof window !== "undefined" ? window.location.href : undefined),
		referrer:
			payload.referrer ||
			(typeof document !== "undefined" ? document.referrer : undefined) ||
			undefined,
	};

	let res: Response;
	try {
		res = await fetch(endpointUrl(), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(enriched),
			credentials: "omit",
		});
	} catch {
		return { ok: false, error: FRIENDLY.OFFLINE, status: 0 };
	}

	let data: { success?: boolean; result?: { leadId?: string; receivedAt?: string }; error?: string } = {};
	try {
		data = await res.json();
	} catch {
		// non-JSON response
	}

	if (res.ok && data.success && data.result?.leadId) {
		// Fire conversion events on every supported tracker. Best-effort —
		// failures here must never block the success return.
		try {
			const w = window as unknown as {
				gtag?: (...args: unknown[]) => void;
				fbq?: (...args: unknown[]) => void;
			};
			// GA4: standard generate_lead event for Google Ads conversion mapping +
			// custom lead_submitted with full source attribution.
			if (typeof w.gtag === "function") {
				w.gtag("event", "generate_lead", {
					currency: "INR",
					value: 0,
					lead_source: payload.source,
					page_url: enriched.pageUrl,
					method: payload.source,
				});
				w.gtag("event", "lead_submitted", {
					source: payload.source,
					page_url: enriched.pageUrl,
				});
			}
			// The Google Ads conversion itself. `generate_lead` above is a GA4
			// event and reports nothing to Ads on its own — without this line
			// the conversion action never leaves "Awaiting conversions" and any
			// conversion-based bid strategy has no data to bid with.
			// Enhanced conversions: hashed in the browser by gtag, never sent in
			// the clear. Set immediately before the event so it applies to it.
			setAdsUserData({ email: enriched.email, phone: enriched.phone });
			trackAdsConversion(ADS_CONVERSIONS.leadSubmit, {
				transaction_id: data.result.leadId,
			});
			// Meta Pixel: standard Lead event for Meta Ads optimisation. Uses USD
			// for cross-property comparison; Meta accepts any value, this is just
			// a placeholder until per-source LTV mapping is wired.
			if (typeof w.fbq === "function") {
				w.fbq("track", "Lead", {
					content_name: payload.source,
					content_category: payload.service || "audit",
				});
			}
		} catch {
			// best-effort, never block submission
		}
		return {
			ok: true,
			leadId: data.result.leadId,
			receivedAt: data.result.receivedAt || new Date().toISOString(),
		};
	}

	const friendly =
		FRIENDLY[res.status as 400 | 429 | 500] ||
		data.error ||
		"We couldn't submit your request. Please try again.";
	return { ok: false, error: friendly, status: res.status };
}

/* ────────────────────────── question-flow briefs ──────────────────────────
 *
 * The multi-step modal posts here instead of through submitLead(). It is a
 * different endpoint because it carries a different thing: structured
 * answers and a qualified brief rather than a name and a message, and it is
 * the only submission that is forwarded onward to be distributed.
 *
 * Everything else is deliberately shared with submitLead() above — the
 * friendly error strings, the GA4 and Meta conversion events, the offline
 * case — so the two surfaces report into analytics identically and a lead is
 * a lead whichever one produced it.
 */

export type FlowLeadPayload = {
	name: string;
	email: string;
	phone: string;
	city: string;
	company?: string;
	website?: string;
	/** The Frameleads service id. The Worker decides where it is filed. */
	service: string;
	/** Keyed by the partner's question ids. */
	answers: Record<string, string>;
	/** Frameleads' own answers, which travel as prose in the note. */
	extras?: Record<string, string>;
	message?: string;
	source: LeadSource;
	pageUrl?: string;
	referrer?: string;
	gclid?: string;
	wbraid?: string;
	gbraid?: string;
	utm?: string;
	/** Epoch ms of the ad click, so an offline value upload can be dated. */
	clickAt?: number;
	/** Honeypot — leave empty in real forms. */
	hp?: string;
};

export type FlowLeadResult =
	| {
			ok: true;
			leadId: string;
			receivedAt: string;
			/** Whether the brief also reached the partner platform. */
			distributed: boolean;
	  }
	/**
	 * The brief was stored, but a detail needs correcting before it can be
	 * distributed — almost always the mobile number. `message` is written for
	 * the visitor to read, so show it as given and keep the form open.
	 */
	| { ok: false; kind: "fix"; message: string }
	| { ok: false; kind: "error"; error: string; status: number };

function flowEndpointUrl(): string {
	const base = endpointUrl();
	// endpointUrl() points at /api/lead-submit; the flow has its own route on
	// the same Worker. Swapping the last segment keeps one place to configure.
	return base.replace(/\/api\/lead-submit\/?$/, "/api/flow-lead");
}

/**
 * Google's click ids. Read from the landing url when it still carries one, and
 * otherwise from storage — see lib/attribution.ts. Reading the url alone lost
 * the click id for every visitor who browsed before enquiring.
 */
function urlAttribution(): Pick<
	FlowLeadPayload,
	"gclid" | "wbraid" | "gbraid" | "utm" | "clickAt"
> {
	if (typeof window === "undefined") return {};
	const a = readAttribution();
	return {
		gclid: a.gclid,
		wbraid: a.wbraid,
		gbraid: a.gbraid,
		utm: a.utm,
		clickAt: a.clickAt,
	};
}

export async function submitFlowLead(payload: FlowLeadPayload): Promise<FlowLeadResult> {
	const enriched: FlowLeadPayload = {
		...urlAttribution(),
		...payload,
		pageUrl:
			payload.pageUrl ||
			(typeof window !== "undefined" ? window.location.href : undefined),
		referrer:
			payload.referrer ||
			(typeof document !== "undefined" ? document.referrer : undefined) ||
			undefined,
	};

	let res: Response;
	try {
		res = await fetch(flowEndpointUrl(), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(enriched),
			credentials: "omit",
		});
	} catch {
		return { ok: false, kind: "error", error: FRIENDLY.OFFLINE, status: 0 };
	}

	let data: {
		success?: boolean;
		result?: {
			leadId?: string;
			receivedAt?: string;
			distributed?: boolean;
			message?: string;
		};
		error?: string;
	} = {};
	try {
		data = await res.json();
	} catch {
		// non-JSON response
	}

	if (res.ok && data.success && data.result?.leadId) {
		// A brief the partner declined is stored but not distributed, and the
		// visitor is asked to correct a detail. That is not a conversion yet,
		// so no conversion event fires for it.
		if (data.result.message) {
			return { ok: false, kind: "fix", message: data.result.message };
		}

		try {
			const w = window as unknown as {
				gtag?: (...args: unknown[]) => void;
				fbq?: (...args: unknown[]) => void;
			};
			if (typeof w.gtag === "function") {
				w.gtag("event", "generate_lead", {
					currency: "INR",
					value: 0,
					lead_source: payload.source,
					page_url: enriched.pageUrl,
					method: payload.source,
				});
				w.gtag("event", "lead_submitted", {
					source: payload.source,
					page_url: enriched.pageUrl,
					service: payload.service,
					flow: "question-flow",
				});
			}
			// The Google Ads conversion. This is the one that matters for the
			// paid landing pages: a brief that reached the partner platform is
			// the event the campaign is bidding toward. transaction_id is the
			// lead id so a later offline upload for the same lead de-duplicates
			// against it rather than double-counting.
			// Enhanced conversions: hashed in the browser by gtag, never sent in
			// the clear. Set immediately before the event so it applies to it.
			setAdsUserData({ email: enriched.email, phone: enriched.phone });
			trackAdsConversion(ADS_CONVERSIONS.leadSubmit, {
				transaction_id: data.result.leadId,
			});
			if (typeof w.fbq === "function") {
				w.fbq("track", "Lead", {
					content_name: payload.source,
					content_category: payload.service,
				});
			}
		} catch {
			// best-effort, never block submission
		}

		return {
			ok: true,
			leadId: data.result.leadId,
			receivedAt: data.result.receivedAt || new Date().toISOString(),
			distributed: !!data.result.distributed,
		};
	}

	const friendly =
		FRIENDLY[res.status as 400 | 429 | 500] ||
		data.error ||
		"We couldn't submit your brief. Please try again.";
	return { ok: false, kind: "error", error: friendly, status: res.status };
}
