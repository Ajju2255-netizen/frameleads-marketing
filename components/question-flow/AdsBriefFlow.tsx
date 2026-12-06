"use client";

/**
 * The qualifying flow on the paid landing pages (/lp/*).
 *
 * ── Why this is not BriefFlow ─────────────────────────────────────────────
 *
 * BriefFlow walks a list the page settled before the dialog opened, because
 * a service page knows what it is about. A landing page taking paid traffic
 * does not: the first question is which service, and the rest of the flow
 * depends on the answer. So the step list is recomputed from the answers on
 * every pick (lib/data/ads-flow.ts, buildAdsPlan), and going back and
 * changing the service rebuilds everything after it.
 *
 * It shares the destination. A finished brief posts through the same
 * submitFlowLead() to the same Worker route as every other brief on the
 * site, so a lead from an ad is filed, forwarded and counted exactly like a
 * lead from an organic page. Nothing here knows where it goes.
 *
 * ── Why it is isolated from the sitewide host ─────────────────────────────
 *
 * BriefFlowHost is mounted in the root layout and intercepts clicks on links
 * to /contact and /free-marketing-audit. Both dialogs appearing at once
 * would be a bad bug on the one kind of page where every visit is paid for,
 * so: the landing page wraps itself in `data-no-brief`, which the host
 * checks and returns on; this flow's CTAs are buttons rather than links, so
 * there is nothing for the host to match; and mounting claims the sitewide
 * auto-open, so a stray timer cannot open a second dialog behind this one.
 *
 * ── Session flags are this flow's own ─────────────────────────────────────
 *
 * Deliberately not the sitewide SEEN_KEY. Somebody who dismissed the organic
 * flow earlier in the session and then clicked an ad must still be asked —
 * suppressing the one surface that was paid for because of something that
 * happened on a free one is exactly backwards.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GOAL_FIELD, type FlowQuestion } from "@/lib/data/question-flows";
import {
	buildAdsPlan,
	serviceChoice,
	splitAdsAnswers,
	type AdsPlan,
} from "@/lib/data/ads-flow";
import { submitFlowLead } from "@/lib/lead-api";
import { claimAutoOpen } from "./brief-bus";
import { looksLikeButton } from "./BriefFlowHost";

/* ─────────────────────────────── the bus ─────────────────────────────── */

const ADS_EVENT = "frameleads:ads-brief";

/**
 * Open the flow.
 *
 * Exported so a CTA anywhere on the page is one call, with no prop threading
 * through the sections. `source` is attribution and must match
 * lib/lead-api.ts SOURCE_PATTERN — lowercase, digits and hyphens.
 */
export function openAdsBrief(source: string, service?: string) {
	try {
		window.dispatchEvent(new CustomEvent(ADS_EVENT, { detail: { source, service } }));
	} catch {
		/* No window, or CustomEvent unavailable. Nothing sensible to do. */
	}
}

/** Met it this session. Suppresses the timer, never a deliberate click. */
const SEEN_KEY = "fl.ads.seen";
/** Finished it. Suppresses everything. */
const DONE_KEY = "fl.ads.done";

const flagRead = (key: string): boolean => {
	try {
		return window.sessionStorage.getItem(key) === "1";
	} catch {
		/* Privacy mode. Treated as "not seen": the flow opening once too often
		   is a far smaller fault than it never opening at all. */
		return false;
	}
};

const flagWrite = (key: string) => {
	try {
		window.sessionStorage.setItem(key, "1");
	} catch {
		/* See above. */
	}
};

/* ─────────────────────────────── the copy ────────────────────────────── */

/**
 * What the visitor is told before they hand over a number, in the one place
 * they cannot miss it. A constant because it is a promise about what happens
 * to their details, not copy to be tuned per page.
 */
const CONSENT_LINE =
	"We pass your brief to up to 4 vetted specialist agencies who cover your area, and one of them may call or email you about it. Your number is never published.";

const WHATSAPP =
	"https://wa.me/919901450425?text=Hi%20Frameleads%2C%20following%20up%20on%20the%20brief%20I%20just%20sent";

/* ────────────────────────────── the contact ──────────────────────────── */

type Contact = {
	name: string;
	phone: string;
	email: string;
	city: string;
	company: string;
	website: string;
	goal: string;
};

const EMPTY_CONTACT: Contact = {
	name: "",
	phone: "",
	email: "",
	city: "",
	company: "",
	website: "",
	goal: "",
};

type Step =
	| { kind: "q"; at: number }
	| { kind: "contact" }
	| { kind: "done"; leadId: string };

/* ──────────────────────────────── mount ──────────────────────────────── */

export type AdsBriefFlowProps = {
	/**
	 * Attribution prefix for this landing page, e.g. `lp-google-ads`. A CTA
	 * passes its own fuller source to openAdsBrief(); this is what the timer
	 * and the delegated `data-ads-cta` listener use.
	 */
	source: string;
	/** Open by itself this long after the page is being read. 0 disables it. */
	autoOpenAfterMs?: number;
};

export function AdsBriefFlow({ source, autoOpenAfterMs = 8000 }: AdsBriefFlowProps) {
	const [open, setOpen] = useState<{ source: string; service?: string } | null>(null);
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
		/*
		 * Claim the sitewide auto-open, so a BriefFlow rendered by some
		 * component on this page cannot put a second dialog behind this one.
		 * Harmless if nothing else ever asks.
		 */
		claimAutoOpen();
		document.documentElement.dataset.adsBriefReady = "1";
	}, []);

	const show = useCallback((from: string, service?: string) => {
		if (flagRead(DONE_KEY)) return;
		flagWrite(SEEN_KEY);
		setOpen((current) => current ?? { source: from, service });
	}, []);

	/* Anything on the page can ask for it. */
	useEffect(() => {
		const onAsk = (e: Event) => {
			const detail = (e as CustomEvent<{ source?: string; service?: string }>).detail;
			show(detail?.source || source, detail?.service);
		};
		window.addEventListener(ADS_EVENT, onAsk as EventListener);
		return () => window.removeEventListener(ADS_EVENT, onAsk as EventListener);
	}, [show, source]);

	/*
	 * Every CTA, including ones that are not React buttons.
	 *
	 * One delegated listener rather than an onClick on each control, so a
	 * section added later only has to carry data-ads-cta to work — and so a
	 * CTA inside a server component, which cannot hold a handler, works at
	 * all. Capture phase, and only a plain left click.
	 */
	useEffect(() => {
		const onClick = (e: MouseEvent) => {
			/* Leave anything that is not a plain left click alone, so
			   cmd-click, middle-click and the context menu behave normally. */
			if (e.defaultPrevented || e.button !== 0) return;
			if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

			const target = e.target as Element | null;

			const own = target?.closest?.("[data-ads-cta]");
			if (own) {
				e.preventDefault();
				e.stopPropagation();
				show(
					own.getAttribute("data-ads-cta") || source,
					own.getAttribute("data-ads-service") || undefined,
				);
				return;
			}

			/*
			 * The layout's own conversion buttons — the navbar's "Get Free
			 * Audit", the sticky mobile bar — are rendered outside this page
			 * and link to /contact or /free-marketing-audit. BriefFlowHost
			 * normally turns those into the sitewide flow, but it stands down
			 * on /lp/, so without this they would simply navigate away from a
			 * page the click was paid for. They open this flow instead.
			 *
			 * Same button test as the host uses, imported rather than copied:
			 * a painted, rounded, padded control is a CTA and a line of text
			 * is a link. A plain "Contact" in the navigation still goes to the
			 * contact page, which is what a link is for.
			 */
			const a = target?.closest?.("a[href]") as HTMLAnchorElement | null;
			if (!a) return;
			if (a.closest("[data-no-brief]")) return;
			if (a.hasAttribute("download")) return;
			if (a.target && a.target !== "_self") return;

			let url: URL;
			try {
				url = new URL(a.href, window.location.href);
			} catch {
				return;
			}
			if (url.origin !== window.location.origin) return;
			const path = url.pathname.replace(/\/+$/, "") || "/";
			if (path !== "/contact" && path !== "/free-marketing-audit") return;
			if (!looksLikeButton(a)) return;

			/*
			 * Stopping propagation as well as the default, because next/link
			 * navigates from its own click handler and does not check whether
			 * the default was already prevented. Capture phase, so this runs
			 * before React's listener on the root container.
			 */
			e.preventDefault();
			e.stopPropagation();
			show(`${source}-chrome`);
		};
		document.addEventListener("click", onClick, true);
		return () => document.removeEventListener("click", onClick, true);
	}, [show, source]);

	/* The timer. */
	useEffect(() => {
		if (!mounted || !autoOpenAfterMs) return;
		if (flagRead(SEEN_KEY) || flagRead(DONE_KEY)) return;

		/* An ad can land somebody straight in it: ?brief=1 or #brief. Read off
		   window.location so the page itself stays statically cacheable. */
		try {
			const url = new URL(window.location.href);
			if (url.searchParams.get("brief") === "1" || window.location.hash === "#brief") {
				show(`${source}-auto`);
				return;
			}
		} catch {
			/* Unparseable URL. Fall through to the timer. */
		}

		let timer = 0;
		const arm = () => {
			window.clearTimeout(timer);
			timer = window.setTimeout(() => {
				/*
				 * Two late checks, because the delay is long enough for the
				 * situation to have changed since it was armed. A dialog must not
				 * appear over a tab nobody is looking at — they would come back to
				 * a modal they never triggered — and it must not take the keyboard
				 * from somebody already typing.
				 */
				if (document.visibilityState !== "visible") return;
				const active = document.activeElement;
				if (
					active instanceof HTMLInputElement ||
					active instanceof HTMLTextAreaElement ||
					active instanceof HTMLSelectElement
				) {
					return;
				}
				show(`${source}-auto`);
			}, autoOpenAfterMs);
		};

		/* Count from the moment the tab is actually being read, so a page
		   opened in a background tab does not spend its delay unseen. */
		if (document.visibilityState === "visible") arm();
		const onVisible = () => {
			if (document.visibilityState === "visible") arm();
			else window.clearTimeout(timer);
		};
		document.addEventListener("visibilitychange", onVisible);
		return () => {
			window.clearTimeout(timer);
			document.removeEventListener("visibilitychange", onVisible);
		};
	}, [mounted, autoOpenAfterMs, show, source]);

	if (!mounted || !open) return null;
	return <AdsModal source={open.source} preset={open.service} onClose={() => setOpen(null)} />;
}

/* ────────────────────────────── the dialog ───────────────────────────── */

function AdsModal({
	source,
	preset,
	onClose,
}: {
	source: string;
	/**
	 * A service chosen before the dialog opened, by clicking that service on
	 * the page rather than picking it from the list. The question is already
	 * answered, so the flow starts on the second step.
	 *
	 * Ignored when it names a service with no flow behind it, which drops
	 * back to the picker rather than opening on a question that is not there.
	 * Back still reaches step one, so a mis-click is recoverable.
	 */
	preset?: string;
	onClose: () => void;
}) {
	const valid = preset ? !!serviceChoice(preset) : false;
	const [answers, setAnswers] = useState<Record<string, string>>(
		valid && preset ? { service: preset } : {},
	);
	const [contact, setContact] = useState<Contact>(EMPTY_CONTACT);
	const [hp, setHp] = useState("");
	const [step, setStep] = useState<Step>({ kind: "q", at: valid ? 1 : 0 });
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [leaving, setLeaving] = useState(false);
	/*
	 * Long option lists start collapsed; see FlowOption.more.
	 *
	 * The service list opens expanded when the service was preset, because
	 * the preset may well be one of the ones normally hidden: somebody who
	 * clicked "Meta Ads" on the page and then pressed Back would otherwise
	 * land on a list that does not appear to contain what they just chose.
	 */
	const [expanded, setExpanded] = useState<Record<string, boolean>>(
		valid ? { service: true } : {},
	);

	const box = useRef<HTMLDivElement>(null);
	const keep = useRef<HTMLButtonElement>(null);
	/** Whatever had focus before the dialog took it, so it can be given back. */
	const restoreTo = useRef<Element | null>(null);

	const plan: AdsPlan = useMemo(() => buildAdsPlan(answers), [answers]);
	const current: FlowQuestion | undefined =
		step.kind === "q" ? plan.questions[step.at] : undefined;

	/*
	 * Two different totals, because they answer two different things.
	 *
	 * `askTotal` is what the counter says, and it counts questions only — the
	 * contact step announces itself as "last step" rather than as a numbered
	 * question, so including it would mean promising one more question than is
	 * actually asked. Until a service is chosen the real count is not
	 * knowable, so it shows the commonest path's nine; picking a service
	 * replaces that with the truth.
	 *
	 * `barTotal` is the progress bar's denominator and does include the
	 * contact step, because the bar measures how far through the whole thing
	 * somebody is and has to reach its end when they finish. It takes the
	 * same estimate before a service is chosen — the real list is one
	 * question long at that point, and a bar sitting at half way on the first
	 * question would be telling an obvious lie.
	 */
	const askTotal = plan.choice ? plan.questions.length : 9;
	const barTotal = plan.choice ? plan.questions.length + 1 : 10;
	const reached = step.kind === "q" ? step.at + 1 : barTotal;

	/* Mount only. Re-running this on every state change would pull focus out
	   of whatever field somebody is typing in. */
	useEffect(() => {
		restoreTo.current = document.activeElement;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		box.current?.focus({ preventScroll: true });
		return () => {
			document.body.style.overflow = prevOverflow;
			const back = restoreTo.current;
			if (back instanceof HTMLElement) back.focus({ preventScroll: true });
		};
	}, []);

	/* Guarded only when there is something to lose: asking "are you sure?" of
	   somebody who has answered nothing is just a second thing to dismiss. */
	const started =
		Object.keys(answers).length > 0 ||
		step.kind === "contact" ||
		Object.values(contact).some((v) => v.trim() !== "");
	const guard = started && step.kind !== "done";

	const tryClose = useCallback(() => {
		if (guard) setLeaving(true);
		else onClose();
	}, [guard, onClose]);

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.key !== "Escape") return;
			e.stopPropagation();
			if (leaving) setLeaving(false);
			else tryClose();
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [leaving, tryClose]);

	/* The safe choice takes focus, not the one that throws the answers away. */
	useEffect(() => {
		if (leaving) keep.current?.focus();
	}, [leaving]);

	/**
	 * Answer the current question and move on.
	 *
	 * The plan is rebuilt from the new answers before deciding where "on" is,
	 * because answering the first question is what creates the rest of them.
	 * Choosing a service discards every later answer: they belonged to a
	 * different set of questions and keeping them would send answers to
	 * questions this visitor was never asked.
	 */
	const pick = (value: string) => {
		if (!current) return;
		const next =
			current.id === "service" ? { service: value } : { ...answers, [current.id]: value };
		const nextPlan = buildAdsPlan(next);
		setAnswers(next);
		setError("");
		const at = step.kind === "q" ? step.at : 0;
		setStep(at + 1 < nextPlan.questions.length ? { kind: "q", at: at + 1 } : { kind: "contact" });
	};

	const back = () => {
		setError("");
		if (step.kind === "contact") {
			setStep({ kind: "q", at: plan.questions.length - 1 });
			return;
		}
		if (step.kind === "q" && step.at > 0) setStep({ kind: "q", at: step.at - 1 });
	};

	const canBack = !leaving && step.kind !== "done" && !(step.kind === "q" && step.at === 0);

	/* Number keys pick an option. A nine-step flow is a lot of mousing, and
	   anybody answering it on a laptop can do the whole thing from the
	   keyboard this way. Ignored while a field has focus. */
	useEffect(() => {
		if (step.kind !== "q" || !current || leaving) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.metaKey || e.ctrlKey || e.altKey) return;
			const active = document.activeElement;
			if (
				active instanceof HTMLInputElement ||
				active instanceof HTMLTextAreaElement ||
				active instanceof HTMLSelectElement
			) {
				return;
			}
			const n = Number.parseInt(e.key, 10);
			if (!Number.isInteger(n) || n < 1) return;
			const shown = current.options.filter((o) => !o.more || expanded[current.id]);
			const opt = shown[n - 1];
			if (opt) {
				e.preventDefault();
				pick(opt.value);
			}
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
		/* No dependency array on purpose. The handler closes over `pick`,
		   which closes over the current answers and step, and both change on
		   every pick — so it has to be re-bound each render. Re-binding one
		   keydown listener is cheaper than memoising the chain that would let
		   it be listed as a dependency. */
	});

	async function send(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		if (busy) return;
		setError("");

		const trimmed: Contact = {
			name: contact.name.trim(),
			phone: contact.phone.trim(),
			email: contact.email.trim(),
			city: contact.city.trim(),
			company: contact.company.trim(),
			website: contact.website.trim(),
			goal: contact.goal.trim(),
		};

		/* The four the brief cannot be acted on without. The browser's own
		   required attributes catch these first; this is the backstop for a
		   field filled with spaces. */
		const missing = (["name", "phone", "email", "city"] as const).filter((k) => !trimmed[k]);
		if (missing.length) {
			setError("Please fill in your name, phone, email and city.");
			return;
		}
		if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed.email)) {
			setError("That email address does not look right.");
			return;
		}
		/* Digits only, counted loosely: this has to accept a +44 or a +971
		   number as readily as an Indian one, so it checks that there are
		   enough digits to be a phone number and nothing more. */
		if (trimmed.phone.replace(/\D/g, "").length < 8) {
			setError("That phone number looks too short — please check it.");
			return;
		}
		if (!answers.service) {
			setError("Please pick what you need help with first.");
			setStep({ kind: "q", at: 0 });
			return;
		}

		setBusy(true);
		const { partner, extras } = splitAdsAnswers(answers, plan.prefill, plan.derive);
		const res = await submitFlowLead({
			name: trimmed.name,
			email: trimmed.email,
			phone: trimmed.phone,
			city: trimmed.city,
			company: trimmed.company || undefined,
			website: trimmed.website || undefined,
			service: answers.service,
			answers: partner,
			extras,
			message: trimmed.goal || undefined,
			source,
			hp,
		});
		setBusy(false);

		if (res.ok) {
			flagWrite(DONE_KEY);
			setStep({ kind: "done", leadId: res.leadId });
			return;
		}
		setError(res.kind === "fix" ? res.message : res.error);
	}

	const field =
		"w-full border border-[#131210]/20 bg-[#F4F1EA] px-3.5 py-3 text-[15px] text-[#131210] transition-colors placeholder:text-[#131210]/35 focus:border-[#FF5A1F] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#FF5A1F]";
	const fieldLabel = "text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#131210]/55";
	const optional =
		"text-[11px] font-normal normal-case tracking-normal text-[#131210]/40";

	const heading =
		"text-[24px] font-semibold leading-[1.05] tracking-[-0.03em] text-[#131210] sm:text-[30px]";

	/* Rendered into <body> rather than where it was written: the sections on
	   this page create their own stacking contexts, and a dialog written
	   inside one is sealed into it — no z-index is high enough from in there. */
	return createPortal(
		<div
			className="fixed inset-0 z-[300] flex items-end justify-center overflow-y-auto bg-[#131210]/75 p-0 sm:items-center sm:p-6"
			onMouseDown={(e) => e.target === e.currentTarget && tryClose()}
			role="dialog"
			aria-modal="true"
			aria-labelledby="fl-ads-heading"
		>
			<div
				ref={box}
				tabIndex={-1}
				className="relative flex max-h-[92vh] w-full max-w-[620px] flex-col overflow-hidden bg-[#F4F1EA] outline-none"
			>
				{/* The header is a dark band so the panel reads as a product
				    surface rather than a browser alert, and so the progress bar
				    has something to sit against. */}
				<div className="relative shrink-0 bg-[#131210] px-5 pb-5 pt-5 sm:px-7 sm:pt-6">
					<div className="relative flex items-start justify-between gap-4">
						<div>
							<div className="flex items-center gap-2">
								<span className="h-2 w-2 bg-[#FF5A1F]" aria-hidden />
								<span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FF5A1F]">
									{plan.choice ? plan.choice.label : "Frameleads"}
								</span>
							</div>
							<p className="mt-2 text-[12.5px] text-[#F4F1EA]/55">
								{step.kind === "done"
									? "Brief sent"
									: step.kind === "contact"
										? "Last step — where to reach you"
										: `Question ${reached} of ${askTotal}${plan.choice ? "" : " · about a minute"}`}
							</p>
						</div>
						<button
							type="button"
							onClick={tryClose}
							aria-label="Close"
							className="-mr-1.5 -mt-1.5 flex h-9 w-9 shrink-0 items-center justify-center text-[17px] leading-none text-[#F4F1EA]/55 transition-colors hover:text-[#FF5A1F]"
						>
							✕
						</button>
					</div>

					{step.kind !== "done" ? (
						<div
							className="relative mt-5 h-[3px] w-full overflow-hidden bg-[#F4F1EA]/15"
							role="progressbar"
							aria-valuemin={0}
							aria-valuemax={barTotal}
							aria-valuenow={reached}
						>
							<div
								className="h-full bg-[#FF5A1F] transition-[width] duration-500 ease-out"
								style={{ width: `${Math.min(100, (reached / barTotal) * 100)}%` }}
							/>
						</div>
					) : null}
				</div>

				{/* Only this scrolls. The header carries the close button and the
				    progress bar, and a thirteen-band budget question is taller
				    than a laptop viewport — scrolling the whole panel would put
				    the way out off the top of the screen. */}
				<div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-5 sm:px-7 sm:pb-7 sm:pt-6">
					{leaving ? (
						<div>
							<h2 id="fl-ads-heading" className={heading}>
								Leave without finishing?
							</h2>
							<p className="mt-2.5 text-[14.5px] leading-relaxed text-[#131210]/65">
								Nothing has been sent, and what you have answered is not saved. You
								would be starting again.
							</p>
							<div className="mt-5 flex flex-wrap items-center gap-3">
								<button
									type="button"
									ref={keep}
									onClick={() => setLeaving(false)}
									className="inline-flex items-center gap-2 bg-[#131210] px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#FF5A1F]"
								>
									Keep going
								</button>
								<button
									type="button"
									onClick={onClose}
									className="text-[13px] font-semibold text-[#131210]/55 underline decoration-[#131210]/25 underline-offset-4 hover:text-[#FF5A1F]"
								>
									Leave
								</button>
							</div>
						</div>
					) : null}

					{!leaving && step.kind === "q" && current ? (
						<div>
							<h2 id="fl-ads-heading" className={heading}>
								{current.label}
							</h2>
							{current.help ? (
								<p className="mt-2 text-[13.5px] leading-relaxed text-[#131210]/65">
									{current.help}
								</p>
							) : null}
							<Options
								question={current}
								chosen={answers[current.id]}
								expanded={!!expanded[current.id]}
								onExpand={() => setExpanded((x) => ({ ...x, [current.id]: true }))}
								onPick={pick}
							/>
						</div>
					) : null}

					{!leaving && step.kind === "contact" ? (
						<div>
							<h2 id="fl-ads-heading" className={heading}>
								Where should we reach you?
							</h2>
							<p className="mt-2 text-[13.5px] leading-relaxed text-[#131210]/65">
								Your brief is ready. This is the only part we cannot work without.
							</p>
							<form onSubmit={send} className="mt-5 grid gap-3.5 sm:grid-cols-2">
								<label className="flex flex-col gap-1.5">
									<span className={fieldLabel}>
										Name <span className="text-[#FF5A1F]">*</span>
									</span>
									<input
										className={field}
										value={contact.name}
										onChange={(e) => setContact({ ...contact, name: e.target.value })}
										required
										disabled={busy}
										autoComplete="name"
										placeholder="Your full name"
									/>
								</label>
								<label className="flex flex-col gap-1.5">
									<span className={fieldLabel}>
										Phone <span className="text-[#FF5A1F]">*</span>
									</span>
									<input
										className={field}
										value={contact.phone}
										onChange={(e) => setContact({ ...contact, phone: e.target.value })}
										required
										disabled={busy}
										inputMode="tel"
										autoComplete="tel"
										placeholder="+91 98450 12233"
									/>
								</label>
								<label className="flex flex-col gap-1.5">
									<span className={fieldLabel}>
										Email <span className="text-[#FF5A1F]">*</span>
									</span>
									<input
										className={field}
										type="email"
										value={contact.email}
										onChange={(e) => setContact({ ...contact, email: e.target.value })}
										required
										disabled={busy}
										autoComplete="email"
										placeholder="you@yourcompany.com"
									/>
								</label>
								<label className="flex flex-col gap-1.5">
									<span className={fieldLabel}>
										City <span className="text-[#FF5A1F]">*</span>
									</span>
									<input
										className={field}
										value={contact.city}
										onChange={(e) => setContact({ ...contact, city: e.target.value })}
										required
										disabled={busy}
										autoComplete="address-level2"
										placeholder="Bengaluru"
									/>
								</label>
								<label className="flex flex-col gap-1.5">
									<span className={fieldLabel}>
										Company <span className={optional}>(optional)</span>
									</span>
									<input
										className={field}
										value={contact.company}
										onChange={(e) => setContact({ ...contact, company: e.target.value })}
										disabled={busy}
										autoComplete="organization"
										placeholder="Your company name"
									/>
								</label>
								<label className="flex flex-col gap-1.5">
									<span className={fieldLabel}>
										Website <span className={optional}>(optional)</span>
									</span>
									<input
										className={field}
										value={contact.website}
										onChange={(e) => setContact({ ...contact, website: e.target.value })}
										disabled={busy}
										autoComplete="url"
										placeholder="yourcompany.com"
									/>
								</label>
								<label className="flex flex-col gap-1.5 sm:col-span-2">
									<span className={fieldLabel}>
										{GOAL_FIELD.label} <span className={optional}>(optional)</span>
									</span>
									<textarea
										className={field}
										value={contact.goal}
										onChange={(e) => setContact({ ...contact, goal: e.target.value })}
										disabled={busy}
										rows={3}
										placeholder={GOAL_FIELD.placeholder}
									/>
								</label>

								{/* Honeypot — hidden from real users, irresistible to bots. */}
								<label className="sr-only" aria-hidden="true">
									Leave this field empty
									<input
										type="text"
										tabIndex={-1}
										value={hp}
										onChange={(e) => setHp(e.target.value)}
										autoComplete="off"
									/>
								</label>

								{error ? (
									<div
										role="alert"
										className="border-l-2 border-[#FF5A1F] bg-[#FF5A1F]/10 px-3.5 py-2.5 text-[13.5px] text-[#131210] sm:col-span-2"
									>
										{error}
									</div>
								) : null}

								{/* The disclosure, immediately above the button that acts on it. */}
								<p className="text-[11.5px] leading-relaxed text-[#131210]/55 sm:col-span-2">
									{CONSENT_LINE}
								</p>

								<div className="sm:col-span-2">
									<button
										type="submit"
										disabled={busy}
										className="inline-flex w-full items-center justify-center gap-2 bg-[#FF5A1F] px-6 py-4 text-[14px] font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#131210] disabled:cursor-not-allowed disabled:opacity-60"
										style={{ color: "#fff" }}
									>
										{busy ? "Sending…" : "Send my brief"}
										{!busy && <span aria-hidden>→</span>}
									</button>
								</div>
							</form>
						</div>
					) : null}

					{!leaving && step.kind === "done" ? (
						<div>
							<span
								aria-hidden
								className="flex h-12 w-12 items-center justify-center bg-[#FF5A1F] text-[22px] text-white"
							>
								✓
							</span>
							<h2 id="fl-ads-heading" className={`mt-3.5 ${heading}`}>
								Got it — your brief is in.
							</h2>
							<p className="mt-2.5 text-[14.5px] leading-relaxed text-[#131210]/65">
								Specialists who work on exactly this will be in touch, usually within
								one business day. In a hurry?{" "}
								<a
									href={WHATSAPP}
									target="_blank"
									rel="noopener noreferrer"
									className="font-semibold text-[#FF5A1F] underline decoration-[#FF5A1F]/40 decoration-2 underline-offset-4 hover:decoration-[#FF5A1F]"
								>
									WhatsApp us
								</a>{" "}
								and we will move it up the queue.
							</p>
							<p className="mt-4 text-[11.5px] tabular-nums text-[#131210]/45">
								Reference: {step.leadId}
							</p>
							<button
								type="button"
								onClick={onClose}
								className="mt-6 inline-flex items-center justify-center bg-[#131210] px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#FF5A1F]"
								style={{ color: "#fff" }}
							>
								Done
							</button>
						</div>
					) : null}

					{!leaving && step.kind !== "done" && canBack ? (
						<div className="mt-6 border-t border-[#131210]/12 pt-4">
							<button
								type="button"
								onClick={back}
								className="text-[13px] font-semibold text-[#131210]/55 transition-colors hover:text-[#FF5A1F]"
							>
								← Back
							</button>
						</div>
					) : null}
				</div>
			</div>
		</div>,
		document.body,
	);
}

/* ────────────────────────────── the options ──────────────────────────── */

/**
 * One question's options.
 *
 * Long lists start collapsed — see FlowOption.more. Sixteen industries or
 * fifteen services in one column is a wall somebody scrolls past rather than
 * reads, and the eight that matter most are enough for nearly everybody.
 */
function Options({
	question,
	chosen,
	expanded,
	onExpand,
	onPick,
}: {
	question: FlowQuestion;
	chosen?: string;
	expanded: boolean;
	onExpand: () => void;
	onPick: (value: string) => void;
}) {
	const hidden = question.options.filter((o) => o.more).length;
	const shown = question.options.filter((o) => !o.more || expanded);

	return (
		<div className="mt-5">
			<div className="grid gap-2">
				{shown.map((o, i) => {
					const on = chosen === o.value;
					return (
						<button
							key={o.value}
							type="button"
							onClick={() => onPick(o.value)}
							className={`group relative flex w-full items-center gap-4 border px-4 py-3.5 text-left transition-colors duration-150 ${
								on
									? "border-[#FF5A1F] bg-[#FF5A1F]/10"
									: "border-[#131210]/15 bg-white hover:border-[#FF5A1F] hover:bg-[#FF5A1F]/[0.06]"
							}`}
						>
							{/* The number is the keyboard shortcut, shown so it is
							    discoverable rather than a secret. */}
							<span
								aria-hidden
								className={`flex h-6 w-6 shrink-0 items-center justify-center text-[11.5px] font-semibold tabular-nums transition-colors ${
									on
										? "bg-[#FF5A1F] text-white"
										: "bg-[#131210]/[0.07] text-[#131210]/50 group-hover:bg-[#FF5A1F] group-hover:text-white"
								}`}
							>
								{i + 1}
							</span>
							<span className="min-w-0 flex-1">
								<span className="block text-[15px] font-medium leading-snug text-[#131210]">
									{o.label}
								</span>
								{o.hint ? (
									<span className="mt-0.5 block text-[12.5px] leading-snug text-[#131210]/55">
										{o.hint}
									</span>
								) : null}
							</span>
							<span
								aria-hidden
								className={`shrink-0 text-[15px] text-[#FF5A1F] transition-all ${
									on ? "opacity-100" : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
								}`}
							>
								→
							</span>
						</button>
					);
				})}
			</div>

			{hidden > 0 && !expanded ? (
				<button
					type="button"
					onClick={onExpand}
					className="mt-4 text-[13px] font-semibold text-[#131210]/60 underline decoration-[#131210]/25 underline-offset-4 transition-colors hover:text-[#FF5A1F]"
				>
					Show {hidden} more
				</button>
			) : null}
		</div>
	);
}

export default AdsBriefFlow;
