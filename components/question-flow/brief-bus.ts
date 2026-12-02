/**
 * The one channel the brief flow opens on.
 *
 * ── Why a bus and not a prop ──────────────────────────────────────────────
 *
 * The dialog is mounted once, in the root layout, so it is available on every
 * page including the ones no template owns — the homepage, /contact, a blog
 * post. The things that ask for it are scattered: a timer on a service page,
 * a "Contact us" link in the footer, a button in a template three levels
 * down. Threading a callback from the layout to all of them would mean a
 * context provider wrapping the whole tree and a prop on everything that can
 * open it. An event costs nothing and reaches all of them.
 *
 * Exactly one listener acts on it — BriefFlowHost. Anything else is a bug.
 */

export const BRIEF_EVENT = "frameleads:brief";

export type BriefRequest = {
	/** Frameleads service id; decides which questions are asked. */
	service: string;
	/** Attribution, matching lib/lead-api.ts SOURCE_PATTERN. */
	source: string;
};

/** Ask the host to open the flow. Safe to call before it has mounted. */
export function requestBrief(detail: BriefRequest) {
	try {
		window.dispatchEvent(new CustomEvent<BriefRequest>(BRIEF_EVENT, { detail }));
	} catch {
		/* No window, or CustomEvent unavailable. Nothing sensible to do. */
	}
}

/*
 * Remembered for the session, not for ever.
 *
 * Somebody who closed the flow on one page should not meet it again on the
 * next three, and somebody who finished it should never meet it again at
 * all. Both are per-tab: a localStorage flag would still be suppressing the
 * flow for a visitor who comes back next month, which is a different visit.
 *
 * sessionStorage throws in some privacy modes, so every read and write is
 * wrapped and a failure is treated as "not seen" — the flow opening once too
 * often is a far smaller fault than it never opening at all.
 */

/** Met it this session. Suppresses the timer, never a deliberate click. */
export const SEEN_KEY = "fl.brief.seen";

/** Finished it. Suppresses everything, including the CTAs. */
export const DONE_KEY = "fl.brief.done";

/**
 * Closed a flow they had opened from a CTA.
 *
 * This is the escape hatch, and it matters. "Contact us" normally goes to a
 * page with an address and a phone number on it. Somebody who wanted that
 * page, got a dialog instead and shut it will click the same link again —
 * and if it gives them the same dialog a second time they are stuck in a
 * loop with no way to the page. So the first click offers the flow and any
 * click after a dismissal goes where the link says.
 */
export const CTA_OFF_KEY = "fl.brief.cta-off";

export const flagRead = (key: string): boolean => {
	try {
		return window.sessionStorage.getItem(key) === "1";
	} catch {
		return false;
	}
};

export const flagWrite = (key: string) => {
	try {
		window.sessionStorage.setItem(key, "1");
	} catch {
		// Nothing to do. See the comment above.
	}
};

/*
 * What the current page is about.
 *
 * A template that knows its service registers it here on mount, so a CTA
 * clicked anywhere on that page asks the questions for that service rather
 * than the general set. Module state rather than context for the same reason
 * as the event: the reader is a sibling in the layout, not an ancestor.
 */
let pageBrief: BriefRequest | null = null;

export function setPageBrief(detail: BriefRequest | null) {
	pageBrief = detail;
}

export function getPageBrief(): BriefRequest | null {
	return pageBrief;
}

/*
 * A page can carry several launchers — hero, mid-page, the closing band —
 * and they must not all open a dialog at once. The first to claim the
 * auto-open wins and the rest stay buttons.
 */
let autoOpenClaimed = false;

export const claimAutoOpen = (): boolean => {
	if (autoOpenClaimed) return false;
	autoOpenClaimed = true;
	return true;
};

export const autoOpenIsClaimed = (): boolean => autoOpenClaimed;
