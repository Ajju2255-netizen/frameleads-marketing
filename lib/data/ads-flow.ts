/**
 * The qualifying flow behind the paid-traffic landing pages (/lp/*).
 *
 * ── How this differs from the sitewide brief flow ─────────────────────────
 *
 * components/question-flow/BriefFlow.tsx walks a fixed list: the page knows
 * which service it is about, so the questions are settled before the dialog
 * opens. A paid landing page cannot assume that. Somebody who clicked an ad
 * may want SEO, or paid, or the whole thing, so the first question is which
 * service and every question after it depends on the answer. The step list
 * is therefore recomputed from the answers rather than fixed at the start.
 *
 * ── The answer keys are still the partner's ───────────────────────────────
 *
 * Everything that can travel as a partner answer does, reusing the question
 * sets in ./question-flows.ts rather than restating them. Those were
 * generated from the live catalogue and `npm run verify-question-flows`
 * keeps them honest; a second hand-typed copy here would drift silently and
 * the answers would be discarded on arrival without a word.
 *
 * ── Money is asked finely and filed coarsely ──────────────────────────────
 *
 * The partner's budget question has six bands, and ₹25,000–₹50,000 is one
 * of them, too wide to be worth much when it covers two very different
 * engagements. So the visitor is asked a finer scale of ours (see
 * BUDGET_SCALES), and the answer is translated back to whichever partner
 * band contains it. Both survive: the partner gets the `budget` value its
 * category defined, and the precise band travels in the note as prose for a
 * human to read. Same for monthly ad spend.
 *
 * This is the only honest way to ask a finer question than the catalogue
 * supports. Inventing a seventh band value would not fail anywhere, the
 * brief would still submit, and the answer would be dropped on arrival
 * without a word, which is the worst failure mode there is.
 */

import {
	CATEGORY_QUESTIONS_RAW,
	type FlowQuestion,
	type FlowOption,
} from "./question-flows";

/* ───────────────────────────── our own keys ──────────────────────────── */

/**
 * The ids this flow asks that no partner category may also ask.
 *
 * If one of these ever becomes a real key somewhere, the answer would be
 * rendered into the note as prose while the category sat waiting for a
 * structured answer it could have had, so the verify script fails on it.
 * `budget_fine` and `spend_fine` are included even though they never travel
 * under their own names: they are translated into partner keys and merged
 * into `budget_detail`, and a collision would still be a mistake.
 *
 * `industry`, `experience` and `turnover` used to be on this list and are
 * not any more. The partner's marketing categories now ask all three, in
 * this order, so they come down with the rest of that category's questions
 * and travel as answers. What this cost while they sat here is worth
 * remembering: a seller opened a brief and read "Industry: D2C /
 * e-commerce  Turnover: ₹50 lakh to ₹5 crore" as a paragraph under
 * "anything else we should know", which no filter, count or price could
 * ever touch.
 */
export const ADS_EXTRA_IDS = new Set([
	"focus",
	"budget_fine",
	"spend_fine",
	"budget_detail",
]);

/**
 * How much to ask.
 *
 * Off, which makes the commonest path exactly nine questions: service,
 * focus, industry, experience, monthly ad spend, turnover, engagement
 * budget, start date, how far along. Turning it on adds the questions that
 * describe how the work would be executed rather than whether it is worth
 * doing, `destination`, `creative`, `tracking` and their equivalents
 * elsewhere, which takes a paid brief from five of the partner's eight
 * answers to eight of eight, at the cost of three more taps.
 *
 * A single switch on purpose. On paid traffic every extra step costs real
 * money, and the right setting is the one the numbers show, not the one that
 * reads best here. Nothing else has to change when it is flipped.
 */
export const ASK_DETAIL_QUESTIONS = false;

/** Partner keys treated as execution detail. Dropped when the switch is off. */
const DETAIL_KEYS = new Set([
	"destination",
	"creative",
	"tracking",
	"site",
	"designs",
	"features",
	"assets",
	"platform",
	"stack",
	"subject",
	"apply",
	"have",
	"frequency",
	"cadence",
	"volume",
	"list",
	"traffic",
]);

/* ─────────────────────────────── money ───────────────────────────────── */

/**
 * One band on a fine scale, and the partner band that contains it.
 *
 * `label` is what the visitor reads and what travels in the note. `partner`
 * is the option value the catalogue defined, and it must be one of them —
 * the verify script checks every one of these against the live category.
 */
type Band = { label: string; partner: string };

/**
 * The engagement-budget scales.
 *
 * Three of them, because the catalogue's six bands are not the same six
 * everywhere: marketing-analytics starts at ₹5,000 and website-development
 * at ₹25,000, so a single fine scale mapped onto all of them would file a
 * ₹30,000 website brief under the band meant for ₹30,000 of monthly SEO.
 * Each scale splits its own category's bands, so every label lands in the
 * band that genuinely contains it.
 */
const BUDGET_SCALES: Record<string, Band[]> = {
	/* b1 <₹10k · b2 ₹10–25k · b3 ₹25–50k · b4 ₹50k–1L · b5 ₹1–2L · b6 >₹2L */
	standard: [
		{ label: "Under ₹10,000 a month", partner: "b1" },
		{ label: "₹10,000 to ₹15,000 a month", partner: "b2" },
		{ label: "₹15,000 to ₹25,000 a month", partner: "b2" },
		{ label: "₹25,000 to ₹35,000 a month", partner: "b3" },
		{ label: "₹35,000 to ₹50,000 a month", partner: "b3" },
		{ label: "₹50,000 to ₹75,000 a month", partner: "b4" },
		{ label: "₹75,000 to ₹1 lakh a month", partner: "b4" },
		{ label: "₹1 to 1.5 lakh a month", partner: "b5" },
		{ label: "₹1.5 to 2 lakh a month", partner: "b5" },
		{ label: "₹2 to 3 lakh a month", partner: "b6" },
		{ label: "₹3 to 5 lakh a month", partner: "b6" },
		{ label: "Over ₹5 lakh a month", partner: "b6" },
		{ label: "Not fixed, depends what it costs to do properly", partner: "open" },
	],
	/* b1 <₹5k · b2 ₹5–15k · b3 ₹15–40k · b4 ₹40k–1L · b5 ₹1–3L · b6 >₹3L */
	analytics: [
		{ label: "Under ₹5,000", partner: "b1" },
		{ label: "₹5,000 to ₹10,000", partner: "b2" },
		{ label: "₹10,000 to ₹15,000", partner: "b2" },
		{ label: "₹15,000 to ₹25,000", partner: "b3" },
		{ label: "₹25,000 to ₹40,000", partner: "b3" },
		{ label: "₹40,000 to ₹70,000", partner: "b4" },
		{ label: "₹70,000 to ₹1 lakh", partner: "b4" },
		{ label: "₹1 to 2 lakh", partner: "b5" },
		{ label: "₹2 to 3 lakh", partner: "b5" },
		{ label: "₹3 to 5 lakh", partner: "b6" },
		{ label: "Over ₹5 lakh", partner: "b6" },
		{ label: "Not fixed, depends what it costs to do properly", partner: "open" },
	],
	/* b1 <₹25k · b2 ₹25–50k · b3 ₹50k–1L · b4 ₹1–2.5L · b5 ₹2.5–5L · b6 >₹5L */
	build: [
		{ label: "Under ₹25,000", partner: "b1" },
		{ label: "₹25,000 to ₹35,000", partner: "b2" },
		{ label: "₹35,000 to ₹50,000", partner: "b2" },
		{ label: "₹50,000 to ₹75,000", partner: "b3" },
		{ label: "₹75,000 to ₹1 lakh", partner: "b3" },
		{ label: "₹1 to 1.5 lakh", partner: "b4" },
		{ label: "₹1.5 to 2.5 lakh", partner: "b4" },
		{ label: "₹2.5 to 3.5 lakh", partner: "b5" },
		{ label: "₹3.5 to 5 lakh", partner: "b5" },
		{ label: "₹5 to 8 lakh", partner: "b6" },
		{ label: "Over ₹8 lakh", partner: "b6" },
		{ label: "Not fixed, depends what it costs to do properly", partner: "open" },
	],
};

const BUDGET_SCALE_FOR: Record<string, keyof typeof BUDGET_SCALES> = {
	"seo-services": "standard",
	"performance-marketing": "standard",
	"content-marketing": "standard",
	"social-media-marketing": "standard",
	"email-marketing": "standard",
	"digital-marketing": "standard",
	"branding-strategy": "standard",
	"marketing-analytics": "analytics",
	"website-development": "build",
};

/**
 * The monthly ad-spend scales.
 *
 * Only two categories ask about media spend at all, and they ask it with
 * different option sets, the paid category tops out at "over ₹10 lakh",
 * the general one at "over ₹2 lakh", so each gets a scale that maps onto
 * the bands it actually has.
 */
const SPEND_SCALES: Record<string, Band[]> = {
	/* under50k · 50k-2l · 2l-10l · over10l · unsure */
	"performance-marketing": [
		{ label: "Under ₹25,000 a month", partner: "under50k" },
		{ label: "₹25,000 to ₹50,000 a month", partner: "under50k" },
		{ label: "₹50,000 to ₹1 lakh a month", partner: "50k-2l" },
		{ label: "₹1 to 2 lakh a month", partner: "50k-2l" },
		{ label: "₹2 to 5 lakh a month", partner: "2l-10l" },
		{ label: "₹5 to 10 lakh a month", partner: "2l-10l" },
		{ label: "₹10 to 25 lakh a month", partner: "over10l" },
		{ label: "Over ₹25 lakh a month", partner: "over10l" },
		{ label: "Not decided yet", partner: "unsure" },
	],
	/* none · under50k · 50k-2l · over2l */
	"digital-marketing": [
		{ label: "Nothing yet", partner: "none" },
		{ label: "Under ₹25,000 a month", partner: "under50k" },
		{ label: "₹25,000 to ₹50,000 a month", partner: "under50k" },
		{ label: "₹50,000 to ₹1 lakh a month", partner: "50k-2l" },
		{ label: "₹1 to 2 lakh a month", partner: "50k-2l" },
		{ label: "₹2 to 5 lakh a month", partner: "over2l" },
		{ label: "₹5 to 10 lakh a month", partner: "over2l" },
		{ label: "Over ₹10 lakh a month", partner: "over2l" },
	],
};

/**
 * A fine question, and the translation back to the partner's band.
 *
 * Built from the same array so the two cannot drift: every option the
 * visitor can choose is a key in the map by construction. The first few
 * bands on a long scale are rarely the ones chosen, so nothing is hidden —
 * an ordered list of numbers is scanned, not read, and hiding half of it
 * behind a toggle would make somebody hunt for their own band.
 */
function fineQuestion(
	id: string,
	label: string,
	help: string,
	bands: Band[],
): { question: FlowQuestion; map: Record<string, string> } {
	return {
		question: {
			id,
			label,
			help,
			options: bands.map((b) => ({ value: b.label, label: b.label })),
		},
		map: Object.fromEntries(bands.map((b) => [b.label, b.partner])),
	};
}

/** One answer of ours translated into one answer of theirs. */
export type DeriveRule = { from: string; to: string; map: Record<string, string> };

/* ───────────────────────────── the industry ──────────────────────────── */


/* ──────────────────────── per-category behaviour ─────────────────────── */


/* ───────────────────────────── the services ──────────────────────────── */

export type AdsServiceChoice = {
	/** Frameleads service id. Must exist in question-flows.ts SERVICE_MAP. */
	id: string;
	/** On the picker. */
	label: string;
	/** The one line under it. */
	blurb: string;
	/** The partner category it posts into. A copy of the Worker's own map. */
	category: string;
	/** Hidden behind the "show all services" toggle. */
	more?: boolean;
	/**
	 * A focus question the catalogue has no key for, which Google campaign
	 * types, what the Meta ads are for. Null when the category's own first
	 * question already is the branch (`scope` for SEO, `platforms` for a
	 * multi-platform brief), in which case nothing extra is asked.
	 */
	focus: FlowQuestion | null;
	/**
	 * Partner answers the service choice has already settled, so they are not
	 * asked again. Picking "Google Ads" answers "where do you want to
	 * advertise", asking it next would be absurd.
	 */
	prefill?: Record<string, string>;
	/**
	 * Partner questions to leave unasked and unanswered.
	 *
	 * Only for the case where the catalogue has no honest option: LinkedIn is
	 * absent from the paid category's `platforms` list, and prefilling it
	 * with "not sure" would put a position in the visitor's mouth that they
	 * did not take. The brief then carries one answer fewer, which is the
	 * correct trade, a wrong answer is worse than a missing one.
	 */
	skip?: string[];
};

const focusQ = (label: string, help: string, options: FlowOption[]): FlowQuestion => ({
	id: "focus",
	label,
	help,
	options,
});

export const SERVICE_CHOICES: AdsServiceChoice[] = [
	{
		id: "digital-marketing",
		label: "Everything, I need a growth partner",
		blurb: "One team across paid, organic and lifecycle",
		category: "digital-marketing",
		focus: null,
	},
	{
		id: "ppc-management",
		label: "Paid advertising",
		blurb: "Google, Meta, YouTube, LinkedIn",
		category: "performance-marketing",
		/* No focus question: the category's own `platforms` question is the
		   branch, and it is the real one to ask somebody who said "paid". */
		focus: null,
	},
	{
		id: "seo-services",
		label: "SEO and AI search",
		blurb: "Rank, and get cited by AI engines",
		category: "seo-services",
		focus: null,
	},
	{
		id: "social-media-marketing",
		label: "Social media",
		blurb: "Instagram, LinkedIn, YouTube, X",
		category: "social-media-marketing",
		focus: null,
	},
	{
		id: "website-development",
		label: "Website or landing pages",
		blurb: "Next.js, Webflow or Shopify",
		category: "website-development",
		focus: null,
	},
	{
		id: "branding",
		label: "Branding and design",
		blurb: "Identity, positioning, design systems",
		category: "branding-strategy",
		focus: null,
	},
	{
		id: "google-ads",
		label: "Google Ads only",
		blurb: "Search, Performance Max, Shopping, YouTube",
		category: "performance-marketing",
		more: true,
		prefill: { platforms: "google" },
		focus: focusQ(
			"Which Google campaigns do you need?",
			"Pick the closest, we will say if something else would work harder.",
			[
				{ value: "Search, intent capture", label: "Search, catch people already looking" },
				{ value: "Performance Max", label: "Performance Max, let Google spread the budget" },
				{ value: "Shopping / product feed", label: "Shopping, product listings and feed" },
				{ value: "YouTube / Demand Gen", label: "YouTube and Demand Gen" },
				{ value: "Local Services Ads / calls", label: "Local Services Ads, calls from nearby" },
				{ value: "Not sure, wants a recommendation", label: "Not sure, recommend what suits us" },
			],
		),
	},
	{
		id: "meta-ads",
		label: "Meta Ads only",
		blurb: "Facebook and Instagram",
		category: "performance-marketing",
		more: true,
		prefill: { platforms: "meta" },
		focus: focusQ("What should the Meta ads do?", "The objective, not the format.", [
			{ value: "Leads and enquiries", label: "Bring in leads and enquiries" },
			{ value: "Online sales", label: "Sell products online" },
			{ value: "App installs", label: "App installs" },
			{ value: "Awareness and reach", label: "Get the brand in front of people" },
			{ value: "Retargeting warm audiences", label: "Re-reach people who already know us" },
			{ value: "Not sure, wants a recommendation", label: "Not sure, recommend what suits us" },
		]),
	},
	{
		id: "linkedin-ads",
		label: "LinkedIn Ads",
		blurb: "B2B pipeline and ABM",
		category: "performance-marketing",
		more: true,
		/* LinkedIn is not one of the paid category's `platforms` options and
		   there is no honest way to answer it. See `skip` above. */
		skip: ["platforms"],
		focus: focusQ("What should LinkedIn do?", "", [
			{ value: "Inbound B2B leads", label: "Bring in inbound B2B leads" },
			{ value: "Account-based marketing", label: "Reach a named list of accounts" },
			{ value: "Event or webinar signups", label: "Fill an event or webinar" },
			{ value: "Recruitment / employer brand", label: "Hiring and employer brand" },
			{ value: "Not sure, wants a recommendation", label: "Not sure, recommend what suits us" },
		]),
	},
	{
		id: "youtube-ads",
		label: "YouTube Ads",
		blurb: "Video acquisition and retargeting",
		category: "performance-marketing",
		more: true,
		prefill: { platforms: "video" },
		focus: focusQ("What is the YouTube campaign for?", "", [
			{ value: "Awareness at scale", label: "Being seen by a lot of the right people" },
			{ value: "Leads and enquiries", label: "Leads and enquiries" },
			{ value: "Product demonstration", label: "Showing the product working" },
			{ value: "Retargeting warm audiences", label: "Re-reaching people who already know us" },
			{ value: "Not sure, wants a recommendation", label: "Not sure, recommend what suits us" },
		]),
	},
	{
		id: "content-marketing",
		label: "Content marketing",
		blurb: "Editorial, programmatic, AI-citable",
		category: "content-marketing",
		more: true,
		focus: null,
	},
	{
		id: "email-marketing",
		label: "Email and automation",
		blurb: "Lifecycle, flows and retention",
		category: "email-marketing",
		more: true,
		focus: null,
	},
	{
		id: "whatsapp-marketing",
		label: "WhatsApp marketing",
		blurb: "Click-to-WhatsApp and automation",
		category: "digital-marketing",
		more: true,
		focus: null,
	},
	{
		id: "conversion-rate-optimization",
		label: "Conversion rate optimisation",
		blurb: "Same traffic, more of it converting",
		category: "marketing-analytics",
		more: true,
		focus: null,
	},
	{
		id: "analytics-and-automations",
		label: "Analytics and tracking",
		blurb: "GA4, server-side, CAPI, attribution",
		category: "marketing-analytics",
		more: true,
		focus: null,
	},
];

/** The service picker itself. Step one, always. */
export const SERVICE_QUESTION: FlowQuestion = {
	id: "service",
	label: "What do you need help with?",
	help: "One answer. The next questions change to match it.",
	options: SERVICE_CHOICES.map((s) => ({
		value: s.id,
		label: s.label,
		hint: s.blurb,
		more: s.more,
	})),
};

export function serviceChoice(id: string): AdsServiceChoice | undefined {
	return SERVICE_CHOICES.find((s) => s.id === id);
}

/* ────────────────────────────── the plan ─────────────────────────────── */


export type AdsPlan = {
	/** Every step in order, the service picker first. */
	questions: FlowQuestion[];
	/** The chosen service, once one has been chosen. */
	choice: AdsServiceChoice | null;
	/** Partner answers settled by the service choice rather than asked. */
	prefill: Record<string, string>;
	/** Our fine answers translated back into the partner's bands. */
	derive: DeriveRule[];
};

/**
 * The step list for the answers so far.
 *
 * Recomputed on every answer, which is what makes the branching work: until
 * a service is chosen there is exactly one step, and choosing one grows the
 * list. Answers already given never move, so the step somebody is on stays
 * the step they were on.
 *
 * Order, and the reason for it: the focus question while the service is
 * still the thing they are thinking about; then who they are and where they
 * are starting from, which are easy; then the catalogue's own questions in
 * its own order, with money and timing at the end, where somebody who has
 * answered eight things is far likelier to answer them than they would have
 * been first.
 */
export function buildAdsPlan(answers: Record<string, string>): AdsPlan {
	const questions: FlowQuestion[] = [SERVICE_QUESTION];
	const chosen = answers.service ? serviceChoice(answers.service) : undefined;
	if (!chosen) return { questions, choice: null, prefill: {}, derive: [] };

	/*
	 * The focus question is ours and goes first, because which Google
	 * campaign types or what the Meta ads are for is the thing the visitor
	 * came to say. Everything after it is the partner's own set, in the
	 * partner's own order -- what the business does, whether they have run
	 * this before, the trade questions, turnover, budget, timing. There is
	 * nothing of ours interleaved any more: the three that used to be are
	 * questions that category asks now.
	 */
	if (chosen.focus) questions.push(chosen.focus);

	/* Copied, not aliased. The tracking shortcut below writes into this, and
	   writing into chosen.prefill would edit the SERVICE_CHOICES entry itself
	  , a module-level constant, so the answer would persist for every later
	   visitor in the same page load. */
	const prefill: Record<string, string> = { ...(chosen.prefill ?? {}) };
	const derive: DeriveRule[] = [];
	const skip = new Set(chosen.skip ?? []);
	const partner = CATEGORY_QUESTIONS_RAW[chosen.category] ?? [];

	for (const q of partner) {
		if (q.id in prefill || skip.has(q.id)) continue;
		if (!ASK_DETAIL_QUESTIONS && DETAIL_KEYS.has(q.id)) continue;

		/*
		 * Conversion tracking, when they have told us they have never run a
		 * paid ad. There is nothing to have set up, so asking is a step spent
		 * confirming something already said, and the answer is certain, which
		 * is the only reason it is safe to fill in rather than ask. Any other
		 * value of `experience` leaves a real question open and it is asked.
		 */
		if (q.id === "tracking" && answers.experience === "never") {
			prefill.tracking = "no";
			continue;
		}

		/* Money, asked on our finer scale and translated back. See the header. */
		if (q.id === "spend") {
			const bands = SPEND_SCALES[chosen.category];
			if (bands) {
				const { question, map } = fineQuestion(
					"spend_fine",
					"What are you spending on ads each month?",
					"Media spend only, what goes to the platforms, not what you pay an agency.",
					bands,
				);
				questions.push(question);
				derive.push({ from: "spend_fine", to: "spend", map });
				continue;
			}
		}

		if (q.id === "budget") {
			const bands = BUDGET_SCALES[BUDGET_SCALE_FOR[chosen.category] ?? "standard"];
			const { question, map } = fineQuestion(
				"budget_fine",
				"What budget do you have in mind for the work itself?",
				"Separate from ad spend. A range is fine, it decides who we put on it.",
				bands,
			);
			questions.push(question);
			derive.push({ from: "budget_fine", to: "budget", map });
			continue;
		}

		questions.push(q);
	}

	return { questions, choice: chosen, prefill, derive };
}

/* ───────────────────────────── the payload ───────────────────────────── */

/**
 * The ids that travel in the note, in the order they should be read.
 *
 * Only `focus` is left. It is the one question with nowhere else to go: the
 * four ad-platform services share one partner category, and each asks its
 * own version ("which Google campaign types", "what the Meta ads are for"),
 * so there is no single key for it to land in.
 */
const NOTE_ORDER = ["focus"] as const;

/**
 * Split the answers into what the partner asked for and what is ours.
 *
 * `service` is neither: it is a field of its own on the request, and the
 * Worker, not the browser, decides which category it maps to.
 *
 * The two fine money answers are merged into one `budget_detail` line rather
 * than sent as two. The Worker caps extras at six and this flow would
 * otherwise sit exactly on that cap with no room for anything added later —
 * and as one line they read better in the note anyway.
 */
export function splitAdsAnswers(
	answers: Record<string, string>,
	prefill: Record<string, string>,
	derive: DeriveRule[] = [],
): { partner: Record<string, string>; extras: Record<string, string> } {
	const partner: Record<string, string> = { ...prefill };
	const extras: Record<string, string> = {};

	for (const [id, value] of Object.entries(answers)) {
		if (id === "service" || !value) continue;
		if (ADS_EXTRA_IDS.has(id)) continue;
		partner[id] = value;
	}

	for (const rule of derive) {
		const picked = answers[rule.from];
		const mapped = picked ? rule.map[picked] : undefined;
		/* No silent default. An unmapped answer means the scale and the
		   catalogue have fallen out of step, and sending a guess would file
		   the brief under a band nobody chose. Better to send nothing and let
		   the note carry the real figure. */
		if (mapped) partner[rule.to] = mapped;
	}

	for (const id of NOTE_ORDER) {
		if (answers[id]) extras[id] = answers[id];
	}

	const money: string[] = [];
	if (answers.budget_fine) money.push(`engagement ${answers.budget_fine}`);
	if (answers.spend_fine) money.push(`ad spend ${answers.spend_fine}`);
	if (money.length) extras.budget_detail = money.join(" · ");

	return { partner, extras };
}
