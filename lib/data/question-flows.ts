/**
 * The question flows behind the brief modal on frameleads.com.
 *
 * ── Where these questions come from, and why that matters ─────────────────
 *
 * A completed brief is forwarded to the partner platform that distributes
 * it, and that platform stores its own question set per category. It keeps
 * an answer only when the key is one its category actually asks for, and
 * discards the rest without complaint. So these are not questions somebody
 * wrote for this site: they are the partner's questions for the category the
 * service maps to, reproduced here exactly.
 *
 * They were generated from the live catalogue rather than typed, because a
 * single mistyped option value is an answer that silently vanishes:
 *
 *   curl https://app.leadyst.com/api/catalog/<category>
 *
 * `npm run verify-question-flows` re-fetches all of them and fails if any id
 * or option value here has fallen out of step. Run it after editing this
 * file, and the question ids and option values are the parts you may not
 * freely change — labels are ours to reword.
 *
 * ── The mapping lives in two places on purpose ────────────────────────────
 *
 * Which category a service posts into is decided by the Worker
 * (frameleads-api/src/endpoints/flowLead.ts, CATEGORY_BY_SERVICE), not by
 * the browser, so a crafted payload cannot file a brief under a category of
 * its choosing. The `category` recorded against each service below is a copy
 * of that decision, kept here so these questions can be checked against the
 * right catalogue entry. The two must agree; the verify script is what says
 * whether they do.
 *
 * ── Frameleads' own questions ─────────────────────────────────────────────
 *
 * Two things we want to know have no counterpart in any partner category, so
 * they would be thrown away if sent as answers. They travel in the note
 * instead, as prose a professional reads: the turnover band below, and the
 * free-text "what would make this a win" on the contact step. Anything added
 * to EXTRA_IDS is routed that way automatically.
 */

export type FlowOption = {
	value: string;
	label: string;
	/**
	 * A second line under the label. Optional, and only used by the paid
	 * landing-page flow (lib/data/ads-flow.ts), whose service picker has to
	 * say what each service covers. The sitewide modal ignores it.
	 */
	hint?: string;
	/**
	 * Hide behind a "show all" toggle. For a question with more options than
	 * anybody should have to read at once — the service picker and the
	 * industry list. The sitewide modal ignores it and shows everything.
	 */
	more?: boolean;
};

export type FlowQuestion = {
	/** The partner's answer key. Changing it orphans the answer. */
	id: string;
	label: string;
	help?: string;
	options: FlowOption[];
};

/**
 * Questions exactly as each partner category asks them, in its own order:
 * five written for the trade, then budget, timing and how-far-along, which
 * are shared across the whole catalogue.
 */
const CATEGORY_QUESTIONS: Record<string, FlowQuestion[]> = {
	"seo-services": [
		{
			id: "industry",
			label: "What does the business do?",
			help: "So the brief reaches someone who already knows your market.",
			options: [
				{ value: "real-estate", label: "Real estate or property" },
				{ value: "ecommerce", label: "D2C or e-commerce" },
				{ value: "saas", label: "B2B SaaS or software" },
				{ value: "healthcare", label: "Healthcare, clinics or diagnostics" },
				{ value: "education", label: "Education or edtech" },
				{ value: "finance", label: "Finance, fintech or insurance" },
				{ value: "professional", label: "Professional services (legal, consulting, CA)" },
				{ value: "hospitality", label: "Hospitality, F&B or travel" },
				{ value: "home-services", label: "Home services or interiors", more: true },
				{ value: "automotive", label: "Automotive", more: true },
				{ value: "manufacturing", label: "Manufacturing or industrial", more: true },
				{ value: "beauty", label: "Beauty, wellness or fitness", more: true },
				{ value: "fashion", label: "Jewellery or fashion", more: true },
				{ value: "retail", label: "Logistics or retail", more: true },
				{ value: "media", label: "Events, media or gaming", more: true },
				{ value: "other", label: "Something else", more: true },
			],
		},
		{
			id: "scope",
			label: "What kind of SEO work do you need?",
			options: [
				{ value: "audit", label: "An audit of where we stand" },
				{ value: "ongoing", label: "Ongoing SEO, month after month" },
				{ value: "technical", label: "Technical fixes on the site" },
				{ value: "local", label: "Show up in local searches and on Maps" },
				{ value: "recover", label: "Recover rankings or traffic we have lost" },
			],
		},
		{
			id: "reach",
			label: "Where do you need to be found?",
			options: [
				{ value: "local", label: "One city or neighbourhood" },
				{ value: "national", label: "Across the country" },
				{ value: "international", label: "Other countries too" },
			],
		},
		{
			id: "site",
			label: "What is the website like?",
			options: [
				{ value: "ecommerce", label: "An online store" },
				{ value: "lead", label: "A site that collects enquiries" },
				{ value: "brochure", label: "A few pages about the business" },
				{ value: "none", label: "There is no website yet" },
			],
		},
		{
			id: "before",
			label: "Has anyone worked on SEO before?",
			options: [
				{ value: "never", label: "No, never" },
				{ value: "past", label: "Yes, in the past" },
				{ value: "now", label: "Yes, somebody is doing it now" },
				{ value: "unsure", label: "Not sure what was done" },
			],
		},
		{
			id: "traffic",
			label: "Roughly how many visitors a month?",
			options: [
				{ value: "under1k", label: "Under 1,000" },
				{ value: "1k-10k", label: "1,000 to 10,000" },
				{ value: "over10k", label: "More than 10,000" },
				{ value: "unknown", label: "No idea" },
			],
		},
		{
			id: "turnover",
			label: "Roughly what is the business turning over?",
			options: [
				{ value: "prerevenue", label: "Pre-revenue, or close to it" },
				{ value: "under50l", label: "Under \u20B950 lakh a year" },
				{ value: "50l-5cr", label: "\u20B950 lakh to \u20B95 crore" },
				{ value: "5-25cr", label: "\u20B95 to 25 crore" },
				{ value: "over25cr", label: "Over \u20B925 crore" },
				{ value: "private", label: "I would rather not say" },
			],
		},
		{
			id: "budget",
			label: "What budget do you have in mind?",
			options: [
				{ value: "b1", label: "Under ₹10,000 a month" },
				{ value: "b2", label: "₹10,000 – ₹25,000 a month" },
				{ value: "b3", label: "₹25,000 – ₹50,000 a month" },
				{ value: "b4", label: "₹50,000 – ₹1 lakh a month" },
				{ value: "b5", label: "₹1 – 2 lakh a month" },
				{ value: "b6", label: "Over ₹2 lakh a month" },
				{ value: "open", label: "Not fixed — depends what it costs to do properly" },
			],
		},
		{
			id: "start",
			label: "When do you want the work to start?",
			options: [
				{ value: "now", label: "Straight away" },
				{ value: "2weeks", label: "Within two weeks" },
				{ value: "month", label: "Within a month or two" },
				{ value: "later", label: "Later than that, or no fixed date" },
			],
		},
		{
			id: "decided",
			label: "How far along are you?",
			options: [
				{ value: "ready", label: "Ready to hire — I just need the right person" },
				{ value: "comparing", label: "Comparing a few options before I decide" },
				{ value: "researching", label: "Early on, working out what this involves" },
			],
		},
	],
	"performance-marketing": [
		{
			id: "industry",
			label: "What does the business do?",
			help: "So the brief reaches someone who already knows your market.",
			options: [
				{ value: "real-estate", label: "Real estate or property" },
				{ value: "ecommerce", label: "D2C or e-commerce" },
				{ value: "saas", label: "B2B SaaS or software" },
				{ value: "healthcare", label: "Healthcare, clinics or diagnostics" },
				{ value: "education", label: "Education or edtech" },
				{ value: "finance", label: "Finance, fintech or insurance" },
				{ value: "professional", label: "Professional services (legal, consulting, CA)" },
				{ value: "hospitality", label: "Hospitality, F&B or travel" },
				{ value: "home-services", label: "Home services or interiors", more: true },
				{ value: "automotive", label: "Automotive", more: true },
				{ value: "manufacturing", label: "Manufacturing or industrial", more: true },
				{ value: "beauty", label: "Beauty, wellness or fitness", more: true },
				{ value: "fashion", label: "Jewellery or fashion", more: true },
				{ value: "retail", label: "Logistics or retail", more: true },
				{ value: "media", label: "Events, media or gaming", more: true },
				{ value: "other", label: "Something else", more: true },
			],
		},
		{
			id: "experience",
			label: "Have you run paid ads before?",
			options: [
				{ value: "never", label: "No, this would be the first time" },
				{ value: "past", label: "We have in the past, nothing running now" },
				{ value: "inhouse", label: "Yes, we run them ourselves" },
				{ value: "agency", label: "Yes, with an agency we are replacing" },
				{ value: "unmanaged", label: "They are running, but nobody is really managing them" },
			],
		},
		{
			id: "platforms",
			label: "Where do you want to advertise?",
			options: [
				{ value: "google", label: "Google Search and Shopping" },
				{ value: "meta", label: "Facebook and Instagram" },
				{ value: "both", label: "Both of those" },
				{ value: "video", label: "YouTube or short video" },
				{ value: "unsure", label: "Not sure — recommend what suits us" },
			],
		},
		{
			id: "spend",
			label: "What is the monthly ad budget?",
			options: [
				{ value: "under50k", label: "Under ₹50,000" },
				{ value: "50k-2l", label: "₹50,000 – ₹2 lakh" },
				{ value: "2l-10l", label: "₹2 – 10 lakh" },
				{ value: "over10l", label: "Over ₹10 lakh" },
				{ value: "unsure", label: "Not decided yet" },
			],
		},
		{
			id: "destination",
			label: "Where does the click go?",
			options: [
				{ value: "website", label: "Our website" },
				{ value: "landing", label: "A landing page, which may need building" },
				{ value: "app", label: "An app install" },
				{ value: "whatsapp", label: "WhatsApp or a phone call" },
			],
		},
		{
			id: "creative",
			label: "Who makes the ads themselves?",
			options: [
				{ value: "agency", label: "We need that done too" },
				{ value: "us", label: "We have creative ready" },
				{ value: "mixed", label: "Some of it" },
			],
		},
		{
			id: "tracking",
			label: "Is conversion tracking set up?",
			options: [
				{ value: "yes", label: "Yes, and we trust the numbers" },
				{ value: "partly", label: "Set up, but we do not trust it" },
				{ value: "no", label: "No" },
				{ value: "unsure", label: "Not sure" },
			],
		},
		{
			id: "turnover",
			label: "Roughly what is the business turning over?",
			options: [
				{ value: "prerevenue", label: "Pre-revenue, or close to it" },
				{ value: "under50l", label: "Under \u20B950 lakh a year" },
				{ value: "50l-5cr", label: "\u20B950 lakh to \u20B95 crore" },
				{ value: "5-25cr", label: "\u20B95 to 25 crore" },
				{ value: "over25cr", label: "Over \u20B925 crore" },
				{ value: "private", label: "I would rather not say" },
			],
		},
		{
			id: "budget",
			label: "What budget do you have in mind?",
			options: [
				{ value: "b1", label: "Under ₹10,000 a month" },
				{ value: "b2", label: "₹10,000 – ₹25,000 a month" },
				{ value: "b3", label: "₹25,000 – ₹50,000 a month" },
				{ value: "b4", label: "₹50,000 – ₹1 lakh a month" },
				{ value: "b5", label: "₹1 – 2 lakh a month" },
				{ value: "b6", label: "Over ₹2 lakh a month" },
				{ value: "open", label: "Not fixed — depends what it costs to do properly" },
			],
		},
		{
			id: "start",
			label: "When do you want the work to start?",
			options: [
				{ value: "now", label: "Straight away" },
				{ value: "2weeks", label: "Within two weeks" },
				{ value: "month", label: "Within a month or two" },
				{ value: "later", label: "Later than that, or no fixed date" },
			],
		},
		{
			id: "decided",
			label: "How far along are you?",
			options: [
				{ value: "ready", label: "Ready to hire — I just need the right person" },
				{ value: "comparing", label: "Comparing a few options before I decide" },
				{ value: "researching", label: "Early on, working out what this involves" },
			],
		},
	],
	"content-marketing": [
		{
			id: "industry",
			label: "What does the business do?",
			help: "So the brief reaches someone who already knows your market.",
			options: [
				{ value: "real-estate", label: "Real estate or property" },
				{ value: "ecommerce", label: "D2C or e-commerce" },
				{ value: "saas", label: "B2B SaaS or software" },
				{ value: "healthcare", label: "Healthcare, clinics or diagnostics" },
				{ value: "education", label: "Education or edtech" },
				{ value: "finance", label: "Finance, fintech or insurance" },
				{ value: "professional", label: "Professional services (legal, consulting, CA)" },
				{ value: "hospitality", label: "Hospitality, F&B or travel" },
				{ value: "home-services", label: "Home services or interiors", more: true },
				{ value: "automotive", label: "Automotive", more: true },
				{ value: "manufacturing", label: "Manufacturing or industrial", more: true },
				{ value: "beauty", label: "Beauty, wellness or fitness", more: true },
				{ value: "fashion", label: "Jewellery or fashion", more: true },
				{ value: "retail", label: "Logistics or retail", more: true },
				{ value: "media", label: "Events, media or gaming", more: true },
				{ value: "other", label: "Something else", more: true },
			],
		},
		{
			id: "experience",
			label: "Has anyone produced content for you before?",
			options: [
				{ value: "never", label: "No, nothing published yet" },
				{ value: "past", label: "We did, then it stopped" },
				{ value: "inhouse", label: "Yes, we write it ourselves" },
				{ value: "agency", label: "Yes, a freelancer or agency does it" },
			],
		},
		{
			id: "scope",
			label: "What do you need written?",
			options: [
				{ value: "blog", label: "Blog articles, regularly" },
				{ value: "website", label: "Website and landing page copy" },
				{ value: "strategy", label: "A content plan, before anything is written" },
				{ value: "sales", label: "Material the sales team can send" },
				{ value: "distribution", label: "Getting what we write in front of people" },
			],
		},
		{
			id: "volume",
			label: "How much, each month?",
			options: [
				{ value: "1-2", label: "One or two pieces" },
				{ value: "3-6", label: "Three to six" },
				{ value: "7+", label: "More than six" },
				{ value: "project", label: "A one-off project, not monthly" },
			],
		},
		{
			id: "purpose",
			label: "What is it for?",
			options: [
				{ value: "seo", label: "Being found in search" },
				{ value: "authority", label: "Looking like the expert" },
				{ value: "sales", label: "Helping close sales" },
				{ value: "all", label: "All of those" },
			],
		},
		{
			id: "subject",
			label: "How technical is the subject?",
			options: [
				{ value: "specialist", label: "Specialist — a writer will need briefing" },
				{ value: "general", label: "Ordinary business subjects" },
				{ value: "regulated", label: "Regulated, and accuracy matters" },
			],
		},
		{
			id: "who",
			label: "Who writes it today?",
			options: [
				{ value: "nobody", label: "Nobody" },
				{ value: "founder", label: "The founder, when there is time" },
				{ value: "freelancer", label: "A freelancer we are replacing" },
				{ value: "team", label: "An in-house team that needs help" },
			],
		},
		{
			id: "turnover",
			label: "Roughly what is the business turning over?",
			options: [
				{ value: "prerevenue", label: "Pre-revenue, or close to it" },
				{ value: "under50l", label: "Under \u20B950 lakh a year" },
				{ value: "50l-5cr", label: "\u20B950 lakh to \u20B95 crore" },
				{ value: "5-25cr", label: "\u20B95 to 25 crore" },
				{ value: "over25cr", label: "Over \u20B925 crore" },
				{ value: "private", label: "I would rather not say" },
			],
		},
		{
			id: "budget",
			label: "What budget do you have in mind?",
			options: [
				{ value: "b1", label: "Under ₹10,000 a month" },
				{ value: "b2", label: "₹10,000 – ₹25,000 a month" },
				{ value: "b3", label: "₹25,000 – ₹50,000 a month" },
				{ value: "b4", label: "₹50,000 – ₹1 lakh a month" },
				{ value: "b5", label: "₹1 – 2 lakh a month" },
				{ value: "b6", label: "Over ₹2 lakh a month" },
				{ value: "open", label: "Not fixed — depends what it costs to do properly" },
			],
		},
		{
			id: "start",
			label: "When do you want the work to start?",
			options: [
				{ value: "now", label: "Straight away" },
				{ value: "2weeks", label: "Within two weeks" },
				{ value: "month", label: "Within a month or two" },
				{ value: "later", label: "Later than that, or no fixed date" },
			],
		},
		{
			id: "decided",
			label: "How far along are you?",
			options: [
				{ value: "ready", label: "Ready to hire — I just need the right person" },
				{ value: "comparing", label: "Comparing a few options before I decide" },
				{ value: "researching", label: "Early on, working out what this involves" },
			],
		},
	],
	"social-media-marketing": [
		{
			id: "industry",
			label: "What does the business do?",
			help: "So the brief reaches someone who already knows your market.",
			options: [
				{ value: "real-estate", label: "Real estate or property" },
				{ value: "ecommerce", label: "D2C or e-commerce" },
				{ value: "saas", label: "B2B SaaS or software" },
				{ value: "healthcare", label: "Healthcare, clinics or diagnostics" },
				{ value: "education", label: "Education or edtech" },
				{ value: "finance", label: "Finance, fintech or insurance" },
				{ value: "professional", label: "Professional services (legal, consulting, CA)" },
				{ value: "hospitality", label: "Hospitality, F&B or travel" },
				{ value: "home-services", label: "Home services or interiors", more: true },
				{ value: "automotive", label: "Automotive", more: true },
				{ value: "manufacturing", label: "Manufacturing or industrial", more: true },
				{ value: "beauty", label: "Beauty, wellness or fitness", more: true },
				{ value: "fashion", label: "Jewellery or fashion", more: true },
				{ value: "retail", label: "Logistics or retail", more: true },
				{ value: "media", label: "Events, media or gaming", more: true },
				{ value: "other", label: "Something else", more: true },
			],
		},
		{
			id: "experience",
			label: "Has anyone run your social accounts before?",
			options: [
				{ value: "never", label: "No, new or dormant accounts" },
				{ value: "past", label: "We did, then it stopped" },
				{ value: "inhouse", label: "Yes, in-house" },
				{ value: "agency", label: "Yes, an agency we are replacing" },
			],
		},
		{
			id: "scope",
			label: "What should they do on social?",
			options: [
				{ value: "management", label: "Run the accounts for us" },
				{ value: "content", label: "Make the posts, we will publish" },
				{ value: "ads", label: "Paid social campaigns" },
				{ value: "growth", label: "Grow the following" },
				{ value: "strategy", label: "A plan we can follow ourselves" },
			],
		},
		{
			id: "platforms",
			label: "Which platforms matter?",
			options: [
				{ value: "instagram", label: "Instagram" },
				{ value: "linkedin", label: "LinkedIn" },
				{ value: "facebook", label: "Facebook" },
				{ value: "youtube", label: "YouTube or short video" },
				{ value: "several", label: "Several of these" },
			],
		},
		{
			id: "cadence",
			label: "How often should something go out?",
			options: [
				{ value: "daily", label: "Most days" },
				{ value: "weekly", label: "A few times a week" },
				{ value: "fortnightly", label: "Once a week or so" },
				{ value: "unsure", label: "Whatever is sensible" },
			],
		},
		{
			id: "assets",
			label: "What do you have to work with?",
			options: [
				{ value: "plenty", label: "Photos, video and a brand to follow" },
				{ value: "some", label: "A logo and a few photos" },
				{ value: "none", label: "Nothing — it all needs shooting" },
			],
		},
		{
			id: "market",
			label: "Who are you talking to?",
			options: [
				{ value: "b2b", label: "Other businesses" },
				{ value: "b2c", label: "Consumers" },
				{ value: "local", label: "People in one city" },
			],
		},
		{
			id: "turnover",
			label: "Roughly what is the business turning over?",
			options: [
				{ value: "prerevenue", label: "Pre-revenue, or close to it" },
				{ value: "under50l", label: "Under \u20B950 lakh a year" },
				{ value: "50l-5cr", label: "\u20B950 lakh to \u20B95 crore" },
				{ value: "5-25cr", label: "\u20B95 to 25 crore" },
				{ value: "over25cr", label: "Over \u20B925 crore" },
				{ value: "private", label: "I would rather not say" },
			],
		},
		{
			id: "budget",
			label: "What budget do you have in mind?",
			options: [
				{ value: "b1", label: "Under ₹10,000 a month" },
				{ value: "b2", label: "₹10,000 – ₹25,000 a month" },
				{ value: "b3", label: "₹25,000 – ₹50,000 a month" },
				{ value: "b4", label: "₹50,000 – ₹1 lakh a month" },
				{ value: "b5", label: "₹1 – 2 lakh a month" },
				{ value: "b6", label: "Over ₹2 lakh a month" },
				{ value: "open", label: "Not fixed — depends what it costs to do properly" },
			],
		},
		{
			id: "start",
			label: "When do you want the work to start?",
			options: [
				{ value: "now", label: "Straight away" },
				{ value: "2weeks", label: "Within two weeks" },
				{ value: "month", label: "Within a month or two" },
				{ value: "later", label: "Later than that, or no fixed date" },
			],
		},
		{
			id: "decided",
			label: "How far along are you?",
			options: [
				{ value: "ready", label: "Ready to hire — I just need the right person" },
				{ value: "comparing", label: "Comparing a few options before I decide" },
				{ value: "researching", label: "Early on, working out what this involves" },
			],
		},
	],
	"email-marketing": [
		{
			id: "industry",
			label: "What does the business do?",
			help: "So the brief reaches someone who already knows your market.",
			options: [
				{ value: "real-estate", label: "Real estate or property" },
				{ value: "ecommerce", label: "D2C or e-commerce" },
				{ value: "saas", label: "B2B SaaS or software" },
				{ value: "healthcare", label: "Healthcare, clinics or diagnostics" },
				{ value: "education", label: "Education or edtech" },
				{ value: "finance", label: "Finance, fintech or insurance" },
				{ value: "professional", label: "Professional services (legal, consulting, CA)" },
				{ value: "hospitality", label: "Hospitality, F&B or travel" },
				{ value: "home-services", label: "Home services or interiors", more: true },
				{ value: "automotive", label: "Automotive", more: true },
				{ value: "manufacturing", label: "Manufacturing or industrial", more: true },
				{ value: "beauty", label: "Beauty, wellness or fitness", more: true },
				{ value: "fashion", label: "Jewellery or fashion", more: true },
				{ value: "retail", label: "Logistics or retail", more: true },
				{ value: "media", label: "Events, media or gaming", more: true },
				{ value: "other", label: "Something else", more: true },
			],
		},
		{
			id: "experience",
			label: "Have you sent email campaigns before?",
			options: [
				{ value: "never", label: "No, never" },
				{ value: "past", label: "We did, then it stopped" },
				{ value: "sending", label: "Yes, and we want it done better" },
			],
		},
		{
			id: "scope",
			label: "What do you need from email?",
			options: [
				{ value: "campaigns", label: "Campaigns sent regularly" },
				{ value: "automation", label: "Automated sequences that run themselves" },
				{ value: "newsletter", label: "A newsletter" },
				{ value: "migration", label: "Move to a different platform" },
				{ value: "fix", label: "Fix deliverability — mail is going to spam" },
			],
		},
		{
			id: "list",
			label: "How big is the list?",
			options: [
				{ value: "under1k", label: "Under 1,000" },
				{ value: "1k-10k", label: "1,000 to 10,000" },
				{ value: "10k-50k", label: "10,000 to 50,000" },
				{ value: "over50k", label: "More than 50,000" },
				{ value: "none", label: "We do not have one yet" },
			],
		},
		{
			id: "platform",
			label: "What do you send with?",
			options: [
				{ value: "mailchimp", label: "Mailchimp, Brevo or similar" },
				{ value: "klaviyo", label: "Klaviyo or another store platform" },
				{ value: "crm", label: "A CRM such as HubSpot or Zoho" },
				{ value: "none", label: "Nothing yet" },
			],
		},
		{
			id: "business",
			label: "What kind of business is it?",
			options: [
				{ value: "ecommerce", label: "An online store" },
				{ value: "b2b", label: "B2B, with a sales team" },
				{ value: "services", label: "A service business" },
				{ value: "media", label: "Media or a community" },
			],
		},
		{
			id: "frequency",
			label: "How often would you send?",
			options: [
				{ value: "weekly", label: "Weekly or more" },
				{ value: "monthly", label: "Monthly" },
				{ value: "occasional", label: "Only when there is news" },
			],
		},
		{
			id: "turnover",
			label: "Roughly what is the business turning over?",
			options: [
				{ value: "prerevenue", label: "Pre-revenue, or close to it" },
				{ value: "under50l", label: "Under \u20B950 lakh a year" },
				{ value: "50l-5cr", label: "\u20B950 lakh to \u20B95 crore" },
				{ value: "5-25cr", label: "\u20B95 to 25 crore" },
				{ value: "over25cr", label: "Over \u20B925 crore" },
				{ value: "private", label: "I would rather not say" },
			],
		},
		{
			id: "budget",
			label: "What budget do you have in mind?",
			options: [
				{ value: "b1", label: "Under ₹10,000 a month" },
				{ value: "b2", label: "₹10,000 – ₹25,000 a month" },
				{ value: "b3", label: "₹25,000 – ₹50,000 a month" },
				{ value: "b4", label: "₹50,000 – ₹1 lakh a month" },
				{ value: "b5", label: "₹1 – 2 lakh a month" },
				{ value: "b6", label: "Over ₹2 lakh a month" },
				{ value: "open", label: "Not fixed — depends what it costs to do properly" },
			],
		},
		{
			id: "start",
			label: "When do you want the work to start?",
			options: [
				{ value: "now", label: "Straight away" },
				{ value: "2weeks", label: "Within two weeks" },
				{ value: "month", label: "Within a month or two" },
				{ value: "later", label: "Later than that, or no fixed date" },
			],
		},
		{
			id: "decided",
			label: "How far along are you?",
			options: [
				{ value: "ready", label: "Ready to hire — I just need the right person" },
				{ value: "comparing", label: "Comparing a few options before I decide" },
				{ value: "researching", label: "Early on, working out what this involves" },
			],
		},
	],
	"digital-marketing": [
		{
			id: "industry",
			label: "What does the business do?",
			help: "So the brief reaches someone who already knows your market.",
			options: [
				{ value: "real-estate", label: "Real estate or property" },
				{ value: "ecommerce", label: "D2C or e-commerce" },
				{ value: "saas", label: "B2B SaaS or software" },
				{ value: "healthcare", label: "Healthcare, clinics or diagnostics" },
				{ value: "education", label: "Education or edtech" },
				{ value: "finance", label: "Finance, fintech or insurance" },
				{ value: "professional", label: "Professional services (legal, consulting, CA)" },
				{ value: "hospitality", label: "Hospitality, F&B or travel" },
				{ value: "home-services", label: "Home services or interiors", more: true },
				{ value: "automotive", label: "Automotive", more: true },
				{ value: "manufacturing", label: "Manufacturing or industrial", more: true },
				{ value: "beauty", label: "Beauty, wellness or fitness", more: true },
				{ value: "fashion", label: "Jewellery or fashion", more: true },
				{ value: "retail", label: "Logistics or retail", more: true },
				{ value: "media", label: "Events, media or gaming", more: true },
				{ value: "other", label: "Something else", more: true },
			],
		},
		{
			id: "goal",
			label: "What do you want the marketing to do?",
			options: [
				{ value: "leads", label: "Bring in enquiries or leads" },
				{ value: "sales", label: "Sell more online" },
				{ value: "awareness", label: "Get the name known" },
				{ value: "everything", label: "All of it — we need a proper plan" },
				{ value: "unsure", label: "Not sure — I want somebody to advise" },
			],
		},
		{
			id: "market",
			label: "Who are you selling to?",
			options: [
				{ value: "b2b", label: "Other businesses" },
				{ value: "b2c", label: "Consumers" },
				{ value: "both", label: "Both" },
			],
		},
		{
			id: "doing",
			label: "What is running at the moment?",
			options: [
				{ value: "nothing", label: "Nothing much" },
				{ value: "ads", label: "Paid ads" },
				{ value: "organic", label: "Social and content, unpaid" },
				{ value: "mixed", label: "A bit of everything" },
			],
		},
		{
			id: "who",
			label: "Who looks after it today?",
			options: [
				{ value: "nobody", label: "Nobody, really" },
				{ value: "founder", label: "The founder, between other things" },
				{ value: "inhouse", label: "Somebody in-house" },
				{ value: "agency", label: "An agency we are replacing" },
			],
		},
		{
			id: "spend",
			label: "What do you spend on ads each month?",
			options: [
				{ value: "none", label: "Nothing yet" },
				{ value: "under50k", label: "Under ₹50,000" },
				{ value: "50k-2l", label: "₹50,000 – ₹2 lakh" },
				{ value: "over2l", label: "Over ₹2 lakh" },
			],
		},
		{
			id: "turnover",
			label: "Roughly what is the business turning over?",
			options: [
				{ value: "prerevenue", label: "Pre-revenue, or close to it" },
				{ value: "under50l", label: "Under \u20B950 lakh a year" },
				{ value: "50l-5cr", label: "\u20B950 lakh to \u20B95 crore" },
				{ value: "5-25cr", label: "\u20B95 to 25 crore" },
				{ value: "over25cr", label: "Over \u20B925 crore" },
				{ value: "private", label: "I would rather not say" },
			],
		},
		{
			id: "budget",
			label: "What budget do you have in mind?",
			options: [
				{ value: "b1", label: "Under ₹10,000 a month" },
				{ value: "b2", label: "₹10,000 – ₹25,000 a month" },
				{ value: "b3", label: "₹25,000 – ₹50,000 a month" },
				{ value: "b4", label: "₹50,000 – ₹1 lakh a month" },
				{ value: "b5", label: "₹1 – 2 lakh a month" },
				{ value: "b6", label: "Over ₹2 lakh a month" },
				{ value: "open", label: "Not fixed — depends what it costs to do properly" },
			],
		},
		{
			id: "start",
			label: "When do you want the work to start?",
			options: [
				{ value: "now", label: "Straight away" },
				{ value: "2weeks", label: "Within two weeks" },
				{ value: "month", label: "Within a month or two" },
				{ value: "later", label: "Later than that, or no fixed date" },
			],
		},
		{
			id: "decided",
			label: "How far along are you?",
			options: [
				{ value: "ready", label: "Ready to hire — I just need the right person" },
				{ value: "comparing", label: "Comparing a few options before I decide" },
				{ value: "researching", label: "Early on, working out what this involves" },
			],
		},
	],
	"marketing-analytics": [
		{
			id: "industry",
			label: "What does the business do?",
			help: "So the brief reaches someone who already knows your market.",
			options: [
				{ value: "real-estate", label: "Real estate or property" },
				{ value: "ecommerce", label: "D2C or e-commerce" },
				{ value: "saas", label: "B2B SaaS or software" },
				{ value: "healthcare", label: "Healthcare, clinics or diagnostics" },
				{ value: "education", label: "Education or edtech" },
				{ value: "finance", label: "Finance, fintech or insurance" },
				{ value: "professional", label: "Professional services (legal, consulting, CA)" },
				{ value: "hospitality", label: "Hospitality, F&B or travel" },
				{ value: "home-services", label: "Home services or interiors", more: true },
				{ value: "automotive", label: "Automotive", more: true },
				{ value: "manufacturing", label: "Manufacturing or industrial", more: true },
				{ value: "beauty", label: "Beauty, wellness or fitness", more: true },
				{ value: "fashion", label: "Jewellery or fashion", more: true },
				{ value: "retail", label: "Logistics or retail", more: true },
				{ value: "media", label: "Events, media or gaming", more: true },
				{ value: "other", label: "Something else", more: true },
			],
		},
		{
			id: "experience",
			label: "Has anyone set up your tracking before?",
			options: [
				{ value: "never", label: "No, nothing is set up" },
				{ value: "left", label: "Somebody did, and they have since left" },
				{ value: "untrusted", label: "It is set up, but we do not trust the numbers" },
				{ value: "working", label: "It works, we want more from it" },
			],
		},
		{
			id: "scope",
			label: "What do you need measured?",
			options: [
				{ value: "tracking", label: "Tracking set up properly" },
				{ value: "attribution", label: "Work out what is actually driving sales" },
				{ value: "dashboards", label: "Dashboards the team can read" },
				{ value: "cro", label: "Improve the rate at which visitors convert" },
				{ value: "audit", label: "Check whether what we have is right" },
			],
		},
		{
			id: "stack",
			label: "What are you using?",
			options: [
				{ value: "ga4", label: "Google Analytics" },
				{ value: "ga4-ads", label: "Analytics and ad platforms" },
				{ value: "crm", label: "Analytics plus a CRM" },
				{ value: "none", label: "Nothing reliable" },
			],
		},
		{
			id: "scale",
			label: "How much is riding on it?",
			options: [
				{ value: "small", label: "A small spend, getting started" },
				{ value: "medium", label: "A meaningful monthly spend" },
				{ value: "large", label: "A large spend across several channels" },
			],
		},
		{
			id: "problem",
			label: "What is wrong today?",
			options: [
				{ value: "numbers", label: "The numbers do not agree with each other" },
				{ value: "blind", label: "We cannot see what works" },
				{ value: "reporting", label: "Reporting takes too long by hand" },
				{ value: "nothing", label: "Nothing is wrong — we want to do it properly" },
			],
		},
		{
			id: "ongoing",
			label: "One-off or ongoing?",
			options: [
				{ value: "ongoing", label: "Ongoing" },
				{ value: "oneoff", label: "A one-off piece of work" },
				{ value: "unsure", label: "Not sure yet" },
			],
		},
		{
			id: "turnover",
			label: "Roughly what is the business turning over?",
			options: [
				{ value: "prerevenue", label: "Pre-revenue, or close to it" },
				{ value: "under50l", label: "Under \u20B950 lakh a year" },
				{ value: "50l-5cr", label: "\u20B950 lakh to \u20B95 crore" },
				{ value: "5-25cr", label: "\u20B95 to 25 crore" },
				{ value: "over25cr", label: "Over \u20B925 crore" },
				{ value: "private", label: "I would rather not say" },
			],
		},
		{
			id: "budget",
			label: "What budget do you have in mind?",
			options: [
				{ value: "b1", label: "Under ₹5,000" },
				{ value: "b2", label: "₹5,000 – ₹15,000" },
				{ value: "b3", label: "₹15,000 – ₹40,000" },
				{ value: "b4", label: "₹40,000 – ₹1 lakh" },
				{ value: "b5", label: "₹1 – 3 lakh" },
				{ value: "b6", label: "Over ₹3 lakh" },
				{ value: "open", label: "Not fixed — depends what it costs to do properly" },
			],
		},
		{
			id: "start",
			label: "When do you want the work to start?",
			options: [
				{ value: "now", label: "Straight away" },
				{ value: "2weeks", label: "Within two weeks" },
				{ value: "month", label: "Within a month or two" },
				{ value: "later", label: "Later than that, or no fixed date" },
			],
		},
		{
			id: "decided",
			label: "How far along are you?",
			options: [
				{ value: "ready", label: "Ready to hire — I just need the right person" },
				{ value: "comparing", label: "Comparing a few options before I decide" },
				{ value: "researching", label: "Early on, working out what this involves" },
			],
		},
	],
	"branding-strategy": [
		{
			id: "industry",
			label: "What does the business do?",
			help: "So the brief reaches someone who already knows your market.",
			options: [
				{ value: "real-estate", label: "Real estate or property" },
				{ value: "ecommerce", label: "D2C or e-commerce" },
				{ value: "saas", label: "B2B SaaS or software" },
				{ value: "healthcare", label: "Healthcare, clinics or diagnostics" },
				{ value: "education", label: "Education or edtech" },
				{ value: "finance", label: "Finance, fintech or insurance" },
				{ value: "professional", label: "Professional services (legal, consulting, CA)" },
				{ value: "hospitality", label: "Hospitality, F&B or travel" },
				{ value: "home-services", label: "Home services or interiors", more: true },
				{ value: "automotive", label: "Automotive", more: true },
				{ value: "manufacturing", label: "Manufacturing or industrial", more: true },
				{ value: "beauty", label: "Beauty, wellness or fitness", more: true },
				{ value: "fashion", label: "Jewellery or fashion", more: true },
				{ value: "retail", label: "Logistics or retail", more: true },
				{ value: "media", label: "Events, media or gaming", more: true },
				{ value: "other", label: "Something else", more: true },
			],
		},
		{
			id: "scope",
			label: "What part of the brand needs work?",
			options: [
				{ value: "identity", label: "A logo and a visual identity" },
				{ value: "positioning", label: "Positioning — what we stand for and say" },
				{ value: "rebrand", label: "A full rebrand of something that exists" },
				{ value: "guidelines", label: "Brand guidelines for the team to follow" },
				{ value: "naming", label: "A name" },
			],
		},
		{
			id: "stage",
			label: "Where is the business?",
			options: [
				{ value: "prelaunch", label: "Not launched yet" },
				{ value: "early", label: "Trading, but early" },
				{ value: "established", label: "Established and changing direction" },
				{ value: "funded", label: "Recently funded or scaling" },
			],
		},
		{
			id: "have",
			label: "What exists today?",
			options: [
				{ value: "nothing", label: "Nothing at all" },
				{ value: "logo", label: "A logo somebody made quickly" },
				{ value: "full", label: "A full brand that no longer fits" },
			],
		},
		{
			id: "apply",
			label: "Where does the brand have to work?",
			options: [
				{ value: "digital", label: "Website and social" },
				{ value: "print", label: "Packaging, print and signage too" },
				{ value: "retail", label: "A shop, a space or a vehicle fleet" },
				{ value: "all", label: "Everywhere" },
			],
		},
		{
			id: "decider",
			label: "Who signs it off?",
			options: [
				{ value: "founder", label: "One founder" },
				{ value: "small", label: "Two or three of us" },
				{ value: "board", label: "A board or a committee" },
			],
		},
		{
			id: "turnover",
			label: "Roughly what is the business turning over?",
			options: [
				{ value: "prerevenue", label: "Pre-revenue, or close to it" },
				{ value: "under50l", label: "Under \u20B950 lakh a year" },
				{ value: "50l-5cr", label: "\u20B950 lakh to \u20B95 crore" },
				{ value: "5-25cr", label: "\u20B95 to 25 crore" },
				{ value: "over25cr", label: "Over \u20B925 crore" },
				{ value: "private", label: "I would rather not say" },
			],
		},
		{
			id: "budget",
			label: "What budget do you have in mind?",
			options: [
				{ value: "b1", label: "Under ₹10,000" },
				{ value: "b2", label: "₹10,000 – ₹25,000" },
				{ value: "b3", label: "₹25,000 – ₹50,000" },
				{ value: "b4", label: "₹50,000 – ₹1 lakh" },
				{ value: "b5", label: "₹1 – 2 lakh" },
				{ value: "b6", label: "Over ₹2 lakh" },
				{ value: "open", label: "Not fixed — depends what it costs to do properly" },
			],
		},
		{
			id: "start",
			label: "When do you want the work to start?",
			options: [
				{ value: "now", label: "Straight away" },
				{ value: "2weeks", label: "Within two weeks" },
				{ value: "month", label: "Within a month or two" },
				{ value: "later", label: "Later than that, or no fixed date" },
			],
		},
		{
			id: "decided",
			label: "How far along are you?",
			options: [
				{ value: "ready", label: "Ready to hire — I just need the right person" },
				{ value: "comparing", label: "Comparing a few options before I decide" },
				{ value: "researching", label: "Early on, working out what this involves" },
			],
		},
	],
	"website-development": [
		{
			id: "industry",
			label: "What does the business do?",
			help: "So the brief reaches someone who already knows your market.",
			options: [
				{ value: "real-estate", label: "Real estate or property" },
				{ value: "ecommerce", label: "D2C or e-commerce" },
				{ value: "saas", label: "B2B SaaS or software" },
				{ value: "healthcare", label: "Healthcare, clinics or diagnostics" },
				{ value: "education", label: "Education or edtech" },
				{ value: "finance", label: "Finance, fintech or insurance" },
				{ value: "professional", label: "Professional services (legal, consulting, CA)" },
				{ value: "hospitality", label: "Hospitality, F&B or travel" },
				{ value: "home-services", label: "Home services or interiors", more: true },
				{ value: "automotive", label: "Automotive", more: true },
				{ value: "manufacturing", label: "Manufacturing or industrial", more: true },
				{ value: "beauty", label: "Beauty, wellness or fitness", more: true },
				{ value: "fashion", label: "Jewellery or fashion", more: true },
				{ value: "retail", label: "Logistics or retail", more: true },
				{ value: "media", label: "Events, media or gaming", more: true },
				{ value: "other", label: "Something else", more: true },
			],
		},
		{
			id: "scope",
			label: "What needs building?",
			options: [
				{ value: "from-design", label: "Build a site from designs we already have" },
				{ value: "new", label: "Design and build a new site" },
				{ value: "fix", label: "Fix or extend a site we already have" },
				{ value: "maintenance", label: "Ongoing maintenance and updates" },
				{ value: "unsure", label: "Not sure — I want a developer to advise" },
			],
		},
		{
			id: "platform",
			label: "What is it built on, or what should it be built on?",
			options: [
				{ value: "wordpress", label: "WordPress" },
				{ value: "webflow", label: "Webflow or a similar builder" },
				{ value: "custom", label: "A custom build — React, Next.js or similar" },
				{ value: "other", label: "Something else, or an older system" },
				{ value: "unsure", label: "Not sure" },
			],
		},
		{
			id: "designs",
			label: "Are the designs done?",
			options: [
				{ value: "ready", label: "Yes, ready to hand over" },
				{ value: "partly", label: "Partly — some screens are done" },
				{ value: "no", label: "No, the developer will need to design it too" },
			],
		},
		{
			id: "features",
			label: "What does it need to do beyond pages of content?",
			options: [
				{ value: "payments", label: "Take payments or run a shop" },
				{ value: "accounts", label: "Log-ins and user accounts" },
				{ value: "bookings", label: "Bookings or appointments" },
				{ value: "integrations", label: "Connect to a CRM or other software" },
				{ value: "none", label: "None of these" },
			],
		},
		{
			id: "after",
			label: "What happens after it goes live?",
			options: [
				{ value: "retainer", label: "We want the same team on a monthly arrangement" },
				{ value: "occasional", label: "Occasional changes, paid as they come" },
				{ value: "handover", label: "Hand it over to us and we will run it" },
				{ value: "unsure", label: "Not decided yet" },
			],
		},
		{
			id: "turnover",
			label: "Roughly what is the business turning over?",
			options: [
				{ value: "prerevenue", label: "Pre-revenue, or close to it" },
				{ value: "under50l", label: "Under \u20B950 lakh a year" },
				{ value: "50l-5cr", label: "\u20B950 lakh to \u20B95 crore" },
				{ value: "5-25cr", label: "\u20B95 to 25 crore" },
				{ value: "over25cr", label: "Over \u20B925 crore" },
				{ value: "private", label: "I would rather not say" },
			],
		},
		{
			id: "budget",
			label: "What budget do you have in mind?",
			options: [
				{ value: "b1", label: "Under ₹25,000" },
				{ value: "b2", label: "₹25,000 – ₹50,000" },
				{ value: "b3", label: "₹50,000 – ₹1 lakh" },
				{ value: "b4", label: "₹1 – 2.5 lakh" },
				{ value: "b5", label: "₹2.5 – 5 lakh" },
				{ value: "b6", label: "Over ₹5 lakh" },
				{ value: "open", label: "Not fixed — depends what it costs to do properly" },
			],
		},
		{
			id: "start",
			label: "When do you want the work to start?",
			options: [
				{ value: "now", label: "Straight away" },
				{ value: "2weeks", label: "Within two weeks" },
				{ value: "month", label: "Within a month or two" },
				{ value: "later", label: "Later than that, or no fixed date" },
			],
		},
		{
			id: "decided",
			label: "How far along are you?",
			options: [
				{ value: "ready", label: "Ready to hire — I just need the right person" },
				{ value: "comparing", label: "Comparing a few options before I decide" },
				{ value: "researching", label: "Early on, working out what this involves" },
			],
		},
	],
};


/**
 * Which answers are ours and must travel as `extras` rather than `answers`.
 * The partner would discard them; the Worker renders them into the note.
 *
 * Empty, and worth keeping empty on purpose. Turnover was the one entry and
 * is now a question the partner's own categories ask, so it travels as an
 * answer, lands in a field and can be filtered and counted — which prose in
 * the note never could. The set stays because the next question we invent
 * before they ask it belongs here, and finding this comment then is cheaper
 * than rediscovering why a brief arrived with an answer missing.
 */
export const EXTRA_IDS = new Set<string>([]);

/** The free-text ask on the contact step. Optional, and ours as well. */
export const GOAL_FIELD = {
	id: "goal90",
	label: "What would make the next 90 days a win?",
	placeholder:
		"Optional \u2014 e.g. \u201C30 qualified demos a month\u201D, \u201Cstop paying \u20B94,000 a lead\u201D, \u201Crank for our category before the funding round\u201D",
} as const;

export type ServiceFlow = {
	/** The Frameleads service id the flow was opened on. */
	service: string;
	/**
	 * The partner category this service's brief posts into. A copy of the
	 * Worker's own map; see the header.
	 */
	category: string;
	/** What to call this service on screen. */
	label: string;
	/** Every step, in order, ours interleaved with the partner's. */
	questions: FlowQuestion[];
};

const SERVICE_MAP: Record<string, { category: string; label: string }> = {
	/* The general set, for a page that is not about one service — the
	   homepage, /contact, a blog post. Mirrors the Worker's fallback
	   category, so a brief from one of those pages is filed the same way
	   whether the browser names the service or not. */
	"digital-marketing": { category: "digital-marketing", label: "Digital marketing" },
	"seo-services": { category: "seo-services", label: "SEO" },
	"google-ads": { category: "performance-marketing", label: "Google Ads" },
	"meta-ads": { category: "performance-marketing", label: "Meta Ads" },
	"linkedin-ads": { category: "performance-marketing", label: "LinkedIn Ads" },
	"youtube-ads": { category: "performance-marketing", label: "YouTube Ads" },
	"ppc-management": { category: "performance-marketing", label: "PPC management" },
	"performance-marketing": { category: "performance-marketing", label: "Performance marketing" },
	"content-marketing": { category: "content-marketing", label: "Content marketing" },
	"social-media-marketing": { category: "social-media-marketing", label: "Social media" },
	"email-marketing": { category: "email-marketing", label: "Email marketing" },
	"whatsapp-marketing": { category: "digital-marketing", label: "WhatsApp marketing" },
	"conversion-rate-optimization": { category: "marketing-analytics", label: "CRO" },
	"analytics-and-automations": { category: "marketing-analytics", label: "Analytics & automation" },
	"branding": { category: "branding-strategy", label: "Branding" },
	"website-development": { category: "website-development", label: "Website development" },
};


/**
 * The flow for a service, or null when there is none.
 *
 * Null is a real answer and the caller must handle it: a service with no
 * questions behind it should show its ordinary call to action rather than an
 * empty modal.
 */
export function flowForService(service: string): ServiceFlow | null {
	const entry = SERVICE_MAP[service];
	if (!entry) return null;
	const questions = CATEGORY_QUESTIONS[entry.category];
	if (!questions || questions.length === 0) return null;
	return {
		service,
		category: entry.category,
		label: entry.label,
		questions,
	};
}

/** Every service that has a flow. Used by the verify script. */
export const FLOW_SERVICES = Object.keys(SERVICE_MAP);

/** Service id to partner category, for the verify script to check. */
export const SERVICE_CATEGORY = Object.fromEntries(
	Object.entries(SERVICE_MAP).map(([s, v]) => [s, v.category]),
) as Record<string, string>;

/** The partner categories these flows depend on. */
export const FLOW_CATEGORIES = Object.keys(CATEGORY_QUESTIONS);

/** The raw per-category questions, for the verify script to compare. */
export const CATEGORY_QUESTIONS_RAW = CATEGORY_QUESTIONS;
