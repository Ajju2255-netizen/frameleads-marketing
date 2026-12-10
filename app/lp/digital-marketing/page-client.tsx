"use client";

/**
 * The hire us landing page. Paid traffic lands here and nowhere else.
 *
 * ── What it is for ────────────────────────────────────────────────────────
 *
 * One visitor: somebody who read an ad fifteen seconds ago, has never heard
 * of Frameleads, and is deciding whether this is a firm worth briefing.
 * Everything is subordinate to that one action. There is no free audit, no
 * lead magnet and no price list. The ask is to hire, and a fee band on the
 * first screen sorts people by budget before it has told them what the work
 * is.
 *
 * ── Why it looks like print ───────────────────────────────────────────────
 *
 * Paper ground, black ink, one loud accent, hairline rules, oversized
 * numerals, tabular data left as tables. The services and the sector list
 * are genuinely tabular, so they are set as tables rather than chopped into
 * cards: a card grid would be three times the height and carry less. No
 * drop shadows, no glass, no gradient orbs, no icon set.
 *
 * ── House style ───────────────────────────────────────────────────────────
 *
 * No dashes in visible copy, and no trademark marks. See ./content.ts.
 *
 * ── Chrome ────────────────────────────────────────────────────────────────
 *
 * The sitewide navbar and footer are suppressed on /lp/ by
 * app/components/site-chrome.tsx. This page carries its own header, which is
 * the wordmark linking to frameleads.com plus one call to action, and its
 * own closing block with the contact details and legal links the footer was
 * otherwise providing.
 *
 * The wordmark is set in type rather than loaded as an image. The only logo
 * file in the repository, public/logos/brand-logo.png, is white with a red
 * block, and the brand mark used in the navigation is the orange one that
 * app/components/navbar.tsx sets the same way: FRAMELE in ink, ADS in
 * orange.
 *
 * ── The flow ──────────────────────────────────────────────────────────────
 *
 * Every CTA opens the brief flow rather than navigating, and carries
 * data-ads-cta so AdsBriefFlow's delegated listener picks it up with its own
 * attribution. A service row carries data-ads-service as well, which opens
 * the flow with that service already chosen, so clicking "Meta Ads" lands on
 * the Meta questions instead of on the picker.
 *
 * The whole page is wrapped in data-no-brief so the sitewide BriefFlowHost
 * cannot also fire inside it.
 */

import Image from "next/image";
import Script from "next/script";
import { AdsBriefFlow, openAdsBrief } from "@/components/question-flow/AdsBriefFlow";
import {
	AI_EDGE,
	AI_SURFACES,
	CLIENT_LOGOS,
	FAQS,
	PROOF,
	RESULT_SHOTS,
	REVIEWS,
	SECTORS,
	SERVICES,
	SYSTEM,
} from "./content";

const SOURCE = "lp-digital-marketing";
const PHONE = "+919901450425";
const EMAIL = "team@frameleads.com";
/** The lines the ticker cycles. Strong ones are the offer and the capacity. */
const NOTICES: { text: string; strong?: boolean }[] = [
	{ text: "Now onboarding a limited number of new clients", strong: true },
	{ text: "Up to 12% off package pricing this quarter", strong: true },
	{ text: "More on longer commitments" },
	{ text: "Briefs are reviewed in the order they arrive" },
	{ text: "Start your brief" , strong: true },
];

const CALENDLY = "https://calendly.com/team-frameleads/30min";
const WHATSAPP =
	"https://wa.me/919901450425?text=Hi%20Frameleads%2C%20I%27d%20like%20to%20discuss%20a%20project.";

/* ───────────────────────────── the furniture ─────────────────────────── */

/** The orange wordmark, set in type. See the file header. */
function Wordmark({ onDark = false }: { onDark?: boolean }) {
	return (
		<span className="text-[22px] font-bold tracking-[-0.02em]">
			<span style={{ color: onDark ? "#F4F1EA" : "#131210" }}>FRAMELE</span>
			<span style={{ color: "#FF5A1F" }}>ADS</span>
		</span>
	);
}

function Cta({
	at,
	children,
	tone = "ink",
	className = "",
}: {
	at: string;
	children: React.ReactNode;
	tone?: "ink" | "accent" | "paper";
	className?: string;
}) {
	const tones = {
		ink: "bg-[#131210] text-[#F4F1EA] hover:bg-[#FF5A1F]",
		accent: "bg-[#FF5A1F] text-white hover:bg-[#131210]",
		paper: "bg-[#F4F1EA] text-[#131210] hover:bg-white",
	} as const;
	return (
		<button
			type="button"
			data-ads-cta={`${SOURCE}-${at}`}
			onClick={() => openAdsBrief(`${SOURCE}-${at}`)}
			className={`group inline-flex items-center gap-3 px-7 py-4 text-[14px] font-semibold uppercase tracking-[0.08em] transition-colors duration-200 ${tones[tone]} ${className}`}
			/* Inline, because globals.css sets an unlayered `a { color: inherit }`
			   and a filled control's text colour has been lost to it before. */
			style={{ color: tone === "paper" ? "#131210" : tone === "ink" ? "#F4F1EA" : "#fff" }}
		>
			{children}
			<span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">
				→
			</span>
		</button>
	);
}

/**
 * A section marker: the label on a hairline.
 *
 * It used to carry a numeral as well, 01 through 08. It counted the sections
 * and nothing else, so it told a visitor nothing they could use and invited
 * the question "why is this one four?", which is a bad trade for a
 * decoration. The rule and the label do the work on their own.
 */
function Marker({ label, dark = false }: { label: string; dark?: boolean }) {
	return (
		<div
			className={`relative border-t pt-4 ${dark ? "border-[#F4F1EA]/20" : "border-[#131210]/15"}`}
		>
			{/* A short accent length laid over the start of the hairline. The
			    numeral used to give the rule something to begin with; this does
			    the same job without claiming to mean anything. */}
			<span aria-hidden className="absolute -top-px left-0 h-px w-14 bg-[#FF5A1F]" />
			<span
				className={`text-[13px] font-semibold uppercase tracking-[0.16em] ${dark ? "text-[#F4F1EA]/55" : "text-[#131210]/55"}`}
			>
				{label}
			</span>
		</div>
	);
}

const WRAP = "mx-auto w-full max-w-[1180px] px-6 sm:px-10";
const H2 =
	"text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[0.95] tracking-[-0.035em]";

/* ─────────────────────────────── the page ────────────────────────────── */

export function DigitalMarketingLanding() {
	return (
		<div
			data-no-brief
			className="min-h-screen bg-[#F4F1EA] text-[#131210] antialiased selection:bg-[#FF5A1F] selection:text-white"
		>
			{/* Opens on its own after a few seconds. One knob, in milliseconds:
			    it fires once per session and never again after the brief is sent,
			    and any CTA on the page opens it sooner. */}
			<AdsBriefFlow source={SOURCE} autoOpenAfterMs={4000} />
			<Script
				src="https://assets.calendly.com/assets/external/widget.js"
				strategy="lazyOnload"
			/>

			{/* ───────────────────────── intake notice ─────────────────────── */}
			{/*
			 * A running ticker above the header, in the accent rather than in
			 * ink: it is the first thing on the page and should read as a live
			 * signal, not as a legal strip. The whole bar opens the brief, so
			 * the line and the thing it pushes toward are one control.
			 *
			 * Same two-track technique as the logo strip: two identical tracks,
			 * the first translated its own full width, so the loop has no seam.
			 * It pauses on hover, because a line that cannot be stopped cannot
			 * be read, and it stops outright for anyone who has asked for
			 * reduced motion, where the second track is hidden since it is a
			 * duplicate.
			 *
			 * Deliberately no countdown and no "3 slots left": a specific count
			 * is a factual claim and an invented one is a misrepresentation
			 * under ASCI and Google Ads policy. The 12% is a real offer the
			 * client has set, so it is stated as a ceiling ("up to") and tied
			 * to package pricing, which is where it applies.
			 */}
			<button
				type="button"
				data-ads-cta={`${SOURCE}-notice`}
				onClick={() => openAdsBrief(`${SOURCE}-notice`)}
				aria-label="Now onboarding a limited number of new clients, with up to 12% off package pricing. Start your brief."
				/* The gradient runs light to deep left to right across the full
				   width, which is where a 40px band can actually show one. Still
				   one hue: three stops of the same orange, not a second colour. */
				className="group block w-full overflow-hidden bg-[linear-gradient(90deg,#FF8343_0%,#FF5A1F_42%,#E03F08_100%)] py-2.5 text-white transition-[filter] duration-200 hover:brightness-[0.93]"
				style={{ color: "#fff" }}
			>
				<div className="flex">
					{[0, 1].map((track) => (
						<div
							key={track}
							aria-hidden
							className={`flex shrink-0 animate-[fl-ticker_42s_linear_infinite] items-center whitespace-nowrap text-[13px] leading-snug group-hover:[animation-play-state:paused] ${
								track === 1 ? "motion-reduce:hidden" : "motion-reduce:animate-none"
							}`}
						>
							{[0, 1, 2].map((pass) =>
								NOTICES.map((n, i) => (
									<span key={`${track}-${pass}-${i}`} className="flex items-center">
										<span className={n.strong ? "font-semibold" : "text-white/80"}>
											{n.text}
										</span>
										<span className="mx-5 h-1 w-1 shrink-0 rounded-full bg-white/45 sm:mx-7" />
									</span>
								)),
							)}
						</div>
					))}
				</div>
				<style>{`@keyframes fl-ticker{from{transform:translateX(0)}to{transform:translateX(-100%)}}`}</style>
			</button>

			{/* ─────────────────────────── header ──────────────────────────── */}
			<header className="border-b border-[#131210]/15 bg-[#F4F1EA]">
				<div className={`${WRAP} flex items-center justify-between gap-6 py-5`}>
					{/* The one link off this page. It goes to frameleads.com, so
					    somebody checking whether this is a real firm can, and comes
					    back to a page that is still here. */}
					<a href="/" data-no-brief aria-label="Frameleads home" className="flex items-center">
						<Wordmark />
					</a>
					<div className="flex items-center gap-6">
						<a
							href={`tel:${PHONE}`}
							data-no-brief
							className="hidden text-[14px] font-medium tabular-nums text-[#131210]/70 transition-colors hover:text-[#FF5A1F] sm:block"
						>
							+91 99014 50425
						</a>
						{/* A shortcut to the booking section rather than a second
						    primary action. The brief stays the main ask: it takes a
						    minute, it qualifies, and it routes. This is for the
						    visitor who has already decided they want to talk and
						    should not have to scroll the page to find out they can. */}
						<a
							href="#book"
							data-no-brief
							className="hidden text-[14px] font-medium text-[#131210]/70 underline decoration-[#131210]/25 underline-offset-4 transition-colors hover:text-[#FF5A1F] hover:decoration-[#FF5A1F] sm:block"
						>
							Book a call
						</a>
						<Cta at="header" tone="accent" className="!px-5 !py-2.5 !text-[12.5px]">
							Hire us
						</Cta>
					</div>
				</div>
			</header>

			{/* ──────────────────────────── hero ───────────────────────────── */}
			<section>
				<div className={`${WRAP} pb-16 pt-16 sm:pb-20 sm:pt-24`}>
					<p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-[#FF5A1F]">
						AI led digital marketing agency
					</p>

					<h1 className="mt-8 max-w-[14ch] text-[clamp(2.75rem,8.5vw,6.5rem)] font-semibold leading-[0.9] tracking-[-0.045em]">
						Hire the team,
						<br />
						not the{" "}
						<span className="relative whitespace-nowrap">
							<span className="relative z-10">deck.</span>
							<span
								aria-hidden
								className="absolute inset-x-0 bottom-[0.1em] z-0 h-[0.14em] bg-[linear-gradient(90deg,#FF8343,#FF5A1F_45%,#E03F08)]"
							/>
						</span>
					</h1>

					<div className="mt-12 grid gap-10 border-t border-[#131210]/15 pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
						<p className="max-w-[48ch] text-[18px] leading-[1.55] text-[#131210]/75 sm:text-[21px]">
							Not a traditional agency. We run acquisition on AI, LLMs and models,
							which is how the same result arrives in fewer weeks, on less wasted
							spend, against a ROAS target we commit to before the work starts.
						</p>
						<div className="flex flex-col items-start gap-5">
							<Cta at="hero" tone="ink" className="w-full justify-between sm:w-auto sm:justify-start">
								Start your brief
							</Cta>
							<p className="text-[14px] leading-relaxed text-[#131210]/55">
								Takes about a minute · no payment details
							</p>
						</div>
					</div>
				</div>
			</section>

			{/* ───────────────────────── results so far ────────────────────── */}
			{/* Every figure on one line, so the hairline under each lands at the
			    same height across the row. The size is capped by the longest of
			    them, "Shark Tank", which is what stops it being set any bigger. */}
			<section className="bg-[#131210] text-[#F4F1EA]">
				<div className={`${WRAP} py-16 sm:py-20`}>
					<Marker label="Results so far" dark />
					<div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-5">
						{PROOF.map((p) => (
							<div key={p.label}>
								<div className="whitespace-nowrap text-[clamp(1.75rem,2.15vw,2.05rem)] font-semibold leading-none tracking-[-0.035em] text-[#FF5A1F]">
									{p.figure}
								</div>
								<div className="mt-4 border-t border-[#F4F1EA]/20 pt-4 text-[15px] font-semibold">
									{p.label}
								</div>
								<p className="mt-2 text-[13.5px] leading-[1.55] text-[#F4F1EA]/55">{p.note}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ────────────────────────── clients ──────────────────────────── */}
			{/* White, not ink: most of these marks are black or dark navy, drawn
			    for a light ground, and on a dark band about half of them
			    disappeared. See CLIENT_LOGOS in ./content.ts for where the files
			    came from. */}
			<section className="overflow-hidden bg-white py-14">
				<div className={WRAP}>
					<p className="border-t border-[#131210]/15 pt-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-[#131210]/55">
						Some of the brands we have worked with
					</p>
				</div>

				{/* Two identical tracks translated the full width of one, so the
				    loop has no visible seam. Paused on hover so a logo can be
				    read, and stopped outright for anybody who has asked for
				    reduced motion. The second track is hidden from assistive
				    tech and from reduced-motion users, since it is a duplicate. */}
				<div className="group relative mt-10 flex">
					{[0, 1].map((track) => (
						<div
							key={track}
							aria-hidden
							className={`flex shrink-0 animate-[fl-marquee_60s_linear_infinite] items-center gap-16 pr-16 group-hover:[animation-play-state:paused] sm:gap-20 sm:pr-20 ${
								track === 1 ? "motion-reduce:hidden" : "motion-reduce:animate-none"
							}`}
						>
							{CLIENT_LOGOS.map((src) => (
								<Image
									key={`${track}-${src}`}
									src={src}
									alt=""
									width={240}
									height={80}
									/* Grey by default. Twenty-four different brand palettes at
									   this size is noise, and it competes with the one accent
									   colour the page uses. Colour returns on hover. */
									className="h-9 w-auto max-w-[170px] shrink-0 object-contain opacity-70 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0 sm:h-11 sm:max-w-[200px]"
								/>
							))}
						</div>
					))}
				</div>
				<style>{`@keyframes fl-marquee{from{transform:translateX(0)}to{transform:translateX(-100%)}}`}</style>
			</section>

			{/* ──────────────────────── the AI edge ────────────────────────── */}
			<section>
				<div className={`${WRAP} py-20 sm:py-28`}>
					<Marker label="Why we are faster" />
					<h2 className={`mt-10 max-w-[20ch] ${H2}`}>
						A traditional agency does this by hand. We do not.
					</h2>
					<p className="mt-7 max-w-[56ch] text-[16.5px] leading-[1.6] text-[#131210]/70">
						Every part of the job that a model can do better, a model does. What that
						buys you is compression: fewer weeks to the first signal, less budget
						burned while the platform learns, and more of the team's time spent on the
						decisions that actually move the number.
					</p>

					<div className="mt-14 grid gap-px bg-[#131210]/12 sm:grid-cols-2 lg:grid-cols-3">
						{AI_EDGE.map((e, i) => (
							<div key={e.title} className="flex flex-col bg-[#F4F1EA] p-7">
								<span className="text-[12px] font-semibold tabular-nums text-[#FF5A1F]">
									{String(i + 1).padStart(2, "0")}
								</span>
								<h3 className="mt-4 text-[19px] font-semibold leading-snug tracking-[-0.015em]">
									{e.title}
								</h3>
								<p className="mt-3 text-[14.5px] leading-[1.6] text-[#131210]/65">{e.body}</p>
							</div>
						))}
					</div>

					{/* The AI search surfaces, named. */}
					<div className="mt-14 border-t border-[#131210]/15 pt-8">
						<p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#131210]/55">
							We optimise for citation in
						</p>
						<div className="mt-5 flex flex-wrap gap-2.5">
							{AI_SURFACES.map((a) => (
								<span
									key={a}
									className="border border-[#131210]/20 px-4 py-2 text-[14px] font-medium"
								>
									{a}
								</span>
							))}
						</div>
					</div>
				</div>
			</section>

			{/* ─────────────────────── what we do ──────────────────────────── */}
			<section className="bg-[#EAE5DA]">
				<div className={`${WRAP} py-20 sm:py-28`}>
					<Marker label="What we do" />
					<h2 className={`mt-10 max-w-[20ch] ${H2}`}>
						Fourteen disciplines. One team that argues with itself.
					</h2>
					<p className="mt-7 max-w-[54ch] text-[16.5px] leading-[1.6] text-[#131210]/70">
						Not fourteen vendors reporting separately and blaming each other for the
						CAC. Pick the one you need and the brief opens on its questions, or
						choose "everything" in the brief if you would rather we decided.
					</p>

					{/* A grid of buttons, not a table. The earlier table hid its one
					    affordance in a hover-only arrow: nothing said a row could be
					    clicked until the pointer was already on it, and on touch
					    there is no hover at all. Each cell now carries a standing
					    "Start brief" with the arrow, so the thing to do is visible
					    before anyone interacts. */}
					<div className="mt-12 grid gap-px bg-[#131210]/15 sm:grid-cols-2 lg:grid-cols-3">
						{SERVICES.map((s) => (
							<button
								key={s.id}
								type="button"
								data-ads-cta={`${SOURCE}-service-${s.id}`}
								data-ads-service={s.id}
								onClick={() => openAdsBrief(`${SOURCE}-service-${s.id}`, s.id)}
								aria-label={`Start a brief for ${s.name}`}
								className="group flex cursor-pointer flex-col bg-[#EAE5DA] p-6 text-left transition-colors duration-200 hover:bg-[#131210] focus-visible:bg-[#131210] focus-visible:outline-none"
							>
								<h3 className="text-[17px] font-semibold leading-snug tracking-[-0.015em] text-[#131210] transition-colors group-hover:text-[#F4F1EA] group-focus-visible:text-[#F4F1EA]">
									{s.name}
								</h3>
								<p className="mt-2 flex-1 text-[13.5px] leading-[1.55] text-[#131210]/60 transition-colors group-hover:text-[#F4F1EA]/60 group-focus-visible:text-[#F4F1EA]/60">
									{s.tagline}
								</p>
								<span className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold uppercase tracking-[0.1em] text-[#FF5A1F]">
									Start brief
									<span
										aria-hidden
										className="transition-transform duration-200 group-hover:translate-x-1"
									>
										→
									</span>
								</span>
							</button>
						))}

						{/* Fifteenth cell. Without it the fourteen services leave a hole
						    in the last row that shows the grid's hairline ground as a
						    grey block. It spans two columns at sm and one at lg, so the
						    grid comes out exact at both: 16 units over 2 columns, 15
						    over 3. It also catches the visitor who does not want to
						    pick a discipline, which is a real answer rather than
						    filler. */}
						<button
							type="button"
							data-ads-cta={`${SOURCE}-service-unsure`}
							data-ads-service="digital-marketing"
							onClick={() => openAdsBrief(`${SOURCE}-service-unsure`, "digital-marketing")}
							aria-label="Start a brief without choosing a discipline"
							className="group flex cursor-pointer flex-col bg-[#131210] p-6 text-left transition-colors duration-200 hover:bg-[#FF5A1F] focus-visible:bg-[#FF5A1F] focus-visible:outline-none sm:col-span-2 lg:col-span-1"
						>
							<h3 className="text-[17px] font-semibold leading-snug tracking-[-0.015em] text-[#F4F1EA]">
								Not sure which?
							</h3>
							<p className="mt-2 flex-1 text-[13.5px] leading-[1.55] text-[#F4F1EA]/60 transition-colors group-hover:text-white/80 group-focus-visible:text-white/80">
								Tell us the business and the number you need to move. We will say
								which of these it actually needs, including the ones it does not.
							</p>
							<span className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold uppercase tracking-[0.1em] text-[#FF5A1F] transition-colors group-hover:text-white group-focus-visible:text-white">
								Start brief
								<span
									aria-hidden
									className="transition-transform duration-200 group-hover:translate-x-1"
								>
									→
								</span>
							</span>
						</button>
					</div>
				</div>
			</section>

			{/* ─────────────────────── account screenshots ─────────────────── */}
			{/* The same twelve account screenshots the homepage shows, set the way
			    the rest of this page is set: white panels on a hairline grid, no
			    rounded corners, no backdrop blur and no gradient orb behind each
			    one. The screenshots are already busy, so the frame around them
			    should do nothing. */}
			<section>
				<div className={`${WRAP} py-20 sm:py-28`}>
					<Marker label="Proof from the accounts" />
					<h2 className={`mt-10 max-w-[18ch] ${H2}`}>Straight from the dashboards.</h2>
					<p className="mt-7 max-w-[54ch] text-[16.5px] leading-[1.6] text-[#131210]/70">
						Live snapshots from client campaigns and analytics. Revenue, orders,
						clicks and impressions, as the accounts themselves report them.
					</p>

					<div className="mt-14 grid gap-px bg-[#131210]/15 sm:grid-cols-2 lg:grid-cols-3">
						{RESULT_SHOTS.map((src, i) => (
							<div key={src} className="relative aspect-[16/10] bg-white">
								<Image
									src={src}
									alt={`Client account screenshot ${i + 1} of ${RESULT_SHOTS.length}`}
									fill
									sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
									/* Unoptimised PNGs, about 3MB across the set, so only the
									   first is eager. See RESULT_SHOTS in ./content.ts. */
									loading={i === 0 ? "eager" : "lazy"}
									className="object-contain p-3"
								/>
							</div>
						))}
					</div>

					<div className="mt-12">
						<Cta at="results" tone="ink">
							Start your brief
						</Cta>
					</div>
				</div>
			</section>

			{/* ───────────────────────── the system ────────────────────────── */}
			<section className="bg-[#131210] text-[#F4F1EA]">
				<div className={`${WRAP} py-20 sm:py-28`}>
					<Marker label="How the work runs" dark />
					<h2 className={`mt-10 max-w-[18ch] ${H2}`}>The Frameleads Growth System</h2>

					<div className="mt-14 divide-y divide-[#F4F1EA]/15 border-y border-[#F4F1EA]/15">
						{SYSTEM.map((s, i) => (
							<div
								key={s.stage}
								className="group grid gap-4 py-8 transition-colors hover:bg-[#F4F1EA]/[0.04] lg:grid-cols-[auto_minmax(0,16rem)_1fr] lg:items-baseline lg:gap-10"
							>
								<span className="text-[13px] font-semibold tabular-nums text-[#FF5A1F]">
									{String(i + 1).padStart(2, "0")}
								</span>
								<h3 className="text-[26px] font-semibold tracking-[-0.025em] transition-transform duration-200 group-hover:translate-x-1 sm:text-[30px]">
									{s.stage}
								</h3>
								<div>
									<p className="text-[16.5px] font-medium leading-snug">{s.line}</p>
									<p className="mt-2 max-w-[64ch] text-[15px] leading-[1.6] text-[#F4F1EA]/55">
										{s.detail}
									</p>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ─────────────────────────── sectors ─────────────────────────── */}
			<section>
				<div className={`${WRAP} py-20 sm:py-28`}>
					<Marker label="Where we work" />
					<h2 className={`mt-10 max-w-[18ch] ${H2}`}>
						Sectors, and the constraint each one brings.
					</h2>

					<div className="mt-14 grid gap-px bg-[#131210]/12 sm:grid-cols-2 lg:grid-cols-3">
						{SECTORS.map((e) => (
							<div key={e.sector} className="flex flex-col bg-[#F4F1EA] p-7">
								<h3 className="text-[20px] font-semibold tracking-[-0.02em]">{e.sector}</h3>
								<p className="mt-3 flex-1 text-[14.5px] leading-[1.6] text-[#131210]/65">
									{e.work}
								</p>
								<p className="mt-5 border-t border-[#131210]/15 pt-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#FF5A1F]">
									{e.constraint}
								</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ─────────────────────────── reviews ─────────────────────────── */}
			<section className="bg-[#EAE5DA]">
				<div className={`${WRAP} py-20 sm:py-28`}>
					<Marker label="What clients say" />
					<h2 className={`mt-10 max-w-[16ch] ${H2}`}>In their words.</h2>

					{/* A grid, not CSS columns. Multi-column flows each item down one
					    column before starting the next, so with quotes of different
					    lengths the rule above each one lands at a different height
					    and the whole block reads as ragged. A grid puts every item
					    in a row on the same top edge; mt-auto on the figcaption
					    then pins the attributions to a common baseline too. */}
					<div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
						{REVIEWS.map((r) => (
							<figure
								key={r.name}
								className="flex flex-col border-t-2 border-[#131210] pt-5"
							>
								<p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#FF5A1F]">
									{r.result}
								</p>
								<blockquote className="mt-3.5 text-[16.5px] leading-[1.55] text-[#131210]/85">
									“{r.quote}”
								</blockquote>
								<figcaption className="mt-auto flex items-center gap-3 pt-6">
									<Image
										src={r.image}
										alt=""
										aria-hidden
										width={40}
										height={40}
										className="h-10 w-10 shrink-0 rounded-full object-cover grayscale"
									/>
									<span className="min-w-0">
										<span className="block text-[14.5px] font-semibold leading-tight">
											{r.name}
										</span>
										<span className="block text-[13px] leading-tight text-[#131210]/55">
											{r.role}
										</span>
									</span>
								</figcaption>
							</figure>
						))}
					</div>
				</div>
			</section>

			{/* ────────────────────────────── faq ──────────────────────────── */}
			<section>
				<div className={`${WRAP} py-20 sm:py-28`}>
					<Marker label="Before you brief us" />
					<div className="mt-10 grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
						<h2 className={`max-w-[12ch] ${H2}`}>Questions, answered plainly.</h2>
						<div className="border-t border-[#131210]/15">
							{FAQS.map((f) => (
								<details key={f.q} className="group border-b border-[#131210]/15">
									<summary className="flex cursor-pointer list-none items-start justify-between gap-8 py-6 text-[18px] font-medium leading-snug tracking-[-0.01em] transition-colors hover:text-[#FF5A1F] [&::-webkit-details-marker]:hidden">
										<span>{f.q}</span>
										<span
											aria-hidden
											className="mt-1 shrink-0 text-[18px] leading-none text-[#FF5A1F] transition-transform duration-200 group-open:rotate-45"
										>
											+
										</span>
									</summary>
									<p className="max-w-[66ch] pb-7 text-[15.5px] leading-[1.65] text-[#131210]/70">
										{f.a}
									</p>
								</details>
							))}
						</div>
					</div>
				</div>
			</section>

			{/* ────────────────────────── book a call ─────────────────────── */}
			{/*
			 * Calendly, inline, so booking happens here rather than on someone
			 * else's page. It sits after the FAQ and before the closing band so
			 * the two asks stay separate: book a call here, or send a brief
			 * there. They are different commitments and should not share a
			 * button.
			 *
			 * The widget script is lazyOnload, so it waits for the browser to go
			 * idle instead of competing with the page: it is roughly 100KB of
			 * third-party JavaScript for a section most visitors scroll past.
			 * widget.js initialises any .calendly-inline-widget it finds, so
			 * nothing here has to call it.
			 *
			 * The anchor below it is not a fallback nicety. If the script is
			 * blocked, by a tracker blocker or a corporate network, the embed
			 * renders as an empty box and the section silently stops working;
			 * the link still books.
			 *
			 * Deliberately not passing hide_gdpr_banner. Calendly sets its own
			 * cookies and this page takes traffic from 12+ countries including
			 * the UK, so its consent prompt should appear rather than be
			 * suppressed by us.
			 */}
			<section id="book" className="scroll-mt-4 bg-[#EAE5DA]">
				<div className={`${WRAP} py-20 sm:py-28`}>
					<Marker label="Rather talk first" />
					<div className="mt-10 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
						<div>
							<h2 className={`max-w-[14ch] ${H2}`}>Book a thirty minute call.</h2>
							<p className="mt-7 max-w-[44ch] text-[16.5px] leading-[1.6] text-[#131210]/70">
								Pick a time that suits you. We turn up having looked at your market
								and whatever is already running, so the half hour goes on what to do
								about it rather than on introductions.
							</p>
							<a
								href={CALENDLY}
								target="_blank"
								rel="noopener noreferrer"
								data-no-brief
								className="mt-8 inline-flex items-center gap-2 text-[14px] font-semibold text-[#131210] underline decoration-[#131210]/30 underline-offset-4 transition-colors hover:text-[#FF5A1F] hover:decoration-[#FF5A1F]"
							>
								Open the calendar in a new tab
								<span aria-hidden>→</span>
							</a>
						</div>

						<div className="border border-[#131210]/15 bg-white p-1.5">
							{/* No data-auto-load="false" here: that flag tells widget.js to
							    skip this element, and the box renders empty. The script
							    initialises any .calendly-inline-widget it finds on load. */}
							<div
								className="calendly-inline-widget h-[700px] w-full"
								data-url={CALENDLY}
							/>
						</div>
					</div>
				</div>
			</section>

			{/* ────────────────────────── closing ──────────────────────────── */}
			<section className="bg-[#FF5A1F] text-white">
				<div className={`${WRAP} py-20 sm:py-28`}>
					<h2 className="max-w-[14ch] text-[clamp(2.25rem,6vw,5rem)] font-semibold leading-[0.9] tracking-[-0.04em]">
						Tell us what you need.
					</h2>
					<div className="mt-12 flex flex-col gap-8 border-t border-white/30 pt-10 lg:flex-row lg:items-end lg:justify-between">
						<p className="max-w-[46ch] text-[17px] leading-[1.55] text-white/85">
							A few quick questions, about a minute. It goes to specialists who already work
							in your category, and you choose who you talk to.
						</p>
						<Cta at="closing" tone="ink" className="shrink-0 !px-10 !py-5 !text-[15px]">
							Start your brief
						</Cta>
					</div>
				</div>
			</section>

			{/* ───────────────────── the page's own footer ─────────────────── */}
			<footer className="bg-[#131210] text-[#F4F1EA]">
				<div className={`${WRAP} py-14`}>
					<div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
						<div>
							<Wordmark onDark />
							<p className="mt-5 max-w-[36ch] text-[14.5px] leading-[1.6] text-[#F4F1EA]/55">
								AI led digital marketing agency in Bangalore, running acquisition for
								clients in 12+ countries.
							</p>
						</div>

						<div className="grid gap-x-14 gap-y-3 text-[14.5px] sm:grid-cols-2">
							<a
								href={`tel:${PHONE}`}
								data-no-brief
								className="tabular-nums text-[#F4F1EA]/75 transition-colors hover:text-[#FF5A1F]"
							>
								+91 99014 50425
							</a>
							<a
								href={`mailto:${EMAIL}`}
								data-no-brief
								className="text-[#F4F1EA]/75 transition-colors hover:text-[#FF5A1F]"
							>
								{EMAIL}
							</a>
							<a
								href={WHATSAPP}
								target="_blank"
								rel="noopener noreferrer"
								data-no-brief
								className="text-[#F4F1EA]/75 transition-colors hover:text-[#FF5A1F]"
							>
								WhatsApp
							</a>
							<span className="text-[#F4F1EA]/55">Mon to Fri, 9am to 6pm IST</span>
						</div>
					</div>

					{/* The legal links Google Ads expects to find on a page that
					    collects personal details, and that the sitewide footer would
					    otherwise have carried. */}
					<div className="mt-12 flex flex-col gap-4 border-t border-[#F4F1EA]/15 pt-6 text-[13px] text-[#F4F1EA]/45 sm:flex-row sm:items-center sm:justify-between">
						<span>© {new Date().getFullYear()} Frameleads. All rights reserved.</span>
						<span className="flex flex-wrap gap-x-7 gap-y-2">
							<a href="/privacy" data-no-brief className="transition-colors hover:text-[#FF5A1F]">
								Privacy policy
							</a>
							<a href="/cookies" data-no-brief className="transition-colors hover:text-[#FF5A1F]">
								Cookies
							</a>
							<a href="/" data-no-brief className="transition-colors hover:text-[#FF5A1F]">
								frameleads.com
							</a>
						</span>
					</div>
				</div>
			</footer>
		</div>
	);
}

export default DigitalMarketingLanding;
