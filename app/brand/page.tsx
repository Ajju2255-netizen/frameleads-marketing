import type { Metadata } from "next";

/**
 * The Frameleads brand book.
 *
 * ── Why this page exists ──────────────────────────────────────────────────
 *
 * Until now the identity existed only as a side effect of one file,
 * app/lp/digital-marketing/page-client.tsx. Every rule, the paper ground,
 * the single accent, the hairline markers, the uppercase label tracking, the
 * refusal of shadows and glass, had to be inferred by reading eight hundred
 * lines of a landing page. Client documents were built that way, which works
 * once and does not scale.
 *
 * This is the same system written down, rendered live, in the codebase that
 * owns the tokens. It is deliberately not a static export or a PDF: a
 * specimen that renders from the real classes cannot drift from them.
 *
 * ── Why it is noindex ─────────────────────────────────────────────────────
 *
 * It is an internal reference, not a marketing page. frameleads.com already
 * carries roughly 145,000 URLs and is being de-indexed for it, so the last
 * thing it needs is another one. noindex rather than a robots.txt Disallow,
 * so anybody handed the link, a designer, a freelancer, a vendor, can still
 * open it. It is also excluded from the HTML sitemap generator and from the
 * Indexing API's fallback scanner.
 *
 * ── House style, observed here too ────────────────────────────────────────
 *
 * No dashes in visible copy and no trademark marks. That is a Frameleads
 * rule (see section 09), and a brand book that breaks its own rules is not
 * worth much, so this page follows it.
 *
 * ── Chrome and the brief dialog ───────────────────────────────────────────
 *
 * The sitewide navbar, footer and sticky CTA are suppressed here by
 * app/components/site-chrome.tsx, and the sitewide brief dialog is kept out
 * by components/question-flow/BriefFlowHost.tsx. Both gates match /brand
 * exactly rather than as a prefix, because /branding is a real public page
 * that must keep both. The wrapper also carries data-no-brief, which stops
 * the dialog's click delegation firing from the inert CTA specimens below.
 *
 * ── Zero client JavaScript ────────────────────────────────────────────────
 *
 * A server component. Every control shown is a specimen, not a control:
 * the buttons are spans, so there is no dead interactive element for a
 * keyboard or a screen reader to land on. The one genuinely interactive
 * thing, the FAQ row, is a native <details> and needs no script.
 */

const TITLE = "Frameleads Brand Book";
const DESCRIPTION =
	"The Frameleads visual and verbal identity: mark, colour, typography, layout, components, motion, imagery, voice and applications. Internal reference.";

export const metadata: Metadata = {
	title: TITLE,
	description: DESCRIPTION,
	/*
	 * No alternates.canonical. A canonical on a noindex page is a mixed
	 * signal, and there is no other page this one should consolidate into.
	 */
	robots: {
		index: false,
		follow: false,
		nocache: true,
		googleBot: { index: false, follow: false },
	},
};

/* ─────────────────────────────── tokens ──────────────────────────────── */

const PAPER = "#F4F1EA";
const BAND = "#EAE5DA";
const INK = "#131210";
const ACCENT = "#FF5A1F";
const GRAD_LIGHT = "#FF8343";
const GRAD_DEEP = "#E03F08";
const LEGACY_ORANGE = "#FF6B35";
const LEGACY_SLATE = "#2D3748";

const VERSION = "1.0";
const ISSUED = "13 December 2026";

const WRAP = "mx-auto w-full max-w-[1180px] px-6 sm:px-10";
const H2 = "text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[0.95] tracking-[-0.035em]";
const H3 = "text-[19px] font-semibold leading-snug tracking-[-0.015em]";
const BODY = "text-[16.5px] leading-[1.6] text-[#131210]/70";
const LABEL = "text-[13px] font-semibold uppercase tracking-[0.16em]";
const MONO = "font-mono text-[12.5px] leading-[1.6]";

/* ───────────────────────────── the furniture ─────────────────────────── */

/** The wordmark, set in type. See section 01. */
function Wordmark({ onDark = false, size = 22 }: { onDark?: boolean; size?: number }) {
	return (
		<span className="font-bold tracking-[-0.02em]" style={{ fontSize: `${size}px` }}>
			<span style={{ color: onDark ? PAPER : INK }}>FRAMELE</span>
			<span style={{ color: ACCENT }}>ADS</span>
		</span>
	);
}

/** A section marker: the label on a hairline with a short accent overhang. */
function Marker({ label, dark = false }: { label: string; dark?: boolean }) {
	return (
		<div className={`relative border-t pt-4 ${dark ? "border-[#F4F1EA]/20" : "border-[#131210]/15"}`}>
			<span aria-hidden className="absolute -top-px left-0 h-px w-14 bg-[#FF5A1F]" />
			<span className={`${LABEL} ${dark ? "text-[#F4F1EA]/55" : "text-[#131210]/55"}`}>{label}</span>
		</div>
	);
}

/** A numbered section heading. */
function Section({
	id,
	num,
	title,
	lede,
	children,
	tone = "paper",
}: {
	id: string;
	num: string;
	title: string;
	lede?: string;
	children: React.ReactNode;
	tone?: "paper" | "band" | "ink";
}) {
	const grounds = {
		paper: "bg-[#F4F1EA] text-[#131210]",
		band: "bg-[#EAE5DA] text-[#131210]",
		ink: "bg-[#131210] text-[#F4F1EA]",
	} as const;
	const dark = tone === "ink";
	return (
		<section id={id} className={`scroll-mt-4 ${grounds[tone]}`}>
			<div className={`${WRAP} py-20 sm:py-28`}>
				<Marker label={`${num} ${title}`} dark={dark} />
				{lede ? (
					<p
						className={`mt-10 max-w-[62ch] text-[18px] leading-[1.55] sm:text-[21px] ${
							dark ? "text-[#F4F1EA]/75" : "text-[#131210]/75"
						}`}
					>
						{lede}
					</p>
				) : null}
				{children}
			</div>
		</section>
	);
}

/** A sub-heading inside a section. */
function Sub({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
	return (
		<h3
			className={`mt-16 border-t pt-5 text-[21px] font-semibold tracking-[-0.02em] ${
				dark ? "border-[#F4F1EA]/15" : "border-[#131210]/15"
			}`}
		>
			{children}
		</h3>
	);
}

/** A copyable class string or value. */
function Code({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
	return (
		<code
			className={`${MONO} inline-block break-all border px-2 py-1 ${
				dark
					? "border-[#F4F1EA]/20 bg-[#F4F1EA]/[0.06] text-[#F4F1EA]/80"
					: "border-[#131210]/15 bg-[#131210]/[0.04] text-[#131210]/80"
			}`}
		>
			{children}
		</code>
	);
}

/** A cell on the hairline grid. */
function Cell({
	children,
	ground = PAPER,
	className = "",
}: {
	children: React.ReactNode;
	ground?: string;
	className?: string;
}) {
	return (
		<div className={`flex flex-col p-7 ${className}`} style={{ backgroundColor: ground }}>
			{children}
		</div>
	);
}

/** A colour swatch with its role and its measured contrast. */
function Swatch({
	name,
	hex,
	role,
	note,
	border = false,
}: {
	name: string;
	hex: string;
	role: string;
	note?: string;
	border?: boolean;
}) {
	return (
		<Cell>
			<div
				className={`h-28 w-full ${border ? "border border-[#131210]/15" : ""}`}
				style={{ backgroundColor: hex }}
			/>
			<h4 className={`mt-5 ${H3}`}>{name}</h4>
			<p className="mt-2 font-mono text-[13px] tabular-nums text-[#131210]/70">{hex}</p>
			<p className="mt-3 flex-1 text-[14.5px] leading-[1.6] text-[#131210]/65">{role}</p>
			{note ? (
				<p className={`mt-5 border-t border-[#131210]/15 pt-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#FF5A1F]`}>
					{note}
				</p>
			) : null}
		</Cell>
	);
}

/** One row of a spec table. */
function Row({ k, v, note }: { k: React.ReactNode; v: React.ReactNode; note?: string }) {
	return (
		<div className="grid gap-2 border-b border-[#131210]/15 py-4 lg:grid-cols-[minmax(0,14rem)_minmax(0,22rem)_1fr] lg:gap-8">
			<div className="text-[14.5px] font-semibold">{k}</div>
			<div className="text-[13px]">{v}</div>
			{note ? <div className="text-[14px] leading-[1.6] text-[#131210]/60">{note}</div> : null}
		</div>
	);
}

/** A do and a don't, side by side. */
function DoDont({ good, bad }: { good: React.ReactNode; bad: React.ReactNode }) {
	return (
		<div className="mt-px grid gap-px bg-[#131210]/15 sm:grid-cols-2">
			<div className="bg-[#F4F1EA] p-6">
				<p className={`${LABEL} text-[#131210]/55`}>Write</p>
				<p className="mt-3 text-[15.5px] leading-[1.6]">{good}</p>
			</div>
			<div className="bg-[#F4F1EA] p-6">
				<p className={`${LABEL} text-[#FF5A1F]`}>Not</p>
				<p className="mt-3 text-[15.5px] leading-[1.6] text-[#131210]/55">{bad}</p>
			</div>
		</div>
	);
}

/** A flagged gap. Used where the honest answer is "not decided yet". */
function Open({ children }: { children: React.ReactNode }) {
	return (
		<p className="mt-5 border-l-2 border-[#FF5A1F] pl-5 text-[15px] leading-[1.65] text-[#131210]/70">
			<span className={`${LABEL} block text-[#FF5A1F]`}>Open item</span>
			<span className="mt-2 block">{children}</span>
		</p>
	);
}

/* ─────────────────────────────── the data ────────────────────────────── */

const CONTENTS = [
	["01", "The mark", "mark"],
	["02", "Colour", "colour"],
	["03", "Contrast", "contrast"],
	["04", "Typography", "typography"],
	["05", "Layout", "layout"],
	["06", "Components", "components"],
	["07", "Motion", "motion"],
	["08", "Imagery", "imagery"],
	["09", "Voice", "voice"],
	["10", "Applications", "applications"],
	["11", "Governance", "governance"],
] as const;

/** Measured with the WCAG 2.1 relative luminance formula. */
const CONTRAST = [
	{ pair: "Ink on paper", ratio: "16.60", normal: true, large: true, use: "All body copy and headings on the default ground." },
	{ pair: "Ink on second band", ratio: "14.90", normal: true, large: true, use: "Same, on the #EAE5DA band." },
	{ pair: "Ink on white", ratio: "18.72", normal: true, large: true, use: "The logo wall and the screenshot panels." },
	{ pair: "Paper on ink", ratio: "16.60", normal: true, large: true, use: "All copy on the dark bands." },
	{ pair: "Ink on accent", ratio: "6.00", normal: true, large: true, use: "The only compliant way to set type on an orange field." },
	{ pair: "Accent on ink", ratio: "6.00", normal: true, large: true, use: "Stat figures, numerals and labels on the dark bands." },
	{ pair: "White on accent", ratio: "3.12", normal: false, large: true, use: "Large display type only. Fails for anything under 24px." },
	{ pair: "Accent on paper", ratio: "2.76", normal: false, large: false, use: "Fails at every size. Decorative emphasis only, never the sole carrier of meaning." },
	{ pair: "Accent on second band", ratio: "2.48", normal: false, large: false, use: "Fails at every size. Same restriction." },
	{ pair: "White on gradient, light end", ratio: "2.45", normal: false, large: false, use: "Fails. The ticker is readable at its deep end and marginal at its light end." },
	{ pair: "White on gradient, deep end", ratio: "4.30", normal: false, large: true, use: "Large type only." },
] as const;

const INK_LADDER = [
	{ step: "85", eff: "#353331", ratio: "11.15", ok: true, use: "Quoted copy, where it should sit just under a heading." },
	{ step: "75", eff: "#4B4A46", ratio: "7.86", ok: true, use: "The hero paragraph and other lede copy." },
	{ step: "70", eff: "#575551", ratio: "6.59", ok: true, use: "Standard body copy under a heading." },
	{ step: "65", eff: "#62605C", ratio: "5.56", ok: true, use: "Body copy inside a grid cell." },
	{ step: "60", eff: "#6D6B67", ratio: "4.71", ok: true, use: "The smallest compliant body tone. The floor for real copy." },
	{ step: "55", eff: "#787672", ratio: "4.02", ok: false, use: "Section marker labels and captions. Below AA for normal text." },
	{ step: "45", eff: "#8F8D88", ratio: "2.94", ok: false, use: "Legal and footer microcopy. Decorative weight only." },
	{ step: "20", eff: "#C7C4BE", ratio: "1.54", ok: false, use: "Borders on a tag or an underline. Never type." },
	{ step: "15", eff: "#D2D0C9", ratio: "1.37", ok: false, use: "The standard hairline rule. Never type." },
	{ step: "12", eff: "#D9D6D0", ratio: "1.29", ok: false, use: "The hairline grid ground, where the rules are the gaps." },
] as const;

const TYPE_SCALE = [
	{ role: "Display, hero", size: "clamp(2.75rem, 8.5vw, 6.5rem)", lh: "0.9", tr: "-0.045em", w: "600", measure: "14ch" },
	{ role: "Display, closing", size: "clamp(2.25rem, 6vw, 5rem)", lh: "0.9", tr: "-0.04em", w: "600", measure: "14ch" },
	{ role: "Heading 2", size: "clamp(2rem, 4.5vw, 3.5rem)", lh: "0.95", tr: "-0.035em", w: "600", measure: "12ch to 20ch" },
	{ role: "Stat figure", size: "clamp(1.75rem, 2.15vw, 2.05rem)", lh: "1", tr: "-0.035em", w: "600", measure: "one line" },
	{ role: "Stage name", size: "26px to 30px", lh: "snug", tr: "-0.025em", w: "600", measure: "16rem" },
	{ role: "Heading 3, cell", size: "19px to 21px", lh: "snug", tr: "-0.015em", w: "600", measure: "none" },
	{ role: "Heading 3, row", size: "17px", lh: "snug", tr: "-0.015em", w: "600", measure: "none" },
	{ role: "Lede", size: "18px, 21px at sm", lh: "1.55", tr: "normal", w: "400", measure: "48ch" },
	{ role: "Body", size: "16.5px", lh: "1.6", tr: "normal", w: "400", measure: "54ch to 66ch" },
	{ role: "Body, cell", size: "14.5px", lh: "1.6", tr: "normal", w: "400", measure: "none" },
	{ role: "Caption", size: "13px to 13.5px", lh: "1.55", tr: "normal", w: "400", measure: "none" },
	{ role: "Label, uppercase", size: "13px", lh: "normal", tr: "0.16em", w: "600", measure: "none" },
	{ role: "Eyebrow, uppercase", size: "13px", lh: "normal", tr: "0.2em", w: "600", measure: "none" },
	{ role: "Button, uppercase", size: "14px", lh: "normal", tr: "0.08em", w: "600", measure: "none" },
	{ role: "Micro label, uppercase", size: "11.5px to 12px", lh: "normal", tr: "0.12em", w: "600", measure: "none" },
] as const;

const VOICE = [
	{
		title: "Name the mechanism",
		body: "Do not say the work is better. Say what it does differently and what that buys. “Fewer weeks to the first signal, less budget burned while the platform learns” is a mechanism. “Data driven excellence” is not.",
	},
	{
		title: "Concede the trade off",
		body: "Where something is weaker, say so in the same breath. The landing page calls a tap on WhatsApp weaker intent than a finished brief, and says bidding toward it drags spend to cheap traffic. Conceding a limit is what makes the rest credible.",
	},
	{
		title: "Prefer the specific number",
		body: "A real figure with its source beats an adjective. Where there is no figure, describe the shape of the thing instead of reaching for a superlative.",
	},
	{
		title: "Second person, active, present",
		body: "You, not our clients. We run, not it is run by us. Short declaratives. A sentence that needs a comma to survive usually wanted to be two sentences.",
	},
	{
		title: "Sentence case, always",
		body: "Headings are sentences and end without a full stop unless they are a complete statement, in which case they take one. Title Case Everywhere reads like a brochure.",
	},
	{
		title: "No jargon that hides a gap",
		body: "Synergy, holistic, best in class, cutting edge, bespoke, turnkey, leverage as a verb. Each one is a place where a specific claim could have gone.",
	},
] as const;

/* ─────────────────────────────── the page ────────────────────────────── */

export default function BrandBookPage() {
	return (
		<div
			data-no-brief
			className="min-h-screen bg-[#F4F1EA] text-[#131210] antialiased selection:bg-[#FF5A1F] selection:text-white"
		>
			{/* ───────────────────────── masthead ──────────────────────────── */}
			<header className="border-b border-[#131210]/15">
				<div className={`${WRAP} flex items-center justify-between gap-6 py-5`}>
					<Wordmark />
					<span className={`${LABEL} text-[#131210]/55`}>Internal reference</span>
				</div>
			</header>

			<section>
				<div className={`${WRAP} pb-16 pt-16 sm:pb-20 sm:pt-24`}>
					<p className={`text-[13px] font-semibold uppercase tracking-[0.2em] text-[#FF5A1F]`}>
						Visual and verbal identity
					</p>

					<h1 className="mt-8 max-w-[14ch] text-[clamp(2.75rem,8.5vw,6.5rem)] font-semibold leading-[0.9] tracking-[-0.045em]">
						Brand{" "}
						<span className="relative whitespace-nowrap">
							<span className="relative z-10">book.</span>
							<span
								aria-hidden
								className="absolute inset-x-0 bottom-[0.1em] z-0 h-[0.14em] bg-[linear-gradient(90deg,#FF8343,#FF5A1F_45%,#E03F08)]"
							/>
						</span>
					</h1>

					<div className="mt-12 grid gap-10 border-t border-[#131210]/15 pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
						<div>
							<p className="max-w-[48ch] text-[18px] leading-[1.55] text-[#131210]/75 sm:text-[21px]">
								One accent, one typeface, paper and ink, and hairlines instead of
								boxes. It reads like print because print has to earn attention
								without animation, and so does a page somebody paid to land on.
							</p>
							<p className={`mt-7 max-w-[56ch] ${BODY}`}>
								Everything here is measured from{" "}
								<Code>app/lp/digital-marketing/page-client.tsx</Code>, which is
								where the identity was first built. The specimens below render from
								those same classes, so this page cannot drift from the thing it
								documents. Where a rule has not been decided, it says so rather
								than inventing one.
							</p>
						</div>
						<dl className="grid gap-5 self-start text-[14.5px]">
							<div className="border-t border-[#131210]/15 pt-3">
								<dt className={`${LABEL} text-[#131210]/55`}>Version</dt>
								<dd className="mt-1.5 tabular-nums">{VERSION}</dd>
							</div>
							<div className="border-t border-[#131210]/15 pt-3">
								<dt className={`${LABEL} text-[#131210]/55`}>Issued</dt>
								<dd className="mt-1.5 tabular-nums">{ISSUED}</dd>
							</div>
							<div className="border-t border-[#131210]/15 pt-3">
								<dt className={`${LABEL} text-[#131210]/55`}>Source of truth</dt>
								<dd className="mt-1.5">The landing page tokens, not this prose</dd>
							</div>
						</dl>
					</div>
				</div>
			</section>

			{/* ───────────────────────── contents ──────────────────────────── */}
			<section className="bg-[#131210] text-[#F4F1EA]">
				<div className={`${WRAP} py-16 sm:py-20`}>
					<Marker label="Contents" dark />
					{/*
					 * Eleven sections into a three column grid leaves a hole in the
					 * last row, which shows the grid ground as a grey block. That is
					 * the exact trap described in section 05, so this grid does what
					 * that section prescribes: a twelfth cell that earns its place
					 * rather than filler. 12 divides at both breakpoints, 6 rows at
					 * sm and 4 at lg.
					 */}
					<div className="mt-12 grid gap-px bg-[#F4F1EA]/15 sm:grid-cols-2 lg:grid-cols-3">
						{CONTENTS.map(([num, title, id]) => (
							<a
								key={id}
								href={`#${id}`}
								className="group flex items-baseline gap-5 bg-[#131210] p-6 transition-colors hover:bg-[#F4F1EA]/[0.06]"
								style={{ color: PAPER }}
							>
								<span className="text-[13px] font-semibold tabular-nums text-[#FF5A1F]">
									{num}
								</span>
								<span className="text-[19px] font-semibold tracking-[-0.015em]">{title}</span>
								<span
									aria-hidden
									className="ml-auto text-[#FF5A1F] transition-transform duration-200 group-hover:translate-x-1"
								>
									→
								</span>
							</a>
						))}
						<a
							href="/lp/digital-marketing"
							/* Darkens rather than tinting: the paper tint used by the
							   cells above would wash this one back toward the section
							   ground and leave ink text on near black. */
							className="group flex items-baseline gap-5 bg-[#FF5A1F] p-6 transition-[filter] duration-200 hover:brightness-[0.93]"
							style={{ color: INK }}
						>
							<span className="text-[13px] font-semibold uppercase tracking-[0.12em]">
								Source
							</span>
							<span className="text-[19px] font-semibold tracking-[-0.015em]">
								The page this is measured from
							</span>
							<span
								aria-hidden
								className="ml-auto transition-transform duration-200 group-hover:translate-x-1"
							>
								→
							</span>
						</a>
					</div>
				</div>
			</section>

			{/* ───────────────────────── 01 the mark ───────────────────────── */}
			<Section
				id="mark"
				num="01"
				title="The mark"
				lede="The wordmark is set in type, not drawn. There is no symbol, no monogram and no lockup variant, because a firm this size does not need a mark that works at 16 pixels more than it needs one that is impossible to get wrong."
			>
				<Sub>Construction</Sub>
				<p className={`mt-5 max-w-[60ch] ${BODY}`}>
					Inter at weight 700, tracking tightened to <Code>-0.02em</Code>. The first
					seven letters in ink, the last three in the accent. The split falls after
					FRAMELE so that ADS reads as a word in its own right, which is the whole
					idea: the name contains the business.
				</p>

				<div className="mt-10 grid gap-px bg-[#131210]/15 sm:grid-cols-3">
					<div className="flex min-h-[180px] items-center justify-center bg-[#F4F1EA] p-8">
						<Wordmark size={34} />
					</div>
					<div className="flex min-h-[180px] items-center justify-center bg-[#131210] p-8">
						<Wordmark size={34} onDark />
					</div>
					<div className="flex min-h-[180px] items-center justify-center bg-[#FF5A1F] p-8">
						<span className="text-[34px] font-bold tracking-[-0.02em]" style={{ color: INK }}>
							FRAMELEADS
						</span>
					</div>
				</div>
				<p className="mt-4 text-[14px] leading-[1.6] text-[#131210]/60">
					On paper, ink and accent. On an orange field the split is dropped and the
					whole wordmark goes to ink: orange on orange is nothing, and white on
					orange measures 3.12 to 1, which fails AA for anything under 24 pixels.
					Ink on accent measures 6.00 to 1.
				</p>

				<Sub>Clear space and minimum size</Sub>
				<div className="mt-8 border-t border-[#131210]/15">
					<Row
						k="Clear space"
						v={<Code>cap height of the wordmark</Code>}
						note="Measured on all four sides from the outermost letterforms. Nothing enters it, including hairlines and the page gutter."
					/>
					<Row
						k="Minimum size"
						v={<Code>16px</Code>}
						note="Below this the tightened tracking closes up and the ink to accent split stops reading as two words."
					/>
					<Row
						k="Navigation size"
						v={<Code>22px</Code>}
						note="The size used in the header of the landing page and in the sitewide navbar."
					/>
					<Row
						k="Alignment"
						v="Optical, not metric"
						note="The F has a flat left edge, so it sits flush to the gutter with no side bearing correction."
					/>
				</div>

				<Sub>Misuse</Sub>
				<div className="mt-8 grid gap-px bg-[#131210]/15 sm:grid-cols-2 lg:grid-cols-3">
					{[
						["Do not recolour", "The accent is the accent. A blue ADS, a black ADS or a gradient ADS is a different company."],
						["Do not split the lockup", "FRAMELE and ADS never sit on separate lines, and never take a space between them."],
						["Do not add depth", "No drop shadow, no outline, no bevel, no glow. The identity has no z axis."],
						["Do not reset it", "Inter 700 only. Not Helvetica, not Poppins, not the nearest system sans."],
						["Do not stretch it", "No condensing, no extending, no artificial italic. Scale uniformly or not at all."],
						["Do not use the legacy PNG", "See the open item below. The only logo file in the repository contradicts this page."],
					].map(([t, b]) => (
						<Cell key={t}>
							<h4 className={H3}>{t}</h4>
							<p className="mt-3 text-[14.5px] leading-[1.6] text-[#131210]/65">{b}</p>
						</Cell>
					))}
				</div>

				<Open>
					There is no correct logo file. <Code>public/logos/brand-logo.png</Code> is a
					white mark on a red block at 1700 by 400, which matches neither the accent
					nor the typographic wordmark, and{" "}
					<Code>public/og-default.png</Code> is that same 1700 by 400 file serving as
					the sitewide Open Graph image, where 1200 by 630 is what every platform
					crops to. Both need to be redrawn from the wordmark above. Until they are,
					set the mark in type and do not reach for the PNG.
				</Open>
			</Section>

			{/* ───────────────────────── 02 colour ─────────────────────────── */}
			<Section
				id="colour"
				num="02"
				title="Colour"
				tone="band"
				lede="Four colours and one gradient. There are no greys in the palette, which is the part people miss: every mid tone on the site is ink or paper at an opacity, so the whole page stays in two hues no matter how many steps it uses."
			>
				<Sub>The palette</Sub>
				<div className="mt-10 grid gap-px bg-[#131210]/15 sm:grid-cols-2 lg:grid-cols-4">
					{/* Bordered, because a paper chip on a paper cell is invisible
					    without one. Same for the second band, which is only a half
					    step away from it. */}
					<Swatch
						name="Paper"
						hex={PAPER}
						role="The default ground. Warm, not white: it takes the glare off a long page and makes the single accent look deliberate rather than loud."
						note="Default background"
						border
					/>
					<Swatch
						name="Ink"
						hex={INK}
						role="All type on paper, and the ground of the dark bands. Not black. A hint of warmth so it sits with the paper instead of punching a hole in it."
						note="All body type"
					/>
					<Swatch
						name="Accent"
						hex={ACCENT}
						role="One accent, used for emphasis, numerals, markers and a single band. The moment there are two accents there is no accent."
						note="Read section 03 first"
					/>
					<Swatch
						name="Second band"
						hex={BAND}
						role="A half step darker than paper. It separates two adjacent light sections without introducing a third colour or a border."
						note="Alternating bands"
						border
					/>
				</div>

				<Sub>The gradient</Sub>
				<p className={`mt-5 max-w-[60ch] ${BODY}`}>
					Three stops of the same orange, never a second hue. It exists for full width
					elements where a 40 pixel band can actually show a gradient, and for the
					underline that marks a word in a display heading. It is not a button fill
					and not a card background.
				</p>
				<div
					className="mt-8 h-20 w-full"
					style={{
						backgroundImage: `linear-gradient(90deg, ${GRAD_LIGHT} 0%, ${ACCENT} 42%, ${GRAD_DEEP} 100%)`,
					}}
				/>
				<div className="mt-6 grid gap-px bg-[#131210]/15 sm:grid-cols-3">
					{[
						[GRAD_LIGHT, "0%", "Light end"],
						[ACCENT, "42%", "The accent itself, off centre"],
						[GRAD_DEEP, "100%", "Deep end"],
					].map(([hex, stop, role]) => (
						<Cell key={hex} ground={BAND}>
							<div className="h-12 w-full" style={{ backgroundColor: hex }} />
							<p className="mt-4 font-mono text-[13px] tabular-nums">{hex}</p>
							<p className="mt-1 text-[14px] text-[#131210]/60">
								{role}, stop {stop}
							</p>
						</Cell>
					))}
				</div>

				<Sub>White</Sub>
				<p className={`mt-5 max-w-[60ch] ${BODY}`}>
					Pure white is not a brand colour. It has exactly two jobs: the ground behind
					client logos, because roughly half of those marks are drawn dark and vanish
					on a dark band, and the ground behind account screenshots, which arrive
					white and should not be given a tinted frame to fight.
				</p>

				<Sub>Legacy, deprecated</Sub>
				<p className={`mt-5 max-w-[62ch] ${BODY}`}>
					The site is currently running two identities. These two colours are the old
					one. They are not to be used in anything new, and they are not an
					alternative palette.
				</p>
				<div className="mt-8 grid gap-px bg-[#131210]/15 sm:grid-cols-2">
					<Cell ground={BAND}>
						<div className="h-20 w-full" style={{ backgroundColor: LEGACY_ORANGE }} />
						<h4 className={`mt-5 ${H3}`}>Legacy orange</h4>
						<p className="mt-2 font-mono text-[13px] tabular-nums text-[#131210]/70">
							{LEGACY_ORANGE}
						</p>
						<p className="mt-3 text-[14.5px] leading-[1.6] text-[#131210]/65">
							In roughly 122 files, including <Code>app/components/navbar.tsx</Code>,
							and across frameleads.in. Measures 2.51 to 1 on paper, which is worse
							than the current accent, so this is a readability improvement as well
							as a tidy up.
						</p>
					</Cell>
					<Cell ground={BAND}>
						<div className="h-20 w-full" style={{ backgroundColor: LEGACY_SLATE }} />
						<h4 className={`mt-5 ${H3}`}>Legacy slate</h4>
						<p className="mt-2 font-mono text-[13px] tabular-nums text-[#131210]/70">
							{LEGACY_SLATE}
						</p>
						<p className="mt-3 text-[14.5px] leading-[1.6] text-[#131210]/65">
							In roughly 59 files as the old body colour. A cool grey blue, which is
							why the old pages read cold next to the landing page. Measures 10.63
							to 1 on paper against ink's 16.60.
						</p>
					</Cell>
				</div>
				<Open>
					Nothing has been recoloured. Replacing {LEGACY_ORANGE} with {ACCENT} and{" "}
					{LEGACY_SLATE} with {INK} across those files is a visible change to every
					live page and wants its own pass, its own review and its own screenshots.
					Until then, expect the navbar above the fold to be a different orange from
					the page under it.
				</Open>
			</Section>

			{/* ──────────────────────── 03 contrast ────────────────────────── */}
			<Section
				id="contrast"
				num="03"
				title="Contrast"
				lede="Measured, not estimated. Every figure below comes from the WCAG 2.1 relative luminance formula, and several of them fail. They are published rather than quietly rounded up, because a brand book that hides its own accessibility problems guarantees they get repeated."
			>
				<Sub>Measured pairings</Sub>
				<div className="mt-8 overflow-x-auto">
					<table className="w-full min-w-[720px] border-collapse text-left">
						<thead>
							<tr className="border-b-2 border-[#131210]">
								<th className={`${LABEL} pb-3 pr-6 text-[#131210]/55`}>Pairing</th>
								<th className={`${LABEL} pb-3 pr-6 text-right text-[#131210]/55`}>Ratio</th>
								<th className={`${LABEL} pb-3 pr-6 text-center text-[#131210]/55`}>AA normal</th>
								<th className={`${LABEL} pb-3 pr-6 text-center text-[#131210]/55`}>AA large</th>
								<th className={`${LABEL} pb-3 pr-6 text-[#131210]/55`}>Where it may be used</th>
							</tr>
						</thead>
						<tbody>
							{CONTRAST.map((c) => (
								<tr key={c.pair} className="border-b border-[#131210]/15 align-top">
									<td className="py-4 pr-6 text-[14.5px] font-semibold">{c.pair}</td>
									<td className="py-4 pr-6 text-right text-[14.5px] tabular-nums">
										{c.ratio}
									</td>
									<td className="py-4 pr-6 text-center text-[13px] font-semibold">
										<span style={{ color: c.normal ? INK : ACCENT }}>
											{c.normal ? "Pass" : "Fail"}
										</span>
									</td>
									<td className="py-4 pr-6 text-center text-[13px] font-semibold">
										<span style={{ color: c.large ? INK : ACCENT }}>
											{c.large ? "Pass" : "Fail"}
										</span>
									</td>
									<td className="py-4 text-[14px] leading-[1.55] text-[#131210]/65">
										{c.use}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>

				<Sub>The rule that follows from it</Sub>
				<div className="mt-8 grid gap-px bg-[#131210]/15 sm:grid-cols-3">
					<Cell>
						<h4 className={H3}>Accent is a ground, not a text colour</h4>
						<p className="mt-3 text-[14.5px] leading-[1.6] text-[#131210]/65">
							On paper it measures 2.76 to 1. Where accent type appears, the uppercase
							markers and the small labels, it must never be the only thing carrying
							the meaning: the words have to make sense in ink too, and the label it
							sits beside has to be legible without it.
						</p>
					</Cell>
					<Cell>
						<h4 className={H3}>Ink on orange, not white on orange</h4>
						<p className="mt-3 text-[14.5px] leading-[1.6] text-[#131210]/65">
							6.00 to 1 against 3.12 to 1. Any new orange surface with type on it
							takes ink. The existing white on orange closing band and the accent
							button are below AA for their size and are recorded here as debts, not
							as patterns to copy.
						</p>
					</Cell>
					<Cell>
						<h4 className={H3}>Ink at 60 percent is the floor</h4>
						<p className="mt-3 text-[14.5px] leading-[1.6] text-[#131210]/65">
							4.71 to 1. Anything lighter is below AA for normal text, so 55 and 45
							are for labels and microcopy that a reader can miss without losing the
							page, and never for a sentence that matters.
						</p>
					</Cell>
				</div>

				<Sub>The opacity ladder on paper</Sub>
				<p className={`mt-5 max-w-[62ch] ${BODY}`}>
					This is the tonal system. Ink at an opacity over paper, with the composited
					value and its measured ratio, so nobody has to guess whether a step is
					legible.
				</p>
				<div className="mt-8 border-t border-[#131210]/15">
					{INK_LADDER.map((s) => (
						<div
							key={s.step}
							className="grid items-baseline gap-3 border-b border-[#131210]/15 py-4 lg:grid-cols-[6rem_7rem_5rem_4rem_1fr] lg:gap-6"
						>
							<div className="text-[14.5px] font-semibold tabular-nums">
								<span style={{ color: `rgba(19,18,16,${Number(s.step) / 100})` }}>
									ink/{s.step}
								</span>
							</div>
							<div className="font-mono text-[13px] tabular-nums text-[#131210]/60">
								{s.eff}
							</div>
							<div className="text-[14px] tabular-nums">{s.ratio} to 1</div>
							<div className="text-[13px] font-semibold">
								<span style={{ color: s.ok ? INK : ACCENT }}>{s.ok ? "AA" : "Below AA"}</span>
							</div>
							<div className="text-[14px] leading-[1.55] text-[#131210]/65">{s.use}</div>
						</div>
					))}
				</div>
				<p className="mt-6 text-[14px] leading-[1.6] text-[#131210]/60">
					On the second band every step loses roughly a tenth of its ratio: ink at 60
					measures 4.55 to 1 there, still AA, and ink at 55 drops to 3.87. On ink,
					paper at 55 measures 5.65 to 1 and paper at 45 drops to 4.13, which is below
					AA for normal text.
				</p>
			</Section>

			{/* ─────────────────────── 04 typography ──────────────────────── */}
			<Section
				id="typography"
				num="04"
				title="Typography"
				tone="band"
				lede="Inter and nothing else. One family across display, body, labels and numerals, which is only possible because Inter holds up at 6.5rem with tracking pulled in and at 11.5 pixels with tracking opened out."
			>
				<Sub>The family</Sub>
				<div className="mt-8 border-t border-[#131210]/15">
					<Row
						k="Typeface"
						v={<Code>Inter</Code>}
						note="Loaded once in app/layout.tsx via next/font/google, Latin subset. Self hosted by Next, so there is no third party font request."
					/>
					<Row k="Weights in use" v="400, 500, 600, 700" note="600 does all heading work. 700 is reserved for the wordmark." />
					<Row k="Italic" v="Never" note="Emphasis is carried by weight, by the accent, or by a line break." />
					<Row
						k="Monospace"
						v={<Code>ui-monospace stack</Code>}
						note="System only, and only for specimens, code and token values as on this page. It is not a brand voice."
					/>
					<Row k="Numerals" v={<Code>tabular-nums</Code>} note="On every figure, phone number, price and stat, so columns align and a changing number does not shift its neighbours." />
				</div>

				<Sub>The tracking principle</Sub>
				<p className={`mt-5 max-w-[62ch] ${BODY}`}>
					Tracking is a function of size, and it runs in one direction. The larger the
					type the tighter it gets, down to minus 0.045em at the hero. The smaller it
					gets the more it opens, up to plus 0.2em for an uppercase eyebrow. Nothing
					sits at default tracking except body copy.
				</p>
				<div className="mt-10 grid gap-px bg-[#131210]/15 sm:grid-cols-2">
					<Cell ground={BAND}>
						<p className={`${LABEL} text-[#131210]/55`}>Tight, as it grows</p>
						<p className="mt-5 text-[40px] font-semibold leading-[0.95] tracking-[-0.045em]">
							minus 0.045
						</p>
						<p className="mt-2 text-[30px] font-semibold leading-[0.95] tracking-[-0.035em]">
							minus 0.035
						</p>
						<p className="mt-2 text-[21px] font-semibold tracking-[-0.02em]">minus 0.02</p>
					</Cell>
					<Cell ground={BAND}>
						<p className={`${LABEL} text-[#131210]/55`}>Open, as it shrinks</p>
						<p className="mt-5 text-[14px] font-semibold uppercase tracking-[0.08em]">
							plus 0.08, button
						</p>
						<p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.16em]">
							plus 0.16, label
						</p>
						<p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.2em]">
							plus 0.2, eyebrow
						</p>
					</Cell>
				</div>

				<Sub>The scale</Sub>
				<div className="mt-8 overflow-x-auto">
					<table className="w-full min-w-[820px] border-collapse text-left">
						<thead>
							<tr className="border-b-2 border-[#131210]">
								<th className={`${LABEL} pb-3 pr-6 text-[#131210]/55`}>Role</th>
								<th className={`${LABEL} pb-3 pr-6 text-[#131210]/55`}>Size</th>
								<th className={`${LABEL} pb-3 pr-6 text-[#131210]/55`}>Leading</th>
								<th className={`${LABEL} pb-3 pr-6 text-[#131210]/55`}>Tracking</th>
								<th className={`${LABEL} pb-3 pr-6 text-[#131210]/55`}>Weight</th>
								<th className={`${LABEL} pb-3 pr-6 text-[#131210]/55`}>Max measure</th>
							</tr>
						</thead>
						<tbody>
							{TYPE_SCALE.map((t) => (
								<tr key={t.role} className="border-b border-[#131210]/15">
									<td className="py-3.5 pr-6 text-[14.5px] font-semibold">{t.role}</td>
									<td className="py-3.5 pr-6 font-mono text-[12.5px] tabular-nums text-[#131210]/70">
										{t.size}
									</td>
									<td className="py-3.5 pr-6 text-[14px] tabular-nums">{t.lh}</td>
									<td className="py-3.5 pr-6 font-mono text-[12.5px] tabular-nums text-[#131210]/70">
										{t.tr}
									</td>
									<td className="py-3.5 pr-6 text-[14px] tabular-nums">{t.w}</td>
									<td className="py-3.5 text-[14px]">{t.measure}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>

				<Sub>Measure</Sub>
				<p className={`mt-5 max-w-[62ch] ${BODY}`}>
					Every text block is capped in characters, not in pixels, so the limit holds
					at any viewport. Display type is capped hard, around 14 characters, which is
					what forces the two or three word lines the identity depends on. Body copy
					sits between 44 and 66 characters. A paragraph wider than 66 characters is a
					paragraph nobody finishes.
				</p>
			</Section>

			{/* ───────────────────────── 05 layout ────────────────────────── */}
			<Section
				id="layout"
				num="05"
				title="Layout"
				lede="One container, one vertical rhythm, and a grid built out of hairlines rather than boxes. The structure is visible but it is never drawn: the rules are the gaps between the cells."
			>
				<Sub>The container and the rhythm</Sub>
				<div className="mt-8 border-t border-[#131210]/15">
					<Row
						k="Container"
						v={<Code>mx-auto w-full max-w-[1180px] px-6 sm:px-10</Code>}
						note="Every section uses it. There is no full bleed content except the ticker, the logo wall and the coloured bands themselves."
					/>
					<Row
						k="Section padding, light"
						v={<Code>py-20 sm:py-28</Code>}
						note="The default vertical rhythm. Generous on purpose: white space is the only separator the identity allows itself."
					/>
					<Row
						k="Section padding, dark"
						v={<Code>py-16 sm:py-20</Code>}
						note="A dark band already reads as a break, so it needs less air to do the same job."
					/>
					<Row
						k="Heading to body"
						v={<Code>mt-7</Code>}
						note="And mt-10 from a marker to a heading, mt-12 to mt-14 from a heading to a grid."
					/>
					<Row k="Corner radius" v={<Code>0</Code>} note="Everywhere. No exceptions, including images, inputs and the avatar circles, which are circles rather than rounded squares." />
					<Row k="Elevation" v="None" note="No box shadow, no backdrop blur, no gradient orb, no border glow. Depth is communicated by ground colour alone." />
				</div>

				<Sub>The hairline grid</Sub>
				<p className={`mt-5 max-w-[62ch] ${BODY}`}>
					The technique behind most of the page. A grid with{" "}
					<Code>gap-px</Code> sits on a ground of ink at 12 to 15 percent, and each
					cell takes the page ground as its own background. The one pixel gaps let the
					ground show through, so a continuous ruled grid appears with no borders
					declared and no double lines where cells meet.
				</p>
				<div className="mt-8 grid gap-px bg-[#131210]/15 sm:grid-cols-3">
					{["Cell", "Cell", "Cell", "Cell", "Cell", "Cell"].map((c, i) => (
						<div key={i} className="bg-[#F4F1EA] p-10 text-center text-[14px] text-[#131210]/55">
							{c}
						</div>
					))}
				</div>
				<p className="mt-4 text-[14px] leading-[1.6] text-[#131210]/60">
					One caveat it is worth knowing: if the cell count does not fill the last row,
					the grid ground shows as a grey block. Either pad the set to a number that
					divides at both breakpoints, or give the last cell a deliberate span, as the
					landing page does with its fifteenth service cell.
				</p>

				<Sub>Band sequence</Sub>
				<p className={`mt-5 max-w-[62ch] ${BODY}`}>
					Sections alternate ground so that no two adjacent sections share one. The
					order in use, top to bottom: paper, ink, white, paper, second band, paper,
					ink, paper, second band, paper, second band, accent, ink. Two rules: never
					two dark bands in a row, and the accent band appears exactly once per page,
					immediately before the footer, as the close.
				</p>
				{/* Outlined, because three of these bands are paper or near paper
				    and would otherwise vanish into the section ground, leaving the
				    strip looking like it had holes in it. */}
				<div className="mt-8 flex h-16 w-full overflow-hidden border border-[#131210]/15">
					{[PAPER, INK, "#FFFFFF", PAPER, BAND, PAPER, INK, PAPER, BAND, ACCENT, INK].map(
						(c, i) => (
							<div
								key={i}
								className="flex-1 border-r border-[#131210]/15 last:border-r-0"
								style={{ backgroundColor: c }}
							/>
						),
					)}
				</div>
			</Section>

			{/* ─────────────────────── 06 components ──────────────────────── */}
			<Section
				id="components"
				num="06"
				title="Components"
				tone="band"
				lede="The full inventory, rendered from the real classes. Everything below is a specimen and none of it is interactive, except the disclosure row, which is a native details element. Copy the class string, not a screenshot."
			>
				<Sub>Section marker</Sub>
				<p className={`mt-5 max-w-[62ch] ${BODY}`}>
					The one piece of furniture that appears in every section. An uppercase label
					on a hairline, with a 56 pixel length of accent laid over the start of the
					rule. It used to carry a numeral as well, which counted the sections and
					nothing else, so it went.
				</p>
				<div className="mt-8 grid gap-px bg-[#131210]/15 sm:grid-cols-2">
					<div className="bg-[#EAE5DA] p-8">
						<Marker label="On a light ground" />
					</div>
					<div className="bg-[#131210] p-8">
						<Marker label="On a dark ground" dark />
					</div>
				</div>
				<p className="mt-4">
					<Code>relative border-t border-[#131210]/15 pt-4</Code>{" "}
					<Code>absolute -top-px left-0 h-px w-14 bg-[#FF5A1F]</Code>
				</p>

				<Sub>Calls to action</Sub>
				<p className={`mt-5 max-w-[62ch] ${BODY}`}>
					Three tones and one shape. Square, uppercase, tracked at 0.08em, with an
					arrow that travels one step right on hover. Ink is the default, accent is for
					a secondary position where the ground is already light, paper is for a dark
					ground.
				</p>
				<div className="mt-8 flex flex-wrap items-center gap-5">
					{[
						{ tone: "ink", bg: INK, fg: PAPER, label: "Ink, default" },
						{ tone: "accent", bg: ACCENT, fg: "#fff", label: "Accent, secondary" },
						{ tone: "paper", bg: PAPER, fg: INK, label: "Paper, on dark" },
					].map((b) => (
						<span
							key={b.tone}
							className="group inline-flex items-center gap-3 px-7 py-4 text-[14px] font-semibold uppercase tracking-[0.08em]"
							style={{ backgroundColor: b.bg, color: b.fg }}
						>
							{b.label}
							<span aria-hidden>→</span>
						</span>
					))}
				</div>
				<p className="mt-6 max-w-[66ch] text-[14px] leading-[1.6] text-[#131210]/60">
					One trap, and it has bitten this codebase before.{" "}
					<Code>app/globals.css</Code> sets an unlayered{" "}
					<Code>a &#123; color: inherit &#125;</Code>, which outranks a Tailwind text
					colour utility. Any filled control rendered as an anchor or a link must set
					its colour inline, with <Code>style=&#123;&#123; color &#125;&#125;</Code>,
					or the text silently takes the inherited colour and disappears into the fill.
				</p>
				<Open>
					The accent button is white on orange at 14 pixels, which measures 3.12 to 1
					and is below AA. Switching its text to ink would fix it and measure 6.00 to 1.
					That is a visual change to a live paid landing page, so it is recorded here
					rather than made quietly.
				</Open>

				<Sub>Stat figure</Sub>
				<div className="mt-8 grid gap-px bg-[#F4F1EA]/0 sm:grid-cols-3">
					<div className="bg-[#131210] p-8">
						<div className="whitespace-nowrap text-[clamp(1.75rem,2.15vw,2.05rem)] font-semibold leading-none tracking-[-0.035em] text-[#FF5A1F]">
							4.2x ROAS
						</div>
						<div className="mt-4 border-t border-[#F4F1EA]/20 pt-4 text-[15px] font-semibold text-[#F4F1EA]">
							The label
						</div>
						<p className="mt-2 text-[13.5px] leading-[1.55] text-[#F4F1EA]/55">
							The qualifier, which says what the figure is and is not.
						</p>
					</div>
					<div className="bg-[#131210] p-8">
						<div className="whitespace-nowrap text-[clamp(1.75rem,2.15vw,2.05rem)] font-semibold leading-none tracking-[-0.035em] text-[#FF5A1F]">
							12+ countries
						</div>
						<div className="mt-4 border-t border-[#F4F1EA]/20 pt-4 text-[15px] font-semibold text-[#F4F1EA]">
							The label
						</div>
						<p className="mt-2 text-[13.5px] leading-[1.55] text-[#F4F1EA]/55">
							Every figure in a row is one line, so the hairlines under them align.
						</p>
					</div>
					<div className="bg-[#131210] p-8">
						<div className="whitespace-nowrap text-[clamp(1.75rem,2.15vw,2.05rem)] font-semibold leading-none tracking-[-0.035em] text-[#FF5A1F]">
							Shark Tank
						</div>
						<div className="mt-4 border-t border-[#F4F1EA]/20 pt-4 text-[15px] font-semibold text-[#F4F1EA]">
							The label
						</div>
						<p className="mt-2 text-[13.5px] leading-[1.55] text-[#F4F1EA]/55">
							The longest entry caps the size for the whole row.
						</p>
					</div>
				</div>

				<Sub>Grid cell, inverting</Sub>
				<p className={`mt-5 max-w-[62ch] ${BODY}`}>
					The clickable cell. It inverts to ink on hover and on keyboard focus, and it
					carries a standing call to action rather than revealing one on hover, because
					a hover only affordance does not exist on a touch screen.
				</p>
				<div className="mt-8 grid gap-px bg-[#131210]/15 sm:grid-cols-3">
					<div className="group flex flex-col bg-[#EAE5DA] p-6">
						<h4 className="text-[17px] font-semibold leading-snug tracking-[-0.015em]">
							Resting state
						</h4>
						<p className="mt-2 flex-1 text-[13.5px] leading-[1.55] text-[#131210]/60">
							Ink on the band, with the action in the accent at the foot of the cell.
						</p>
						<span className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold uppercase tracking-[0.1em] text-[#FF5A1F]">
							Start brief <span aria-hidden>→</span>
						</span>
					</div>
					<div className="flex flex-col bg-[#131210] p-6">
						<h4 className="text-[17px] font-semibold leading-snug tracking-[-0.015em] text-[#F4F1EA]">
							Hover and focus state
						</h4>
						<p className="mt-2 flex-1 text-[13.5px] leading-[1.55] text-[#F4F1EA]/60">
							The whole cell goes to ink. The accent label stays accent, which is what
							keeps it findable.
						</p>
						<span className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold uppercase tracking-[0.1em] text-[#FF5A1F]">
							Start brief <span aria-hidden>→</span>
						</span>
					</div>
					<div className="flex flex-col bg-[#131210] p-6">
						<h4 className="text-[17px] font-semibold leading-snug tracking-[-0.015em] text-[#F4F1EA]">
							Inverted variant
						</h4>
						<p className="mt-2 flex-1 text-[13.5px] leading-[1.55] text-[#F4F1EA]/60">
							One cell per grid may start inverted, to carry the odd one out and to
							stop the last row showing the grid ground.
						</p>
						<span className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold uppercase tracking-[0.1em] text-[#FF5A1F]">
							Start brief <span aria-hidden>→</span>
						</span>
					</div>
				</div>

				<Sub>Grid cell, static, with a constraint foot</Sub>
				<div className="mt-8 grid gap-px bg-[#131210]/12 sm:grid-cols-3">
					{[
						["Ecommerce", "Feed quality, catalogue depth and the margin per order.", "Margin, not revenue"],
						["Healthcare", "Consent, claim language and the regulator reading over your shoulder.", "What may be claimed"],
						["B2B SaaS", "Long cycles, committee buying and a lagging signal.", "Attribution lag"],
					].map(([t, b, c]) => (
						<Cell key={t}>
							<h4 className="text-[20px] font-semibold tracking-[-0.02em]">{t}</h4>
							<p className="mt-3 flex-1 text-[14.5px] leading-[1.6] text-[#131210]/65">{b}</p>
							<p className="mt-5 border-t border-[#131210]/15 pt-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#FF5A1F]">
								{c}
							</p>
						</Cell>
					))}
				</div>

				<Sub>Quotation</Sub>
				<p className={`mt-5 max-w-[62ch] ${BODY}`}>
					On a two pixel ink rule, not in a card. The result sits above the quote as an
					accent micro label, and the attribution is pinned to the foot with{" "}
					<Code>mt-auto</Code> so a row of them shares one baseline. Set as a grid, not
					in CSS columns: columns flow each item down before starting the next, so the
					rules land at different heights and the block reads ragged.
				</p>
				<div className="mt-8 grid gap-x-10 gap-y-12 sm:grid-cols-2">
					{[
						["Cut CAC by 38 percent", "They told us which two of our five channels to switch off. Nobody had done that before.", "Specimen name", "Founder, specimen company"],
						["4.2x ROAS in one quarter", "The monthly call is a decision meeting, not a slide show. That is the difference.", "Specimen name", "Head of growth, specimen company"],
					].map(([result, quote, name, role]) => (
						<figure key={result} className="flex flex-col border-t-2 border-[#131210] pt-5">
							<p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#FF5A1F]">
								{result}
							</p>
							<blockquote className="mt-3.5 text-[16.5px] leading-[1.55] text-[#131210]/85">
								{"“"}
								{quote}
								{"”"}
							</blockquote>
							<figcaption className="mt-auto flex items-center gap-3 pt-6">
								<span
									aria-hidden
									className="h-10 w-10 shrink-0 rounded-full"
									style={{ backgroundColor: "rgba(19,18,16,0.15)" }}
								/>
								<span className="min-w-0">
									<span className="block text-[14.5px] font-semibold leading-tight">{name}</span>
									<span className="block text-[13px] leading-tight text-[#131210]/55">{role}</span>
								</span>
							</figcaption>
						</figure>
					))}
				</div>

				<Sub>Disclosure</Sub>
				<p className={`mt-5 max-w-[62ch] ${BODY}`}>
					A native <Code>details</Code> element, so it works without JavaScript and
					arrives with the right keyboard behaviour and the right announcement. The
					accent plus rotates 45 degrees into a cross when open.
				</p>
				<div className="mt-8 border-t border-[#131210]/15">
					{[
						["Is this the real component?", "Yes. It is the same markup and the same classes as the landing page, which is why it opens when you click it and the rest of this page does nothing."],
						["Why a plus and not a chevron?", "The identity has no icon set. A plus and a cross are typographic, so they come from the same family as everything else on the page."],
					].map(([q, a]) => (
						<details key={q} className="group border-b border-[#131210]/15">
							<summary className="flex cursor-pointer list-none items-start justify-between gap-8 py-6 text-[18px] font-medium leading-snug tracking-[-0.01em] transition-colors hover:text-[#FF5A1F] [&::-webkit-details-marker]:hidden">
								<span>{q}</span>
								<span
									aria-hidden
									className="mt-1 shrink-0 text-[18px] leading-none text-[#FF5A1F] transition-transform duration-200 group-open:rotate-45"
								>
									+
								</span>
							</summary>
							<p className="max-w-[66ch] pb-7 text-[15.5px] leading-[1.65] text-[#131210]/70">
								{a}
							</p>
						</details>
					))}
				</div>

				<Sub>Tag</Sub>
				<p className={`mt-5 max-w-[62ch] ${BODY}`}>
					A bordered rectangle at ink 20 percent. For a flat list of names where none
					of them is a link. No fill, no radius, no icon.
				</p>
				<div className="mt-8 flex flex-wrap gap-2.5">
					{["ChatGPT", "Google AI Overviews", "Perplexity", "Gemini", "Claude", "Copilot"].map(
						(a) => (
							<span
								key={a}
								className="border border-[#131210]/20 px-4 py-2 text-[14px] font-medium"
							>
								{a}
							</span>
						),
					)}
				</div>

				<Sub>Numbered row</Sub>
				<p className={`mt-5 max-w-[62ch] ${BODY}`}>
					For an ordered process. A two digit accent numeral, the stage name at display
					size, and the explanation in a third column. The stage name travels one step
					right on hover, which is the only thing the row does.
				</p>
				<div className="mt-8 bg-[#131210] p-8 text-[#F4F1EA]">
					<div className="divide-y divide-[#F4F1EA]/15 border-y border-[#F4F1EA]/15">
						{[
							["Map", "Pin the ICP, the jobs to be done, and the unit economics."],
							["Magnet", "Build linkable, citable, durable demand creators."],
						].map(([stage, line], i) => (
							<div
								key={stage}
								className="group grid gap-4 py-8 lg:grid-cols-[auto_minmax(0,16rem)_1fr] lg:items-baseline lg:gap-10"
							>
								<span className="text-[13px] font-semibold tabular-nums text-[#FF5A1F]">
									{String(i + 1).padStart(2, "0")}
								</span>
								<h4 className="text-[26px] font-semibold tracking-[-0.025em] transition-transform duration-200 group-hover:translate-x-1 sm:text-[30px]">
									{stage}
								</h4>
								<p className="text-[16.5px] font-medium leading-snug">{line}</p>
							</div>
						))}
					</div>
				</div>

				<Sub>Ticker band</Sub>
				<p className={`mt-5 max-w-[62ch] ${BODY}`}>
					The one place the gradient becomes a surface. Full width, 40 pixels or so,
					white type, and the whole bar is one control. It is a live signal, not a
					legal strip, so it goes above the header rather than below it.
				</p>
				<div
					className="mt-8 w-full overflow-hidden py-2.5 text-[13px] leading-snug"
					style={{
						backgroundImage: `linear-gradient(90deg, ${GRAD_LIGHT} 0%, ${ACCENT} 42%, ${GRAD_DEEP} 100%)`,
						color: "#fff",
					}}
				>
					<div className="flex items-center whitespace-nowrap px-6">
						<span className="font-semibold">A strong line, set in semibold</span>
						<span className="mx-7 h-1 w-1 shrink-0 rounded-full bg-white/45" />
						<span className="text-white/80">A supporting line, at 80 percent</span>
						<span className="mx-7 h-1 w-1 shrink-0 rounded-full bg-white/45" />
						<span className="font-semibold">Another strong line</span>
					</div>
				</div>
				<p className="mt-4 text-[14px] leading-[1.6] text-[#131210]/60">
					Static here on purpose. The live version scrolls; see section 07 for how, and
					for why it must be stoppable.
				</p>

				<Sub>Closing band and footer</Sub>
				<div className="mt-8">
					<div className="bg-[#FF5A1F] p-8 sm:p-12" style={{ color: "#fff" }}>
						<h4 className="max-w-[14ch] text-[clamp(2.25rem,6vw,5rem)] font-semibold leading-[0.9] tracking-[-0.04em]">
							The close.
						</h4>
						<div className="mt-10 flex flex-col gap-8 border-t border-white/30 pt-8 lg:flex-row lg:items-end lg:justify-between">
							<p className="max-w-[46ch] text-[17px] leading-[1.55] text-white/85">
								One heading, one paragraph, one action. The accent band appears once
								per page and this is where.
							</p>
							<span
								className="inline-flex shrink-0 items-center gap-3 px-10 py-5 text-[15px] font-semibold uppercase tracking-[0.08em]"
								style={{ backgroundColor: INK, color: PAPER }}
							>
								The action <span aria-hidden>→</span>
							</span>
						</div>
					</div>
					<div className="bg-[#131210] p-8 sm:p-12 text-[#F4F1EA]">
						<Wordmark onDark />
						<p className="mt-5 max-w-[36ch] text-[14.5px] leading-[1.6] text-[#F4F1EA]/55">
							The footer carries the wordmark, one line of description, the contact
							details and the legal links. Nothing else.
						</p>
						<div className="mt-10 border-t border-[#F4F1EA]/15 pt-6 text-[13px] text-[#F4F1EA]/45">
							Copyright line left, legal links right.
						</div>
					</div>
				</div>
			</Section>

			{/* ───────────────────────── 07 motion ────────────────────────── */}
			<Section
				id="motion"
				num="07"
				title="Motion"
				tone="ink"
				lede="The complete inventory, and it is short. Motion responds to an action or it loops as a signal. Nothing animates because the page scrolled past it."
			>
				<div className="mt-14 grid gap-px bg-[#F4F1EA]/15 sm:grid-cols-2 lg:grid-cols-3">
					{[
						["Colour transition", "200ms", "Every hover and focus state. The only duration in the system for a state change."],
						["Arrow travel", "translate-x-1, 200ms", "On the arrow inside a call to action, on hover of the parent. One step, and it returns."],
						["Row nudge", "translate-x-1, 200ms", "On a numbered row's stage name. The same gesture at a larger size."],
						["Ticker", "42s linear, infinite", "The notice bar. Two identical tracks, the first translated its own full width, so the loop has no seam."],
						["Logo wall", "60s linear, infinite", "Same technique, slower, because a logo needs longer in view to be recognised."],
						["Disclosure", "rotate 45deg, 200ms", "The plus becoming a cross. The panel itself is the browser's own, unanimated."],
					].map(([name, spec, body]) => (
						<div key={name} className="flex flex-col bg-[#131210] p-7">
							<h4 className={`${H3} text-[#F4F1EA]`}>{name}</h4>
							<p className="mt-2 font-mono text-[12.5px] tabular-nums text-[#FF5A1F]">{spec}</p>
							<p className="mt-3 text-[14.5px] leading-[1.6] text-[#F4F1EA]/60">{body}</p>
						</div>
					))}
				</div>

				<Sub dark>Two rules that are not optional</Sub>
				<div className="mt-8 grid gap-px bg-[#F4F1EA]/15 sm:grid-cols-2">
					<div className="bg-[#131210] p-7">
						<h4 className={`${H3} text-[#F4F1EA]`}>A loop must be stoppable</h4>
						<p className="mt-3 text-[14.5px] leading-[1.6] text-[#F4F1EA]/60">
							Both marquees pause on hover, via{" "}
							<Code dark>group-hover:[animation-play-state:paused]</Code>. A line that
							cannot be stopped cannot be read, and a logo that cannot be held still
							cannot be recognised.
						</p>
					</div>
					<div className="bg-[#131210] p-7">
						<h4 className={`${H3} text-[#F4F1EA]`}>Reduced motion is honoured</h4>
						<p className="mt-3 text-[14.5px] leading-[1.6] text-[#F4F1EA]/60">
							The first track takes <Code dark>motion-reduce:animate-none</Code> and
							the duplicate takes <Code dark>motion-reduce:hidden</Code>, so somebody
							who has asked for less motion gets a static strip rather than a doubled
							one. Both tracks are also <Code dark>aria-hidden</Code>, with the real
							text on the parent's label.
						</p>
					</div>
				</div>

				<Sub dark>Not in the system</Sub>
				<p className="mt-5 max-w-[62ch] text-[16.5px] leading-[1.6] text-[#F4F1EA]/70">
					No entrance animation, no fade or rise on scroll, no parallax, no counting up
					numerals, no scroll jacking, no cursor follower, no page transition, no
					skeleton shimmer. A page that performs for the reader is asking them to wait,
					and this one is asking them to decide.
				</p>
			</Section>

			{/* ──────────────────────── 08 imagery ────────────────────────── */}
			<Section
				id="imagery"
				num="08"
				title="Imagery"
				lede="There is no photography in the identity and no illustration. The only pictures are evidence: client marks, account screenshots and the faces of people who said something. Each is treated so that the frame does nothing and the content does the work."
			>
				<div className="mt-14 border-t border-[#131210]/15">
					<Row
						k="Client marks"
						v={<Code>grayscale opacity-70, colour on hover</Code>}
						note="Twenty four brand palettes at logo size is noise and it fights the single accent. Colour returns on hover, for the one mark somebody is looking at."
					/>
					<Row
						k="Client mark ground"
						v="White, never ink"
						note="About half of these marks are drawn black or dark navy for a light ground. On a dark band they disappear. This is the one place pure white is correct."
					/>
					<Row
						k="Account screenshots"
						v={<Code>object-contain p-3, on white</Code>}
						note="At 16 by 10. Contain, not cover, because a cropped dashboard is not evidence. No frame, no rounded corner, no glow: the screenshots are already busy."
					/>
					<Row
						k="Portraits"
						v={<Code>40px circle, grayscale</Code>}
						note="Decorative, so aria-hidden with an empty alt. The name beside it is the information."
					/>
					<Row k="Stock photography" v="Never" note="A stock photograph of a meeting is a claim that nothing happened. There is no exception to this." />
					<Row k="Illustration" v="Never" note="No spot illustration, no isometric scene, no abstract blob." />
					<Row k="Icon sets" v="Never" note="No Lucide, no Feather, no Material. Where a glyph is needed it is typographic: an arrow, a plus, a cross, a bullet." />
					<Row
						k="Image optimisation"
						v="Eager for the first, lazy for the rest"
						note="The screenshot set runs to roughly 3MB. Only the first is eager, and sizes is declared so the browser is not handed a full width file for a third width slot."
					/>
				</div>

				<Sub>The grayscale treatment</Sub>
				<div className="mt-8 grid gap-px bg-[#131210]/15 sm:grid-cols-2">
					<div className="flex min-h-[150px] items-center justify-center bg-white p-8">
						<span className="opacity-70 grayscale">
							<Wordmark size={28} />
						</span>
					</div>
					<div className="flex min-h-[150px] items-center justify-center bg-white p-8">
						<Wordmark size={28} />
					</div>
				</div>
				<p className="mt-4 text-[14px] leading-[1.6] text-[#131210]/60">
					Resting on the left, hover on the right, demonstrated on our own wordmark
					rather than on a client's. Note what grayscale does to the accent: this is
					exactly why the hover state exists.
				</p>
			</Section>

			{/* ───────────────────────── 09 voice ────────────────────────── */}
			<Section
				id="voice"
				num="09"
				title="Voice"
				tone="band"
				lede="The copy is the design. A page this spare has nothing to hide behind, which means every sentence has to carry its own weight. The voice is plain, specific and willing to say what it cannot do."
			>
				<Sub>Position</Sub>
				<div className="mt-8 grid gap-px bg-[#131210]/15 lg:grid-cols-3">
					<Cell ground={BAND}>
						<p className={`${LABEL} text-[#131210]/55`}>What we are</p>
						<p className="mt-4 text-[18px] leading-[1.5] font-medium">
							An AI led digital marketing agency in Bangalore, running acquisition for
							clients in 12 or more countries.
						</p>
					</Cell>
					<Cell ground={BAND}>
						<p className={`${LABEL} text-[#131210]/55`}>The thesis</p>
						<p className="mt-4 text-[18px] leading-[1.5] font-medium">
							In 2026, growth is no longer a media problem. It is a system problem.
							Frameleads builds operating systems for compounding growth.
						</p>
					</Cell>
					<Cell ground={BAND}>
						<p className={`${LABEL} text-[#131210]/55`}>The method</p>
						<p className="mt-4 text-[18px] leading-[1.5] font-medium">
							The Frameleads Growth System. Map, Magnet, Machine, Multiply, Measure.
						</p>
						<p className="mt-4 text-[13.5px] leading-[1.55] text-[#131210]/60">
							Written without a trademark mark. See the house rules below.
						</p>
					</Cell>
				</div>

				<Sub>Principles</Sub>
				<div className="mt-8 grid gap-px bg-[#131210]/15 sm:grid-cols-2 lg:grid-cols-3">
					{VOICE.map((v, i) => (
						<Cell key={v.title} ground={BAND}>
							<span className="text-[12px] font-semibold tabular-nums text-[#FF5A1F]">
								{String(i + 1).padStart(2, "0")}
							</span>
							<h4 className={`mt-4 ${H3}`}>{v.title}</h4>
							<p className="mt-3 text-[14.5px] leading-[1.6] text-[#131210]/65">{v.body}</p>
						</Cell>
					))}
				</div>

				<Sub>House rules</Sub>
				<div className="mt-8 border-t border-[#131210]/15">
					<Row
						k="No dashes"
						v="In any visible copy"
						note="No em dash, no en dash, no hyphen used as a pause. Use a comma, a colon, or two sentences. Hyphens inside a real compound word are fine."
					/>
					<Row
						k="No trademark marks"
						v="No TM, no R, no C in copy"
						note="The Growth System is written plain. A superscript mark in a sentence reads as a legal department, not as a firm."
					/>
					<Row
						k="Sentence case"
						v="Headings, labels, buttons"
						note="Uppercase labels are uppercase because of the tracking, not because the words are capitalised."
					/>
					<Row
						k="No invented scarcity"
						v="No counts, no countdowns"
						note="Up to 12 percent off package pricing is a real ceiling a client set, stated as a ceiling and tied to where it applies. Three slots left is a factual claim, and an invented one is a misrepresentation under ASCI and Google Ads policy."
					/>
					<Row
						k="Every figure needs a source"
						v="Or it does not ship"
						note="A number with no account, dashboard or document behind it is a liability on a page that also collects personal details."
					/>
					<Row
						k="Name the city"
						v="Bangalore, not Bengaluru"
						note="Used consistently across the site. Pick one and do not alternate inside a page."
					/>
				</div>

				<Sub>Do and do not</Sub>
				<div className="mt-8">
					<DoDont
						good="Not a traditional agency. We run acquisition on AI, LLMs and models, which is how the same result arrives in fewer weeks, on less wasted spend."
						bad="We leverage cutting edge AI driven solutions to deliver holistic, best in class growth outcomes for our valued partners."
					/>
					<DoDont
						good="Fourteen disciplines. One team that argues with itself."
						bad="A full suite of 360 degree integrated digital marketing services under one roof."
					/>
					<DoDont
						good="A tap on call or WhatsApp is weaker intent than a finished brief, and bidding toward it drags spend to cheap traffic."
						bad="Every touchpoint is a valuable conversion signal in the modern customer journey."
					/>
					<DoDont
						good="Takes about a minute, no payment details."
						bad="Get your FREE custom growth audit now! Limited slots available."
					/>
				</div>

				<Open>
					Two things on the main site contradict this section and should be fixed rather
					than copied. The founding year conflicts with itself:{" "}
					<Code>app/layout.tsx</Code> publishes{" "}
					<Code>foundingDate: &quot;2019&quot;</Code> in the organisation schema, while{" "}
					<Code>app/reports/cac-benchmarks-india-2026/page.tsx</Code> says since 2021.
					One of them is wrong and both are machine readable. Separately, the
					testimonials on the main site read as fabricated. Until each one can be traced
					to a named person who agreed to it, no new page should carry them.
				</Open>
			</Section>

			{/* ──────────────────── 10 applications ───────────────────────── */}
			<Section
				id="applications"
				num="10"
				title="Applications"
				lede="How the identity behaves away from the website. Where a rule exists it is stated. Where one does not, it says so, because a brand book that invents a specification is worse than one with a gap in it."
			>
				<Sub>Client documents</Sub>
				<p className={`mt-5 max-w-[62ch] ${BODY}`}>
					Agreements, proformas and invoices run the full system: paper ground, ink
					type, one accent, hairline rules at ink 15 percent, uppercase labels on a
					rule with the short accent overhang, square corners, tabular data left as
					tables, and oversized numerals in the accent for the figures that matter.
					The wordmark is set in type at the head. The 2025 black cover and beige serif
					treatment is retired and should not come back.
				</p>
				<div className="mt-8 border-t border-[#131210]/15">
					<Row k="Page ground" v={<Code>{PAPER}</Code>} note="With the second band for a summary or totals block." />
					<Row k="Figures" v="Accent, oversized, tabular" note="The amount payable is the largest thing on the page after the heading." />
					<Row k="Tables" v="Hairline rules only" note="No zebra striping, no filled header row. A two pixel ink rule under the header, hairlines between rows." />
					<Row k="Signature block" v="Hairline above a label" note="Same marker pattern as a section label." />
				</div>

				<Sub>Open Graph and social</Sub>
				<div className="mt-8 border-t border-[#131210]/15">
					<Row k="Dimensions" v={<Code>1200 x 630</Code>} note="What every platform crops to. The current file is 1700 by 400, which is the logo, stretched." />
					<Row k="Composition" v="Paper ground, ink headline, wordmark" note="The headline at display size with the hero's tracking, one accent element, and nothing else. No screenshot, no face, no gradient mesh." />
					<Row k="Measure" v="Around 10 characters per line" note="Tighter than the hero, because the image is read at thumbnail size in a feed." />
				</div>
				<Open>
					No Open Graph template exists yet, and{" "}
					<Code>public/og-default.png</Code> is the wrong file at the wrong size. Until
					one is built, a page that matters should carry its own image rather than fall
					back to the default.
				</Open>

				<Sub>Paid creative</Sub>
				<p className={`mt-5 max-w-[62ch] ${BODY}`}>
					The same restraint, with one change: a static ad has no hover and no scroll,
					so the accent has to do its work in one glance. Paper ground, one ink
					headline at display size, and the accent as a single underline or a single
					field. Never both. The claim in the creative must match the claim on the
					landing page word for word, which is a policy requirement as much as a brand
					one.
				</p>

				<Sub>Email signature</Sub>
				<div className="mt-8 border-t border-[#131210]/15">
					<Row k="Mark" v="Wordmark in type, 16px" note="Inline HTML with the two colours set on spans. No image, so it survives an image blocker." />
					<Row k="Rule" v="1px, ink at 15 percent" note="Above the contact lines. The only structure the signature gets." />
					<Row k="Type" v="Inter, with a system fallback" note="Arial or Helvetica as the fallback. Not a serif." />
				</div>

				<Sub>Decks</Sub>
				<Open>
					There is no deck template, and the landing page headline is literally{" "}
					&quot;Hire the team, not the deck.&quot; If one is built, it inherits the
					system in this book: paper ground, one accent, hairlines, square corners, no
					stock photography and no icon set. A dark cover with a beige serif is the old
					identity and is retired.
				</Open>
			</Section>

			{/* ─────────────────── 11 governance ─────────────────────────── */}
			<Section
				id="governance"
				num="11"
				title="Governance"
				tone="ink"
				lede="Where the tokens actually live, what is locked, and what is still open. Read this before changing anything above."
			>
				<Sub dark>Source of truth</Sub>
				<p className="mt-5 max-w-[62ch] text-[16.5px] leading-[1.6] text-[#F4F1EA]/70">
					The tokens are not stored in one module. They are literal values in{" "}
					<Code dark>app/lp/digital-marketing/page-client.tsx</Code>, and this page
					repeats them. That is a real weakness: two copies can diverge. Centralising
					them, as a small module or as CSS custom properties that both files import,
					is the obvious next step and has not been taken yet.
				</p>

				<Sub dark>Locked, do not change</Sub>
				<div className="mt-8 grid gap-px bg-[#F4F1EA]/15 sm:grid-cols-2 lg:grid-cols-3">
					{[
						["Brand colours", "The four palette colours and the gradient are fixed. New work uses them or it does not ship."],
						["The Frameleads mark", "Set in type, as specified in section 01. Not redrawn, not recoloured."],
						["Client logos", "Used as supplied, with the grayscale treatment. Never redrawn, recoloured or placed on a dark ground."],
						["Results screenshots", "Used as captured. Never cropped to flatter, retouched, or relabelled."],
						["The existing forms", "The brief flow, the audit form, the contact form and the academy checkout stay as they are."],
						["Analytics", "The GA measurement id G-Z1JNH8RDXW is unchanged. Measurement must never break the thing being measured."],
					].map(([t, b]) => (
						<div key={t} className="flex flex-col bg-[#131210] p-7">
							<h4 className={`${H3} text-[#F4F1EA]`}>{t}</h4>
							<p className="mt-3 text-[14.5px] leading-[1.6] text-[#F4F1EA]/60">{b}</p>
						</div>
					))}
				</div>

				<Sub dark>Open, in priority order</Sub>
				<div className="mt-8 divide-y divide-[#F4F1EA]/15 border-y border-[#F4F1EA]/15">
					{[
						["01", "The two palettes", "Roughly 122 files still carry the legacy orange and 59 the legacy slate, including the navbar. Until they move, the top of most pages is a different orange from the body."],
						["02", "No correct logo file", "public/logos/brand-logo.png is white on red at 1700 by 400 and contradicts the wordmark. Needs redrawing."],
						["03", "The Open Graph image", "public/og-default.png is that same wrong file at the wrong size. Needs a 1200 by 630 template."],
						["04", "White on orange fails AA", "The accent button and the closing band are below AA for their type size. Switching to ink would measure 6.00 to 1."],
						["05", "The founding year", "foundingDate 2019 in the organisation schema against since 2021 in a report page. One is wrong and both are machine readable."],
						["06", "The testimonials", "The main site's testimonials read as fabricated. Each needs a named, consenting source or removal."],
						["07", "Tokens live in two places", "This page repeats the landing page's literals. A shared module would stop them diverging."],
					].map(([n, t, b]) => (
						<div
							key={n}
							className="grid gap-4 py-7 lg:grid-cols-[auto_minmax(0,18rem)_1fr] lg:items-baseline lg:gap-10"
						>
							<span className="text-[13px] font-semibold tabular-nums text-[#FF5A1F]">{n}</span>
							<h4 className="text-[20px] font-semibold tracking-[-0.02em]">{t}</h4>
							<p className="text-[15px] leading-[1.6] text-[#F4F1EA]/60">{b}</p>
						</div>
					))}
				</div>

				<Sub dark>Changing this book</Sub>
				<p className="mt-5 max-w-[62ch] text-[16.5px] leading-[1.6] text-[#F4F1EA]/70">
					A rule changes in the code first and here second, never the other way round.
					If the two disagree, the code is right and this page is stale. Bump the
					version at the top when a rule changes, not when a typo is fixed.
				</p>
			</Section>

			{/* ────────────────────────── colophon ────────────────────────── */}
			<footer className="border-t border-[#131210]/15 bg-[#F4F1EA]">
				<div className={`${WRAP} py-14`}>
					<div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
						<div>
							<Wordmark />
							<p className="mt-5 max-w-[44ch] text-[14.5px] leading-[1.6] text-[#131210]/55">
								Brand book version {VERSION}, issued {ISSUED}. An internal reference,
								noindex, not listed in either sitemap. Measured from the landing page
								at <Code>/lp/digital-marketing</Code>.
							</p>
						</div>
						<p className={`${LABEL} text-[#131210]/45`}>Frameleads</p>
					</div>
				</div>
			</footer>
		</div>
	);
}
