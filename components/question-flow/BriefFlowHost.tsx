"use client";

/**
 * The single mount point for the brief flow, and the thing that turns a
 * "Contact us" CTA into it.
 *
 * ── Why one host in the layout ────────────────────────────────────────────
 *
 * Before this, the flow lived inside eight page templates, which meant it
 * did not exist at all on the homepage, /contact, or anything the templates
 * do not render. Mounting it once in the root layout makes it reachable from
 * every page, and makes "one dialog at a time" true by construction rather
 * than by a module flag several components cooperate on.
 *
 * ── Why clicks are intercepted rather than each CTA rewired ───────────────
 *
 * There are 65-odd conversion CTAs across the templates and the programmatic
 * pages, all of them ordinary links to /contact or /free-marketing-audit.
 * Editing every one would miss the ones generated at render time and would
 * need repeating every time somebody adds a button. One delegated listener
 * covers all of them, including pages not written yet.
 *
 * Interception is deliberately narrow: a plain left click, on this site, on
 * a link whose destination is one of the two conversion pages. A
 * middle-click, a cmd-click, a new-tab link, a download and anything marked
 * data-no-brief all behave exactly as they did. And see CTA_OFF_KEY — a
 * visitor who shuts the dialog gets the real page on their next click,
 * because a CTA that cannot be followed is a broken link.
 */

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AdsModal } from "./AdsBriefFlow";
import {
	BRIEF_EVENT,
	CTA_OFF_KEY,
	DONE_KEY,
	SEEN_KEY,
	type BriefRequest,
	autoOpenIsClaimed,
	claimAutoOpen,
	flagRead,
	flagWrite,
	getPageBrief,
} from "./brief-bus";
import { FLOW_SERVICES } from "@/lib/data/question-flows";
import { serviceChoice } from "@/lib/data/ads-flow";
import { looksLikeButton } from "./cta-dom";

/** The destinations that mean "I want to talk to you". */
const CTA_PATHS = new Set(["/contact", "/free-marketing-audit"]);

/**
 * How long a page is read before the flow offers itself.
 *
 * Only pages with no flow of their own use it. A service page runs its own
 * timer (BriefFlow) and claims the auto-open; this is for everything else.
 */
const AUTO_OPEN_MS = 5000;

/**
 * Routes this host leaves alone entirely.
 *
 * The paid landing pages under /lp/ run their own flow
 * (components/question-flow/AdsBriefFlow.tsx), which branches on a service
 * the visitor chooses rather than one the page knows. Both are mounted on
 * those pages — this one from the root layout, that one from the page — and
 * two dialogs answering the same question, one of them asking a set the
 * visitor did not pick, would be a bad bug on the only pages where every
 * visit was paid for.
 *
 * The landing page also wraps itself in data-no-brief, which covers the
 * links inside it. This covers the ones that are not: the navbar's own
 * "Get Free Audit" button is rendered by the layout, sits outside that
 * wrapper, and would otherwise open this dialog on top of that one.
 */
const OWN_FLOW_PREFIX = "/lp/";

/**
 * True for a route this host must stay out of entirely.
 *
 * `/lp/` for the reason above. `/brand` is the internal brand book: it
 * renders this flow's own CTA styling as inert specimens, and a lead-capture
 * dialog opening over a reference page five seconds after it loads is not a
 * lead, it is an obstacle.
 *
 * ── Why /brand is matched exactly and not as a prefix ─────────────────────
 *
 * `app/branding/` exists and is a public branding-services page that should
 * keep this flow. A `startsWith("/brand")` test would also silence the brief
 * on it, which is a lead-capture regression on a real page with no error to
 * announce it. So /brand is matched as itself, plus anything beneath it.
 *
 * Keep in step with app/components/site-chrome.tsx.
 */
function ownsItsFlow(pathname: string): boolean {
	if (pathname.startsWith(OWN_FLOW_PREFIX)) return true;
	return pathname === "/brand" || pathname.startsWith("/brand/");
}

/**
 * Longest service id that appears in the path, or nothing.
 *
 * Longest rather than first because the ids overlap: /google-ads-ppc-
 * management would otherwise be read as "google-ads" when "ppc-management"
 * is the better match, and a page about one service should ask about that
 * service.
 *
 * Nothing, rather than a general fallback, when the path names none of them.
 * The dialog treats a service it is handed as already answered and opens on
 * the second question, so falling back to "digital-marketing" would decide
 * on a homepage visitor’s behalf that they want the whole stack. Better to
 * ask. It is checked against the dialog’s own first-choice list too, since a
 * preset it cannot act on would be dropped on arrival anyway.
 */
function serviceFromPath(pathname: string): string {
	let best = "";
	for (const id of FLOW_SERVICES) {
		if (pathname.includes(id) && id.length > best.length) best = id;
	}
	return best && serviceChoice(best) ? best : "";
}

export function BriefFlowHost() {
	const pathname = usePathname();
	const [req, setReq] = useState<BriefRequest | null>(null);
	/* Nothing renders until mounted: the dialog portals into document.body,
	   and a server-rendered overlay would be in the HTML a crawler reads. */
	const [ready, setReady] = useState(false);

	useEffect(() => {
		setReady(true);
		/* A marker saying the CTA listener below is live. Until React has
		   hydrated, a CTA is still an ordinary link and goes to the page it
		   names — which is the right thing to degrade to, but it means
		   "nothing happened" has two different causes, and this tells them
		   apart from the console or a test. */
		document.documentElement.dataset.briefReady = "1";
	}, []);

	/* A dialog opened from a CTA is a replacement for a page the visitor
	   asked for, so dismissing it has to hand that page back. */
	const close = useCallback(() => {
		setReq((current) => {
			if (current?.source.startsWith("cta-")) flagWrite(CTA_OFF_KEY);
			return null;
		});
	}, []);

	/* Anything on the page can ask for the flow. */
	useEffect(() => {
		const onRequest = (e: Event) => {
			const detail = (e as CustomEvent<BriefRequest>).detail;
			if (!detail?.service || !detail?.source) return;
			setReq((current) => current ?? detail);
		};
		window.addEventListener(BRIEF_EVENT, onRequest as EventListener);
		return () => window.removeEventListener(BRIEF_EVENT, onRequest as EventListener);
	}, []);

	/* A route change closes whatever was open: the dialog belongs to the page
	   it was opened on, and its questions may not even apply to the new one. */
	useEffect(() => {
		setReq(null);
	}, [pathname]);

	/*
	 * The auto-open, for every page that has none of its own.
	 *
	 * Until now the flow opened by itself only where a template mounted a
	 * BriefFlow: the service hubs, the money pages, the tier cells. The
	 * homepage, /about, the blog, the academy, the calculators and the
	 * country pages never asked anybody anything unless they clicked a CTA.
	 * This asks them, with the same questions, once per session.
	 *
	 * The claim is read when the timer fires rather than when it is armed.
	 * BriefFlow claims from an effect a render later than this one, so
	 * claiming here first would win a race it ought to lose and replace a
	 * page’s own service-specific timer with this one.
	 */
	useEffect(() => {
		if (!ready) return;
		if (ownsItsFlow(pathname)) return;
		if (flagRead(SEEN_KEY) || flagRead(DONE_KEY)) return;

		const open = () => {
			/* Somebody else owns the auto-open on this page. */
			if (autoOpenIsClaimed()) return;
			claimAutoOpen();
			flagWrite(SEEN_KEY);
			setReq(
				(current) =>
					current ?? {
						service: serviceFromPath(window.location.pathname),
						source: "site-brief-auto",
					},
			);
		};

		/* A link can land somebody straight in it: ?brief=1 or #brief. Read
		   off window.location so the page itself stays statically cacheable. */
		try {
			const url = new URL(window.location.href);
			if (url.searchParams.get("brief") === "1" || window.location.hash === "#brief") {
				open();
				return;
			}
		} catch {
			/* Unparseable URL. Fall through to the timer. */
		}

		let timer = 0;
		const arm = () => {
			window.clearTimeout(timer);
			timer = window.setTimeout(() => {
				/*
				 * Two late checks, because the delay is long enough for the
				 * situation to have changed since it was armed. A dialog must
				 * not appear over a tab nobody is looking at, and it must not
				 * take the keyboard from somebody already typing in a form.
				 */
				if (document.visibilityState !== "visible") return;
				const active = document.activeElement;
				if (
					active instanceof HTMLInputElement ||
					active instanceof HTMLTextAreaElement ||
					active instanceof HTMLSelectElement
				) {
					return;
				}
				open();
			}, AUTO_OPEN_MS);
		};

		/* Count from the moment the tab is actually being read, so a page
		   opened in a background tab does not spend its delay unseen. */
		if (document.visibilityState === "visible") arm();
		const onVisible = () => {
			if (document.visibilityState === "visible") arm();
			else window.clearTimeout(timer);
		};
		document.addEventListener("visibilitychange", onVisible);
		return () => {
			window.clearTimeout(timer);
			document.removeEventListener("visibilitychange", onVisible);
		};
	}, [ready, pathname]);

	/* The CTAs. */
	useEffect(() => {
		const onClick = (e: MouseEvent) => {
			/* Not our page. See ownsItsFlow. Checked inside the handler
			   rather than by skipping registration, because the listener is
			   bound once on mount and a client-side navigation into or out of
			   one of those routes would not re-run that. */
			if (ownsItsFlow(window.location.pathname)) return;
			/* Leave anything that is not a plain left click alone, so
			   cmd-click, middle-click and the context menu still open the real
			   page in the way the visitor expects. */
			if (e.defaultPrevented || e.button !== 0) return;
			if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

			const target = e.target as Element | null;
			const el = target?.closest?.("a[href], [data-brief-flow]");
			if (!el || el.closest("[data-no-brief]")) return;

			let service: string;
			let source: string;

			if (el.hasAttribute("data-brief-flow")) {
				/* An explicit opt-in, for a control that is not a link. */
				service = el.getAttribute("data-brief-service") || pageService();
				source = el.getAttribute("data-brief-source") || "cta-flow";
			} else {
				const a = el as HTMLAnchorElement;
				if (a.hasAttribute("download")) return;
				if (a.target && a.target !== "_self") return;

				let url: URL;
				try {
					url = new URL(a.href, window.location.href);
				} catch {
					return;
				}
				if (url.origin !== window.location.origin) return;

				const path = url.pathname.replace(/\/+$/, "") || "/";
				if (!CTA_PATHS.has(path)) return;
				/* A text link stays a text link. See looksLikeButton. */
				if (!looksLikeButton(a)) return;

				service = pageService();
				source = path === "/contact" ? "cta-contact-flow" : "cta-audit-flow";
			}

			/* Already sent a brief, or already shut one of these — let the
			   link do what it says. */
			if (flagRead(DONE_KEY) || flagRead(CTA_OFF_KEY)) return;

			/*
			 * Stopping propagation as well as the default, because next/link
			 * navigates from its own click handler and does not check whether
			 * the default was already prevented. Capture phase, so this runs
			 * before React's listener on the root container.
			 */
			e.preventDefault();
			e.stopPropagation();
			setReq((current) => current ?? { service, source });
		};

		const pageService = () => getPageBrief()?.service ?? serviceFromPath(window.location.pathname);

		document.addEventListener("click", onClick, true);
		return () => document.removeEventListener("click", onClick, true);
	}, []);

	if (!ready || !req) return null;

	/* A service the page named is treated as answered, so the dialog opens on
	   the second question. Nothing named means the picker, which is the right
	   first question for a homepage or a blog post. */
	return <AdsModal source={req.source} preset={req.service || undefined} onClose={close} />;
}

export default BriefFlowHost;
