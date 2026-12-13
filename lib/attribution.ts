/**
 * Ad-click attribution, persisted.
 *
 * Google stamps a paid click with `gclid` (or `wbraid` / `gbraid` when the
 * click crosses an app or an iOS privacy boundary) on the LANDING url only.
 * It is gone the moment the visitor clicks an internal link. Reading it off
 * `window.location` at submit time — which is what this file replaces — meant
 * every enquiry from someone who browsed before enquiring reached us with no
 * click id at all, and a lead with no click id can never be valued back to the
 * click that paid for it.
 *
 * So the id is captured on landing and kept. Three rules:
 *
 *  - LAST CLICK WINS. A fresh click id overwrites a stored one, because that
 *    is the click Google will attribute the conversion to and the one we are
 *    paying for. A visit with no click id never clears a stored one.
 *  - utm_* alone does not overwrite a click id. An organic or email visit in
 *    between must not erase the paid click that preceded it.
 *  - `clickAt` is stamped when the id is first seen. Offline conversion
 *    uploads are rejected if the conversion looks older than the click, so the
 *    partner platform needs to know when the click happened, not just that it
 *    did. The API already accepts this field; nothing was ever sending it.
 */

const KEY = "fl_attrib_v1";

/**
 * 90 days — Google's longest click-through window. `FL - Lead Submit` counts
 * 30, so anything older is ignored upstream anyway; keeping the record longer
 * costs nothing and still tells us where a late enquiry came from.
 */
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;

export type Attribution = {
	gclid?: string;
	wbraid?: string;
	gbraid?: string;
	utm?: string;
	/** Epoch ms at which the click id was first seen. */
	clickAt?: number;
};

const UTM_KEYS = [
	"utm_source",
	"utm_medium",
	"utm_campaign",
	"utm_term",
	"utm_content",
] as const;

function fromUrl(): { attr: Attribution; hasClickId: boolean } | null {
	if (typeof window === "undefined") return null;
	try {
		const p = new URL(window.location.href).searchParams;
		const gclid = p.get("gclid") || undefined;
		const wbraid = p.get("wbraid") || undefined;
		const gbraid = p.get("gbraid") || undefined;
		const utm =
			UTM_KEYS.map((k) => (p.get(k) ? `${k}=${p.get(k)}` : ""))
				.filter(Boolean)
				.join("&") || undefined;

		const hasClickId = Boolean(gclid || wbraid || gbraid);
		if (!hasClickId && !utm) return null;
		return { attr: { gclid, wbraid, gbraid, utm, clickAt: Date.now() }, hasClickId };
	} catch {
		return null;
	}
}

function load(): Attribution | null {
	if (typeof window === "undefined") return null;
	try {
		const raw = window.localStorage.getItem(KEY);
		if (!raw) return null;
		const v = JSON.parse(raw) as Attribution;
		// A record with no timestamp predates this format; treat it as expired
		// rather than guessing an age we cannot defend.
		if (!v.clickAt || Date.now() - v.clickAt > MAX_AGE_MS) return null;
		return v;
	} catch {
		// Private browsing, a full quota or a corrupt value. Measurement must
		// never break the thing being measured.
		return null;
	}
}

function save(v: Attribution): void {
	try {
		window.localStorage.setItem(KEY, JSON.stringify(v));
	} catch {
		/* see load() */
	}
}

/**
 * Run once per page load, as early as the browser allows. Safe to call on a
 * page with no ad parameters — it stores nothing and clears nothing.
 */
export function captureAttribution(): void {
	const found = fromUrl();
	if (!found) return;
	const stored = load();

	if (found.hasClickId) {
		save(found.attr);
		return;
	}

	// utm-only arrival. Keep an existing paid click; otherwise record it so a
	// non-Google campaign is still attributable.
	if (!stored?.gclid && !stored?.wbraid && !stored?.gbraid) save(found.attr);
}

/**
 * What to attach to a lead. The current url still wins when it carries a click
 * id — that is the freshest truth — and storage fills in for every visitor who
 * clicked an ad and then browsed before enquiring.
 */
export function readAttribution(): Attribution {
	const found = fromUrl();
	if (found?.hasClickId) return found.attr;

	const stored = load();
	if (stored) {
		// Prefer a utm from the current url (it describes this visit) but keep
		// the stored click id and its timestamp.
		return { ...stored, utm: found?.attr.utm || stored.utm };
	}
	return found?.attr ?? {};
}
