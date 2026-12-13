import type { Metadata } from "next";
import {
	Instrument_Serif,
	Space_Grotesk,
	IBM_Plex_Mono,
	Bricolage_Grotesque,
	Unbounded,
	JetBrains_Mono,
} from "next/font/google";

/**
 * Design directions: four proposed identities for Frameleads, plus the
 * colour work that applies to all of them.
 *
 * ── What this is, and what it is not ──────────────────────────────────────
 *
 * /brand is the identity as it exists today, reverse engineered from the
 * paid landing page. This page is the opposite: nothing here is in force.
 * It is four directions laid out as a spectrum, from an evolution of the
 * current system to a full departure, so the choice can be made by looking
 * rather than by describing.
 *
 * Each chapter is rendered IN its own direction. That is the whole point of
 * building this as a page instead of writing it as a document: a concept
 * described in prose is a guess, a concept rendered in its own colours and
 * its own typeface is a thing you can judge.
 *
 * ── On the colours ────────────────────────────────────────────────────────
 *
 * Every hex here was measured before it was proposed, not after. Two
 * results shaped the work: ember #C2410C is an orange that finally passes
 * AA for text on paper at 4.59 to 1, which the current accent cannot do at
 * any size; and the chromatic direction wanted six category colours but
 * only supports five, because the sixth and seventh candidates sat about
 * one degree of hue apart from the first and could not be told apart.
 * Both findings are published in full below.
 *
 * ── Typefaces ─────────────────────────────────────────────────────────────
 *
 * Open licence only, by instruction. Every face loaded here is on Google
 * Fonts, self hosted by next/font, free for commercial use and deployable
 * today with no licence to buy. Inter comes from the root layout and is the
 * shared body face across all four, so the display face is the only real
 * change each direction asks for.
 *
 * ── Chrome ────────────────────────────────────────────────────────────────
 *
 * No gate changes were needed. app/components/site-chrome.tsx and
 * components/question-flow/BriefFlowHost.tsx both match /brand/ as a prefix
 * as well as /brand exactly, so this route inherits the suppression, and
 * scripts/generate-sitemap.js excludes the whole brand directory.
 */

/* ───────────────────────────── typefaces ─────────────────────────────── */

const instrumentSerif = Instrument_Serif({
	subsets: ["latin"],
	weight: "400",
	display: "swap",
});
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });
const plexMono = IBM_Plex_Mono({
	subsets: ["latin"],
	weight: ["400", "500", "600"],
	display: "swap",
});
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });
const unbounded = Unbounded({ subsets: ["latin"], display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], display: "swap" });

/* ───────────────────────────── metadata ──────────────────────────────── */

const TITLE = "Frameleads Design Directions";

export const metadata: Metadata = {
	title: TITLE,
	description:
		"Four proposed visual directions for Frameleads, with an expanded colour system, open licence typography, graphic language and applied specimens. Internal, nothing here is in force.",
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
const DEEP_BAND = "#DED8CA";
const INK = "#131210";
const ACCENT = "#FF5A1F";
const EMBER = "#C2410C";
const EMBER_DARK = "#AD3908";
const PETROL = "#0F5257";
const FOREST = "#1F4D32";
const INDIGO = "#26327A";
const PLUM = "#5B2A4E";

const CARBON = "#0E0D0B";
const INK_SOFT = "#1C1A17";
const INK_RAISED = "#24211D";
const CYAN = "#22D3EE";
const LIME = "#A3E635";
const AMBER = "#FBBF24";
const VIOLET = "#A78BFA";

const MAGENTA = "#FF2D95";
const PURPLE = "#7C3AED";
const NEAR_WHITE = "#FBFAF7";

const WRAP = "mx-auto w-full max-w-[1180px] px-6 sm:px-10";
const LABEL = "text-[13px] font-semibold uppercase tracking-[0.16em]";
const MICRO = "text-[11.5px] font-semibold uppercase tracking-[0.12em]";

/* ───────────────────────────── furniture ─────────────────────────────── */

function Marker({ label, color, rule }: { label: string; color: string; rule: string }) {
	return (
		<div className="relative border-t pt-4" style={{ borderColor: rule }}>
			<span aria-hidden className="absolute -top-px left-0 h-px w-14" style={{ backgroundColor: color }} />
			<span className={LABEL} style={{ color }}>
				{label}
			</span>
		</div>
	);
}

/** A measured colour chip. The ratio is never guessed. */
function Chip({
	name,
	hex,
	on,
	ratio,
	verdict,
	note,
	textColor,
	ruleColor,
}: {
	name: string;
	hex: string;
	on: string;
	ratio: string;
	verdict: "AA" | "AA large" | "ground only";
	note?: string;
	textColor: string;
	ruleColor: string;
}) {
	return (
		<div className="flex flex-col">
			<div className="h-20 w-full border" style={{ backgroundColor: hex, borderColor: ruleColor }} />
			<p className="mt-3 text-[14.5px] font-semibold" style={{ color: textColor }}>
				{name}
			</p>
			<p className={`${jetbrains.className} mt-1 text-[12px] tabular-nums`} style={{ color: textColor, opacity: 0.7 }}>
				{hex}
			</p>
			<p className={`${jetbrains.className} mt-1 text-[11.5px] tabular-nums`} style={{ color: textColor, opacity: 0.55 }}>
				{ratio} on {on}
			</p>
			<p className={`${MICRO} mt-2`} style={{ color: verdict === "AA" ? textColor : hex, opacity: verdict === "AA" ? 0.6 : 1 }}>
				{verdict}
			</p>
			{note ? (
				<p className="mt-2 text-[12.5px] leading-[1.5]" style={{ color: textColor, opacity: 0.6 }}>
					{note}
				</p>
			) : null}
		</div>
	);
}

/** A row in a specification list. */
function Spec({
	k,
	v,
	note,
	textColor,
	ruleColor,
}: {
	k: string;
	v: React.ReactNode;
	note?: string;
	textColor: string;
	ruleColor: string;
}) {
	/*
	 * Stacked rather than columned. These lists sit in a 0.8fr sidebar beside
	 * a type specimen, so a three column grid asking for 12rem plus 18rem
	 * inside roughly 370px crushed the note to one word per line. A label and
	 * value on one baseline, with the note beneath, holds at any width.
	 */
	return (
		<div className="border-b py-4" style={{ borderColor: ruleColor }}>
			<div className="flex items-baseline justify-between gap-5">
				<span className={MICRO} style={{ color: textColor, opacity: 0.55 }}>
					{k}
				</span>
				<span className="text-right text-[14.5px] font-semibold" style={{ color: textColor }}>
					{v}
				</span>
			</div>
			{note ? (
				<p className="mt-2 text-[13.5px] leading-[1.55]" style={{ color: textColor, opacity: 0.62 }}>
					{note}
				</p>
			) : null}
		</div>
	);
}

/** The honest cost of a direction. Every concept has one. */
function Cost({
	children,
	color,
	textColor,
}: {
	children: React.ReactNode;
	color: string;
	textColor: string;
}) {
	return (
		<div className="mt-10 border-l-2 pl-5" style={{ borderColor: color }}>
			<p className={MICRO} style={{ color }}>
				What it costs you
			</p>
			<p className="mt-2 max-w-[62ch] text-[15px] leading-[1.65]" style={{ color: textColor, opacity: 0.75 }}>
				{children}
			</p>
		</div>
	);
}

/** Chapter title block, rendered in the concept's own display face. */
function ChapterHead({
	num,
	name,
	thesis,
	risk,
	displayClass,
	displayStyle,
	textColor,
	accent,
	ruleColor,
}: {
	num: string;
	name: string;
	thesis: string;
	risk: string;
	displayClass: string;
	displayStyle?: React.CSSProperties;
	textColor: string;
	accent: string;
	ruleColor: string;
}) {
	return (
		<>
			<Marker label={`Direction ${num}`} color={accent} rule={ruleColor} />
			<div className="mt-10 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
				<div>
					<h2
						className={`${displayClass} text-[clamp(3rem,9vw,6.5rem)] leading-[0.88]`}
						style={{ color: textColor, ...displayStyle }}
					>
						{name}
					</h2>
					<p className="mt-7 max-w-[46ch] text-[18px] leading-[1.5] sm:text-[20px]" style={{ color: textColor, opacity: 0.8 }}>
						{thesis}
					</p>
				</div>
				<div className="self-end border-t pt-4" style={{ borderColor: ruleColor }}>
					<p className={MICRO} style={{ color: accent }}>
						Risk
					</p>
					<p className="mt-2 text-[15px] leading-[1.6]" style={{ color: textColor, opacity: 0.7 }}>
						{risk}
					</p>
				</div>
			</div>
		</>
	);
}

/* ───────────────────────────── the page ──────────────────────────────── */

export default function ConceptsPage() {
	return (
		<div data-no-brief className="min-h-screen antialiased" style={{ backgroundColor: PAPER, color: INK }}>
			<style>{`
				@keyframes fl-trace { from { stroke-dashoffset: 1200 } to { stroke-dashoffset: 0 } }
				@keyframes fl-drift { 0%,100% { transform: translate3d(0,0,0) scale(1) } 50% { transform: translate3d(4%,-3%,0) scale(1.08) } }
				@keyframes fl-rotate { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
				@keyframes fl-sweep { from { transform: translateX(-100%) } to { transform: translateX(100%) } }
				@media (prefers-reduced-motion: reduce) {
					.fl-motion { animation: none !important }
				}
			`}</style>

			{/* ───────────────────────── masthead ──────────────────────────── */}
			<header className="border-b" style={{ borderColor: "rgba(19,18,16,0.15)" }}>
				<div className={`${WRAP} flex items-center justify-between gap-6 py-5`}>
					<span className="text-[22px] font-bold tracking-[-0.02em]">
						<span style={{ color: INK }}>FRAMELE</span>
						<span style={{ color: ACCENT }}>ADS</span>
					</span>
					<a href="/brand" className={LABEL} style={{ color: "rgba(19,18,16,0.55)" }}>
						Back to the brand book
					</a>
				</div>
			</header>

			<section>
				<div className={`${WRAP} pb-16 pt-16 sm:pb-20 sm:pt-24`}>
					<p className="text-[13px] font-semibold uppercase tracking-[0.2em]" style={{ color: EMBER }}>
						Proposals, nothing here is in force
					</p>
					<h1 className="mt-8 max-w-[13ch] text-[clamp(2.75rem,8.5vw,6.5rem)] font-semibold leading-[0.9] tracking-[-0.045em]">
						Four ways
						<br />
						to{" "}
						<span className="relative whitespace-nowrap">
							<span className="relative z-10">look.</span>
							<span
								aria-hidden
								className="absolute inset-x-0 bottom-[0.1em] z-0 h-[0.14em]"
								style={{ backgroundImage: `linear-gradient(90deg, #FF8343, ${ACCENT} 45%, #E03F08)` }}
							/>
						</span>
					</h1>

					<div
						className="mt-12 grid gap-10 border-t pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20"
						style={{ borderColor: "rgba(19,18,16,0.15)" }}
					>
						<div>
							<p className="max-w-[48ch] text-[18px] leading-[1.55] sm:text-[21px]" style={{ color: "rgba(19,18,16,0.75)" }}>
								A spectrum, not a shortlist. Direction 01 keeps everything that
								works today and adds to it. Direction 04 throws the paper ground
								away. The other two sit in between, and you can take pieces from
								any of them.
							</p>
							<p className="mt-7 max-w-[58ch] text-[16.5px] leading-[1.6]" style={{ color: "rgba(19,18,16,0.7)" }}>
								Each chapter below is rendered in its own direction: its colours,
								its typeface, its graphic language. That is deliberate. A concept
								described in prose is a guess. A concept you can scroll through is
								a decision you can actually make.
							</p>
						</div>
						<dl className="grid gap-5 self-start text-[14.5px]">
							{[
								["Judged against", "Web, decks and documents, ads and social, motion"],
								["Typeface licence", "Open licence only. Everything here is free to use"],
								["Colour", "Measured before proposed. Ratios published, failures included"],
								["Status", "Proposal. The live site and client papers are unchanged"],
							].map(([k, v]) => (
								<div key={k} className="border-t pt-3" style={{ borderColor: "rgba(19,18,16,0.15)" }}>
									<dt className={LABEL} style={{ color: "rgba(19,18,16,0.55)" }}>
										{k}
									</dt>
									<dd className="mt-1.5">{v}</dd>
								</div>
							))}
						</dl>
					</div>
				</div>
			</section>

			{/* ─────────────────── the colour work, shared ─────────────────── */}
			<section style={{ backgroundColor: INK, color: PAPER }}>
				<div className={`${WRAP} py-20 sm:py-28`}>
					<Marker label="Before the directions: the colour" color={ACCENT} rule="rgba(244,241,234,0.2)" />
					<h2 className="mt-10 max-w-[20ch] text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[0.95] tracking-[-0.035em]">
						What more colour can actually be used.
					</h2>
					<p className="mt-7 max-w-[60ch] text-[16.5px] leading-[1.6]" style={{ color: "rgba(244,241,234,0.7)" }}>
						This part is direction neutral. Whichever of the four you pick, these
						are the colours available and the rules that come with them, because
						they were chosen by measurement rather than by eye. Three findings
						matter, and one of them kills an idea.
					</p>

					{/* finding 1 */}
					<h3 className="mt-16 border-t pt-5 text-[21px] font-semibold tracking-[-0.02em]" style={{ borderColor: "rgba(244,241,234,0.15)" }}>
						Finding one. There is an orange that can carry text.
					</h3>
					<p className="mt-5 max-w-[62ch] text-[16px] leading-[1.6]" style={{ color: "rgba(244,241,234,0.7)" }}>
						The single biggest flaw in the current system is that the accent cannot
						be used for type. On paper it measures 2.76 to 1 and fails at every
						size, so every orange label on the site is below standard. Darkening
						the same hue fixes it without changing what the brand looks like from
						across a room.
					</p>
					<div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
						<Chip name="Accent, current" hex={ACCENT} on="paper" ratio="2.76 to 1" verdict="ground only" note="Fills, bands and large display only. Never type." textColor={PAPER} ruleColor="rgba(244,241,234,0.2)" />
						<Chip name="Ember, new" hex={EMBER} on="paper" ratio="4.59 to 1" verdict="AA" note="The text orange. Labels, links, small caps, figures." textColor={PAPER} ruleColor="rgba(244,241,234,0.2)" />
						<Chip name="Ember dark, new" hex={EMBER_DARK} on="paper" ratio="5.53 to 1" verdict="AA" note="For body sized orange type, or where the ground is busy." textColor={PAPER} ruleColor="rgba(244,241,234,0.2)" />
						<Chip name="Accent on ink" hex={ACCENT} on="ink" ratio="6.00 to 1" verdict="AA" note="The bright accent is already compliant on a dark ground." textColor={PAPER} ruleColor="rgba(244,241,234,0.2)" />
					</div>
					<p className="mt-8 max-w-[62ch] text-[15px] leading-[1.65]" style={{ color: "rgba(244,241,234,0.6)" }}>
						The rule this buys: bright accent is a surface, ember is a text colour,
						and nothing orange is ever set on paper at body size in anything but
						ember. That one change makes the identity pass where it currently
						fails, and costs nothing visually.
					</p>

					{/* finding 2 */}
					<h3 className="mt-16 border-t pt-5 text-[21px] font-semibold tracking-[-0.02em]" style={{ borderColor: "rgba(244,241,234,0.15)" }}>
						Finding two. Five category colours, not six.
					</h3>
					<p className="mt-5 max-w-[62ch] text-[16px] leading-[1.6]" style={{ color: "rgba(244,241,234,0.7)" }}>
						A site carrying 24 industries and 247 trades needs colour that codes
						category, not just colour that decorates. The requirement is strict:
						every member has to pass AA as text on paper, and no two may sit close
						enough in hue to be confused. Six candidates were drawn. Two had to go.
					</p>
					<div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
						{[
							["Ember", EMBER, "4.59 to 1", "17.5 degrees"],
							["Forest", FOREST, "8.60 to 1", "144.8 degrees"],
							["Petrol", PETROL, "7.87 to 1", "184.2 degrees"],
							["Indigo", INDIGO, "10.23 to 1", "231.4 degrees"],
							["Plum", PLUM, "9.87 to 1", "315.9 degrees"],
						].map(([n, hex, r, hue]) => (
							<Chip key={n} name={n} hex={hex} on="paper" ratio={r} verdict="AA" note={`Hue ${hue}`} textColor={PAPER} ruleColor="rgba(244,241,234,0.2)" />
						))}
					</div>
					<div className="mt-10 grid gap-px sm:grid-cols-2" style={{ backgroundColor: "rgba(244,241,234,0.15)" }}>
						<div className="p-7" style={{ backgroundColor: INK }}>
							<p className={MICRO} style={{ color: ACCENT }}>
								Cut, and why
							</p>
							<p className="mt-3 text-[14.5px] leading-[1.6]" style={{ color: "rgba(244,241,234,0.7)" }}>
								Clay sat 1.1 degrees from ember. At a glance, in a chart legend or
								on a category chip, they are the same colour. Ochre came in at 4.48
								to 1, just under the line, and sat inside 30 degrees of both. A
								sixth colour that cannot be told from the first is not a sixth
								colour, it is a bug waiting to be reported.
							</p>
						</div>
						<div className="p-7" style={{ backgroundColor: INK }}>
							<p className={MICRO} style={{ color: ACCENT }}>
								What five buys
							</p>
							<p className="mt-3 text-[14.5px] leading-[1.6]" style={{ color: "rgba(244,241,234,0.7)" }}>
								The tightest gap in the surviving set is 39 degrees, between forest
								and petrol. Every other pair is wider. That is a palette you can
								put in a chart legend, on a sector chip and in a diagram and still
								have people name the colours correctly, which is the only test
								that matters.
							</p>
						</div>
					</div>

					{/* finding 3 */}
					<h3 className="mt-16 border-t pt-5 text-[21px] font-semibold tracking-[-0.02em]" style={{ borderColor: "rgba(244,241,234,0.15)" }}>
						Finding three. The bright colours only work in the dark.
					</h3>
					<p className="mt-5 max-w-[62ch] text-[16px] leading-[1.6]" style={{ color: "rgba(244,241,234,0.7)" }}>
						Every electric hue tested failed badly on paper and passed easily on
						ink. Cyan is 1.60 to 1 on paper and 10.36 to 1 on ink. That is not a
						problem, it is an instruction: a bright palette is available to
						Frameleads, but only on a dark ground. Direction 02 is built on it.
					</p>
					<div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
						{[
							["Cyan", CYAN, "10.36 to 1"],
							["Lime", LIME, "12.42 to 1"],
							["Amber", AMBER, "11.21 to 1"],
							["Violet", VIOLET, "6.88 to 1"],
						].map(([n, hex, r]) => (
							<Chip key={n} name={n} hex={hex} on="ink" ratio={r} verdict="AA" note="Fails on paper. Dark grounds only." textColor={PAPER} ruleColor="rgba(244,241,234,0.2)" />
						))}
					</div>
				</div>
			</section>

			{/* ═══════════════════ DIRECTION 01 — PRESS ═════════════════════ */}
			<section style={{ backgroundColor: PAPER, color: INK }}>
				<div className={`${WRAP} py-20 sm:py-28`}>
					<ChapterHead
						num="01"
						name="Press"
						thesis="The current identity, taken seriously. Paper and ink stay, a serif arrives, and the page starts behaving like something that was printed on purpose rather than laid out in a hurry."
						risk="Lowest. Nothing already made becomes wrong. The landing page, the Urban Face papers and every invoice stay valid the day this ships."
						displayClass={`${instrumentSerif.className} font-normal tracking-[-0.01em]`}
						textColor={INK}
						accent={EMBER}
						ruleColor="rgba(19,18,16,0.15)"
					/>

					{/* the printer's marks graphic language */}
					<div className="mt-16 border-t pt-10" style={{ borderColor: "rgba(19,18,16,0.15)" }}>
						<p className={MICRO} style={{ color: EMBER }}>
							Graphic language: printer's marks
						</p>
						<p className="mt-4 max-w-[60ch] text-[16px] leading-[1.6]" style={{ color: "rgba(19,18,16,0.7)" }}>
							Not illustration. The furniture of printing itself, used as ornament:
							registration crosses, crop marks, folio numbers, column rules and a
							halftone field. It is free to draw, it never dates, and it carries
							the one message this direction wants, which is that somebody made
							this on purpose.
						</p>
						<div
							className="relative mt-10 grid min-h-[320px] gap-px sm:grid-cols-3"
							style={{ backgroundColor: "rgba(19,18,16,0.15)" }}
						>
							{/* registration marks */}
							<div className="relative flex items-center justify-center p-10" style={{ backgroundColor: PAPER }}>
								<svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden>
									<circle cx="60" cy="60" r="34" fill="none" stroke={INK} strokeWidth="1" />
									<circle cx="60" cy="60" r="20" fill="none" stroke={EMBER} strokeWidth="6" />
									<line x1="60" y1="4" x2="60" y2="116" stroke={INK} strokeWidth="1" />
									<line x1="4" y1="60" x2="116" y2="60" stroke={INK} strokeWidth="1" />
								</svg>
								<span className={`${jetbrains.className} absolute bottom-4 left-4 text-[10px] tabular-nums`} style={{ color: "rgba(19,18,16,0.45)" }}>
									REG / 01
								</span>
							</div>
							{/* halftone field */}
							<div
								className="relative p-10"
								style={{
									backgroundColor: PAPER,
									backgroundImage: `radial-gradient(${EMBER} 1.6px, transparent 1.7px)`,
									backgroundSize: "11px 11px",
								}}
							>
								<span className={`${jetbrains.className} absolute bottom-4 left-4 text-[10px] tabular-nums`} style={{ color: "rgba(19,18,16,0.45)" }}>
									HALFTONE / 60LPI
								</span>
							</div>
							{/* crop marks + folio */}
							<div className="relative p-10" style={{ backgroundColor: PAPER }}>
								{[
									"left-4 top-4 border-l border-t",
									"right-4 top-4 border-r border-t",
									"left-4 bottom-4 border-l border-b",
									"right-4 bottom-4 border-r border-b",
								].map((pos) => (
									<span key={pos} aria-hidden className={`absolute h-6 w-6 ${pos}`} style={{ borderColor: INK }} />
								))}
								<div className="flex h-full items-center justify-center">
									<span className={`${instrumentSerif.className} text-[64px] leading-none`} style={{ color: INK }}>
										Aa
									</span>
								</div>
								<span className={`${jetbrains.className} absolute bottom-4 left-4 text-[10px] tabular-nums`} style={{ color: "rgba(19,18,16,0.45)" }}>
									TRIM / 1180
								</span>
							</div>
						</div>
					</div>

					{/* type */}
					<div className="mt-16 border-t pt-10" style={{ borderColor: "rgba(19,18,16,0.15)" }}>
						<p className={MICRO} style={{ color: EMBER }}>
							Typography
						</p>
						<div className="mt-8 grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
							<div>
								<p className={`${instrumentSerif.className} text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.02]`} style={{ color: INK }}>
									Growth is a system problem, and systems are written down.
								</p>
								<p className={`${instrumentSerif.className} mt-6 text-[26px] italic leading-[1.3]`} style={{ color: EMBER }}>
									Instrument Serif, set large and tight.
								</p>
							</div>
							<div className="border-t pt-4" style={{ borderColor: "rgba(19,18,16,0.15)" }}>
								<Spec k="Display" v="Instrument Serif" note="High contrast, narrow, free. Built for exactly this: very large, very tight headlines." textColor={INK} ruleColor="rgba(19,18,16,0.15)" />
								<Spec k="Body" v="Inter" note="Unchanged. Already loaded sitewide, so the body of every page is untouched." textColor={INK} ruleColor="rgba(19,18,16,0.15)" />
								<Spec k="Data" v="JetBrains Mono" note="Figures, tables, code and the small technical labels." textColor={INK} ruleColor="rgba(19,18,16,0.15)" />
								<Spec k="Alternative" v="Fraunces" note="If a warmer, odder serif is wanted. Variable, with optical size and a wonk axis." textColor={INK} ruleColor="rgba(19,18,16,0.15)" />
							</div>
						</div>
					</div>

					{/* surfaces */}
					<SurfaceGrid
						accent={EMBER}
						ruleColor="rgba(19,18,16,0.15)"
						textColor={INK}
						web={
							<div className="flex h-full flex-col justify-between p-7" style={{ backgroundColor: PAPER }}>
								<span className={MICRO} style={{ color: EMBER }}>
									AI led growth
								</span>
								<p className={`${instrumentSerif.className} text-[34px] leading-[1.02]`} style={{ color: INK }}>
									Hire the team, not the deck.
								</p>
								<span className="inline-flex w-fit items-center gap-2 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.08em]" style={{ backgroundColor: INK, color: PAPER }}>
									Start your brief
								</span>
							</div>
						}
						deck={
							<div className="relative flex h-full flex-col justify-end p-7" style={{ backgroundColor: BAND }}>
								<span aria-hidden className="absolute left-7 top-7 h-px w-14" style={{ backgroundColor: EMBER }} />
								<span className={`${jetbrains.className} absolute right-7 top-7 text-[10px] tabular-nums`} style={{ color: "rgba(19,18,16,0.45)" }}>
									03 / 18
								</span>
								<p className={`${instrumentSerif.className} text-[40px] leading-[1]`} style={{ color: INK }}>
									The economics ceiling
								</p>
								<p className="mt-3 text-[13px] leading-[1.5]" style={{ color: "rgba(19,18,16,0.65)" }}>
									Max viable CAC, target LTV to CAC, payback window.
								</p>
							</div>
						}
						ad={
							<div
								className="flex h-full flex-col justify-between p-6"
								style={{
									backgroundColor: PAPER,
									backgroundImage: `radial-gradient(rgba(194,65,12,0.35) 1.4px, transparent 1.5px)`,
									backgroundSize: "10px 10px",
								}}
							>
								<span className="text-[15px] font-bold tracking-[-0.02em]">
									<span style={{ color: INK }}>FRAMELE</span>
									<span style={{ color: ACCENT }}>ADS</span>
								</span>
								<p className={`${instrumentSerif.className} text-[30px] leading-[1.04]`} style={{ color: INK }}>
									Your CAC is a decision, not a weather report.
								</p>
								<span className={MICRO} style={{ color: EMBER }}>
									Book a call
								</span>
							</div>
						}
						motion={
							<div className="relative flex h-full items-center justify-center overflow-hidden" style={{ backgroundColor: PAPER }}>
								<svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden>
									<circle cx="60" cy="60" r="34" fill="none" stroke="rgba(19,18,16,0.25)" strokeWidth="1" />
									<circle
										className="fl-motion"
										cx="60"
										cy="60"
										r="34"
										fill="none"
										stroke={EMBER}
										strokeWidth="3"
										strokeDasharray="214"
										strokeDashoffset="1200"
										style={{ animation: "fl-trace 3.5s ease-in-out infinite" }}
									/>
									<line x1="60" y1="10" x2="60" y2="110" stroke="rgba(19,18,16,0.25)" strokeWidth="1" />
									<line x1="10" y1="60" x2="110" y2="60" stroke="rgba(19,18,16,0.25)" strokeWidth="1" />
								</svg>
								<span className={`${jetbrains.className} absolute bottom-3 left-4 text-[10px]`} style={{ color: "rgba(19,18,16,0.45)" }}>
									Registration draws on, rules sweep in. No bounce.
								</span>
							</div>
						}
					/>

					<Cost color={EMBER} textColor={INK}>
						The least exciting of the four. It will not make anybody say the brand
						changed, because it has not: it has been finished. If what you want is
						for a prospect to notice a difference on first sight, this is not the
						one, and picking it to be safe is the way to spend three months making
						nothing happen.
					</Cost>
				</div>
			</section>

			{/* ═══════════════ DIRECTION 02 — INSTRUMENT ════════════════════ */}
			<section style={{ backgroundColor: CARBON, color: PAPER }}>
				<div className={`${WRAP} py-20 sm:py-28`}>
					<ChapterHead
						num="02"
						name="Instrument"
						thesis="Dark by default, and built out of measurement. The graphic language is not drawn, it is plotted: real traces, real axes, real numbers. An agency that sells accountability should look like the instrument panel, not the brochure."
						risk="Medium. A dark site is a genuine change in how the brand feels, and the whole programmatic page set has to be re-themed. The payoff is that it looks like nobody else in the category."
						displayClass={`${spaceGrotesk.className} font-bold tracking-[-0.04em]`}
						textColor={PAPER}
						accent={CYAN}
						ruleColor="rgba(244,241,234,0.18)"
					/>

					{/* palette */}
					<div className="mt-16 border-t pt-10" style={{ borderColor: "rgba(244,241,234,0.18)" }}>
						<p className={MICRO} style={{ color: CYAN }}>
							Palette: three grounds, five signals
						</p>
						<div className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-4 lg:grid-cols-8">
							{[
								["Carbon", CARBON, "ground"],
								["Ink soft", INK_SOFT, "panel"],
								["Ink raised", INK_RAISED, "card"],
								["Paper", PAPER, "type"],
								["Accent", ACCENT, "6.00"],
								["Cyan", CYAN, "10.36"],
								["Lime", LIME, "12.42"],
								["Violet", VIOLET, "6.88"],
							].map(([n, hex, r]) => (
								<div key={n}>
									<div className="h-16 w-full border" style={{ backgroundColor: hex, borderColor: "rgba(244,241,234,0.2)" }} />
									<p className="mt-2.5 text-[13px] font-semibold">{n}</p>
									<p className={`${jetbrains.className} mt-0.5 text-[11px] tabular-nums`} style={{ color: "rgba(244,241,234,0.55)" }}>
										{hex}
									</p>
									<p className={`${jetbrains.className} text-[10.5px] tabular-nums`} style={{ color: CYAN }}>
										{r}
									</p>
								</div>
							))}
						</div>
						<p className="mt-7 max-w-[64ch] text-[15px] leading-[1.65]" style={{ color: "rgba(244,241,234,0.65)" }}>
							Four signal colours that all clear AA on the ground, which means this
							is the only one of the four directions that arrives with a working
							chart palette. For an agency whose proof is twelve dashboard
							screenshots, that is not a detail.
						</p>
					</div>

					{/* graphic language: plotted */}
					<div className="mt-16 border-t pt-10" style={{ borderColor: "rgba(244,241,234,0.18)" }}>
						<p className={MICRO} style={{ color: CYAN }}>
							Graphic language: data as ornament
						</p>
						<p className="mt-4 max-w-[60ch] text-[16px] leading-[1.6]" style={{ color: "rgba(244,241,234,0.7)" }}>
							No illustration budget, ever, because the decoration is the work. A
							trace, a scatter, a grid and a set of ticks, drawn from the shape of
							real campaign data. It scales to a hundred thousand pages because it
							is generated, not commissioned.
						</p>
						<div
							className="relative mt-10 overflow-hidden border p-8"
							style={{
								borderColor: "rgba(244,241,234,0.18)",
								backgroundColor: INK_SOFT,
								backgroundImage: `linear-gradient(rgba(244,241,234,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(244,241,234,0.06) 1px, transparent 1px)`,
								backgroundSize: "28px 28px",
							}}
						>
							{/* Height follows the viewBox. With a fixed height the default
							    preserveAspectRatio centred the plot and left dead margins at
							    both ends of a chart that is meant to span the panel. */}
							<svg viewBox="0 0 800 240" className="h-auto w-full" aria-hidden>
								<path d="M0 190 L80 176 L160 184 L240 150 L320 158 L400 112 L480 120 L560 74 L640 82 L720 40 L800 46" fill="none" stroke={CYAN} strokeWidth="2.5" />
								<path d="M0 206 L80 202 L160 206 L240 194 L320 198 L400 182 L480 188 L560 170 L640 176 L720 158 L800 162" fill="none" stroke={ACCENT} strokeWidth="2" strokeDasharray="5 5" />
								<path d="M0 190 L80 176 L160 184 L240 150 L320 158 L400 112 L480 120 L560 74 L640 82 L720 40 L800 46 L800 240 L0 240 Z" fill={CYAN} opacity="0.1" />
								{[0, 80, 160, 240, 320, 400, 480, 560, 640, 720, 800].map((x, i) => (
									<circle key={x} cx={x} cy={[190, 176, 184, 150, 158, 112, 120, 74, 82, 40, 46][i]} r="3" fill={CARBON} stroke={CYAN} strokeWidth="2" />
								))}
								{[40, 100, 160, 220].map((y) => (
									<line key={y} x1="0" y1={y} x2="800" y2={y} stroke="rgba(244,241,234,0.08)" strokeWidth="1" />
								))}
							</svg>
							<div className="mt-5 flex flex-wrap items-center gap-6">
								{[
									["Blended ROAS", CYAN],
									["Platform reported", ACCENT],
								].map(([l, c]) => (
									<span key={l} className={`${plexMono.className} flex items-center gap-2 text-[11px] uppercase tracking-[0.1em]`} style={{ color: "rgba(244,241,234,0.7)" }}>
										<span className="h-2 w-5" style={{ backgroundColor: c }} />
										{l}
									</span>
								))}
								<span className={`${plexMono.className} ml-auto text-[11px] tabular-nums`} style={{ color: "rgba(244,241,234,0.45)" }}>
									Q1 to Q4 / illustrative shape, not client data
								</span>
							</div>
						</div>
					</div>

					{/* type */}
					<div className="mt-16 border-t pt-10" style={{ borderColor: "rgba(244,241,234,0.18)" }}>
						<p className={MICRO} style={{ color: CYAN }}>
							Typography
						</p>
						<div className="mt-8 grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
							<div>
								<p className={`${spaceGrotesk.className} text-[clamp(2.25rem,5.5vw,4rem)] font-bold leading-[0.98] tracking-[-0.04em]`}>
									Reconcile against something other than the ad platform.
								</p>
								<p className={`${plexMono.className} mt-6 text-[14px] uppercase tracking-[0.12em]`} style={{ color: CYAN }}>
									Space Grotesk + IBM Plex Mono
								</p>
							</div>
							<div className="border-t pt-4" style={{ borderColor: "rgba(244,241,234,0.18)" }}>
								<Spec k="Display" v="Space Grotesk" note="Technical, slightly odd letterforms, variable. Reads as engineered rather than corporate." textColor={PAPER} ruleColor="rgba(244,241,234,0.18)" />
								<Spec k="Body" v="Inter" note="Unchanged, and it holds up well on a dark ground at 16px and above." textColor={PAPER} ruleColor="rgba(244,241,234,0.18)" />
								<Spec k="Data" v="IBM Plex Mono" note="Carries more of the page here than in the other directions: labels, axes, legends, figures." textColor={PAPER} ruleColor="rgba(244,241,234,0.18)" />
								<Spec k="Alternative" v="Geist + Geist Mono" note="If a cleaner, more neutral pairing is wanted. Also open licence." textColor={PAPER} ruleColor="rgba(244,241,234,0.18)" />
							</div>
						</div>
					</div>

					<SurfaceGrid
						accent={CYAN}
						ruleColor="rgba(244,241,234,0.18)"
						textColor={PAPER}
						web={
							<div className="flex h-full flex-col justify-between p-7" style={{ backgroundColor: INK_SOFT }}>
								<span className={`${plexMono.className} text-[10px] uppercase tracking-[0.14em]`} style={{ color: CYAN }}>
									ROAS target committed before work starts
								</span>
								<p className={`${spaceGrotesk.className} text-[32px] font-bold leading-[1] tracking-[-0.04em]`}>
									Hire the team, not the deck.
								</p>
								<span className="inline-flex w-fit px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.08em]" style={{ backgroundColor: CYAN, color: CARBON }}>
									Start your brief
								</span>
							</div>
						}
						deck={
							<div
								className="relative flex h-full flex-col justify-end p-7"
								style={{
									backgroundColor: CARBON,
									backgroundImage: `linear-gradient(rgba(244,241,234,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(244,241,234,0.055) 1px, transparent 1px)`,
									backgroundSize: "22px 22px",
								}}
							>
								<span className={`${plexMono.className} absolute right-7 top-7 text-[10px] tabular-nums`} style={{ color: "rgba(244,241,234,0.45)" }}>
									03 / 18
								</span>
								<p className={`${spaceGrotesk.className} text-[42px] font-bold leading-[0.98] tracking-[-0.04em]`} style={{ color: CYAN }}>
									4.2x
								</p>
								<p className={`${spaceGrotesk.className} mt-1 text-[22px] font-bold tracking-[-0.03em]`}>
									blended return, quarter four
								</p>
								<p className={`${plexMono.className} mt-3 text-[11px]`} style={{ color: "rgba(244,241,234,0.55)" }}>
									server side reconciled / not platform reported
								</p>
							</div>
						}
						ad={
							<div className="relative flex h-full flex-col justify-between overflow-hidden p-6" style={{ backgroundColor: CARBON }}>
								<svg viewBox="0 0 300 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-16 w-full opacity-45" aria-hidden>
									<path d="M0 100 L50 88 L100 94 L150 62 L200 70 L250 32 L300 40" fill="none" stroke={LIME} strokeWidth="2.5" />
								</svg>
								<span className="relative text-[15px] font-bold tracking-[-0.02em]">
									<span style={{ color: PAPER }}>FRAMELE</span>
									<span style={{ color: ACCENT }}>ADS</span>
								</span>
								<p className={`${spaceGrotesk.className} relative text-[28px] font-bold leading-[1.02] tracking-[-0.04em]`}>
									The number your platform reports is not the number.
								</p>
								<span className={`${plexMono.className} relative text-[10px] uppercase tracking-[0.14em]`} style={{ color: CYAN }}>
									Get the real one
								</span>
							</div>
						}
						motion={
							<div className="relative flex h-full items-center overflow-hidden p-6" style={{ backgroundColor: INK_SOFT }}>
								<svg viewBox="0 0 300 100" preserveAspectRatio="none" className="h-20 w-full" aria-hidden>
									<path
										className="fl-motion"
										d="M0 80 L50 70 L100 76 L150 48 L200 56 L250 22 L300 30"
										fill="none"
										stroke={CYAN}
										strokeWidth="2.5"
										strokeDasharray="420"
										strokeDashoffset="1200"
										style={{ animation: "fl-trace 4s ease-out infinite" }}
									/>
								</svg>
								<span className={`${plexMono.className} absolute bottom-3 left-6 text-[10px]`} style={{ color: "rgba(244,241,234,0.45)" }}>
									Traces draw left to right. Figures count only when real.
								</span>
							</div>
						}
					/>

					<Cost color={CYAN} textColor={PAPER}>
						Dark is harder than it looks. Every client logo on the wall was drawn
						for white, every account screenshot arrives white, and both will fight
						the ground on every page. It also re-themes the entire programmatic set,
						which is the largest single piece of work of the four. And dark reads
						as technical, which suits the SaaS and the mid market buyer and may
						read as cold to an SMB founder in Bangalore.
					</Cost>
				</div>
			</section>

			{/* ═══════════════════ DIRECTION 03 — PRISM ═════════════════════ */}
			<section style={{ backgroundColor: BAND, color: INK }}>
				<div className={`${WRAP} py-20 sm:py-28`}>
					<ChapterHead
						num="03"
						name="Prism"
						thesis="One colour for every category. Five hues, measured for both legibility and separation, carrying 24 industries and 247 trades across a site the size of a small library. Colour stops being decoration and starts being navigation."
						risk="Medium to high. The discipline has to hold across thousands of templated pages, and the moment somebody adds a sixth colour because five felt limiting, the system is gone."
						displayClass={`${bricolage.className} font-extrabold tracking-[-0.035em]`}
						textColor={INK}
						accent={PLUM}
						ruleColor="rgba(19,18,16,0.15)"
					/>

					{/* the chromatic system in use */}
					<div className="mt-16 border-t pt-10" style={{ borderColor: "rgba(19,18,16,0.15)" }}>
						<p className={MICRO} style={{ color: PLUM }}>
							Graphic language: modular geometry, coded by sector
						</p>
						<p className="mt-4 max-w-[60ch] text-[16px] leading-[1.6]" style={{ color: "rgba(19,18,16,0.7)" }}>
							A fixed kit of four shapes, the quarter arc, the half round, the
							square and the bar, tiled in the five category colours. Any page can
							generate its own composition from its own category, so a hundred
							thousand pages look related without any two looking identical and
							without a designer touching one of them.
						</p>

						<div className="mt-10 grid gap-px sm:grid-cols-2 lg:grid-cols-5" style={{ backgroundColor: "rgba(19,18,16,0.15)" }}>
							{[
								["Ecommerce", EMBER],
								["Healthcare", FOREST],
								["B2B SaaS", PETROL],
								["Real estate", INDIGO],
								["Education", PLUM],
							].map(([sector, hue], i) => (
								<div key={sector} className="flex flex-col p-6" style={{ backgroundColor: BAND }}>
									<div className="relative mb-6 h-24 w-full overflow-hidden" style={{ backgroundColor: hue }}>
										{i % 4 === 0 ? (
											<span aria-hidden className="absolute -right-6 -top-6 h-24 w-24 rounded-full" style={{ backgroundColor: BAND, opacity: 0.9 }} />
										) : null}
										{i % 4 === 1 ? (
											<span aria-hidden className="absolute bottom-0 left-0 h-14 w-14 rounded-tr-full" style={{ backgroundColor: BAND }} />
										) : null}
										{i % 4 === 2 ? (
											<span aria-hidden className="absolute inset-x-5 bottom-0 h-8" style={{ backgroundColor: BAND }} />
										) : null}
										{i % 4 === 3 ? (
											<span aria-hidden className="absolute left-1/2 top-0 h-24 w-12 -translate-x-1/2 rounded-b-full" style={{ backgroundColor: BAND }} />
										) : null}
									</div>
									<h4 className={`${bricolage.className} text-[18px] font-extrabold tracking-[-0.02em]`}>{sector}</h4>
									<p className={`${jetbrains.className} mt-2 text-[11px] tabular-nums`} style={{ color: "rgba(19,18,16,0.55)" }}>
										{hue}
									</p>
									<p className={`${MICRO} mt-4`} style={{ color: hue }}>
										Passes AA as text
									</p>
								</div>
							))}
						</div>
					</div>

					{/* type */}
					<div className="mt-16 border-t pt-10" style={{ borderColor: "rgba(19,18,16,0.15)" }}>
						<p className={MICRO} style={{ color: PLUM }}>
							Typography
						</p>
						<div className="mt-8 grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
							<div>
								<p className={`${bricolage.className} text-[clamp(2.25rem,5.5vw,4rem)] font-extrabold leading-[0.95] tracking-[-0.04em]`}>
									Fourteen disciplines. One team that argues with itself.
								</p>
								<div className="mt-6 flex flex-wrap gap-2">
									{[EMBER, FOREST, PETROL, INDIGO, PLUM].map((c) => (
										<span key={c} className="h-2 w-14" style={{ backgroundColor: c }} />
									))}
								</div>
							</div>
							<div className="border-t pt-4" style={{ borderColor: "rgba(19,18,16,0.15)" }}>
								<Spec k="Display" v="Bricolage Grotesque" note="Variable, with real character in the curves. Distinctive without being a novelty face." textColor={INK} ruleColor="rgba(19,18,16,0.15)" />
								<Spec k="Body" v="Inter" note="Unchanged. The display face does all the personality work." textColor={INK} ruleColor="rgba(19,18,16,0.15)" />
								<Spec k="Data" v="JetBrains Mono" note="Hex values, figures and category codes." textColor={INK} ruleColor="rgba(19,18,16,0.15)" />
								<Spec k="Alternative" v="Familjen Grotesk" note="Quieter, if Bricolage proves too loud across thousands of pages." textColor={INK} ruleColor="rgba(19,18,16,0.15)" />
							</div>
						</div>
					</div>

					<SurfaceGrid
						accent={PLUM}
						ruleColor="rgba(19,18,16,0.15)"
						textColor={INK}
						web={
							<div className="relative flex h-full flex-col justify-between overflow-hidden p-7" style={{ backgroundColor: PAPER }}>
								<span aria-hidden className="absolute -right-10 -top-10 h-32 w-32 rounded-full" style={{ backgroundColor: PETROL, opacity: 0.9 }} />
								<span aria-hidden className="absolute -bottom-6 right-16 h-16 w-16 rounded-tr-full" style={{ backgroundColor: EMBER }} />
								<span className={`${MICRO} relative`} style={{ color: PLUM }}>
									B2B SaaS
								</span>
								<p className={`${bricolage.className} relative text-[30px] font-extrabold leading-[1] tracking-[-0.035em]`}>
									Long cycles. Committee buying. A lagging signal.
								</p>
								<span className="relative inline-flex w-fit px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.08em]" style={{ backgroundColor: PETROL, color: PAPER }}>
									See the playbook
								</span>
							</div>
						}
						deck={
							<div className="relative flex h-full flex-col justify-end overflow-hidden p-7" style={{ backgroundColor: INDIGO }}>
								<span aria-hidden className="absolute right-0 top-0 h-28 w-28 rounded-bl-full" style={{ backgroundColor: PLUM }} />
								<p className={`${bricolage.className} relative text-[38px] font-extrabold leading-[0.98] tracking-[-0.04em]`} style={{ color: PAPER }}>
									Five markets, one engine
								</p>
								<div className="relative mt-4 flex gap-1.5">
									{[EMBER, FOREST, PETROL, PAPER, PLUM].map((c) => (
										<span key={c} className="h-1.5 w-10" style={{ backgroundColor: c }} />
									))}
								</div>
							</div>
						}
						ad={
							<div className="relative flex h-full flex-col justify-between overflow-hidden p-6" style={{ backgroundColor: FOREST }}>
								<span aria-hidden className="absolute -bottom-10 -left-10 h-36 w-36 rounded-full" style={{ backgroundColor: EMBER, opacity: 0.95 }} />
								<span className="relative text-[15px] font-bold tracking-[-0.02em]" style={{ color: PAPER }}>
									FRAMELEADS
								</span>
								<p className={`${bricolage.className} relative text-[26px] font-extrabold leading-[1.04] tracking-[-0.03em]`} style={{ color: PAPER }}>
									Healthcare marketing, inside what you are allowed to claim.
								</p>
								<span className={`${MICRO} relative`} style={{ color: PAPER }}>
									Talk to us
								</span>
							</div>
						}
						motion={
							<div className="relative flex h-full items-center justify-center overflow-hidden" style={{ backgroundColor: PAPER }}>
								<span
									aria-hidden
									className="fl-motion absolute h-24 w-24 rounded-full"
									style={{ backgroundColor: PETROL, animation: "fl-drift 7s ease-in-out infinite" }}
								/>
								{/* Plain overlap, not multiply. Two saturated category colours
								    multiplied on a light ground resolve to near black, so the
								    demonstration of two colours became one dark blob. */}
								<span
									aria-hidden
									className="fl-motion absolute h-20 w-20"
									style={{ backgroundColor: EMBER, animation: "fl-drift 9s ease-in-out infinite reverse" }}
								/>
								<span className={`${jetbrains.className} absolute bottom-3 left-4 text-[10px]`} style={{ color: "rgba(19,18,16,0.5)" }}>
									Shapes drift and overlap. Never more than two at a time.
								</span>
							</div>
						}
					/>

					<Cost color={PLUM} textColor={INK}>
						Five colours is four more things to get wrong. It needs a written rule
						for which category owns which hue and somebody willing to refuse the
						sixth, and on a site that generates pages automatically the rule has to
						live in code rather than in a document. Done loosely it looks like a
						stock template. Done strictly it is the only one of the four that turns
						a hundred thousand pages into a system instead of a pile.
					</Cost>
				</div>
			</section>

			{/* ══════════════════ DIRECTION 04 — KINETIC ════════════════════ */}
			<section className="relative overflow-hidden" style={{ backgroundColor: NEAR_WHITE, color: INK }}>
				<span
					aria-hidden
					className="fl-motion pointer-events-none absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full opacity-60 blur-[90px]"
					style={{ backgroundImage: `radial-gradient(circle, ${MAGENTA}, transparent 70%)`, animation: "fl-drift 14s ease-in-out infinite" }}
				/>
				<span
					aria-hidden
					className="fl-motion pointer-events-none absolute -bottom-52 -left-40 h-[560px] w-[560px] rounded-full opacity-50 blur-[90px]"
					style={{ backgroundImage: `radial-gradient(circle, ${PURPLE}, transparent 70%)`, animation: "fl-drift 18s ease-in-out infinite reverse" }}
				/>
				<div className={`${WRAP} relative py-20 sm:py-28`}>
					<ChapterHead
						num="04"
						name="Kinetic"
						thesis="The full departure. Expressive type at a size that is almost rude, gradient fields instead of flat grounds, and shapes with depth. This is the one that makes somebody stop scrolling, and the one that looks least like a marketing agency in 2026."
						risk="Highest. The paper ground goes, the landing page goes, the client papers and the Urban Face documents all need redrawing. It is also the direction most likely to look dated in three years, because expressive always does."
						displayClass={`${unbounded.className} font-extrabold tracking-[-0.045em]`}
						textColor={INK}
						accent={MAGENTA}
						ruleColor="rgba(19,18,16,0.15)"
					/>

					<div className="mt-16 border-t pt-10" style={{ borderColor: "rgba(19,18,16,0.15)" }}>
						<p className={MICRO} style={{ color: PURPLE }}>
							Graphic language: gradient fields and dimensional type
						</p>
						<p className="mt-4 max-w-[60ch] text-[16px] leading-[1.6]" style={{ color: "rgba(19,18,16,0.7)" }}>
							Three named gradients, each with a rule about what text may sit on
							it, plus type that is extruded rather than flat. The orange survives
							as the start of the first gradient, which is the only thread
							connecting this to everything before it.
						</p>

						<div className="mt-10 grid gap-5 sm:grid-cols-3">
							{[
								["Flare", `linear-gradient(120deg, ${ACCENT}, ${MAGENTA})`, "Ink type only. White falls to 3.12 and 3.46."],
								["Volt", `linear-gradient(120deg, ${LIME}, ${CYAN})`, "Ink type only. White is unusable here at 1.51."],
								["Dusk", `linear-gradient(120deg, ${PURPLE}, ${ACCENT})`, "White type only at the violet end, 5.70 to 1."],
							].map(([n, bg, rule]) => (
								<div key={n}>
									<div className="flex h-36 items-end p-5" style={{ backgroundImage: bg }}>
										<span className={`${unbounded.className} text-[22px] font-extrabold tracking-[-0.03em]`} style={{ color: n === "Dusk" ? "#fff" : INK }}>
											{n}
										</span>
									</div>
									<p className="mt-3 text-[13.5px] leading-[1.55]" style={{ color: "rgba(19,18,16,0.65)" }}>
										{rule}
									</p>
								</div>
							))}
						</div>

						{/* On an ink panel, not on the page ground. A near white face
						    extruded in magenta reads as solid dimensional type here; on
						    the near white section behind it the face disappeared and
						    only the shadow was left, which looked like a rendering bug
						    rather than a technique. */}
						<div className="mt-12 flex items-center justify-center overflow-hidden py-16" style={{ backgroundColor: INK }}>
							<span
								className={`${unbounded.className} text-[clamp(2.5rem,10vw,7rem)] font-extrabold leading-[0.85] tracking-[-0.05em]`}
								style={{
									color: NEAR_WHITE,
									textShadow: `2px 2px 0 ${MAGENTA}, 4px 4px 0 ${MAGENTA}, 6px 6px 0 ${PURPLE}, 8px 8px 0 ${PURPLE}`,
								}}
							>
								SCALE
							</span>
						</div>
					</div>

					{/* type */}
					<div className="mt-10 border-t pt-10" style={{ borderColor: "rgba(19,18,16,0.15)" }}>
						<p className={MICRO} style={{ color: PURPLE }}>
							Typography
						</p>
						<div className="mt-8 grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
							<div>
								<p className={`${unbounded.className} text-[clamp(2rem,5vw,3.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em]`}>
									Growth, compounded.
								</p>
								<p className="mt-5 max-w-[42ch] text-[16px] leading-[1.6]" style={{ color: "rgba(19,18,16,0.7)" }}>
									Unbounded is geometric, very wide and very loud. It is a display
									face in the strictest sense: three words at a time, never a
									paragraph, never below 24 pixels.
								</p>
							</div>
							<div className="border-t pt-4" style={{ borderColor: "rgba(19,18,16,0.15)" }}>
								<Spec k="Display" v="Unbounded" note="Variable, geometric, extremely wide. Used at three words or fewer, always." textColor={INK} ruleColor="rgba(19,18,16,0.15)" />
								<Spec k="Body" v="Inter" note="Unchanged, and doing more work here than anywhere, because the display face cannot be read in quantity." textColor={INK} ruleColor="rgba(19,18,16,0.15)" />
								<Spec k="Data" v="JetBrains Mono" note="The only quiet thing on the page." textColor={INK} ruleColor="rgba(19,18,16,0.15)" />
								<Spec k="Alternative" v="Archivo Expanded" note="Same width and impact, considerably less novelty, if Unbounded wears thin." textColor={INK} ruleColor="rgba(19,18,16,0.15)" />
							</div>
						</div>
					</div>

					<SurfaceGrid
						accent={PURPLE}
						ruleColor="rgba(19,18,16,0.15)"
						textColor={INK}
						web={
							<div className="flex h-full flex-col justify-between p-7" style={{ backgroundImage: `linear-gradient(140deg, ${ACCENT}, ${MAGENTA})` }}>
								<span className={MICRO} style={{ color: INK }}>
									AI led growth
								</span>
								<p className={`${unbounded.className} text-[26px] font-extrabold leading-[1] tracking-[-0.045em]`} style={{ color: INK }}>
									Hire the team.
								</p>
								<span className="inline-flex w-fit px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.08em]" style={{ backgroundColor: INK, color: NEAR_WHITE }}>
									Start your brief
								</span>
							</div>
						}
						deck={
							<div className="relative flex h-full flex-col justify-end overflow-hidden p-7" style={{ backgroundColor: INK }}>
								<span aria-hidden className="absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-70 blur-[40px]" style={{ backgroundImage: `radial-gradient(circle, ${PURPLE}, transparent 70%)` }} />
								<p className={`${unbounded.className} relative text-[34px] font-extrabold leading-[0.95] tracking-[-0.05em]`} style={{ color: NEAR_WHITE }}>
									4.2x
								</p>
								<p className="relative mt-2 text-[14px]" style={{ color: "rgba(251,250,247,0.7)" }}>
									blended return, quarter four
								</p>
							</div>
						}
						ad={
							<div className="relative flex h-full flex-col justify-between overflow-hidden p-6" style={{ backgroundImage: `linear-gradient(140deg, ${LIME}, ${CYAN})` }}>
								<span className="text-[15px] font-bold tracking-[-0.02em]" style={{ color: INK }}>
									FRAMELEADS
								</span>
								<p className={`${unbounded.className} text-[24px] font-extrabold leading-[1.02] tracking-[-0.04em]`} style={{ color: INK }}>
									Stop paying for the learning phase.
								</p>
								<span className={MICRO} style={{ color: INK }}>
									Book a call
								</span>
							</div>
						}
						motion={
							<div className="relative flex h-full items-center justify-center overflow-hidden" style={{ backgroundColor: INK }}>
								<span
									aria-hidden
									className="fl-motion absolute h-40 w-40 rounded-full opacity-80 blur-[30px]"
									style={{ backgroundImage: `radial-gradient(circle, ${MAGENTA}, transparent 70%)`, animation: "fl-drift 8s ease-in-out infinite" }}
								/>
								<span className={`${unbounded.className} relative text-[26px] font-extrabold tracking-[-0.04em]`} style={{ color: NEAR_WHITE }}>
									MOVE
								</span>
								<span className={`${jetbrains.className} absolute bottom-3 left-4 text-[10px]`} style={{ color: "rgba(251,250,247,0.5)" }}>
									Fields drift behind type. Type itself never moves.
								</span>
							</div>
						}
					/>

					<Cost color={PURPLE} textColor={INK}>
						Everything made so far stops matching, including papers already signed
						and sent. Gradient grounds are also a measurement problem: text on them
						passes at one end and fails at the other, so every single use needs
						checking rather than trusting. And the thing that makes this direction
						work, that it looks nothing like a marketing agency, is the same thing
						that makes a cautious mid market CMO wonder whether you are one.
					</Cost>
				</div>
			</section>

			{/* ───────────────────── side by side ──────────────────────────── */}
			<section style={{ backgroundColor: PAPER, color: INK }}>
				<div className={`${WRAP} py-20 sm:py-28`}>
					<Marker label="Side by side" color={EMBER} rule="rgba(19,18,16,0.15)" />
					<h2 className="mt-10 max-w-[18ch] text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[0.95] tracking-[-0.035em]">
						The same four questions, asked of each.
					</h2>

					<div className="mt-12 overflow-x-auto">
						<table className="w-full min-w-[860px] border-collapse text-left">
							<thead>
								<tr className="border-b-2" style={{ borderColor: INK }}>
									{["", "01 Press", "02 Instrument", "03 Prism", "04 Kinetic"].map((h) => (
										<th key={h} className={`${LABEL} pb-3 pr-6`} style={{ color: "rgba(19,18,16,0.55)" }}>
											{h}
										</th>
									))}
								</tr>
							</thead>
							<tbody>
								{[
									["Web at scale", "Strong. Nothing to re-theme.", "Strong, but every one of the templated pages needs redoing.", "Strongest. Colour does the navigation work.", "Weak. Gradients at 100k pages is a performance and a legibility problem."],
									["Decks and documents", "Strongest. It was designed for print.", "Good. Dark decks read well, dark invoices do not.", "Good. Sector colour helps a proposal find its reader.", "Risky. A gradient invoice is a hard sell."],
									["Ads and social", "Weak. Restraint loses the feed.", "Good. A chart in a feed is genuinely arresting.", "Strong. Colour blocks stop a thumb.", "Strongest. Built for the feed."],
									["Motion and film", "Limited. Rules and marks only.", "Strong. Traces and counters are native to it.", "Strong. Shapes drift and recombine.", "Strongest. It is a motion system with a static fallback."],
									["Work to ship", "Two weeks. Additive.", "Six to eight weeks. Full re-theme.", "Four to six weeks, plus a rule written into code.", "Eight weeks or more, and everything made so far is redrawn."],
									["What breaks", "Nothing.", "The logo wall and every screenshot.", "Nothing, until somebody adds a sixth colour.", "Everything, including signed papers."],
								].map(([q, a, b, c, d]) => (
									<tr key={q} className="border-b align-top" style={{ borderColor: "rgba(19,18,16,0.15)" }}>
										<td className="py-4 pr-6 text-[14.5px] font-semibold">{q}</td>
										{[a, b, c, d].map((cell, i) => (
											<td key={i} className="py-4 pr-6 text-[13.5px] leading-[1.55]" style={{ color: "rgba(19,18,16,0.7)" }}>
												{cell}
											</td>
										))}
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			</section>

			{/* ───────────────────── recommendation ────────────────────────── */}
			<section style={{ backgroundColor: INK, color: PAPER }}>
				<div className={`${WRAP} py-20 sm:py-28`}>
					<Marker label="If you want my view" color={ACCENT} rule="rgba(244,241,234,0.2)" />
					<h2 className="mt-10 max-w-[20ch] text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[0.95] tracking-[-0.035em]">
						Prism, with Instrument's data palette borrowed.
					</h2>
					<div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-16">
						<p className="text-[16.5px] leading-[1.65]" style={{ color: "rgba(244,241,234,0.75)" }}>
							The thing that actually distinguishes Frameleads is not that it runs
							ads, it is that it runs them across 24 industries at a page count
							most agencies could not maintain. Prism is the only direction where
							the identity does work that the business specifically needs: it
							turns the size of the site from a liability into the point. A
							visitor landing on a healthcare page and a visitor landing on a SaaS
							page should not feel like they are on two different sites, and
							colour coding is how that gets solved without a designer per page.
						</p>
						<div>
							<p className="text-[16.5px] leading-[1.65]" style={{ color: "rgba(244,241,234,0.75)" }}>
								Borrow two things from Instrument. The dark data panels, because
								an agency selling measurement should be able to put a chart on a
								page without it looking like a screenshot of somebody else's
								software. And the mono, because figures want it.
							</p>
							<p className="mt-5 text-[16.5px] leading-[1.65]" style={{ color: "rgba(244,241,234,0.75)" }}>
								Take ember from the colour work whatever you choose. It is the one
								change here that is purely a gain: the same brand colour, finally
								legible, fixing a failure that currently sits on every page.
							</p>
						</div>
					</div>

					<div className="mt-14 grid gap-px sm:grid-cols-3" style={{ backgroundColor: "rgba(244,241,234,0.15)" }}>
						{[
							["Pick one, or pick parts", "These are not sealed packages. Press's serif on Prism's colour is a real option, and so is Instrument's palette on Press's layout."],
							["Then I build it out", "The chosen direction becomes brand book version 2.0: full specification, measured contrast on every pairing, and the components rebuilt."],
							["Nothing is live", "The site, the landing page and every client document are untouched. This page and the brand book are both noindex and internal."],
						].map(([t, b]) => (
							<div key={t} className="p-7" style={{ backgroundColor: INK }}>
								<h3 className="text-[19px] font-semibold tracking-[-0.015em]">{t}</h3>
								<p className="mt-3 text-[14.5px] leading-[1.6]" style={{ color: "rgba(244,241,234,0.6)" }}>
									{b}
								</p>
							</div>
						))}
					</div>
				</div>
			</section>

			<footer className="border-t" style={{ backgroundColor: PAPER, borderColor: "rgba(19,18,16,0.15)" }}>
				<div className={`${WRAP} py-14`}>
					<span className="text-[22px] font-bold tracking-[-0.02em]">
						<span style={{ color: INK }}>FRAMELE</span>
						<span style={{ color: ACCENT }}>ADS</span>
					</span>
					<p className="mt-5 max-w-[52ch] text-[14.5px] leading-[1.6]" style={{ color: "rgba(19,18,16,0.55)" }}>
						Design directions, December 2026. Proposals only. Every typeface shown
						is open licence and free to use commercially. Every contrast ratio was
						measured, including the ones that fail. The identity currently in force
						is at <a href="/brand" style={{ color: EMBER }}>the brand book</a>.
					</p>
				</div>
			</footer>
		</div>
	);
}

/* ───────────────────── the four surfaces, per concept ────────────────── */

/**
 * Every direction is shown against the same four surfaces, in the same
 * order, at the same size. That is the only way a comparison means
 * anything: a concept can be made to look good on one surface by choosing
 * the surface.
 */
function SurfaceGrid({
	web,
	deck,
	ad,
	motion,
	accent,
	ruleColor,
	textColor,
}: {
	web: React.ReactNode;
	deck: React.ReactNode;
	ad: React.ReactNode;
	motion: React.ReactNode;
	accent: string;
	ruleColor: string;
	textColor: string;
}) {
	const items = [
		["Web", web],
		["Deck slide", deck],
		["Ad unit", ad],
		["Motion", motion],
	] as const;
	return (
		<div className="mt-16 border-t pt-10" style={{ borderColor: ruleColor }}>
			<p className={MICRO} style={{ color: accent }}>
				The four surfaces
			</p>
			<div className="mt-8 grid gap-6 sm:grid-cols-2">
				{items.map(([label, node]) => (
					<div key={label}>
						<div className="h-[260px] w-full overflow-hidden border" style={{ borderColor: ruleColor }}>
							{node}
						</div>
						<p className={`${MICRO} mt-3`} style={{ color: textColor, opacity: 0.55 }}>
							{label}
						</p>
					</div>
				))}
			</div>
		</div>
	);
}
