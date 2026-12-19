"use client";

import { usePathname } from "next/navigation";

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
import { trackBriefEvent } from "@/lib/analytics";
import { claimAutoOpen } from "./brief-bus";
import { looksLikeButton } from "./cta-dom";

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
 * What the rail carries while somebody answers.
 *
 * The same three figures the landing page states, not a second set written
 * for the dialog: a number that disagrees with the page it opened over is
 * worse than no number. They are here because a brief is a cold ask, and
 * the panel is the one place the visitor cannot scroll away from them.
 */
const RAIL_PROOF: { figure: string; label: string }[] = [
	{ figure: "₹235 Cr+", label: "Ad spend managed" },
	{ figure: "650+", label: "Brands scaled" },
	{ figure: "12+", label: "Countries" },
	/* Singular, and deliberately so. One brand from the show, not a roster. */
	{ figure: "Shark Tank", label: "India brand scaled" },
];

const WHATSAPP =
	"https://wa.me/919901450425?text=Hi%20Frameleads%2C%20following%20up%20on%20the%20brief%20I%20just%20sent";

/**
 * The paid landing pages, where the WhatsApp line above is withheld.
 *
 * This dialog serves two audiences. On /lp/* every visit was bought, and
 * the brief is the only thing the click was paid for: a WhatsApp reply
 * leaves the brief's answers behind, reaches nobody in Leadyst, and
 * cannot be priced or followed up as a lead. Everywhere else the visitor
 * arrived on their own, so a faster channel costs nothing and is offered.
 *
 * Matched the same way as the gates in SiteChrome and BriefFlowHost; keep
 * the three in step.
 */
const PAID_PREFIX = "/lp/";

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

/**
 * The dialog itself, exported because it is now the only one on the site.
 * BriefFlowHost renders it for every page outside /lp/, so a visitor meets
 * the same questions whether they arrived on an ad or on a blog post.
 */
export function AdsModal({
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
	const paid = (usePathname() || "").startsWith(PAID_PREFIX);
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
	 * Progress is a bar and nothing else. No number is shown.
	 *
	 * It read "Question 1 of 9", then "Question 1". Both were wrong in the
	 * same way: a position invites "out of how many?", and the honest answer
	 * is not knowable until a service is picked and changes again with every
	 * branch. The bar carries movement without claiming a total, and nothing
	 * in the panel counts at the visitor any more.
	 *
	 * `barTotal` survives as the bar's denominator and for the ARIA values,
	 * where a range is required. It includes the contact step so the bar can
	 * reach its end, and takes the estimate before a service is chosen: the
	 * real list is one question long at that point, and a bar sitting at half
	 * way on the first question would be telling an obvious lie.
	 */
	const barTotal = plan.choice ? plan.questions.length + 1 : 10;
	const reached = step.kind === "q" ? step.at + 1 : barTotal;
	const pct = step.kind === "done" ? 100 : Math.min(100, (reached / barTotal) * 100);

	/* What the rail says we are doing. Never a position in a list. */
	const stage =
		step.kind === "done"
			? "Brief sent"
			: step.kind === "contact"
				? "Last step. Where to reach you."
				: plan.choice
					? plan.choice.label
					: "Takes about a minute";

	/*
	 * The rail reads back what has been chosen, rather than repeating one
	 * sentence the whole way down.
	 *
	 * The static line was written for the first question and was still there
	 * on the seventh, by which point it was telling somebody who had already
	 * said "paid advertising, e-commerce, ₹2 lakh a month" that we would like
	 * to know what they need. Echoing the last answer is also a check: a
	 * mis-tap is visible in the rail before the brief is sent.
	 */
	const answered: { id: string; value: string }[] = [];
	if (plan.choice) answered.push({ id: "service", value: plan.choice.label });
	{
		/* Up to the question being asked, or all of them once the questions
		   are behind us. The question in front of them is not an answer. */
		const upto = step.kind === "q" ? step.at : plan.questions.length;
		for (let i = 0; i < upto; i += 1) {
			const q = plan.questions[i];
			if (!q || q.id === "service") continue;
			const picked = q.options.find((o) => o.value === answers[q.id]);
			if (picked) answered.push({ id: q.id, value: picked.label });
		}
	}
	/* The three most recent. The rail is a column on a laptop, not a
	   transcript, and the older answers are a scroll away in the flow. */
	const recent = answered.slice(-3);

	const railLine =
		step.kind === "done"
			? "That is everything. Someone who works on exactly this will pick it up."
			: step.kind === "contact"
				? "The brief is written. This is only where we send the answer."
				: plan.choice
					? "Every answer narrows it. The sharper the brief, the sharper what comes back."
					: "Tell us what you need. We come back with who would run it, what it takes and what it costs.";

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

	/* ─────────────────────────── measurement ───────────────────────────
	 *
	 * Where visitors leave the brief, and nothing else.
	 *
	 * Forty paid clicks produced one lead and no record of what the other
	 * thirty-nine did. Quitting on the first question and quitting on the
	 * ninth are opposite problems — the first filtered somebody who was never
	 * going to buy, the second lost somebody who had already invested five
	 * minutes — and they want opposite fixes. Nothing here can tell them
	 * apart without the step being recorded, so it is recorded.
	 *
	 * Strictly passive: it reads the step, it never sets one. Nothing in this
	 * block can change which questions are asked or whether a brief submits.
	 */
	const lastSeen = useRef({ stage: "q", id: "", at: 0, done: false });
	const stepKey = useRef("");
	const bailed = useRef(false);

	useEffect(() => {
		const id = step.kind === "q" ? (plan.questions[step.at]?.id ?? "") : "";
		lastSeen.current = {
			stage: step.kind,
			id,
			at: step.kind === "q" ? step.at : -1,
			done: step.kind === "done",
		};

		/*
		 * One event per step reached, not per render. `plan` is rebuilt from
		 * the answers, so without this a visitor editing a text answer would
		 * re-report the question they are already on and inflate its count.
		 * Going back and forward is the same step reached twice, which is
		 * what a funnel wants.
		 */
		const key = step.kind === "q" ? `q:${step.at}` : step.kind;
		if (stepKey.current === key) return;
		stepKey.current = key;

		const base = {
			brief_source: source,
			brief_service: answers.service ?? "",
		};
		if (step.kind === "q") {
			trackBriefEvent("brief_question", {
				...base,
				question_id: id,
				question_index: step.at,
			});
		} else if (step.kind === "contact") {
			trackBriefEvent("brief_contact", {
				...base,
				questions_answered: plan.questions.length,
			});
		} else {
			trackBriefEvent("brief_submitted", base);
		}
	}, [step, plan, source, answers.service]);

	useEffect(() => {
		trackBriefEvent("brief_open", {
			brief_source: source,
			brief_service: preset ?? "",
		});

		/*
		 * Reported on close and on the page going away. A tab closed mid-brief
		 * never runs a React cleanup, which is the case we most want to see;
		 * `pagehide` covers it, and gtag beacons the event out. The guard stops
		 * the two paths reporting the same abandonment twice.
		 */
		const bail = () => {
			const last = lastSeen.current;
			if (last.done || bailed.current) return;
			bailed.current = true;
			trackBriefEvent("brief_abandoned", {
				brief_source: source,
				last_stage: last.stage,
				last_question_id: last.id,
				last_question_index: last.at,
			});
		};
		window.addEventListener("pagehide", bail);
		return () => {
			window.removeEventListener("pagehide", bail);
			bail();
		};
		// Mount and unmount only: `source` and `preset` cannot change here.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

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
			setError("That phone number looks too short. Please check it.");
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
		"w-full border border-[#131210]/20 bg-[#F4F1EA] px-3.5 py-3 text-[16px] text-[#131210] transition-colors sm:text-[15px] placeholder:text-[#131210]/35 focus:border-[#FF5A1F] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#FF5A1F]";
	const fieldLabel = "text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#131210]/55";
	const optional =
		"text-[11px] font-normal normal-case tracking-normal text-[#131210]/40";

	const heading =
		"text-[26px] font-semibold leading-[1.04] tracking-[-0.035em] text-[#131210] sm:text-[34px]";

	/* Rendered into <body> rather than where it was written: the sections on
	   this page create their own stacking contexts, and a dialog written
	   inside one is sealed into it — no z-index is high enough from in there. */
	return createPortal(
		<div
			className="fixed inset-0 z-[300] flex items-end justify-center overflow-hidden overscroll-contain bg-[#131210]/80 p-0 sm:items-center sm:p-6"
			onMouseDown={(e) => e.target === e.currentTarget && tryClose()}
			role="dialog"
			aria-modal="true"
			aria-labelledby="fl-ads-heading"
		>
			<div
				ref={box}
				tabIndex={-1}
				className="relative flex max-h-[92vh] max-h-[92dvh] min-h-0 w-full max-w-[880px] flex-col overflow-hidden bg-[#F4F1EA] outline-none sm:max-h-[86vh] sm:max-h-[86dvh] sm:flex-row"
			>
				{/* The progress hairline runs the full width of the panel, above
				    both columns, so it reads as the state of the whole thing
				    rather than a detail of the header it used to live in. */}
				<div
					className="absolute inset-x-0 top-0 z-20 h-[3px] bg-[#131210]/10"
					role="progressbar"
					aria-valuemin={0}
					aria-valuemax={barTotal}
					aria-valuenow={reached}
				>
					<div
						className="h-full bg-[#FF5A1F] transition-[width] duration-500 ease-out"
						style={{ width: `${pct}%` }}
					/>
				</div>

				{/*
				 * The rail.
				 *
				 * The old header was a dark band across the top carrying a
				 * counter and nothing else, which made the panel read as a
				 * form with a progress meter bolted on. Standing it up as a
				 * column gives the ink somewhere to live, keeps the reason to
				 * answer in view the whole way down, and leaves the question
				 * itself alone on clean paper.
				 *
				 * On a phone it lies back down as a strip: a 244px column
				 * beside a question is most of a phone screen.
				 */}
				<aside className="relative z-10 flex shrink-0 items-center gap-3 bg-[#131210] px-5 pb-4 pt-5 sm:w-[244px] sm:flex-col sm:items-stretch sm:gap-0 sm:px-7 sm:pb-8 sm:pt-9">
					<span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F4F1EA]">
						Frameleads
					</span>

					<p className="mt-5 hidden text-[15px] leading-[1.45] tracking-[-0.01em] text-[#F4F1EA] sm:block">
						{railLine}
					</p>

					{/* On a phone this is the only thing that moves, so it always
					    shows. On a laptop the readback below says the same thing
					    better, and two copies of "Paid advertising" one above the
					    other is just noise. */}
					<p
						className={`ml-auto text-right text-[12px] leading-snug text-[#F4F1EA]/50 sm:ml-0 sm:mt-3 sm:text-left sm:text-[12.5px] ${
							recent.length ? "sm:hidden" : ""
						}`}
					>
						{stage}
					</p>

					{/*
					 * What they have said so far.
					 *
					 * The answers alone, without the questions they answered:
					 * "Paid advertising / E-commerce / ₹2L to ₹5L a month" is
					 * legible on its own, and the question text is a sentence
					 * that would not fit a 244px column anyway.
					 */}
					{recent.length ? (
						<div className="mt-6 hidden sm:block">
							<span className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#F4F1EA]/35">
								Your brief so far
							</span>
							<ul className="mt-2.5 grid gap-1.5">
								{recent.map((r) => (
									<li
										key={r.id}
										className="flex gap-2 text-[13px] leading-snug text-[#F4F1EA]"
									>
										<span aria-hidden className="mt-[7px] h-[3px] w-[3px] shrink-0 bg-[#FF5A1F]" />
										<span className="min-w-0">{r.value}</span>
									</li>
								))}
							</ul>
						</div>
					) : null}

					{/* Bottom of the rail on desktop, and not on a phone, where
					    the strip is four lines tall and this would own it. */}
					<ul className="mt-auto hidden gap-0 pt-8 sm:grid">
						{RAIL_PROOF.map((r) => (
							<li
								key={r.label}
								className="border-t border-[#F4F1EA]/15 py-2.5 first:border-t-0 first:pt-0"
							>
								<span className="block text-[15px] font-semibold leading-none tracking-[-0.02em] text-[#FF5A1F]">
									{r.figure}
								</span>
								<span className="mt-1 block text-[11.5px] leading-snug text-[#F4F1EA]/45">
									{r.label}
								</span>
							</li>
						))}
					</ul>
				</aside>

				{/* The paper. */}
				<div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
					<button
						type="button"
						onClick={tryClose}
						aria-label="Close"
						className="absolute right-2.5 top-2.5 z-20 flex h-9 w-9 items-center justify-center text-[16px] leading-none text-[#131210]/40 transition-colors hover:text-[#FF5A1F] sm:right-3.5 sm:top-3.5"
					>
						✕
					</button>

				{/* Only this scrolls. The header carries the close button and the
				    progress bar, and a thirteen-band budget question is taller
				    than a laptop viewport — scrolling the whole panel would put
				    the way out off the top of the screen. */}
					<div className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain px-5 pb-[calc(1.75rem+env(safe-area-inset-bottom))] pr-12 pt-6 sm:px-9 sm:pb-9 sm:pr-14 sm:pt-10">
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
									Your brief is in.
								</h2>
								<p className="mt-2.5 text-[14.5px] leading-relaxed text-[#131210]/65">
									Specialists who work on exactly this will be in touch, usually within
									one business day.
									{paid ? null : (
										<>
											{" "}
											In a hurry?{" "}
											<a
												href={WHATSAPP}
												target="_blank"
												rel="noopener noreferrer"
												className="font-semibold text-[#FF5A1F] underline decoration-[#FF5A1F]/40 decoration-2 underline-offset-4 hover:decoration-[#FF5A1F]"
											>
												WhatsApp us
											</a>{" "}
											and we will move it up the queue.
										</>
									)}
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
							<div className="mt-5">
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
			</div>
		</div>,
		document.body,
	);
}

/* ────────────────────────────── the options ──────────────────────────── */

/**
 * One question's options.
 *
 * Rows on ruled paper rather than a stack of cards. The card version put a
 * border, a fill and a numbered chip around every line, so a fifteen-item
 * service list read as fifteen objects to be compared instead of a list to
 * be scanned, and the numbers counted at somebody who had been told the
 * flow was short.
 *
 * The number keys still pick an option — see the keydown handler in AdsModal.
 * They are no longer printed. A shortcut worth showing is one somebody uses
 * twice; this one is used at most once per question, and paying for it with
 * a chip on every row of every question was a bad trade.
 *
 * Long lists still start collapsed — see FlowOption.more. Sixteen industries
 * in one column is a wall somebody scrolls past rather than reads, and the
 * eight that matter most are enough for nearly everybody.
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
		<div className="mt-7">
			<div className="border-t border-[#131210]/12">
				{shown.map((o) => {
					const on = chosen === o.value;
					return (
						<button
							key={o.value}
							type="button"
							onClick={() => onPick(o.value)}
							className={`group relative flex w-full items-center gap-4 border-b border-[#131210]/12 py-3.5 pl-4 pr-3 text-left transition-colors duration-150 ${
								on ? "bg-[#FF5A1F]/[0.09]" : "hover:bg-[#131210]/[0.045]"
							}`}
						>
							{/* The marker: the chosen row keeps it, a hovered row
							    borrows it. It is the whole of the selected state,
							    which is why the row itself can stay quiet. */}
							<span
								aria-hidden
								className={`absolute left-0 top-0 h-full w-[3px] transition-colors duration-150 ${
									on ? "bg-[#FF5A1F]" : "bg-transparent group-hover:bg-[#FF5A1F]"
								}`}
							/>
							<span className="min-w-0 flex-1">
								<span
									className={`block text-[15.5px] leading-snug tracking-[-0.01em] transition-colors ${
										on ? "font-semibold text-[#131210]" : "font-medium text-[#131210]"
									}`}
								>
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
								className={`shrink-0 text-[15px] text-[#FF5A1F] transition-all duration-150 ${
									on
										? "opacity-100"
										: "-translate-x-1.5 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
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
					className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold uppercase tracking-[0.1em] text-[#131210]/55 transition-colors hover:text-[#FF5A1F]"
				>
					Show {hidden} more
					<span aria-hidden className="text-[14px] leading-none">
						+
					</span>
				</button>
			) : null}
		</div>
	);
}

export default AdsBriefFlow;
