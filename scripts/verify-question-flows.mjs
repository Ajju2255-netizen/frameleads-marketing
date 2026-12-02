#!/usr/bin/env node
/**
 * Checks the authored question flows against the live partner catalogue.
 *
 * ── The failure this exists to catch ──────────────────────────────────────
 *
 * A completed brief is forwarded to the partner platform, which keeps an
 * answer only when its key is one the destination category actually asks
 * for. Everything else is discarded without a word. So if somebody edits a
 * question id here, or the category's questions are reordered or reworded in
 * the partner's admin panel, briefs carry on submitting and arrive stripped
 * of the answers that make them worth anything — and nothing anywhere says
 * so. The lead email flags it after the fact; this catches it before.
 *
 * ── What it checks ────────────────────────────────────────────────────────
 *
 *  1. Every question id authored for a category still exists there.
 *  2. Every option value we offer is one that category still offers.
 *  3. Every question the category asks is one we ask, so a question added at
 *     the partner's end is noticed rather than silently unanswered.
 *  4. Frameleads' own questions (EXTRA_IDS) are NOT in the partner's set —
 *     if one ever appears there it should travel as an answer instead of
 *     being flattened into the note.
 *  5. The service-to-category map matches the Worker's, which is the one
 *     that actually decides where a brief is filed.
 *
 * Labels are deliberately not checked. They are ours to reword, and the
 * partner's wording changing is not a fault.
 *
 * ── Running it ────────────────────────────────────────────────────────────
 *
 *   npm run verify-question-flows
 *
 * Exits non-zero on any mismatch, so it can gate a deploy. Set
 * LEADYST_CATALOG_BASE to check against a local platform instead of
 * production.
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { build } from "esbuild";

const BASE = process.env.LEADYST_CATALOG_BASE ?? "https://app.leadyst.com";
const WORKER_FILE = resolve(
	process.cwd(),
	"../frameleads-api/src/endpoints/flowLead.ts",
);

/**
 * Load the authored flows.
 *
 * They are TypeScript, so esbuild bundles them in memory and the result is
 * imported as a data URL — no temp file, no build step, and no duplicate
 * copy of the questions that could itself fall out of step.
 */
async function loadFlows() {
	const out = await build({
		entryPoints: ["lib/data/question-flows.ts"],
		bundle: true,
		format: "esm",
		platform: "node",
		write: false,
		logLevel: "silent",
	});
	const code = Buffer.from(out.outputFiles[0].text).toString("base64");
	return import(`data:text/javascript;base64,${code}`);
}

/**
 * Fetch one category, retrying a server-side failure.
 *
 * The platform answers an occasional 503 on a cold isolate, and this check
 * is meant to be trustworthy enough to gate a deploy. A flaky fetch
 * reporting "the contract is broken" would teach everyone to ignore it,
 * which is worse than not having it. Only 5xx and network errors are
 * retried: a 404 means the category is genuinely gone, which is the real
 * failure this is looking for.
 */
async function fetchCategory(slug, attempts = 3) {
	let last;
	for (let i = 1; i <= attempts; i++) {
		try {
			const res = await fetch(`${BASE}/api/catalog/${slug}`);
			if (res.ok) return res.json();
			if (res.status < 500) throw new Error(`HTTP ${res.status}`);
			last = new Error(`HTTP ${res.status}`);
		} catch (err) {
			last = err;
		}
		if (i < attempts) await new Promise((r) => setTimeout(r, 400 * i));
	}
	throw last;
}

/**
 * The Worker's own service-to-category map, read as text.
 *
 * Deliberately not imported: it lives in a different repository that is not
 * a dependency of this one, and a missing sibling checkout must not fail the
 * check — it is skipped with a warning instead.
 */
function workerMap() {
	if (!existsSync(WORKER_FILE)) return null;
	const src = readFileSync(WORKER_FILE, "utf8");
	const block = src.match(
		/const CATEGORY_BY_SERVICE: Record<string, string> = \{([\s\S]*?)\n\};/,
	);
	if (!block) return null;
	const map = {};
	for (const line of block[1].split("\n")) {
		const m = line.match(/^\s*"?([a-z0-9-]+)"?:\s*"([a-z0-9-]+)",/);
		if (m) map[m[1]] = m[2];
	}
	return map;
}

const problems = [];
const note = (s) => problems.push(s);

const flows = await loadFlows();
const { CATEGORY_QUESTIONS_RAW, EXTRA_IDS, FLOW_CATEGORIES, SERVICE_CATEGORY } = flows;

console.log(`Checking ${FLOW_CATEGORIES.length} categories against ${BASE}\n`);

for (const slug of FLOW_CATEGORIES) {
	let live;
	try {
		live = await fetchCategory(slug);
	} catch (err) {
		note(`${slug}: could not be fetched — ${err.message}`);
		continue;
	}

	const liveById = new Map(live.questions.map((q) => [q.id, q]));
	const authored = CATEGORY_QUESTIONS_RAW[slug];

	for (const q of authored) {
		if (EXTRA_IDS.has(q.id)) {
			// Ours. It must NOT be in the partner's set; see check 4.
			if (liveById.has(q.id)) {
				note(
					`${slug}: "${q.id}" is one of our own questions, but the category now asks it too — send it as an answer instead of in the note.`,
				);
			}
			continue;
		}

		const liveQ = liveById.get(q.id);
		if (!liveQ) {
			note(
				`${slug}: question "${q.id}" is no longer asked by that category — every answer to it is being discarded.`,
			);
			continue;
		}

		const liveValues = new Set(liveQ.options.map((o) => o.value));
		for (const o of q.options) {
			if (!liveValues.has(o.value)) {
				note(
					`${slug}: "${q.id}" offers "${o.value}", which that category no longer accepts — choosing it discards the answer.`,
				);
			}
		}
	}

	const authoredIds = new Set(authored.map((q) => q.id));
	for (const q of live.questions) {
		if (!authoredIds.has(q.id)) {
			note(
				`${slug}: the category now asks "${q.id}" ("${q.label}") and we never ask it — briefs are arriving incomplete.`,
			);
		}
	}

	const asked = authored.filter((q) => !EXTRA_IDS.has(q.id)).length;
	console.log(`  ${slug.padEnd(26)} ${asked}/${live.questions.length} questions mirrored`);
}

const worker = workerMap();
if (!worker) {
	console.log(
		"\n  note: ../frameleads-api not checked out, so the Worker's own service map was not compared.",
	);
} else {
	console.log("");
	for (const [service, category] of Object.entries(SERVICE_CATEGORY)) {
		const theirs = worker[service];
		if (!theirs) {
			note(
				`service "${service}" has a flow here but no entry in the Worker's CATEGORY_BY_SERVICE — its briefs fall back to the general category and its answers are discarded.`,
			);
		} else if (theirs !== category) {
			note(
				`service "${service}" is authored for "${category}" here but the Worker files it under "${theirs}" — every answer is discarded.`,
			);
		}
	}
	for (const service of Object.keys(worker)) {
		if (!SERVICE_CATEGORY[service]) {
			note(
				`the Worker maps service "${service}" but no flow is authored for it — its pages show no brief modal.`,
			);
		}
	}
	console.log(`  worker map: ${Object.keys(worker).length} services compared`);
}

if (problems.length === 0) {
	console.log("\n✓ Every authored question and option still matches the catalogue.");
	process.exit(0);
}

console.error(`\n✗ ${problems.length} problem${problems.length === 1 ? "" : "s"}:\n`);
for (const p of problems) console.error(`  - ${p}`);
console.error(
	"\nQuestion ids and option values are a contract with the partner platform.\nRe-derive them from the catalogue rather than editing them by hand:\n  curl " +
		BASE +
		"/api/catalog/<category>\n",
);
process.exit(1);
