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

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { FlowModal } from "./BriefFlow";
import {
	BRIEF_EVENT,
	CTA_OFF_KEY,
	DONE_KEY,
	type BriefRequest,
	flagRead,
	flagWrite,
	getPageBrief,
} from "./brief-bus";
import { FLOW_SERVICES, flowForService } from "@/lib/data/question-flows";

/** The destinations that mean "I want to talk to you". */
const CTA_PATHS = new Set(["/contact", "/free-marketing-audit"]);

/**
 * Does this control read as a button rather than a line of text?
 *
 * Only buttons open the flow. A text link that says "Contact" — in the
 * navigation, in a paragraph, in a footer column — goes to the contact page,
 * because that is what a link is for and somebody reading their way to an
 * address should get the address.
 *
 * It is settled by what the thing actually looks like on screen rather than
 * by its class names, because the markup varies: some CTAs are a <Link>
 * wrapping a <Button>, others a <Link> wrapping a painted <span>, and the
 * class lists share nothing useful. Computed style is the one thing all of
 * them agree on, and it stays true if somebody restyles them later.
 */
function painted(el: Element): boolean {
	const cs = window.getComputedStyle(el);
	const bg = cs.backgroundColor;
	const solid = !!bg && bg !== "transparent" && !/rgba\([^)]*,\s*0\s*\)/.test(bg);
	const gradient = !!cs.backgroundImage && cs.backgroundImage !== "none";
	if (!solid && !gradient) return false;
	/* A pill, not a coloured band: rounded, and with room around the label.
	   This is what keeps a painted section wrapper or a small icon dot from
	   counting as a button. */
	const radius = Number.parseFloat(cs.borderTopLeftRadius) || 0;
	const padX = Number.parseFloat(cs.paddingLeft) || 0;
	return radius >= 8 && padX >= 8;
}

export function looksLikeButton(el: Element): boolean {
	if (el.tagName === "BUTTON" || el.getAttribute("role") === "button") return true;
	if (el.querySelector("button")) return true;
	if (painted(el)) return true;
	for (const kid of el.querySelectorAll("*")) {
		if (painted(kid)) return true;
	}
	return false;
}

/** Asked when the page itself says nothing about which service it is for. */
const GENERAL_SERVICE = "digital-marketing";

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
 * Longest service id that appears in the path.
 *
 * Longest rather than first because the ids overlap: /google-ads-ppc-
 * management would otherwise be read as "google-ads" when "ppc-management"
 * is the better match, and a page about one service should ask about that
 * service. A page that names none of them gets the general set.
 */
function serviceFromPath(pathname: string): string {
	let best = "";
	for (const id of FLOW_SERVICES) {
		if (pathname.includes(id) && id.length > best.length) best = id;
	}
	return best || GENERAL_SERVICE;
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

	const flow = useMemo(() => (req ? flowForService(req.service) : null), [req]);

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

	/* The CTAs. */
	useEffect(() => {
		const onClick = (e: MouseEvent) => {
			/* Not our page. See OWN_FLOW_PREFIX. Checked inside the handler
			   rather than by skipping registration, because the listener is
			   bound once on mount and a client-side navigation into or out of
			   /lp/ would not re-run that. */
			if (window.location.pathname.startsWith(OWN_FLOW_PREFIX)) return;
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
			/* Nothing to ask about: better a working link than an empty box. */
			if (!flowForService(service)) return;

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

	if (!ready || !req || !flow) return null;

	return <FlowModal flow={flow} source={req.source} onClose={close} />;
}

export default BriefFlowHost;
