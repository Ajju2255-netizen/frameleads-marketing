"use client";

/**
 * The brief flow — one question at a time, then contact details, then done.
 *
 * ── Why a dialog and not a page ───────────────────────────────────────────
 *
 * The flow and the page it opens on share one URL. These are ISR pages
 * rendered once and served from R2, so anything that reads search params on
 * the server would opt every one of them out of that cache; the auto-open
 * parameter is therefore read from window.location on the client, and the
 * page stays static. Sending somebody to a separate page for the last step
 * loses the ones who were nearly finished, which is the worst possible place
 * to lose them.
 *
 * ── What the questions are ────────────────────────────────────────────────
 *
 * Whatever lib/data/question-flows.ts holds for the service. This component
 * only walks the list; it knows nothing about which questions belong to
 * which service, and nothing about where a finished brief goes.
 *
 * ── The disclosure is not decoration ──────────────────────────────────────
 *
 * A finished brief is passed to vetted specialist agencies who will phone
 * the person who filled it in. They are told that on the step where they
 * type their number, before they send it, because being rung by a firm you
 * did not contact is exactly the surprise that makes somebody feel their
 * details were taken rather than given. See CONSENT_LINE.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
	EXTRA_IDS,
	GOAL_FIELD,
	flowForService,
	type FlowQuestion,
	type ServiceFlow,
} from "@/lib/data/question-flows";
import { submitFlowLead } from "@/lib/lead-api";
import {
	DONE_KEY,
	SEEN_KEY,
	claimAutoOpen,
	flagRead,
	flagWrite,
	requestBrief,
	setPageBrief,
} from "./brief-bus";

/* ────────────────────────────── constants ────────────────────────────── */

/**
 * What the visitor is told before they hand over a number, in the one place
 * they cannot miss it. Kept as a constant because it is a promise about what
 * happens to their details, not copy to be tuned per page.
 */
const CONSENT_LINE =
	"We pass your brief to up to 4 vetted specialist agencies who cover your area, and one of them may call or email you about it. Your number is never published.";

/** How long after landing the flow opens, when nothing says otherwise. */
const DEFAULT_DELAY_MS = 7000;

/** Opens the flow on arrival, for an ad to land somebody straight in it. */
const AUTO_OPEN_PARAM = "brief";

/*
 * The session flags (SEEN_KEY, DONE_KEY) and the auto-open claim live in
 * ./brief-bus, because the host that renders the dialog needs them too and
 * importing them from here would be a cycle.
 */

/* ──────────────────────────────── types ──────────────────────────────── */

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

/* ───────────────────────────── the launcher ──────────────────────────── */

export type BriefFlowProps = {
	/** The Frameleads service id. Decides which questions are asked. */
	service: string;
	/**
	 * Attribution string, matching lib/lead-api.ts SOURCE_PATTERN — lowercase,
	 * digits and hyphens. Carries the surface the brief came from, e.g.
	 * `money-seo-company-in-mumbai-flow`.
	 */
	source: string;
	/** Open by itself this long after mount. 0 or false disables auto-open. */
	autoOpenAfterMs?: number | false;
	/** Render a button as well, for someone who closed it and wants it back. */
	buttonLabel?: string;
	className?: string;
};

/**
 * Declares what this page's brief is about and when it should open by itself.
 *
 * It no longer renders the dialog. BriefFlowHost, mounted once in the root
 * layout, does that — so a page carrying two of these cannot produce two
 * dialogs, and a CTA on a page carrying none still works. What this does is
 * register the page's service so a CTA clicked here asks the right
 * questions, and run the timer.
 *
 * Renders nothing at all when the service has no questions behind it, so a
 * page for something we have not authored a flow for is simply unchanged.
 */
export function BriefFlow({
	service,
	source,
	autoOpenAfterMs = DEFAULT_DELAY_MS,
	buttonLabel,
	className = "",
}: BriefFlowProps) {
	const flow = useMemo(() => flowForService(service), [service]);
	/* The timer must not start until this is running in a browser. */
	const [ready, setReady] = useState(false);

	useEffect(() => setReady(true), []);

	const openFlow = useCallback(() => {
		flagWrite(SEEN_KEY);
		requestBrief({ service, source });
	}, [service, source]);

	/* Tell the host what this page is about, so a "Contact us" click here
	   asks this service's questions rather than the general ones. */
	useEffect(() => {
		if (!flow) return;
		setPageBrief({ service, source });
		return () => setPageBrief(null);
	}, [flow, service, source]);

	useEffect(() => {
		if (!ready || !flow) return;
		/* Finished it, or already met it this session. */
		if (flagRead(DONE_KEY) || flagRead(SEEN_KEY)) return;

		/* An ad can land somebody straight in the flow: ?brief=1 or #brief.
		   Read off window.location so the page stays statically cached. */
		let asked = false;
		try {
			const url = new URL(window.location.href);
			asked =
				url.searchParams.get(AUTO_OPEN_PARAM) === "1" || window.location.hash === "#brief";
		} catch {
			asked = false;
		}
		if (asked) {
			if (!claimAutoOpen()) return;
			openFlow();
			return;
		}

		if (!autoOpenAfterMs) return;
		if (!claimAutoOpen()) return;

		let timer = 0;
		const arm = () => {
			window.clearTimeout(timer);
			timer = window.setTimeout(() => {
				/*
				 * Two late checks, because the delay is long enough for the
				 * situation to have changed since it was armed. A dialog must not
				 * appear over a tab somebody is not looking at — they would come
				 * back to a modal they never triggered — and it must not steal the
				 * keyboard from somebody already typing in a form on the page.
				 */
				if (document.visibilityState !== "visible") return;
				const active = document.activeElement;
				const typing =
					active instanceof HTMLInputElement ||
					active instanceof HTMLTextAreaElement ||
					active instanceof HTMLSelectElement;
				if (typing) return;
				openFlow();
			}, autoOpenAfterMs);
		};

		/* Start counting from the moment the tab is actually being read, so a
		   page opened in a background tab does not use up its delay unseen. */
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
	}, [ready, flow, autoOpenAfterMs, openFlow]);

	if (!flow) return null;

	return (
		<>
			{buttonLabel ? (
				<button
					type="button"
					onClick={openFlow}
					className={
						className ||
						"inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF8A50] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(255,107,53,0.25)] transition-transform hover:-translate-y-0.5"
					}
				>
					{buttonLabel}
					<span aria-hidden>→</span>
				</button>
			) : null}
		</>
	);
}

/* ────────────────────────────── the dialog ───────────────────────────── */

export function FlowModal({
	flow,
	source,
	onClose,
}: {
	flow: ServiceFlow;
	source: string;
	onClose: () => void;
}) {
	const [answers, setAnswers] = useState<Record<string, string>>({});
	const [contact, setContact] = useState<Contact>(EMPTY_CONTACT);
	const [hp, setHp] = useState("");
	const [step, setStep] = useState<Step>({ kind: "q", at: 0 });
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [leaving, setLeaving] = useState(false);

	const box = useRef<HTMLDivElement>(null);
	const keep = useRef<HTMLButtonElement>(null);
	/** Whatever had focus before the dialog took it, so it can be given back. */
	const restoreTo = useRef<Element | null>(null);

	const total = flow.questions.length;
	const current: FlowQuestion | undefined =
		step.kind === "q" ? flow.questions[step.at] : undefined;

	/* Mount only. Re-running this on every state change would yank focus out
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

	/*
	 * Closing is guarded, but only when there is something to lose. Asking
	 * "are you sure?" of somebody who has answered nothing is just a second
	 * thing to dismiss, and asking it after the brief is sent is asking about
	 * nothing at all.
	 */
	const started =
		Object.keys(answers).length > 0 ||
		step.kind === "contact" ||
		Object.values(contact).some((v) => v.trim() !== "");
	const guard = started && step.kind !== "done";

	const leaveNow = useCallback(() => {
		flagWrite(SEEN_KEY);
		onClose();
	}, [onClose]);

	const tryClose = useCallback(() => {
		if (guard) setLeaving(true);
		else leaveNow();
	}, [guard, leaveNow]);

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

	const pick = (value: string) => {
		if (!current) return;
		setAnswers((a) => ({ ...a, [current.id]: value }));
		setStep(step.kind === "q" && step.at + 1 < total ? { kind: "q", at: step.at + 1 } : { kind: "contact" });
	};

	const back = () => {
		setError("");
		if (step.kind === "contact") {
			setStep({ kind: "q", at: total - 1 });
			return;
		}
		if (step.kind === "q" && step.at > 0) setStep({ kind: "q", at: step.at - 1 });
	};

	const canBack = !leaving && step.kind !== "done" && !(step.kind === "q" && step.at === 0);

	/** Split what the partner asks for from what is ours. See question-flows.ts. */
	const splitAnswers = () => {
		const partner: Record<string, string> = {};
		const extras: Record<string, string> = {};
		for (const [id, value] of Object.entries(answers)) {
			if (EXTRA_IDS.has(id)) extras[id] = labelFor(flow, id, value);
			else partner[id] = value;
		}
		return { partner, extras };
	};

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
		const missing = (["name", "phone", "email", "city"] as const).filter(
			(k) => !trimmed[k],
		);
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

		setBusy(true);
		const { partner, extras } = splitAnswers();
		const res = await submitFlowLead({
			name: trimmed.name,
			email: trimmed.email,
			phone: trimmed.phone,
			city: trimmed.city,
			company: trimmed.company || undefined,
			website: trimmed.website || undefined,
			service: flow.service,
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
		"rounded-xl border border-[#FFE4D6] bg-white px-3 py-2.5 text-[14.5px] text-[#2D3748] placeholder:text-[#5A5A5A]/50 focus:border-[#FF6B35]/60 focus:outline-none focus:ring-2 focus:ring-[#FF6B35]/15";
	const fieldLabel =
		"text-[12px] font-semibold uppercase tracking-[0.08em] text-[#5A5A5A]";

	/* Rendered into <body> rather than where it was written: the sections on
	   these pages create their own stacking contexts, and a dialog written
	   inside one is sealed into it — the sticky nav and the next section down
	   paint straight over it. A portal is the fix; no z-index is high enough
	   from inside the wrap. */
	return createPortal(
		<div
			className="fixed inset-0 z-[200] flex items-end justify-center overflow-y-auto bg-[#2D3748]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
			onMouseDown={(e) => e.target === e.currentTarget && tryClose()}
			role="dialog"
			aria-modal="true"
			aria-labelledby="fl-brief-heading"
		>
			<div
				ref={box}
				tabIndex={-1}
				className="relative w-full max-w-[560px] rounded-t-2xl border border-[#FFE4D6] bg-white px-5 pb-6 pt-5 shadow-[0_20px_60px_rgba(45,55,72,0.25)] outline-none sm:rounded-2xl sm:px-7 sm:pb-7 sm:pt-6"
			>
				<div className="flex items-start justify-between gap-4">
					<div>
						<div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF6B35]">
							{flow.label}
						</div>
						<p className="mt-0.5 text-[12px] text-[#5A5A5A]">
							{step.kind === "done"
								? "Brief sent"
								: step.kind === "contact"
									? "Last step — where to reach you"
									: `Question ${step.at + 1} of ${total}`}
						</p>
					</div>
					<button
						type="button"
						onClick={tryClose}
						aria-label="Close"
						className="-mr-1 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[18px] leading-none text-[#5A5A5A] transition-colors hover:bg-[#FDF8F5] hover:text-[#2D3748]"
					>
						✕
					</button>
				</div>

				{/* Progress. Honest, because this flow has a fixed length — there
				    is no branching, so "4 of 9" is true for everybody. */}
				{step.kind !== "done" ? (
					<div
						className="mt-4 h-1 w-full overflow-hidden rounded-full bg-[#FFE4D6]"
						role="progressbar"
						aria-valuemin={0}
						aria-valuemax={total + 1}
						aria-valuenow={step.kind === "contact" ? total + 1 : step.at + 1}
					>
						<div
							className="h-full rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF8A50] transition-[width] duration-300"
							style={{
								width: `${((step.kind === "contact" ? total + 1 : step.at + 1) / (total + 1)) * 100}%`,
							}}
						/>
					</div>
				) : null}

				{leaving ? (
					<div className="mt-5">
						<h2
							id="fl-brief-heading"
							className="font-poppins text-[20px] font-bold tracking-tight text-[#2D3748]"
						>
							Leave without finishing?
						</h2>
						<p className="mt-2 text-[14px] leading-relaxed text-[#5A5A5A]">
							Nothing has been sent yet, and what you have answered so far is not
							saved. You would be starting again.
						</p>
						<div className="mt-5 flex flex-wrap items-center gap-3">
							<button
								type="button"
								ref={keep}
								onClick={() => setLeaving(false)}
								className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF8A50] px-5 py-2.5 text-sm font-semibold text-white"
							>
								Keep going
							</button>
							<button
								type="button"
								onClick={leaveNow}
								className="text-[13px] font-semibold text-[#5A5A5A] underline decoration-[#FFE4D6] underline-offset-4 hover:text-[#FF6B35]"
							>
								Leave
							</button>
						</div>
					</div>
				) : null}

				{!leaving && step.kind === "q" && current ? (
					<div className="mt-5">
						<h2
							id="fl-brief-heading"
							className="font-poppins text-[21px] font-bold leading-snug tracking-tight text-[#2D3748] sm:text-[23px]"
						>
							{current.label}
						</h2>
						{current.help ? (
							<p className="mt-2 text-[13.5px] leading-relaxed text-[#5A5A5A]">
								{current.help}
							</p>
						) : null}
						<div className="mt-4 grid gap-2">
							{current.options.map((o) => {
								const on = answers[current.id] === o.value;
								return (
									<button
										key={o.value}
										type="button"
										onClick={() => pick(o.value)}
										className={`group flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[14.5px] transition-colors ${
											on
												? "border-[#FF6B35] bg-[#FDF8F5] font-semibold text-[#2D3748]"
												: "border-[#FFE4D6] bg-white text-[#2D3748] hover:border-[#FF6B35]/60 hover:bg-[#FDF8F5]"
										}`}
									>
										<span>{o.label}</span>
										<span
											aria-hidden
											className="text-[#FF6B35] opacity-0 transition-opacity group-hover:opacity-100"
										>
											→
										</span>
									</button>
								);
							})}
						</div>
					</div>
				) : null}

				{!leaving && step.kind === "contact" ? (
					<div className="mt-5">
						<h2
							id="fl-brief-heading"
							className="font-poppins text-[21px] font-bold leading-snug tracking-tight text-[#2D3748] sm:text-[23px]"
						>
							Where should we reach you?
						</h2>
						<form onSubmit={send} className="mt-4 grid gap-3.5 sm:grid-cols-2">
							<label className="flex flex-col gap-1.5">
								<span className={fieldLabel}>
									Name <span className="text-[#FF6B35]">*</span>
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
									Phone <span className="text-[#FF6B35]">*</span>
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
									Email <span className="text-[#FF6B35]">*</span>
								</span>
								<input
									className={field}
									type="email"
									value={contact.email}
									onChange={(e) => setContact({ ...contact, email: e.target.value })}
									required
									disabled={busy}
									autoComplete="email"
									placeholder="you@company.com"
								/>
							</label>
							<label className="flex flex-col gap-1.5">
								<span className={fieldLabel}>
									City <span className="text-[#FF6B35]">*</span>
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
									Company{" "}
									<span className="text-[12px] font-normal normal-case tracking-normal text-[#5A5A5A]/70">
										(optional)
									</span>
								</span>
								<input
									className={field}
									value={contact.company}
									onChange={(e) => setContact({ ...contact, company: e.target.value })}
									disabled={busy}
									autoComplete="organization"
									placeholder="Acme Pvt Ltd"
								/>
							</label>
							<label className="flex flex-col gap-1.5">
								<span className={fieldLabel}>
									Website{" "}
									<span className="text-[12px] font-normal normal-case tracking-normal text-[#5A5A5A]/70">
										(optional)
									</span>
								</span>
								<input
									className={field}
									value={contact.website}
									onChange={(e) => setContact({ ...contact, website: e.target.value })}
									disabled={busy}
									autoComplete="url"
									placeholder="acme.com"
								/>
							</label>
							<label className="flex flex-col gap-1.5 sm:col-span-2">
								<span className={fieldLabel}>
									{GOAL_FIELD.label}{" "}
									<span className="text-[12px] font-normal normal-case tracking-normal text-[#5A5A5A]/70">
										(optional)
									</span>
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
									className="rounded-xl border border-[#FFCAB0] bg-[#FFE4D6]/30 px-3 py-2 text-[13.5px] text-[#2D3748] sm:col-span-2"
								>
									{error}
								</div>
							) : null}

							{/* The disclosure, immediately above the button that acts on it. */}
							<p className="text-[12px] leading-relaxed text-[#5A5A5A] sm:col-span-2">
								{CONSENT_LINE}
							</p>

							<div className="sm:col-span-2">
								<button
									type="submit"
									disabled={busy}
									className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF8A50] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(255,107,53,0.25)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
								>
									{busy ? "Sending…" : "Send my brief"}
									{!busy && <span aria-hidden>→</span>}
								</button>
							</div>
						</form>
					</div>
				) : null}

				{!leaving && step.kind === "done" ? (
					<div className="mt-5">
						<span
							aria-hidden
							className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FDF8F5] text-[20px] text-[#FF6B35]"
						>
							✓
						</span>
						<h2
							id="fl-brief-heading"
							className="mt-3 font-poppins text-[21px] font-bold leading-snug tracking-tight text-[#2D3748] sm:text-[23px]"
						>
							Got it — your brief is in.
						</h2>
						<p className="mt-2 text-[14px] leading-relaxed text-[#5A5A5A]">
							We have emailed you a copy. Specialists who work on exactly this will
							be in touch, usually within one business day. In a hurry?{" "}
							<a
								href="https://wa.me/919901450425?text=Hi%20Frameleads%2C%20following%20up%20on%20the%20brief%20I%20just%20sent"
								target="_blank"
								rel="noopener noreferrer"
								className="font-semibold text-[#FF6B35] underline decoration-[#FFE4D6] decoration-2 underline-offset-4 hover:decoration-[#FF6B35]"
							>
								WhatsApp us
							</a>{" "}
							and we will move it up the queue.
						</p>
						<p className="mt-3 text-[12px] text-[#5A5A5A]/80">
							Reference: {step.leadId}
						</p>
						<button
							type="button"
							onClick={onClose}
							className="mt-5 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF8A50] px-5 py-2.5 text-sm font-semibold text-white"
						>
							Done
						</button>
					</div>
				) : null}

				{!leaving && step.kind !== "done" && canBack ? (
					<div className="mt-5 border-t border-[#FFE4D6] pt-3">
						<button
							type="button"
							onClick={back}
							className="text-[13px] font-semibold text-[#5A5A5A] transition-colors hover:text-[#FF6B35]"
						>
							← Back
						</button>
					</div>
				) : null}
			</div>
		</div>,
		document.body,
	);
}

/**
 * The chosen option's label rather than its value.
 *
 * Our own answers travel as prose in the note, where a professional reads
 * them: "Turnover: ₹50 lakh – ₹5 crore" is useful and "turnover: 50l-5cr" is
 * not. The partner's answers are untouched — those must stay as the values
 * its category defined.
 */
function labelFor(flow: ServiceFlow, id: string, value: string): string {
	const q = flow.questions.find((x) => x.id === id);
	return q?.options.find((o) => o.value === value)?.label ?? value;
}
