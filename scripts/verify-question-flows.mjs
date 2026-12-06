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
async function loadTs(entry) {
	const out = await build({
		entryPoints: [entry],
		bundle: true,
		format: "esm",
		platform: "node",
		write: false,
		logLevel: "silent",
	});
	const code = Buffer.from(out.outputFiles[0].text).toString("base64");
	return import(`data:text/javascript;base64,${code}`);
}

const loadFlows = () => loadTs("lib/data/question-flows.ts");
const loadAdsFlow = () => loadTs("lib/data/ads-flow.ts");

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

/**
 * Every live category, by slug, kept so the paid-landing-page checks at the
 * bottom can be made against the same fetch rather than asking for all nine
 * categories a second time.
 */
const liveCategories = new Map();

console.log(`Checking ${FLOW_CATEGORIES.length} categories against ${BASE}\n`);

for (const slug of FLOW_CATEGORIES) {
	let live;
	try {
		live = await fetchCategory(slug);
	} catch (err) {
		note(`${slug}: could not be fetched — ${err.message}`);
		continue;
	}

	liveCategories.set(slug, live);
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

/* ───────────────── the paid landing pages (lib/data/ads-flow.ts) ──────────
 *
 * That flow branches — the service is the first question, and every question
 * after it depends on the answer — so it cannot reuse the straight-line check
 * above. Three things about it can still go silently wrong, and all three
 * cost leads rather than throwing:
 *
 *  1. One of ITS extra questions (`branch`, `industry`, `ranbefore`,
 *     `turnover`) becomes a real key in some category. It would then be
 *     rendered into the note as prose while the category sat waiting for a
 *     structured answer it could have had.
 *
 *  2. A `prefill` names a question or an option value the category no longer
 *     has. The service picker answers `platforms` on the visitor's behalf,
 *     and a stale value there is an answer discarded on arrival — the one
 *     failure mode nobody notices, because the brief still submits.
 *
 *  3. A service choice names a category that does not exist, so every brief
 *     from it lands in the fallback with its answers stripped.
 */
const ads = await loadAdsFlow().catch((err) => {
	note(`lib/data/ads-flow.ts could not be loaded — ${err.message}`);
	return null;
});

if (ads) {
	const { ADS_EXTRA_IDS, SERVICE_CHOICES, buildAdsPlan } = ads;
	console.log("");

	for (const id of ADS_EXTRA_IDS) {
		for (const [slug, live] of liveCategories) {
			if (live.questions.some((q) => q.id === id)) {
				note(
					`ads flow: "${id}" is one of our own questions, but "${slug}" now asks it too — send it as an answer instead of in the note.`,
				);
			}
		}
	}

	/*
	 * The fine money scales. Each band maps to an option value the category
	 * defined, and a band whose target no longer exists is an answer dropped
	 * on arrival — silently, because the brief still submits. buildAdsPlan is
	 * run once per service to get the rules it would actually use rather than
	 * reading the tables, so a scale wired to the wrong category is caught
	 * too.
	 */
	for (const choice of SERVICE_CHOICES) {
		const live = liveCategories.get(choice.category);
		if (!live) continue;
		const plan = buildAdsPlan({ service: choice.id });
		for (const rule of plan.derive) {
			const liveQ = live.questions.find((q) => q.id === rule.to);
			if (!liveQ) {
				note(
					`ads flow: "${choice.id}" translates "${rule.from}" into "${rule.to}", which "${choice.category}" no longer asks — every answer to it is discarded.`,
				);
				continue;
			}
			const allowed = new Set(liveQ.options.map((o) => o.value));
			const bad = [...new Set(Object.values(rule.map))].filter((v) => !allowed.has(v));
			if (bad.length) {
				note(
					`ads flow: "${choice.id}" maps ${rule.from} onto ${rule.to} values ${bad
						.map((v) => `"${v}"`)
						.join(", ")}, which "${choice.category}" no longer accepts — those answers are discarded.`,
				);
			}
		}
	}

	for (const choice of SERVICE_CHOICES) {
		const live = liveCategories.get(choice.category);
		if (!live) {
			note(
				`ads flow: service "${choice.id}" is authored for category "${choice.category}", which is not one of the categories checked above — its briefs would fall back and lose their answers.`,
			);
			continue;
		}

		const theirs = SERVICE_CATEGORY[choice.id];
		if (theirs && theirs !== choice.category) {
			note(
				`ads flow: service "${choice.id}" is authored for "${choice.category}" but question-flows.ts maps it to "${theirs}" — the two must agree.`,
			);
		}

		for (const [qid, value] of Object.entries(choice.prefill ?? {})) {
			const liveQ = live.questions.find((q) => q.id === qid);
			if (!liveQ) {
				note(
					`ads flow: service "${choice.id}" prefills "${qid}", which "${choice.category}" no longer asks — that answer is discarded on arrival.`,
				);
				continue;
			}
			if (!liveQ.options.some((o) => o.value === value)) {
				note(
					`ads flow: service "${choice.id}" prefills ${qid}="${value}", which "${choice.category}" no longer accepts — that answer is discarded on arrival.`,
				);
			}
		}

		for (const qid of choice.skip ?? []) {
			if (!live.questions.some((q) => q.id === qid)) {
				note(
					`ads flow: service "${choice.id}" skips "${qid}", which "${choice.category}" no longer asks — remove the skip.`,
				);
			}
		}
	}

	console.log(
		`  ads flow:  ${SERVICE_CHOICES.length} services, ${ADS_EXTRA_IDS.size} own questions checked`,
	);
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
