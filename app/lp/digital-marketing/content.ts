/**
 * Everything the landing page says, separated from how it says it.
 *
 * ── Where these come from ─────────────────────────────────────────────────
 *
 * Services, KPIs and time-to-first-signal are copied from data/services.json.
 * The sector list is copied from the categories on app/case-studies/page.tsx.
 * The reviews are the ones already published on the homepage
 * (app/components/testimonials.tsx). The client marks are the collage the
 * homepage shows via app/components/brand-logos.tsx.
 *
 * PROOF holds figures supplied directly by the client for this page. They
 * are not derived from anything in the repository, so there is nothing here
 * to check them against: if one of them changes, it has to be changed here
 * by hand.
 *
 * No prices. This page is for hiring, and a fee band on the first screen
 * sorts people by budget before it has told them what the work is.
 *
 * ── House style ───────────────────────────────────────────────────────────
 *
 * No dashes in visible copy. Sentences are split or re-joined with commas
 * and full stops instead. Keep it that way when editing: a dash that creeps
 * back in will look like every other agency page.
 *
 * No trademark marks either. Write "Frameleads Growth System" plain, with
 * no symbol after it.
 */

/* ───────────────────────────────── proof ────────────────────────────────── */

export type Proof = { figure: string; label: string; note: string };

/** Supplied by the client. See the header. */
export const PROOF: Proof[] = [
	{
		figure: "₹235 Cr+",
		label: "Marketing spend managed",
		note: "Budget run through our accounts, across paid search, social and video.",
	},
	{
		figure: "2 Lakh+",
		label: "Leads generated",
		note: "Qualified enquiries delivered to clients, not raw form fills.",
	},
	{
		figure: "650+",
		label: "Brands scaled",
		note: "Businesses we have run acquisition for, from first spend to scale.",
	},
	{
		figure: "12+",
		label: "Countries",
		note: "India, the UAE, the UK, the US and beyond, in English and in market.",
	},
	{
		figure: "Shark Tank",
		label: "India brand",
		/* Singular, and deliberately so: one brand, not a roster. */
		note: "Acquisition run for a brand that has been on the show.",
	},
];

/* ──────────────────────────────── results ──────────────────────────────── */

/**
 * The Real-Time Results screenshots, the same twelve the homepage shows via
 * the block in app/page-client.tsx, from public/Results.
 *
 * These are account screenshots: Shopify revenue and order charts, and
 * Search Console performance panels. They are the strongest proof the site
 * has, because they are a picture of the account rather than a number typed
 * into a page.
 *
 * Two things worth knowing about them. They are unoptimised PNGs totalling
 * about 3MB, and next.config.mjs sets images.unoptimized, so they ship at
 * full size: the grid below loads them lazily for that reason, with only the
 * first eager. And they carry real client revenue figures, so whoever owns
 * those accounts should be happy they are public before this takes traffic.
 */
export const RESULT_SHOTS = Array.from(
	{ length: 12 },
	(_, i) => `/Results/${i + 1}.png`,
);

/* ───────────────────────────────── the edge ─────────────────────────────── */

/**
 * The positioning, stated by the client: Frameleads is not a traditional
 * agency, and the difference is that AI, LLMs and models do the work that a
 * traditional shop does by hand, which is what makes it faster and cheaper
 * per result.
 *
 * These are capability claims rather than measurements, and there is nothing
 * in the repository to check them against. They are the client's to stand
 * behind. Worth noting that "promised ROAS" is a guarantee: if it is said on
 * a page that takes paid traffic, there should be terms somewhere that say
 * what the promise is and what happens when it is missed.
 */
export const AI_EDGE = [
	{
		title: "Research runs on models, not on guesswork",
		body: "Market, keyword and competitor research is clustered by LLMs across the whole category at once, so the plan starts from the full picture rather than from the twenty keywords someone had time to look at.",
	},
	{
		title: "Creative is produced at machine volume",
		body: "Ad copy, variants and landing page tests are generated and iterated continuously. Paid platforms reward volume of tested creative, and that is the constraint a traditional agency hits first.",
	},
	{
		title: "Built to be found by AI, not only by Google",
		body: "Buyers now ask ChatGPT, Perplexity, Gemini, Copilot and Google AI Overviews. We write and structure for citation in those answers, which is a different job from ranking a blue link.",
	},
	{
		title: "Bidding and budget are model driven",
		body: "Allocation is decided against predicted CAC and payback rather than last month's spreadsheet, and rebalanced on a schedule instead of when somebody notices.",
	},
	{
		title: "Measurement is automated and reconciled",
		body: "Server side tracking, attribution reconciliation and reporting run themselves, so the time usually spent assembling a deck is spent changing the account instead.",
	},
	{
		title: "Faster to result, and a ROAS we commit to",
		body: "The point of all of it is compression: fewer weeks to the first signal, less spend burned learning, and a return target we will put our name to before the work starts.",
	},
];

/* ──────────────────────────────── services ──────────────────────────────── */

export type Service = {
	/**
	 * The Frameleads service id, matching SERVICE_CHOICES in
	 * lib/data/ads-flow.ts. Clicking the row opens the brief flow with this
	 * already chosen, so the visitor starts on the second question. An id
	 * with no entry there falls back to the picker rather than breaking, but
	 * that is a mistake rather than a feature.
	 */
	id: string;
	name: string;
	tagline: string;
};

/**
 * From data/services.json: displayName and tagline.
 *
 * primaryKpi and timeToResults were shown here as "Judged on" and "First
 * signal" columns and have been dropped. They are still in services.json if
 * they are ever wanted back.
 */
export const SERVICES: Service[] = [
	{
		id: "seo-services",
		name: "SEO and AI search",
		tagline:
			"Rank in Google, and get cited inside Google AI Overviews, AI Mode, ChatGPT, Perplexity, Gemini and Copilot.",
	},
	{
		id: "ppc-management",
		name: "Performance marketing",
		tagline: "Full funnel paid acquisition under one operator team.",
	},
	{
		id: "google-ads",
		name: "Google Ads",
		tagline:
			"Search, Shopping, YouTube and Performance Max, engineered for Indian unit economics.",
	},
	{
		id: "meta-ads",
		name: "Meta Ads",
		tagline: "Facebook, Instagram and WhatsApp, built for D2C, real estate and lead gen.",
	},
	{
		id: "linkedin-ads",
		name: "LinkedIn Ads",
		tagline: "B2B and SaaS demand gen with ABM grade targeting.",
	},
	{
		id: "youtube-ads",
		name: "YouTube Ads",
		tagline: "Video acquisition and retargeting at scale.",
	},
	{
		id: "content-marketing",
		name: "Content marketing",
		tagline: "Editorial and programmatic, written to be quoted by AI engines.",
	},
	{
		id: "social-media-marketing",
		name: "Social media",
		tagline: "Owned channel growth across Instagram, LinkedIn, YouTube and X.",
	},
	{
		id: "whatsapp-marketing",
		name: "WhatsApp marketing",
		tagline: "Click to WhatsApp and automation, the channel Indian buyers actually answer.",
	},
	{
		id: "email-marketing",
		name: "Email and automation",
		tagline: "Lifecycle email and automation that pays for itself in 30 days.",
	},
	{
		id: "conversion-rate-optimization",
		name: "Conversion rate optimisation",
		tagline: "Lift conversion before you spend more on traffic.",
	},
	{
		id: "analytics-and-automations",
		name: "Analytics and tracking",
		tagline: "GA4, server side and Meta CAPI. Measurement that holds up post iOS.",
	},
	{
		id: "website-development",
		name: "Website development",
		tagline: "Fast, conversion engineered sites on Next.js, Webflow or Shopify.",
	},
	{
		id: "branding",
		name: "Branding and design",
		tagline: "Brand identity, design systems and creative direction that compounds.",
	},
];

/**
 * The AI search surfaces named on the SEO row above, listed separately so
 * they can be shown as their own strip.
 *
 * These are the engines the site's own pages already name (45 mentions of AI
 * Overviews, 33 of Perplexity, 22 each of Gemini and ChatGPT, 13 of
 * Copilot), plus Google's AI Mode, which is the same Google surface as AI
 * Overviews. Nothing else is claimed. If the team also works Claude or Grok,
 * add them here.
 */
export const AI_SURFACES = [
	"Google AI Overviews",
	"Google AI Mode",
	"ChatGPT",
	"Perplexity",
	"Gemini",
	"Microsoft Copilot",
];

/**
 * The Frameleads Growth System, from app/frameleads-growth-system/page.tsx.
 * Five stages, run across every paid and organic engagement.
 */
export const SYSTEM = [
	{
		stage: "Map",
		line: "Pin the ICP, the jobs to be done, and the unit economics.",
		detail:
			"ICP definition, a JTBD framework with three to five core jobs, and the economics ceiling: max viable CAC, target LTV to CAC, payback window. All of it before a rupee is committed.",
	},
	{
		stage: "Magnet",
		line: "Build linkable, citable, durable demand creators.",
		detail:
			"Pillar pages per cluster, original research, free tools, and the formats AI engines actually quote: TLDRs, FAQ schema, structured comparisons.",
	},
	{
		stage: "Machine",
		line: "Turn attention into pipeline, repeatably.",
		detail:
			"Paid acquisition, landing systems and lifecycle built as one machine, rather than as channels that report separately and blame each other.",
	},
	{
		stage: "Multiply",
		line: "Scale what survives contact with the market.",
		detail:
			"Budget moved onto what is working, creative and audience experiments running continuously, and the losers killed on a schedule rather than on a feeling.",
	},
	{
		stage: "Measure",
		line: "Reconcile against something other than the ad platform.",
		detail:
			"Server side and third party truth checked against platform reported numbers every month, so scaling decisions are made on what actually happened.",
	},
];

/**
 * Sectors, from the categories on app/case-studies/page.tsx.
 *
 * These are the kinds of work and the constraints they run under, which is
 * what is documented. They are not outcomes and must not be dressed up as
 * any.
 */
export const SECTORS = [
	{
		sector: "D2C and e-commerce",
		work: "Meta led scale up with creative pipeline discipline, festive Q3 and Q4 rotation, retention and RTO management.",
		constraint: "Creative velocity",
	},
	{
		sector: "B2B SaaS",
		work: "SEO with an AI Overview citation strategy, LinkedIn ABM sequenced persona by persona, pillar and cluster build out.",
		constraint: "Long sales cycle",
	},
	{
		sector: "Real estate",
		work: "Click to WhatsApp lead gen with RERA aware creative. Project and locality Search Ads with channel partner attribution.",
		constraint: "K-RERA / M-RERA",
	},
	{
		sector: "Healthcare and healthtech",
		work: "Local intent Search Ads for clinic and hospital chains. App install and activation funnels for healthtech.",
		constraint: "Compliance first",
	},
	{
		sector: "Finance and fintech",
		work: "Search Ads with disclosure compliant creative, fintech app acquisition with KYC funnel optimisation, insurance lead gen.",
		constraint: "SEBI / RBI / IRDAI",
	},
	{
		sector: "Hospitality and travel",
		work: "Seasonal booking flows, creator led discovery and locality SEO.",
		constraint: "Seasonality",
	},
];

/**
 * The reviews already published on frameleads.com, copied verbatim from
 * app/components/testimonials.tsx, which renders them on the homepage.
 *
 * Nothing here was written for this page. Note that these carry precise
 * percentage claims, which is the opposite of the rule the case studies page
 * sets for outcome reporting. That contradiction is the client's to resolve,
 * and these should be replaced with attributable reviews before the page
 * takes paid traffic.
 */
export const REVIEWS = [
	{
		name: "Rajesh Kumar",
		role: "CEO, TechStart Solutions",
		image: "/testimonials/rajesh-kumar.png",
		quote:
			"Frameleads transformed our online presence completely. Our organic traffic increased by 300% in just 6 months. Their digital marketing strategies are simply outstanding!",
		result: "300% traffic increase",
	},
	{
		name: "Priya Sharma",
		role: "Marketing Director, GrowthCorp",
		image: "/testimonials/priya-sharma.png",
		quote:
			"Working with Frameleads was a game-changer. They helped us achieve 4x lead generation increase while reducing cost-per-lead by 35%. Their performance marketing expertise is unmatched!",
		result: "4x lead generation",
	},
	{
		name: "Amit Patel",
		role: "Founder, DigitalEdge",
		image: "/testimonials/amit-patel.png",
		quote:
			"The team at Frameleads is incredibly professional and results-driven. Our website now ranks on the first page for all our main keywords.",
		result: "First page rankings",
	},
	{
		name: "Sneha Reddy",
		role: "E-commerce Manager, StyleHub",
		image: "/testimonials/sneha-reddy.png",
		quote:
			"Frameleads helped us dominate local search results. Our store visits increased by 180% and online sales doubled. Their comprehensive approach is unmatched!",
		result: "180% store visits",
	},
	{
		name: "Vikram Singh",
		role: "Director, InnovateLabs",
		image: "/testimonials/vikram-singh.png",
		quote:
			"Outstanding results. Our website traffic grew from 5K to 50K monthly visitors. Frameleads' technical SEO audit and implementation was thorough and effective.",
		result: "10x traffic growth",
	},
	{
		name: "Kavya Nair",
		role: "CMO, BrandBoost",
		image: "/testimonials/kavya-nair.png",
		quote:
			"The content strategy and keyword research from Frameleads was spot-on. We're now ranking for over 200 keywords and our conversion rate improved by 120%.",
		result: "200+ keywords ranking",
	},
];

/**
 * The client marks, one file each.
 *
 * public/logos/logo-single-client.png is the only client asset the site had,
 * and it is a single flattened collage: nothing can be removed from it and
 * nothing in it can move independently. So it was sliced back into its 25
 * cells by alpha projection and written to public/brand-logos/clients/.
 * timetracker.in was dropped at the client's request, leaving 24.
 *
 * They are built on transparency for a light ground. Several are black or
 * dark navy, so the strip that shows them has to be light: on a dark band
 * about half of them disappear.
 *
 * To drop another, delete its file and remove its number here. To regenerate
 * them all, re-slice the collage; the numbering is positional, reading left
 * to right and top to bottom, with timetracker.in removed.
 */
export const CLIENT_LOGOS = Array.from(
	{ length: 24 },
	(_, i) => `/brand-logos/clients/client-${String(i + 1).padStart(2, "0")}.png`,
);

export const FAQS = [
	{
		q: "How does hiring Frameleads actually work?",
		a: "You answer a few quick questions: what you need, your market, where you are starting from, budget and timing. That brief goes to vetted specialist teams who cover your category and your city, and one of them contacts you. You choose who you work with. Nobody is assigned to you.",
	},
	{
		q: "How quickly will we see something?",
		a: "It depends entirely on the channel, and we publish the honest ranges above rather than one flattering number. Paid shows a first signal in weeks. SEO and content take months. Anyone quoting the same timeline for both is selling, not planning.",
	},
	{
		q: "Do you work with businesses outside India?",
		a: "Yes. We are based in Bangalore and have run marketing in 12+ countries. The brief is matched on category and market, not on postcode.",
	},
	{
		q: "What do you need from us to start?",
		a: "Viewer access to whatever is already running: ad accounts, GA4, and ideally the CRM. We do not run blind, and an audit without account history is guesswork.",
	},
	{
		q: "Will you tell us if we are not a good fit?",
		a: "Yes, and it happens. Pre product market fit businesses, categories with almost no search demand, and budgets too small for an algorithm to learn on are all cases where taking the work would cost you a quarter and cost us a reference.",
	},
	{
		q: "Are we locked into a long contract?",
		a: "No. The commitment worth making is to a time horizon rather than a contract. Organic work needs a couple of quarters to be judged fairly, and we would rather you understood that than signed for it.",
	},
];
