"use client";

import { useEffect } from "react";
import { trackContactClick } from "@/lib/analytics";

/**
 * Reports a tap on any phone, WhatsApp or email link, wherever it appears.
 * Renders nothing.
 *
 * Delegated from the document rather than given an onClick per link. The
 * contact links are spread across the footer, the paid landing pages, the
 * academy pages and the checkout drawer, and the footer is a server component:
 * handing each one a handler would mean shipping those trees to the client for
 * the sake of a tracking call. One listener catches them all, including links
 * added later — which is the failure this fixes, since every contact link
 * except the sticky mobile CTA was previously untracked.
 *
 * trackContactClick fires its Ads conversion at most once per channel per page
 * view, so the sticky CTA's own onClick and this listener cannot double count.
 */
export function ContactClickTracker() {
	useEffect(() => {
		const onClick = (event: MouseEvent) => {
			const target = event.target instanceof Element ? event.target : null;
			const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
			if (!anchor) return;

			const href = anchor.getAttribute("href") || "";
			const channel: "tel" | "mailto" | "whatsapp" | null = href.startsWith(
				"tel:",
			)
				? "tel"
				: href.startsWith("mailto:")
					? "mailto"
					: href.includes("wa.me/") || href.includes("api.whatsapp.com")
						? "whatsapp"
						: null;
			if (!channel) return;

			trackContactClick(channel, anchor.dataset.contactSource || "link");
		};

		/*
		 * Capture phase. A tel: link hands the page to the dialler and a
		 * WhatsApp link opens a new tab; a listener on the bubble phase can lose
		 * the race on a slow device.
		 */
		document.addEventListener("click", onClick, true);
		return () => document.removeEventListener("click", onClick, true);
	}, []);

	return null;
}
