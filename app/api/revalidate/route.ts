import { revalidateTag, revalidatePath } from "next/cache";
import { NextResponse, after } from "next/server";
import { SeverityNumber } from "@opentelemetry/api-logs";
import { postHogLog, flushPostHogLogs } from "@/lib/posthog-logger";

/**
 * POST /api/revalidate
 *   Body: { tags?: string[], paths?: string[] }
 *   Header: Authorization: Bearer <REVALIDATE_TOKEN>
 *
 * Used by the R2 upload script (and CI) to flush ISR cache without redeploying.
 */

export const runtime = "nodejs";

export async function POST(req: Request) {
	const auth = req.headers.get("authorization") ?? "";
	const expected = process.env.REVALIDATE_TOKEN;
	if (!expected || auth !== `Bearer ${expected}`) {
		postHogLog("revalidate request rejected", { endpoint: "/api/revalidate", reason: "unauthorized" }, SeverityNumber.WARN);
		after(() => flushPostHogLogs());
		return NextResponse.json({ error: "unauthorized" }, { status: 401 });
	}

	let body: { tags?: string[]; paths?: string[] } = {};
	try {
		body = await req.json();
	} catch {
		return NextResponse.json({ error: "invalid json" }, { status: 400 });
	}

	const tagsRevalidated: string[] = [];
	const pathsRevalidated: string[] = [];

	for (const t of body.tags ?? []) {
		if (typeof t === "string" && t.length > 0) {
			revalidateTag(t);
			tagsRevalidated.push(t);
		}
	}
	for (const p of body.paths ?? []) {
		if (typeof p === "string" && p.startsWith("/")) {
			revalidatePath(p);
			pathsRevalidated.push(p);
		}
	}

	postHogLog("cache revalidated", {
		endpoint: "/api/revalidate",
		tags_count: tagsRevalidated.length,
		paths_count: pathsRevalidated.length,
	});
	after(() => flushPostHogLogs());

	return NextResponse.json({
		ok: true,
		revalidated: { tags: tagsRevalidated, paths: pathsRevalidated },
		at: new Date().toISOString(),
	});
}
