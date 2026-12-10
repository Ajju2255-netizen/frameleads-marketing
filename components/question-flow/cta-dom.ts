/**
 * Does this control read as a button rather than a line of text?
 *
 * Only buttons open the brief flow. A text link that says "Contact" — in the
 * navigation, in a paragraph, in a footer column — goes to the contact page,
 * because that is what a link is for and somebody reading their way to an
 * address should get the address.
 *
 * It is settled by what the thing actually looks like on screen rather than
 * by its class names, because the markup varies: some CTAs are a <Link>
 * wrapping a <Button>, others a <Link> wrapping a painted <span>, and the
 * class lists share nothing useful. Computed style is the one thing all of
 * them agree on, and it stays true if somebody restyles them later.
 *
 * It lives in its own module because both click listeners need it — the
 * sitewide host and the landing-page flow — and importing it from either one
 * into the other would be a cycle.
 */

function painted(el: Element): boolean {
	const cs = window.getComputedStyle(el);
	const bg = cs.backgroundColor;
	const solid = !!bg && bg !== "transparent" && !/rgba\([^)]*,\s*0\s*\)/.test(bg);
	const gradient = !!cs.backgroundImage && cs.backgroundImage !== "none";
	if (!solid && !gradient) return false;
	/* A pill, not a coloured band: rounded, and with room around the label.
	   This is what keeps a painted section wrapper or a small icon dot from
	   counting as a button. */
	const radius = Number.parseFloat(cs.borderTopLeftRadius) || 0;
	const padX = Number.parseFloat(cs.paddingLeft) || 0;
	return radius >= 8 && padX >= 8;
}

export function looksLikeButton(el: Element): boolean {
	if (el.tagName === "BUTTON" || el.getAttribute("role") === "button") return true;
	if (el.querySelector("button")) return true;
	if (painted(el)) return true;
	for (const kid of el.querySelectorAll("*")) {
		if (painted(kid)) return true;
	}
	return false;
}
