// Google Analytics Configuration
export const GA_MEASUREMENT_ID = 'G-Z1JNH8RDXW'

/**
 * Google Ads conversion tracking.
 *
 * The id is the LEADYST Ads account (433-101-7446), not the Frameleads one.
 * Frameleads' own account is suspended over an unpaid balance, so paid search
 * runs out of Leadyst, and a conversion only reports to the account whose tag
 * fired it. `AW-17423294527` stays configured in app/layout.tsx so nothing is
 * lost if that account is ever revived, but every conversion below is routed
 * explicitly by send_to and lands in Leadyst.
 *
 * These labels are the whole point. A GA4 `generate_lead` event is not a
 * Google Ads conversion: without an explicit
 * gtag('event','conversion',{send_to:...}) the account records nothing, the
 * conversion action sits on "Awaiting conversions" for ever, and any
 * conversion-based bid strategy has no data to bid with and stops serving.
 */
export const ADS_ID = 'AW-18461121963'

export const ADS_CONVERSIONS = {
  /** Primary. A completed brief, counted once per click. */
  leadSubmit: `${ADS_ID}/KlXmCMfS0sodEKu7-eJE`,
  /** Secondary, observation only. A tap on call or WhatsApp is weaker intent
   *  than a finished brief, and bidding toward it drags spend to cheap traffic. */
  callClick: `${ADS_ID}/dAX7CMrS0sodEKu7-eJE`,
} as const

/**
 * What one submitted brief is worth to us, in rupees, before we know anything
 * about it. Set NEXT_PUBLIC_LEAD_VALUE_INR to switch it on.
 *
 * It is deliberately 0 — i.e. unset — until a real number is agreed, because
 * an invented lead value is worse than none: Smart Bidding would optimise
 * toward a figure nobody stands behind. While it is 0 no value is sent and
 * Google counts conversions, which is exactly what Maximize conversions needs.
 *
 * It matters for what comes after. A value-based strategy (Target ROAS, the
 * day-14 step in the campaign plan) cannot run on valueless conversions, and
 * an offline conversion ADJUSTMENT can only restate a value that already
 * exists. So the placeholder is what a later upload from Leadyst corrects —
 * "this lead was actually bought for X" — keyed on the transaction id below.
 */
export const LEAD_VALUE_INR = Number(process.env.NEXT_PUBLIC_LEAD_VALUE_INR || 0)

/**
 * Normalises an Indian mobile number to E.164, which is the only format
 * Google will match on. Returns undefined rather than guessing: a wrong
 * number is not a worse match, it is a match against someone else.
 */
const toE164 = (raw?: string): string | undefined => {
  if (!raw) return undefined
  const d = raw.replace(/\D/g, '')
  if (!d) return undefined
  if (raw.trim().startsWith('+')) return `+${d}`
  if (d.length === 10) return `+91${d}`                      // 9901450425
  if (d.length === 12 && d.startsWith('91')) return `+${d}`  // 919901450425
  if (d.length === 11 && d.startsWith('0')) return `+91${d.slice(1)}`
  return undefined
}

/**
 * Enhanced conversions for leads.
 *
 * gtag hashes these with SHA-256 in the browser before anything leaves the
 * page, so Google never receives the plain values — which is why they are
 * passed unhashed here. Google matches the hash against a signed-in user and
 * recovers conversions that the click id alone would miss: a different device,
 * a cleared cookie, an iOS click that only ever had wbraid.
 *
 * It matters twice over for us. It raises the match rate on the web conversion,
 * and it is the same identity that lets a later offline upload from Leadyst
 * find the right click when it reports what the lead was actually bought for.
 *
 * Call it immediately before the conversion event, never on page load: there is
 * no reason to hand over an address until someone has chosen to give it to us.
 */
export const setAdsUserData = (user: { email?: string; phone?: string }) => {
  try {
    const w = window as unknown as { gtag?: (...a: unknown[]) => void }
    if (typeof window === 'undefined' || typeof w.gtag !== 'function') return
    const email = user.email?.trim().toLowerCase() || undefined
    const phone_number = toE164(user.phone)
    if (!email && !phone_number) return
    w.gtag('set', 'user_data', {
      ...(email ? { email } : {}),
      ...(phone_number ? { phone_number } : {}),
    })
  } catch {
    // measurement must never break the thing being measured
  }
}

/**
 * Reports one Google Ads conversion. Best-effort: never throws, never blocks.
 *
 * Always pass `transaction_id`. It is the lead id, and it is the join key for
 * everything that happens later: it de-duplicates a web conversion against an
 * offline upload for the same lead, and it is what a conversion adjustment
 * names when Leadyst reports what the lead was really worth. Without it the
 * same lead counts twice and its value can never be restated.
 */
export const trackAdsConversion = (sendTo: string, params: Record<string, unknown> = {}) => {
  try {
    const w = window as unknown as { gtag?: (...a: unknown[]) => void }
    if (typeof window !== 'undefined' && typeof w.gtag === 'function') {
      w.gtag('event', 'conversion', {
        send_to: sendTo,
        ...(LEAD_VALUE_INR > 0 ? { value: LEAD_VALUE_INR, currency: 'INR' } : {}),
        ...params,
      })
    }
  } catch {
    // measurement must never break the thing being measured
  }
}

// Custom event tracking function
export const trackEvent = (action: string, category: string, label?: string, value?: number) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    })
  }
}

// Page view tracking
export const trackPageView = (url: string) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', GA_MEASUREMENT_ID, {
      page_path: url,
    })
  }
}

// Conversion-adjacent click tracking. Use on the same anchor element that
// surfaces the contact intent so GA4 + Meta Pixel both receive a tagged event
// even when the user picks the WhatsApp / phone shortcut instead of the form.
const firedContactChannels = new Set<string>()

export const trackContactClick = (
  channel: 'whatsapp' | 'tel' | 'mailto',
  source?: string,
) => {
  if (typeof window === 'undefined') return
  try {
    if (window.gtag) {
      window.gtag('event', 'contact_clicked', {
        channel,
        source: source || 'unknown',
        page_url: window.location.href,
      })
    }

    /*
     * The Google Ads conversion. The GA4 event above reports nothing to Ads on
     * its own, which is exactly why FL - Call Click sat on "Awaiting
     * conversions" indefinitely: the label existed in ADS_CONVERSIONS and no
     * code path ever sent it.
     *
     * Call and WhatsApp only. A mailto tap is weaker intent again, and this
     * action is secondary and observation-only — the campaign bids toward the
     * completed brief, not toward this.
     *
     * At most once per channel per page view: someone who taps twice is one
     * interested visitor, not two, and an inflated secondary metric is read by
     * a human who would then mistrust the rest.
     */
    if (
      (channel === 'tel' || channel === 'whatsapp') &&
      !firedContactChannels.has(channel)
    ) {
      firedContactChannels.add(channel)
      trackAdsConversion(ADS_CONVERSIONS.callClick, {})
    }
    const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq
    if (typeof fbq === 'function') {
      fbq('track', 'Contact', { channel, source: source || 'unknown' })
    }
  } catch {
    // best effort — never throw from tracking
  }
}

/**
 * One step of the brief, reported to GA4.
 *
 * The brief is the only thing standing between a paid click and a lead, and
 * nothing recorded what happened inside it. A visitor who answered nine
 * questions and left looked exactly like one who never started, so the two
 * could not be told apart: the first is an expensive loss worth chasing, the
 * second is the qualification working as intended and costs us nothing.
 *
 * Measurement only. It never changes which questions are asked, in what order,
 * or how they are answered, and it never blocks, delays or fails the flow.
 *
 * The parameters are GA4 custom dimensions, so they carry here whether or not
 * anyone has registered them in the GA4 interface; until someone does, the
 * events are countable but the parameters will not break out in reports.
 */
export type BriefEvent =
  | 'brief_open'
  | 'brief_question'
  | 'brief_contact'
  | 'brief_submitted'
  | 'brief_abandoned'

export const trackBriefEvent = (
  action: BriefEvent,
  params: Record<string, unknown> = {},
) => {
  try {
    const w = window as unknown as { gtag?: (...a: unknown[]) => void }
    if (typeof window === 'undefined' || typeof w.gtag !== 'function') return
    w.gtag('event', action, params)
  } catch {
    // measurement must never break the thing being measured
  }
}


// Declare gtag + fbq on window object
declare global {
  interface Window {
    gtag: (
      command: 'config' | 'event' | 'js' | 'set',
      targetId: string,
      config?: Record<string, any>,
    ) => void
    fbq?: (...args: unknown[]) => void
  }
}
