"use client";

/**
 * Hides the sitewide navigation, footer and sticky CTA on the dedicated
 * landing pages under /lp/.
 *
 * ── Why a gate and not a second root layout ───────────────────────────────
 *
 * The App Router composes layouts: a nested layout adds to the root one, it
 * cannot take anything away. The only way to give /lp/ a genuinely different
 * shell is a route group with its own <html> — which means moving every
 * existing route in the app into a sibling group to keep it off the root.
 * That is a large, risky move for one page's chrome. This is a few lines and
 * is reversible.
 *
 * ── Why the paid pages get no chrome ──────────────────────────────────────
 *
 * The footer carries roughly three hundred links into the programmatic page
 * set, and the navbar another thirty. On a page where every visit has been
 * paid for, each of those is an exit that cost money to buy. The landing
 * page carries its own minimal header — the wordmark, linking home, and one
 * call to action — and its own closing block with the legal links and the
 * contact details that the footer was otherwise providing.
 *
 * It renders on the server too: `usePathname` is available to a client
 * component during server rendering, so the chrome is absent from the HTML
 * a crawler or a slow connection sees, rather than being painted and then
 * removed.
 */

import { usePathname } from "next/navigation";

/**
 * Routes that provide their own chrome. Keep in step with BriefFlowHost.
 *
 * `/lp/` is the paid landing pages; see the file header for why they get
 * none of this. `/brand` is the internal brand book, which documents the
 * identity and so has to be able to show the navbar's own components as
 * specimens without a second, live navbar sitting above them.
 *
 * ── Why /brand is matched exactly and not as a prefix ─────────────────────
 *
 * `app/branding/` exists and is a public branding-services page. A
 * `startsWith("/brand")` test would match it, strip its navbar, footer and
 * sticky CTA, and break an indexed money page silently — nothing would
 * error, the page would just quietly lose its navigation. So /brand is
 * matched as itself, plus anything genuinely beneath it.
 */
const OWN_CHROME_PREFIX = "/lp/";

function ownsItsChrome(pathname: string): boolean {
	if (pathname.startsWith(OWN_CHROME_PREFIX)) return true;
	return pathname === "/brand" || pathname.startsWith("/brand/");
}

export function SiteChrome({ children }: { children: React.ReactNode }) {
	const pathname = usePathname();
	if (pathname && ownsItsChrome(pathname)) return null;
	return <>{children}</>;
}

export default SiteChrome;
