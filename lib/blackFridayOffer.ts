/**
 * Black Friday offer — shared dates and copy for the banner, the pricing pages and the
 * dashboard. Remove this file with the offer (see lib/blackFridayCoupons.ts).
 *
 * OFFER_ENDS_AT matches the Stripe promo expiry in consent-manager
 * src/services/blackFridayOffer.js (BF20OFF / BF30OFF, 2026-12-01 07:59 UTC = Nov 30 11:59 PM PST).
 */
export const OFFER_ENDS_AT = Date.UTC(2026, 11, 1, 7, 59, 0);

/** Marketing pricing page — where the login / signup banner sends people. */
export const BLACK_FRIDAY_PRICING_URL = "https://www.consentbit.com/pricing";

/** Percent off per plan, as auto-applied at checkout (BF20OFF / BF30OFF). */
export const BLACK_FRIDAY_PERCENT_OFF: Record<"free" | "basic" | "essential" | "growth", number> = {
  free: 0,
  basic: 20,
  essential: 20,
  growth: 30,
};

/**
 * Offer switch for the whole web app: auto-applied coupon on the six checkout / pricing pages,
 * struck prices + "% OFF" stamps, the offer card, the promo pill, the bars and the popup.
 * Black Friday ended 2026-12-01 — the date check is commented out so the offer stays off.
 * For the next offer: update OFFER_ENDS_AT + the promo ids, then restore the line below.
 */
export function isBlackFridayActive(_now: number = Date.now()): boolean {
  // return _now < OFFER_ENDS_AT;
  return false;
}
