"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { captureAttribution } from "@/lib/attribution";

/**
 * Stores the ad click id on landing, before the visitor can navigate away from
 * the url that carries it. Renders nothing.
 *
 * It re-runs on navigation as well as first paint: a client-side route change
 * keeps the same React tree, so a mount-only effect would miss a visitor who
 * arrives on one page and is then routed to another with the parameters still
 * attached.
 */
export function AttributionCapture() {
	const pathname = usePathname();
	const search = useSearchParams();

	useEffect(() => {
		captureAttribution();
	}, [pathname, search]);

	return null;
}
